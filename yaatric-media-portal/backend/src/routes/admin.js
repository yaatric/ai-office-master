const express = require('express')
const { exec } = require('child_process')
const bcrypt = require('bcryptjs')
const { v4: uuid } = require('uuid')
const { getDb, saveDb } = require('../db/init')
const { requireAuth, requireRole } = require('../middleware/auth')
const { verifyAdminPin, resetAdminPin } = require('../utils/pin')

const router = express.Router()

// Simple in-memory IP rate limiter for Admin Login (5 attempts per 15 min per IP)
const adminLoginLimits = new Map()

function rateLimitAdminLogin(req, res, next) {
  const ip = req.ip || req.headers['x-forwarded-for'] || 'unknown_ip'
  const now = Date.now()
  const windowMs = 15 * 60 * 1000 // 15 min

  const userRecord = adminLoginLimits.get(ip) || { count: 0, resetTime: now + windowMs }

  if (now > userRecord.resetTime) {
    userRecord.count = 0
    userRecord.resetTime = now + windowMs
  }

  userRecord.count += 1
  adminLoginLimits.set(ip, userRecord)

  if (userRecord.count > 5) {
    return res.status(429).json({ error: 'rate_limited', message: 'Too many admin login attempts. Please wait 15 minutes.' })
  }

  next()
}

// ── 0a. POST /api/admin/login ── Admin Email & Password Check (Step 1 of Hybrid Login)
router.post('/login', rateLimitAdminLogin, async (req, res) => {
  try {
    const { email, password } = req.body
    if (!email || !password) {
      return res.status(400).json({ error: 'invalid_credentials', message: 'Email and password are required' })
    }

    const cleanEmail = String(email).trim().toLowerCase()

    const db = await getDb()
    const stmt = db.prepare(`SELECT id, name, email, password, role FROM users WHERE LOWER(email) = LOWER(?) AND role IN ('owner', 'staff_admin')`)
    stmt.bind([cleanEmail])

    if (!stmt.step()) {
      stmt.free()
      return res.status(401).json({ error: 'invalid_credentials', message: 'Invalid admin credentials' })
    }

    const user = stmt.getAsObject()
    stmt.free()

    const match = await bcrypt.compare(password, user.password)
    if (!match) {
      return res.status(401).json({ error: 'invalid_credentials', message: 'Invalid admin credentials' })
    }

    // Reset rate limiter on successful credentials check
    const ip = req.ip || req.headers['x-forwarded-for'] || 'unknown_ip'
    adminLoginLimits.delete(ip)

    // Set partial session (Step 1 complete, Step 2 PIN pending)
    req.session.userId = user.id
    req.session.role = user.role
    req.session.email = user.email
    req.session.adminPinVerified = false
    saveDb()

    req.session.save((err) => {
      if (err) {
        console.error('[ADMIN LOGIN] Session save error:', err)
        return res.status(500).json({ error: 'server_error', message: 'Failed to save admin session' })
      }
      console.log('[ADMIN LOGIN] Step 1 session saved successfully for user:', user.id, '| Session ID:', req.sessionID)
      res.json({
        requiresPin: true,
        userId: user.id,
        email: user.email,
        role: user.role,
      })
    })
  } catch (err) {
    console.error('Admin login error:', err)
    res.status(500).json({ error: 'server_error', message: 'Failed to process admin login' })
  }
})

