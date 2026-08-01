const express = require('express')
const bcrypt = require('bcryptjs')
const { v4: uuid } = require('uuid')
const { getDb, saveDb } = require('../db/init')

const router = express.Router()

// Simple in-memory IP rate limiter for auth (10 attempts per hour per IP)
const authIpLimits = new Map()

function rateLimitAuth(req, res, next) {
  const ip = req.ip || req.headers['x-forwarded-for'] || 'unknown_ip'
  const now = Date.now()
  const windowMs = 60 * 60 * 1000 // 1 hour

  const userRecord = authIpLimits.get(ip) || { count: 0, resetTime: now + windowMs }

  if (now > userRecord.resetTime) {
    userRecord.count = 0
    userRecord.resetTime = now + windowMs
  }

  userRecord.count += 1
  authIpLimits.set(ip, userRecord)

  if (userRecord.count > 10) {
    return res.status(429).json({ error: 'Too many authentication attempts. Please wait an hour before trying again.' })
  }

  next()
}

// Helper: run query and auto-save
async function q(fn) {
  const db = await getDb()
  const result = fn(db)
  saveDb()
  return result
}

// POST /api/auth/register ── Client & User Registration
router.post('/register', rateLimitAuth, async (req, res) => {
  try {
    const { name, email, password, role = 'client' } = req.body
    if (!name || !email || !password) return res.status(400).json({ error: 'All fields required (name, email, password)' })

    const cleanEmail = String(email).trim().toLowerCase()
    const cleanName = String(name).trim()

    // Ensure email uniqueness check safely (case-insensitive)
    const db = await getDb()
    const stmt = db.prepare('SELECT id FROM users WHERE LOWER(email) = LOWER(?)')
    stmt.bind([cleanEmail])

    if (stmt.step()) {
      stmt.free()
      return res.status(409).json({ error: 'This email is already registered. Please log in instead.' })
    }
    stmt.free()

    const hashed = await bcrypt.hash(password, 10)
    const id = uuid()

    // Default user role to 'client' for public registrations
    const userRole = role === 'owner' || role === 'staff_admin' ? 'client' : role

    db.run(
      `INSERT INTO users (id, name, email, password, role) VALUES (?, ?, ?, ?, ?)`,
      [id, cleanName, cleanEmail, hashed, userRole]
    )

    saveDb()

    req.session.userId = id
    req.session.role = userRole
    res.json({ success: true, userId: id, name: cleanName, email: cleanEmail, role: userRole })
  } catch (err) {
    console.error('Registration error:', err)
    res.status(500).json({ error: 'Failed to create user account' })
  }
})

// POST /api/auth/login ── User Login
router.post('/login', rateLimitAuth, async (req, res) => {
  try {
    const { email, password } = req.body
    if (!email || !password) return res.status(400).json({ error: 'Email and password required' })

    const cleanEmail = String(email).trim().toLowerCase()

    const db = await getDb()
    const stmt = db.prepare('SELECT id, name, email, password, role FROM users WHERE LOWER(email) = LOWER(?)')
    stmt.bind([cleanEmail])

    if (!stmt.step()) {
      stmt.free()
      return res.status(401).json({ error: 'Invalid email or password' })
    }

    const user = stmt.getAsObject()
    stmt.free()

    const match = await bcrypt.compare(password, user.password)
    if (!match) return res.status(401).json({ error: 'Invalid email or password' })

    req.session.userId = user.id
    req.session.role = user.role
    res.json({ success: true, userId: user.id, name: user.name, email: user.email, role: user.role })
  } catch (err) {
    console.error('Login error:', err)
    res.status(500).json({ error: 'Failed to authenticate user' })
  }
})

// POST /api/auth/logout
router.post('/logout', (req, res) => {
  if (req.session) {
    req.session.destroy(() => {
      res.json({ success: true })
    })
  } else {
    res.json({ success: true })
  }
})

// GET /api/auth/me
router.get('/me', async (req, res) => {
  if (!req.session?.userId) return res.status(401).json({ error: 'Not logged in' })
  
  try {
    const db = await getDb()
    const stmt = db.prepare('SELECT id, name, email, role FROM users WHERE id = ?')
    stmt.bind([req.session.userId])

    if (!stmt.step()) {
      stmt.free()
      return res.status(404).json({ error: 'User not found' })
    }

    const user = stmt.getAsObject()
    stmt.free()
    res.json({
      ...user,
      adminPinVerified: req.session?.adminPinVerified ?? false,
    })
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch user session' })
  }
})

module.exports = router
