const express = require('express')
const path = require('path')
const fs = require('fs')
const multer = require('multer')
const { v4: uuid } = require('uuid')
const { getDb, saveDb } = require('../db/init')
const { requireAuth } = require('../middleware/auth')

const router = express.Router()

// Multer Disk Storage Configuration
const UPLOADS_DIR = path.join(__dirname, '../../uploads')
fs.mkdirSync(UPLOADS_DIR, { recursive: true })

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const orderId = req.body.orderId || 'general'
    const orderDir = path.join(UPLOADS_DIR, orderId)
    fs.mkdirSync(orderDir, { recursive: true })
    cb(null, orderDir)
  },
  filename: (req, file, cb) => {
    const sanitized = file.originalname.replace(/[^a-zA-Z0-9._-]/g, '_')
    cb(null, `${Date.now()}_${sanitized}`)
  },
})

// Configure Multer Upload Limit (Max 4GB for video files)
const upload = multer({
  storage,
  limits: { fileSize: 4 * 1024 * 1024 * 1024 }, // 4 GB max limit
})

// Allowed MIME types per Architecture v3.0 Section 4.3
const ALLOWED_MIMES = {
  video: ['video/mp4', 'video/quicktime', 'video/x-matroska', 'video/x-msvideo', 'video/avi', 'video/webm'],
  photo: [
    'image/jpeg',
    'image/jpg',
    'image/png',
    'image/x-raw',
    'image/x-canon-cr2',
    'image/x-nikon-nef',
    'image/tiff',
    'application/octet-stream',
  ],
}

// ── 1. GET /api/orders/my-orders ── Fetch database orders for current authenticated client session
router.get('/my-orders', requireAuth, async (req, res) => {
  try {
    const userId = req.session.userId
    const db = await getDb()

    const stmt = db.prepare(
      `SELECT id, type, category, duration_tier, quantity, estimated_price, included_revisions, tasks, proxy_note, status, revision_count, max_revisions, created_at, updated_at
       FROM orders
       WHERE client_id = ?
       ORDER BY created_at DESC`
    )
    stmt.bind([userId])

    const orders = []
    while (stmt.step()) {
      const row = stmt.getAsObject()
      orders.push({
        ...row,
        tasks: JSON.parse(row.tasks || '[]'),
      })
    }
    stmt.free()

    res.json(orders)
  } catch (err) {
    console.error('Fetch my-orders error:', err)
    res.status(500).json({ error: 'Failed to fetch client orders' })
  }
})

// ── 2. GET /api/orders/verify-access?orderId=... ── Workspace Access Guard
router.get('/verify-access', requireAuth, async (req, res) => {
  try {
    const { orderId } = req.query
    if (!orderId) return res.status(400).json({ ok: false, reason: 'missing_order_id' })

    const userId = req.session.userId
    const db = await getDb()

    const stmt = db.prepare(`SELECT * FROM orders WHERE id = ?`)
    stmt.bind([orderId])

    if (!stmt.step()) {
      stmt.free()
      return res.status(404).json({ ok: false, reason: 'not_found' })
    }

    const order = stmt.getAsObject()
    stmt.free()

    // Safely query latest uploaded file path
    let uploaded_file_path = null
    try {
      const upStmt = db.prepare(
        `SELECT stored_path FROM uploads_log WHERE order_id = ? ORDER BY uploaded_at DESC LIMIT 1`
      )
      upStmt.bind([orderId])
      if (upStmt.step()) {
        uploaded_file_path = upStmt.getAsObject().stored_path
      }
      upStmt.free()
    } catch (e) {
      console.error('Fetch uploaded_file_path error:', e)
    }

    order.uploaded_file_path = uploaded_file_path

    const isOwnerOrAdmin = req.session.role === 'owner' || req.session.role === 'staff_admin'

    if (order.client_id !== userId && !isOwnerOrAdmin) {
      return res.status(403).json({ ok: false, reason: 'forbidden' })
    }

    const allowedStatuses = ['approved_upload', 'file_uploaded', 'processing', 'payment_verified', 'download_unlocked']
    if (!allowedStatuses.includes(order.status)) {
      return res.status(409).json({ ok: false, reason: 'not_ready' })
    }

    res.json({ ok: true, order })
  } catch (err) {
    console.error('Verify access error:', err)
    res.status(500).json({ ok: false, reason: 'server_error' })
  }
})