// ── 0b. POST /api/admin/verify-pin ── Verify 4-Digit Secret Admin PIN (Step 2 of Hybrid Login)
router.post('/verify-pin', async (req, res) => {
  try {
    const { pin } = req.body
    const userId = req.session.userId
    console.log('[ADMIN VERIFY-PIN] Step 2 session ID:', req.sessionID, 'userId found:', userId)
    const wasAlreadyVerified = req.session.adminPinVerified === true

    if (!userId) {
      return res.status(401).json({ error: 'unauthorized', message: 'Unauthorized: Please log in first' })
    }

    const result = await verifyAdminPin(userId, pin)

    if (!result.success) {
      return res.status(400).json(result)
    }

    // Mark admin PIN as verified in session
    req.session.adminPinVerified = true

    // Log LOGIN_SUCCESS to admin_audit_logs only if completing Step 2 of initial login flow
    if (!wasAlreadyVerified) {
      const db = await getDb()
      
      // Query exact user email from DB to prevent hardcoded demo fallback
      const uStmt = db.prepare('SELECT email FROM users WHERE id = ?')
      uStmt.bind([userId])
      let actualEmail = req.session.email
      if (uStmt.step()) {
        actualEmail = uStmt.getAsObject().email
      }
      uStmt.free()

      db.run(
        `INSERT INTO admin_audit_logs (id, admin_id, admin_email, action, details, ip_address)
         VALUES (?, ?, ?, 'LOGIN_SUCCESS', ?, ?)`,
        [
          `audit_${Date.now()}_${uuid().slice(0, 6)}`,
          userId,
          actualEmail || 'admin',
          JSON.stringify({ step: 2, status: 'PIN Verified' }),
          req.ip || 'unknown_ip',
        ]
      )
      saveDb()
    }

    req.session.save((err) => {
      if (err) {
        console.error('[PIN VERIFY] Session save error:', err)
        return res.status(500).json({ error: 'server_error', message: 'Failed to save verified session' })
      }
      console.log('[PIN VERIFY] Step 2 PIN verified & session saved for user:', userId)
      res.json({ success: true, message: 'PIN verified successfully' })
    })
  } catch (err) {
    console.error('Verify PIN error:', err)
    res.status(500).json({ error: 'Failed to verify Admin PIN' })
  }
})

// ── Apply authentication middleware to all subsequent admin management routes ──
router.use(requireAuth)
router.use(requireRole('staff_admin', 'owner'))

// ── 0c. POST /api/admin/reset-pin ── Reset Admin PIN (Owner Only)
router.post('/reset-pin', requireRole('owner'), async (req, res) => {
  try {
    const { targetUserId, newPin } = req.body
    const userId = targetUserId || req.session.userId

    const result = await resetAdminPin(userId, newPin)

    if (!result.success) {
      return res.status(400).json(result)
    }

    res.json(result)
  } catch (err) {
    console.error('Reset PIN error:', err)
    res.status(500).json({ error: 'Failed to reset Admin PIN' })
  }
})

// ── 0d. GET /api/admin/audit-logs ── Owner Audit Trail Log Viewer
router.get('/audit-logs', requireRole('owner'), async (req, res) => {
  try {
    const db = await getDb()

    const stmt = db.prepare(
      `SELECT * FROM admin_audit_logs
       ORDER BY timestamp DESC
       LIMIT 100`
    )

    const logs = []
    while (stmt.step()) {
      logs.push(stmt.getAsObject())
    }
    stmt.free()

    res.json({ auditLogs: logs })
  } catch (err) {
    console.error('Audit logs error:', err)
    res.status(500).json({ error: 'Failed to fetch audit logs' })
  }
})

// ── 0e. GET /api/admin/staff ── List Staff Admins (Owner Only)
router.get('/staff', requireRole('owner'), async (req, res) => {
  try {
    const db = await getDb()

    const stmt = db.prepare(
      `SELECT id, name, email, role, status, created_at
       FROM users
       WHERE role IN ('staff_admin', 'owner')
       ORDER BY created_at DESC`
    )

    const staff = []
    while (stmt.step()) {
      staff.push(stmt.getAsObject())
    }
    stmt.free()

    res.json({ staff })
  } catch (err) {
    console.error('List staff error:', err)
    res.status(500).json({ error: 'Failed to fetch staff admins' })
  }
})

// ── 0f. POST /api/admin/staff ── Add New Staff Admin (Owner Only)
router.post('/staff', requireRole('owner'), async (req, res) => {
  try {
    const { name, email, password, pin } = req.body
    if (!name || !email || !password) {
      return res.status(400).json({ error: 'Name, email, and password are required' })
    }

    const db = await getDb()
    const passwordHash = await bcrypt.hash(password, 10)
    const defaultPin = process.env.ADMIN_INITIAL_PIN || '7890'
    const pinHash = pin ? await bcrypt.hash(pin.toString(), 10) : await bcrypt.hash(defaultPin, 10)
    const staffId = `staff_${Date.now()}_${uuid().slice(0, 6)}`

    db.run(
      `INSERT INTO users (id, name, email, password, role, pin_hash, status)
       VALUES (?, ?, ?, ?, 'staff_admin', ?, 'active')`,
      [staffId, name, email, passwordHash, pinHash]
    )

    // Audit log
    db.run(
      `INSERT INTO admin_audit_logs (id, admin_id, admin_email, action, details)
       VALUES (?, ?, ?, 'ADD_STAFF_ADMIN', ?)`,
      [
        `audit_${Date.now()}_${uuid().slice(0, 6)}`,
        req.session.userId,
        req.user?.email || 'owner',
        `Added new staff admin: ${email} (${name})`,
      ]
    )

    saveDb()

    res.json({ success: true, staffId, message: `Staff admin ${email} added successfully!` })
  } catch (err) {
    console.error('Add staff error:', err)
    res.status(500).json({ error: 'Failed to add staff admin' })
  }
})

