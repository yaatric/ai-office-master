const express = require('express')
const { v4: uuid } = require('uuid')
const { getDb, saveDb } = require('../db/init')

const router = express.Router()

// Simple in-memory IP rate limiter (10 submissions per hour per IP)
const ipLimits = new Map()

function rateLimitByIp(req, res, next) {
  const ip = req.ip || req.headers['x-forwarded-for'] || 'unknown_ip'
  const now = Date.now()
  const windowMs = 60 * 60 * 1000 // 1 hour

  const userRecord = ipLimits.get(ip) || { count: 0, resetTime: now + windowMs }

  if (now > userRecord.resetTime) {
    userRecord.count = 0
    userRecord.resetTime = now + windowMs
  }

  userRecord.count += 1
  ipLimits.set(ip, userRecord)

  if (userRecord.count > 10) {
    return res.status(429).json({ error: 'Too many requests. Please wait an hour before submitting more briefs.' })
  }

  next()
}

// ── 1. POST /api/intake/submit ── Client Stage-1 Brief Submission with Price Estimator Data
router.post('/submit', rateLimitByIp, async (req, res) => {
  try {
    const {
      type,
      category,
      duration_tier,
      quantity,
      estimated_price,
      included_revisions,
      tasks,
      proxy_note,
      client_id,
    } = req.body

    if (!type || !category) {
      return res.status(400).json({ error: 'Missing required order fields (type, category)' })
    }

    const db = await getDb()
    const orderId = `ord_${Date.now()}_${uuid().slice(0, 6)}`
    const clientId = client_id || req.session?.userId || 'guest_user'
    const tasksJson = JSON.stringify(tasks || [])
    const qty = quantity ? parseInt(quantity) : 1
    const price = estimated_price ? parseFloat(estimated_price) : 0
    const revisions = included_revisions ? parseInt(included_revisions) : 1

    // 1. Insert order record with status='pending_approval' and pricing/duration details
    db.run(
      `INSERT INTO orders (
        id, client_id, type, category, duration_tier, quantity, estimated_price, included_revisions, tasks, proxy_note, status
       ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'pending_approval')`,
      [
        orderId,
        clientId,
        type,
        category,
        duration_tier || '',
        qty,
        price,
        revisions,
        tasksJson,
        proxy_note || '',
      ]
    )

    // 2. Initialize Stage-1 Upload Gate approval row
    const approvalId = `appr_${Date.now()}_${uuid().slice(0, 6)}`
    db.run(
      `INSERT INTO approvals (id, order_id, gate, granted)
       VALUES (?, ?, 'upload_gate', 0)`,
      [approvalId, orderId]
    )

    saveDb()

    res.json({
      success: true,
      orderId,
      status: 'pending_approval',
      estimatedPrice: price,
      message: 'Request brief submitted. Awaiting admin approval before upload unlock.',
    })
  } catch (err) {
    console.error('Intake submit error:', err)
    res.status(500).json({ error: 'Failed to submit intake brief' })
  }
})

// ── 2. GET /api/intake/status/:orderId ── Check Order & Approval Status
router.get('/status/:orderId', async (req, res) => {
  try {
    const { orderId } = req.params
    const db = await getDb()

    const orderStmt = db.prepare('SELECT * FROM orders WHERE id = ?')
    orderStmt.bind([orderId])

    if (!orderStmt.step()) {
      orderStmt.free()
      return res.status(404).json({ error: 'Order not found' })
    }

    const order = orderStmt.getAsObject()
    orderStmt.free()

    const appStmt = db.prepare('SELECT gate, granted, admin_note, granted_at FROM approvals WHERE order_id = ?')
    appStmt.bind([orderId])
    const approvals = []
    while (appStmt.step()) {
      approvals.push(appStmt.getAsObject())
    }
    appStmt.free()

    res.json({
      order: {
        ...order,
        tasks: JSON.parse(order.tasks || '[]'),
      },
      approvals,
    })
  } catch (err) {
    console.error('Intake status error:', err)
    res.status(500).json({ error: 'Failed to fetch order status' })
  }
})

// ── 3. GET /api/intake/my-orders ── List all orders for current client
router.get('/my-orders', async (req, res) => {
  try {
    const db = await getDb()
    const clientId = req.session?.userId || 'guest_user'

    const stmt = db.prepare('SELECT * FROM orders WHERE client_id = ? ORDER BY created_at DESC')
    stmt.bind([clientId])

    const orders = []
    while (stmt.step()) {
      const row = stmt.getAsObject()
      orders.push({
        ...row,
        tasks: JSON.parse(row.tasks || '[]'),
      })
    }
    stmt.free()

    res.json({ orders })
  } catch (err) {
    console.error('My orders error:', err)
    res.status(500).json({ error: 'Failed to fetch client orders' })
  }
})

module.exports = router