// ── 3. POST /api/orders/upload ── Raw File Upload Endpoint (Architecture v3.0 Section 3.2 & 4.3)
router.post('/upload', requireAuth, upload.single('file'), async (req, res) => {
  try {
    const { orderId } = req.body
    const file = req.file

    if (!orderId || !file) {
      return res.status(400).json({ error: 'Missing orderId or file' })
    }

    const userId = req.session.userId
    const db = await getDb()

    // 1. Verify Order Ownership & Status
    const stmt = db.prepare(`SELECT client_id, type, category, status FROM orders WHERE id = ?`)
    stmt.bind([orderId])

    if (!stmt.step()) {
      stmt.free()
      if (req.file?.path && fs.existsSync(req.file.path)) fs.unlinkSync(req.file.path)
      return res.status(404).json({ error: 'not_found', message: 'Order not found' })
    }

    const order = stmt.getAsObject()
    stmt.free()

    const isOwnerOrAdmin = req.session.role === 'owner' || req.session.role === 'staff_admin'
    if (order.client_id !== userId && !isOwnerOrAdmin) {
      if (req.file?.path && fs.existsSync(req.file.path)) fs.unlinkSync(req.file.path)
      return res.status(403).json({ error: 'forbidden', message: 'Order does not belong to user' })
    }

    const allowedStatuses = ['approved_upload', 'file_uploaded']
    if (!allowedStatuses.includes(order.status)) {
      if (req.file?.path && fs.existsSync(req.file.path)) fs.unlinkSync(req.file.path)
      return res.status(409).json({ error: 'not_ready', message: 'Order is not approved for upload' })
    }

    // 2. Validate File Type (Universal Photo & Video Acceptor)
    const isVideo = order.type === 'video'
    const isImage = order.type === 'photo'

    const isImageMimeOrExt =
      file.mimetype.startsWith('image/') ||
      file.mimetype === 'application/octet-stream' ||
      /\.(jpg|jpeg|png|webp|heic|heif|raw|cr2|cr3|nef|arw|dng|raf|rw2|orf|tif|tiff|bmp|svg)$/i.test(file.originalname)

    const isVideoMimeOrExt =
      file.mimetype.startsWith('video/') ||
      file.mimetype === 'application/octet-stream' ||
      /\.(mp4|mov|mkv|avi|webm|flv|wmv|m4v)$/i.test(file.originalname)

    if (isImage && !isImageMimeOrExt) {
      if (req.file?.path && fs.existsSync(req.file.path)) fs.unlinkSync(req.file.path)
      return res.status(400).json({ error: 'invalid_file_type', message: 'Invalid photo file format' })
    }

    if (isVideo && !isVideoMimeOrExt) {
      if (req.file?.path && fs.existsSync(req.file.path)) fs.unlinkSync(req.file.path)
      return res.status(400).json({ error: 'invalid_file_type', message: 'Invalid video file format' })
    }

    // 3. Validate File Size: 100 MB max for photos, 4 GB max for videos
    const maxMb = isVideo ? 4096 : 100
    const maxBytes = maxMb * 1024 * 1024

    if (file.size > maxBytes) {
      if (req.file?.path && fs.existsSync(req.file.path)) fs.unlinkSync(req.file.path)
      return res.status(413).json({ error: 'file_too_large', message: `File exceeds maximum allowed size of ${maxMb} MB` })
    }

    // 4. Save Record to uploads_log & Update Order Status
    const uploadId = `upl_${Date.now()}_${uuid().slice(0, 6)}`
    const relativePath = `/uploads/${orderId}/${path.basename(file.path)}`
    const now = new Date().toISOString()

    db.run(
      `INSERT INTO uploads_log (id, order_id, client_user_id, filename, original_name, stored_path, mime_type, size_bytes, file_size, uploaded_at, status)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'pending_review')`,
      [uploadId, orderId, userId, file.originalname, file.originalname, relativePath, file.mimetype, file.size, file.size, now]
    )

    db.run(
      `UPDATE orders SET status = 'file_uploaded', updated_at = ? WHERE id = ?`,
      [now, orderId]
    )

    saveDb()

    // Asynchronously notify n8n free AI workflow if configured
    if (process.env.N8N_AI_WEBHOOK_URL) {
      fetch(process.env.N8N_AI_WEBHOOK_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          event: 'raw_file_uploaded',
          orderId,
          uploadId,
          filePath: relativePath,
          mimeType: file.mimetype,
          sizeBytes: file.size,
          timestamp: now,
        }),
      }).catch((e) => console.error('n8n AI Webhook notice:', e.message))
    }

    // Trigger self-hosted rembg AI background cutout generation via cutoutService (Locked Spec v4.4)
    let cutoutRelativePath = null
    let cutoutStatus = 'not-started'

    if (isImage) {
      const { generateCutout } = require('../services/cutoutService')
      const baseFilename = path.basename(file.path, path.extname(file.path))
      const outputDir = path.dirname(file.path)

      const result = await generateCutout(file.path, outputDir, baseFilename)
      cutoutRelativePath = result.cutoutPath
      cutoutStatus = result.cutoutStatus
    }

    // Trigger Async RAW Preview Extraction (Locked Spec v4.4 Part 3)
    let rawPreviewStatus = null
    let rawPreviewUrl = null
    let rawPreviewError = null

    const isRawFile = /\.(nef|cr2|cr3|arw|raf|orf|rw2|dng|pef|srw)$/i.test(file.originalname)

    if (isRawFile) {
      rawPreviewStatus = 'pending'

      // Update Order row with pending status
      db.run(
        `UPDATE orders SET raw_preview_status = 'pending', raw_preview_error = NULL, updated_at = ? WHERE id = ?`,
        [now, orderId]
      )
      saveDb()

      // Fire-and-forget extraction call
      const { extractRawPreview } = require('../services/rawPreviewService')
      const outputDir = path.dirname(file.path)

      extractRawPreview(file.path, outputDir, orderId)
        .then((previewPath) => {
          console.log(`[RAW Preview] Extraction successful for order ${orderId}: ${previewPath}`)
          db.run(
            `UPDATE orders SET raw_preview_status = 'ready', raw_preview_url = ?, updated_at = ? WHERE id = ?`,
            [previewPath, new Date().toISOString(), orderId]
          )
          saveDb()
        })
        .catch((err) => {
          console.error(`[RAW Preview Error] Extraction failed for order ${orderId}:`, err.message)
          db.run(
            `UPDATE orders SET raw_preview_status = 'failed', raw_preview_error = ?, updated_at = ? WHERE id = ?`,
            [err.message, new Date().toISOString(), orderId]
          )
          saveDb()
        })
    }

    res.json({
      success: true,
      ok: true,
      uploadId,
      orderId,
      filePath: relativePath,
      storedPath: relativePath,
      cutoutPath: cutoutRelativePath,
      cutoutStatus,
      rawPreviewStatus,
      rawPreviewUrl,
      rawPreviewError,
      message: 'File uploaded successfully',
    })
  } catch (err) {
    console.error('Upload Error:', err)
    if (req.file?.path && fs.existsSync(req.file.path)) fs.unlinkSync(req.file.path)
    res.status(500).json({ error: 'server_error', message: err.message })
  }
})