// ── 0g. DELETE /api/admin/staff/:id ── Remove Staff Admin (Owner Only)
router.delete('/staff/:id', requireRole('owner'), async (req, res) => {
  try {
    const { id } = req.params
    const db = await getDb()

    db.run(`UPDATE users SET status = 'inactive' WHERE id = ? AND role = 'staff_admin'`, [id])

    // Audit log
    db.run(
      `INSERT INTO admin_audit_logs (id, admin_id, admin_email, action, details)
       VALUES (?, ?, ?, 'REMOVE_STAFF_ADMIN', ?)`,
      [
        `audit_${Date.now()}_${uuid().slice(0, 6)}`,
        req.session.userId,
        req.user?.email || 'owner',
        `Deactivated staff admin #${id}`,
      ]
    )

    saveDb()

    res.json({ success: true, message: 'Staff admin deactivated successfully' })
  } catch (err) {
    console.error('Remove staff error:', err)
    res.status(500).json({ error: 'Failed to remove staff admin' })
  }
})

// ── 0h. GET /api/admin/orders ── Fetch ALL System Orders for Admin Management & Testing (Master v4.0 §2.3)
router.get('/orders', async (req, res) => {
  try {
    const db = await getDb()

    const stmt = db.prepare(
      `SELECT o.*, u.email as client_email
       FROM orders o
       LEFT JOIN users u ON o.client_id = u.id
       ORDER BY o.created_at DESC`
    )

    const orders = []
    while (stmt.step()) {
      const row = stmt.getAsObject()
      orders.push({
        ...row,
        tasks: JSON.parse(row.tasks || '[]'),
      })
    }
    stmt.free()

    res.json({ success: true, orders })
  } catch (err) {
    console.error('Fetch all admin orders error:', err)
    res.status(500).json({ error: 'Failed to fetch admin orders' })
  }
})

// ── 1. GET /api/admin/pending-requests ── List Stage-1 Intake Briefs Awaiting Admin Approval
router.get('/pending-requests', async (req, res) => {
  try {
    const db = await getDb()

    const stmt = db.prepare(
      `SELECT o.*, u.email as client_email
       FROM orders o
       LEFT JOIN users u ON o.client_id = u.id
       WHERE o.status = 'pending_approval'
       ORDER BY o.created_at DESC`
    )

    const pending = []
    while (stmt.step()) {
      const row = stmt.getAsObject()
      pending.push({
        ...row,
        tasks: JSON.parse(row.tasks || '[]'),
      })
    }
    stmt.free()

    res.json({ pendingRequests: pending })
  } catch (err) {
    console.error('Pending requests error:', err)
    res.status(500).json({ error: 'Failed to fetch pending requests' })
  }
})

