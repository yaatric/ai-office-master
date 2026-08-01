const initSqlJs = require('sql.js')
const path = require('path')
const fs = require('fs')

const DB_PATH = path.join(__dirname, '../../data/yaatric.db')
fs.mkdirSync(path.dirname(DB_PATH), { recursive: true })

let db = null

async function getDb() {
  if (db) return db
  const SQL = await initSqlJs()

  if (fs.existsSync(DB_PATH)) {
    const fileBuffer = fs.readFileSync(DB_PATH)
    db = new SQL.Database(fileBuffer)
  } else {
    db = new SQL.Database()
  }

  // Enable foreign keys
  db.run('PRAGMA foreign_keys = ON')

  // Schema
  db.run(`
    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY, name TEXT NOT NULL, email TEXT UNIQUE NOT NULL,
      password TEXT NOT NULL, role TEXT DEFAULT 'client',
      pin_hash TEXT, pin_fail_count INTEGER DEFAULT 0, pin_locked_until TEXT,
      status TEXT DEFAULT 'active', created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )`)

  // Safe migrations for existing users table
  try { db.run("ALTER TABLE users ADD COLUMN pin_hash TEXT") } catch (e) {}
  try { db.run("ALTER TABLE users ADD COLUMN pin_fail_count INTEGER DEFAULT 0") } catch (e) {}
  try { db.run("ALTER TABLE users ADD COLUMN pin_locked_until TEXT") } catch (e) {}

  db.run(`
    CREATE TABLE IF NOT EXISTS projects (
      id TEXT PRIMARY KEY, user_id TEXT NOT NULL, name TEXT NOT NULL,
      film_name TEXT, category TEXT, duration TEXT, price REAL DEFAULT 0,
      status TEXT DEFAULT 'setup', created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )`)
  db.run(`
    CREATE TABLE IF NOT EXISTS scenes (
      id TEXT PRIMARY KEY, project_id TEXT NOT NULL, scene_number INTEGER NOT NULL,
      status TEXT DEFAULT 'uploading', locked_at DATETIME, rough_cut_path TEXT
    )`)
  db.run(`
    CREATE TABLE IF NOT EXISTS shots (
      id TEXT PRIMARY KEY, scene_id TEXT NOT NULL, shot_number INTEGER NOT NULL,
      filename TEXT NOT NULL, raw_path TEXT, thumbnail_path TEXT,
      duration_sec REAL DEFAULT 0, status TEXT DEFAULT 'available',
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )`)
  db.run(`
    CREATE TABLE IF NOT EXISTS scene_timeline (
      id TEXT PRIMARY KEY, scene_id TEXT NOT NULL, shot_id TEXT NOT NULL,
      position INTEGER NOT NULL, saved_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )`)
  db.run(`
    CREATE TABLE IF NOT EXISTS render_jobs (
      id TEXT PRIMARY KEY, project_id TEXT NOT NULL, status TEXT DEFAULT 'queued',
      output_path TEXT, started_at DATETIME, finished_at DATETIME, error_log TEXT
    )`)

  // Business OS Tables (Blueprint v1.3)
  db.run(`
    CREATE TABLE IF NOT EXISTS orders (
      id TEXT PRIMARY KEY,
      client_id TEXT NOT NULL,
      type TEXT NOT NULL,
      category TEXT NOT NULL,
      duration_tier TEXT,
      quantity INTEGER DEFAULT 1,
      estimated_price REAL DEFAULT 0,
      included_revisions INTEGER DEFAULT 1,
      tasks TEXT NOT NULL,
      proxy_note TEXT,
      status TEXT NOT NULL DEFAULT 'pending_approval',
      revision_count INTEGER DEFAULT 0,
      max_revisions INTEGER DEFAULT 1,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )`)

  // Safe migrations for existing orders table
  try { db.run("ALTER TABLE orders ADD COLUMN duration_tier TEXT") } catch (e) {}
  try { db.run("ALTER TABLE orders ADD COLUMN quantity INTEGER DEFAULT 1") } catch (e) {}
  try { db.run("ALTER TABLE orders ADD COLUMN estimated_price REAL DEFAULT 0") } catch (e) {}
  try { db.run("ALTER TABLE orders ADD COLUMN included_revisions INTEGER DEFAULT 1") } catch (e) {}
  try { db.run("ALTER TABLE orders ADD COLUMN raw_preview_status TEXT DEFAULT NULL") } catch (e) {}
  try { db.run("ALTER TABLE orders ADD COLUMN raw_preview_url TEXT DEFAULT NULL") } catch (e) {}
  try { db.run("ALTER TABLE orders ADD COLUMN raw_preview_error TEXT DEFAULT NULL") } catch (e) {}

  db.run(`
    CREATE TABLE IF NOT EXISTS approvals (
      id TEXT PRIMARY KEY,
      order_id TEXT NOT NULL,
      gate TEXT NOT NULL,
      granted INTEGER DEFAULT 0,
      admin_note TEXT,
      granted_at DATETIME
    )`)

  db.run(`
    CREATE TABLE IF NOT EXISTS revisions (
      id TEXT PRIMARY KEY,
      order_id TEXT NOT NULL,
      checks TEXT NOT NULL,
      status TEXT DEFAULT 'pending',
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )`)

  db.run(`
    CREATE TABLE IF NOT EXISTS uploads_log (
      id TEXT PRIMARY KEY,
      order_id TEXT NOT NULL,
      client_user_id TEXT NOT NULL,
      original_name TEXT NOT NULL,
      stored_path TEXT NOT NULL,
      mime_type TEXT NOT NULL,
      size_bytes INTEGER NOT NULL,
      uploaded_at TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'pending_review'
    )`)

  // Safe migrations for existing uploads_log table
  try { db.run("ALTER TABLE uploads_log ADD COLUMN filename TEXT") } catch (e) {}
  try { db.run("ALTER TABLE uploads_log ADD COLUMN client_user_id TEXT") } catch (e) {}
  try { db.run("ALTER TABLE uploads_log ADD COLUMN stored_path TEXT") } catch (e) {}
  try { db.run("ALTER TABLE uploads_log ADD COLUMN original_name TEXT") } catch (e) {}
  try { db.run("ALTER TABLE uploads_log ADD COLUMN mime_type TEXT") } catch (e) {}
  try { db.run("ALTER TABLE uploads_log ADD COLUMN size_bytes INTEGER") } catch (e) {}
  try { db.run("ALTER TABLE uploads_log ADD COLUMN file_size INTEGER") } catch (e) {}
  try { db.run("ALTER TABLE uploads_log ADD COLUMN uploaded_at TEXT") } catch (e) {}
  try { db.run("ALTER TABLE uploads_log ADD COLUMN status TEXT DEFAULT 'pending_review'") } catch (e) {}

  try { db.run("CREATE INDEX IF NOT EXISTS idx_uploads_log_order_id ON uploads_log(order_id)") } catch (e) {}

  db.run(`
    CREATE TABLE IF NOT EXISTS admin_audit_logs (
      id TEXT PRIMARY KEY,
      admin_id TEXT NOT NULL,
      admin_email TEXT NOT NULL,
      action TEXT NOT NULL,
      order_id TEXT,
      target_order_id TEXT,
      target_workspace_url TEXT,
      fallback_used INTEGER DEFAULT 0,
      original_category TEXT,
      details TEXT,
      ip_address TEXT,
      timestamp DATETIME DEFAULT CURRENT_TIMESTAMP
    )`)

  // Safe migrations for admin_audit_logs table
  try { db.run("ALTER TABLE admin_audit_logs ADD COLUMN target_order_id TEXT") } catch (e) {}
  try { db.run("ALTER TABLE admin_audit_logs ADD COLUMN target_workspace_url TEXT") } catch (e) {}
  try { db.run("ALTER TABLE admin_audit_logs ADD COLUMN fallback_used INTEGER DEFAULT 0") } catch (e) {}
  try { db.run("ALTER TABLE admin_audit_logs ADD COLUMN original_category TEXT") } catch (e) {}

  db.run(`
    CREATE TABLE IF NOT EXISTS edit_recipes (
      id TEXT PRIMARY KEY,
      photo_id TEXT NOT NULL,
      order_id TEXT NOT NULL,
      recipe_json TEXT NOT NULL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      UNIQUE(photo_id, order_id)
    )`)

  db.run(`
    CREATE TABLE IF NOT EXISTS custom_presets (
      id TEXT PRIMARY KEY,
      studio_id TEXT NOT NULL,
      name TEXT NOT NULL,
      recipe_fields TEXT NOT NULL,
      is_default INTEGER DEFAULT 0,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )`)

  try { db.run("CREATE INDEX IF NOT EXISTS idx_edit_recipes_order ON edit_recipes(order_id)") } catch (e) {}
  try { db.run("CREATE INDEX IF NOT EXISTS idx_custom_presets_studio ON custom_presets(studio_id)") } catch (e) {}

  saveDb()
  console.log('✅ DB ready & migrated at', DB_PATH)

  // Auto-seed owner account (yaatric@gmail.com / Yaatric@yaatric) on every startup
  try {
    const bcrypt = require('bcryptjs')
    const email = 'yaatric@gmail.com'
    const altEmail = 'yaatric@gamil.com'
    const password = 'Yaatric@yaatric'
    const pin = '7890'
    const passwordHash = await bcrypt.hash(password, 10)
    const pinHash = await bcrypt.hash(pin, 10)

    // Seed primary owner account
    const stmt = db.prepare('SELECT id FROM users WHERE LOWER(email) = LOWER(?)')
    stmt.bind([email])
    const exists = stmt.step()
    stmt.free()

    if (exists) {
      db.run(
        `UPDATE users SET password = ?, role = 'owner', pin_hash = ?, status = 'active' WHERE LOWER(email) = LOWER(?)`,
        [passwordHash, pinHash, email]
      )
    } else {
      const ownerId = `owner_${Date.now()}_${uuid().slice(0, 6)}`
      db.run(
        `INSERT INTO users (id, name, email, password, role, pin_hash, status)
         VALUES (?, 'Yaatric Owner', ?, ?, 'owner', ?, 'active')`,
        [ownerId, email, passwordHash, pinHash]
      )
    }

    // Also seed typo alias (yaatric@gamil.com) to prevent login locks
    const stmtAlt = db.prepare('SELECT id FROM users WHERE LOWER(email) = LOWER(?)')
    stmtAlt.bind([altEmail])
    const existsAlt = stmtAlt.step()
    stmtAlt.free()

    if (existsAlt) {
      db.run(
        `UPDATE users SET password = ?, role = 'owner', pin_hash = ?, status = 'active' WHERE LOWER(email) = LOWER(?)`,
        [passwordHash, pinHash, altEmail]
      )
    } else {
      const altOwnerId = `owner_alt_${Date.now()}_${uuid().slice(0, 6)}`
      db.run(
        `INSERT INTO users (id, name, email, password, role, pin_hash, status)
         VALUES (?, 'Yaatric Owner (Alias)', ?, ?, 'owner', ?, 'active')`,
        [altOwnerId, altEmail, passwordHash, pinHash]
      )
    }

    saveDb()
    console.log('🎉 Owner admin accounts (yaatric@gmail.com & yaatric@gamil.com) auto-seeded & verified!')
  } catch (err) {
    console.error('Owner account auto-seed notice:', err.message)
  }

  return db
}

function saveDb() {
  if (!db) return
  const data = db.export()
  fs.writeFileSync(DB_PATH, Buffer.from(data))
}

// Save DB every 30 seconds
setInterval(saveDb, 30000)
process.on('exit', saveDb)

module.exports = { getDb, saveDb }