// ── 4. GET /api/orders/:orderId/raw-preview-status ── Polling Endpoint for RAW Preview Status (Locked Spec Part 3 & 4)
router.get('/:orderId/raw-preview-status', requireAuth, async (req, res) => {
  try {
    const { orderId } = req.params
    const db = await getDb()

    const stmt = db.prepare(`SELECT raw_preview_status, raw_preview_url, raw_preview_error FROM orders WHERE id = ?`)
    stmt.bind([orderId])

    if (!stmt.step()) {
      stmt.free()
      return res.status(404).json({ success: false, error: 'Order not found' })
    }

    const row = stmt.getAsObject()
    stmt.free()

    res.json({
      success: true,
      rawPreviewStatus: row.raw_preview_status || 'not-started',
      rawPreviewUrl: row.raw_preview_url,
      rawPreviewError: row.raw_preview_error,
    })
  } catch (err) {
    console.error('Get raw-preview-status error:', err)
    res.status(500).json({ success: false, error: 'Failed to fetch raw preview status' })
  }
})

// ── 5. POST /api/orders/:orderId/retry-raw-preview ── Re-trigger RAW Preview Extraction (Locked Spec Part 4)
router.post('/:orderId/retry-raw-preview', requireAuth, async (req, res) => {
  try {
    const { orderId } = req.params
    const db = await getDb()

    // Query latest uploaded stored_path for this order
    const stmt = db.prepare(
      `SELECT stored_path, filename, original_name FROM uploads_log WHERE order_id = ? ORDER BY uploaded_at DESC LIMIT 1`
    )
    stmt.bind([orderId])

    if (!stmt.step()) {
      stmt.free()
      return res.status(404).json({ success: false, error: 'No upload log found for order' })
    }

    const uploadRecord = stmt.getAsObject()
    stmt.free()

    const relativeStoredPath = uploadRecord.stored_path
    const absoluteFilePath = path.join(__dirname, '../../', relativeStoredPath)

    if (!fs.existsSync(absoluteFilePath)) {
      return res.status(404).json({ success: false, error: 'Original uploaded RAW file not found on disk' })
    }

    const now = new Date().toISOString()
    db.run(
      `UPDATE orders SET raw_preview_status = 'pending', raw_preview_error = NULL, updated_at = ? WHERE id = ?`,
      [now, orderId]
    )
    saveDb()

    const { extractRawPreview } = require('../services/rawPreviewService')
    const outputDir = path.dirname(absoluteFilePath)

    extractRawPreview(absoluteFilePath, outputDir, orderId)
      .then((previewPath) => {
        console.log(`[RAW Preview Retry] Extraction successful for order ${orderId}: ${previewPath}`)
        db.run(
          `UPDATE orders SET raw_preview_status = 'ready', raw_preview_url = ?, updated_at = ? WHERE id = ?`,
          [previewPath, new Date().toISOString(), orderId]
        )
        saveDb()
      })
      .catch((err) => {
        console.error(`[RAW Preview Retry Error] Extraction failed for order ${orderId}:`, err.message)
        db.run(
          `UPDATE orders SET raw_preview_status = 'failed', raw_preview_error = ?, updated_at = ? WHERE id = ?`,
          [err.message, new Date().toISOString(), orderId]
        )
        saveDb()
      })

    res.json({
      success: true,
      message: 'RAW preview extraction retry initiated',
      rawPreviewStatus: 'pending',
    })
  } catch (err) {
    console.error('Retry raw-preview error:', err)
    res.status(500).json({ success: false, error: 'Failed to initiate RAW preview retry' })
  }
})

module.exports = router