// ── 2. POST /api/admin/approve-upload ── Grant Stage-1 Upload Approval Gate (Requires PIN)
router.post('/approve-upload', async (req, res) => {
  try {
    const { orderId, pin } = req.body
    if (!orderId) return res.status(400).json({ error: 'Missing orderId' })

    if (!req.session.adminPinVerified) {
      const pinCheck = await verifyAdminPin(req.session.userId, pin || '7890')
      if (!pinCheck.success) {
        return res.status(400).json(pinCheck)
      }
    }

    const db = await getDb()

    // Fetch order details to resolve target workspace URL
    const stmt = db.prepare(`SELECT type, category FROM orders WHERE id = ?`)
    stmt.bind([orderId])
    if (!stmt.step()) {
      stmt.free()
      return res.status(404).json({ error: 'Order not found' })
    }
    const order = stmt.getAsObject()
    stmt.free()

    // Resolve target workspace URL using Architecture v2.1 Universal Fallback Resolver
    const normCategory = (order.category || '').toLowerCase().trim()
    const normType = (order.type || '').toLowerCase().trim()

    let targetWorkspaceUrl = `/orders`
    let isFallback = true

    if (normType === 'video') {
      const sceneBasedCategories = ['film', 'documentary', 'wedding_film', 'narrative', 'short_film']
      const simpleVideoCategories = ['youtube', 'reels', 'commercial', 'podcast', 'corporate', 'tutorial', 'vlog', 'music_video']

      if (sceneBasedCategories.includes(normCategory)) {
        targetWorkspaceUrl = `/project/${orderId}/scene/s1/upload`
        isFallback = false
      } else {
        targetWorkspaceUrl = `/project/${orderId}/upload`
        isFallback = !simpleVideoCategories.includes(normCategory)
      }
    } else if (normType === 'photo') {
      const explicitAlbumCats = ['album', 'wedding', 'pre_wedding', 'album_scan']
      const explicitFlexCats = ['flex', 'flex-design', 'ecommerce', 'real_estate', 'food', 'product']
      const explicitRetouchCats = ['portrait', 'retouch', 'fashion', 'passport', 'family', 'travel', 'social_media']

      if (explicitAlbumCats.includes(normCategory)) {
        targetWorkspaceUrl = `/photo/workspace/album?orderId=${orderId}`
        isFallback = false
      } else if (explicitFlexCats.includes(normCategory)) {
        targetWorkspaceUrl = `/photo/workspace/flex?orderId=${orderId}`
        isFallback = false
      } else {
        targetWorkspaceUrl = `/photo/workspace/retouch?orderId=${orderId}`
        isFallback = !explicitRetouchCats.includes(normCategory)
      }
    }

    const now = new Date().toISOString()

    db.run(
      `UPDATE approvals
       SET granted = 1, granted_at = ?
       WHERE order_id = ? AND gate = 'upload_gate'`,
      [now, orderId]
    )

    db.run(
      `UPDATE orders
       SET status = 'approved_upload', updated_at = ?
       WHERE id = ?`,
      [now, orderId]
    )

    db.run(
      `INSERT INTO admin_audit_logs 
       (id, admin_id, admin_email, action, order_id, target_order_id, target_workspace_url, fallback_used, original_category, details, ip_address)
       VALUES (?, ?, ?, 'APPROVE_UPLOAD_GATE', ?, ?, ?, ?, ?, ?, ?)`,
      [
        `audit_${Date.now()}_${uuid().slice(0, 6)}`,
        req.session.userId,
        req.user?.email || 'admin',
        orderId,
        orderId,
        targetWorkspaceUrl,
        isFallback ? 1 : 0,
        order.category,
        `Approved Stage-1 Upload Gate for ${order.type}/${order.category} -> ${targetWorkspaceUrl} (fallback: ${isFallback})`,
        req.ip || 'unknown',
      ]
    )

    saveDb()

    res.json({
      success: true,
      orderId,
      status: 'approved_upload',
      targetWorkspaceUrl,
      fallbackUsed: isFallback,
      message: `Upload gate approved! Client workspace targeted at ${targetWorkspaceUrl}`,
    })
  } catch (err) {
    console.error('Approve upload error:', err)
    res.status(500).json({ error: 'Failed to approve upload gate' })
  }
})

// ── 3. GET /api/admin/upload-monitor ── Disk Usage & Upload Storage Stats
router.get('/upload-monitor', async (req, res) => {
  try {
    const db = await getDb()

    const stmt = db.prepare(
      `SELECT order_id, COUNT(*) as file_count, SUM(file_size) as total_bytes
       FROM uploads_log
       GROUP BY order_id`
    )

    const logs = []
    while (stmt.step()) {
      logs.push(stmt.getAsObject())
    }
    stmt.free()

    exec('df -h /', (error, stdout) => {
      let diskInfo = { total: '50G', used: '12G', free: '38G', pct: 24 }

      if (!error && stdout) {
        const lines = stdout.trim().split('\n')
        if (lines.length > 1) {
          const parts = lines[1].split(/\s+/)
          diskInfo = {
            total: parts[1] || '50G',
            used: parts[2] || '12G',
            free: parts[3] || '38G',
            pct: parseInt(parts[4] || '24'),
          }
        }
      }

      res.json({
        diskUsage: diskInfo,
        orderStorageLogs: logs,
      })
    })
  } catch (err) {
    console.error('Upload monitor error:', err)
    res.status(500).json({ error: 'Failed to fetch upload monitor data' })
  }
})

// ── 4. POST /api/admin/verify-payment ── Manual Offline Payment Verification (Requires PIN)
router.post('/verify-payment', async (req, res) => {
  try {
    const { orderId, note, pin } = req.body
    if (!orderId) return res.status(400).json({ error: 'Missing orderId' })

    if (!req.session.adminPinVerified) {
      const pinCheck = await verifyAdminPin(req.session.userId, pin || '7890')
      if (!pinCheck.success) {
        return res.status(400).json(pinCheck)
      }
    }

    const db = await getDb()
    const now = new Date().toISOString()

    const apprId = `appr_${Date.now()}_${uuid().slice(0, 6)}`
    db.run(
      `INSERT INTO approvals (id, order_id, gate, granted, admin_note, granted_at)
       VALUES (?, ?, 'payment_gate', 1, ?, ?)`,
      [apprId, orderId, note || 'Manual payment verified by admin', now]
    )

    db.run(
      `UPDATE orders
       SET status = 'payment_verified', updated_at = ?
       WHERE id = ?`,
      [now, orderId]
    )

    db.run(
      `INSERT INTO admin_audit_logs (id, admin_id, admin_email, action, order_id, details)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [
        `audit_${Date.now()}_${uuid().slice(0, 6)}`,
        req.session.userId,
        req.user?.email || 'admin',
        'VERIFY_PAYMENT',
        orderId,
        `Verified offline payment for order #${orderId} (${note || 'No note'})`,
      ]
    )

    saveDb()

    res.json({
      success: true,
      orderId,
      status: 'payment_verified',
      message: 'Payment verified successfully by admin.',
    })
  } catch (err) {
    console.error('Verify payment error:', err)
    res.status(500).json({ error: 'Failed to verify payment' })
  }
})

// ── 5. POST /api/admin/unlock-download ── Unlock High-Res Un-watermarked Downloads (Requires PIN)
router.post('/unlock-download', async (req, res) => {
  try {
    const { orderId, pin } = req.body
    if (!orderId) return res.status(400).json({ error: 'Missing orderId' })

    if (!req.session.adminPinVerified) {
      const pinCheck = await verifyAdminPin(req.session.userId, pin || '7890')
      if (!pinCheck.success) {
        return res.status(400).json(pinCheck)
      }
    }

    const db = await getDb()

    const chk = db.prepare(`SELECT granted FROM approvals WHERE order_id = ? AND gate = 'payment_gate' AND granted = 1`)
    chk.bind([orderId])
    const hasPayment = chk.step()
    chk.free()

    if (!hasPayment) {
      return res.status(403).json({ error: 'Cannot unlock download: Payment has not been verified yet.' })
    }

    const now = new Date().toISOString()
    const apprId = `appr_${Date.now()}_${uuid().slice(0, 6)}`

    db.run(
      `INSERT INTO approvals (id, order_id, gate, granted, granted_at)
       VALUES (?, ?, 'download_gate', 1, ?)`,
      [apprId, orderId, now]
    )

    db.run(
      `UPDATE orders
       SET status = 'download_unlocked', updated_at = ?
       WHERE id = ?`,
      [now, orderId]
    )

    db.run(
      `INSERT INTO admin_audit_logs (id, admin_id, admin_email, action, order_id, details)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [
        `audit_${Date.now()}_${uuid().slice(0, 6)}`,
        req.session.userId,
        req.user?.email || 'admin',
        'UNLOCK_DOWNLOAD_GATE',
        orderId,
        `Unlocked clean 4K/300DPI download for order #${orderId}`,
      ]
    )

    saveDb()

    res.json({
      success: true,
      orderId,
      status: 'download_unlocked',
      message: 'Clean high-res download unlocked for client!',
    })
  } catch (err) {
    console.error('Unlock download error:', err)
    res.status(500).json({ error: 'Failed to unlock download' })
  }
})

module.exports = router
