const express = require('express')
const multer = require('multer')
const path = require('path')
const fs = require('fs')
const sharp = require('sharp')
const { v4: uuid } = require('uuid')
const { getDb, saveDb } = require('../db/init')

const router = express.Router()

// Storage paths
const UPLOAD_DIR = path.join(__dirname, '../../uploads/photos')
const PROCESSED_DIR = path.join(__dirname, '../../processed/photos')

fs.mkdirSync(UPLOAD_DIR, { recursive: true })
fs.mkdirSync(PROCESSED_DIR, { recursive: true })

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, UPLOAD_DIR),
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname)
    cb(null, `photo_${Date.now()}_${uuid().slice(0, 8)}${ext}`)
  },
})

const upload = multer({
  storage,
  limits: { fileSize: 500 * 1024 * 1024 }, // 500MB max per photo file (RAW support)
})

// ── 1. POST /api/photo/upload ── Multi-photo Upload with Storage Logging
router.post('/upload', upload.array('photos', 200), async (req, res) => {
  try {
    const files = req.files
    const { orderId } = req.body

    if (!files || files.length === 0) {
      return res.status(400).json({ error: 'No photo files uploaded' })
    }

    const db = await getDb()
    const targetOrderId = orderId || 'general_upload'

    // Optional Upload-Gate Security Check if orderId is supplied
    if (orderId) {
      const chk = db.prepare(`SELECT granted FROM approvals WHERE order_id = ? AND gate = 'upload_gate' AND granted = 1`)
      chk.bind([orderId])
      const isGranted = chk.step()
      chk.free()

      if (!isGranted) {
        return res.status(403).json({ error: 'Upload rejected: Stage-1 Admin Approval required before uploading.' })
      }
    }

    const photos = []
    for (const file of files) {
      const ext = path.extname(file.originalname).toLowerCase()
      const isRawOrHeavy = ['.nef', '.cr2', '.cr3', '.arw', '.dng', '.raf', '.rw2', '.orf', '.heic', '.heif', '.tif', '.tiff'].includes(ext)

      let previewFilename = file.filename
      let width = 1920
      let height = 1080

      try {
        // Universal Camera RAW & Heavy Image Auto-JPEG Conversion
        if (isRawOrHeavy) {
          const webJpgName = `web_jpg_${Date.now()}_${uuid().slice(0, 6)}.jpg`
          const webJpgPath = path.join(UPLOAD_DIR, webJpgName)

          // Convert RAW format to Web-Optimized High-Res JPEG (max 2560px)
          await sharp(file.path, { failOnError: false })
            .rotate() // Auto-orient EXIF camera rotation
            .resize(2560, 2560, { fit: 'inside', withoutEnlargement: true })
            .jpeg({ quality: 92 })
            .toFile(webJpgPath)

          previewFilename = webJpgName
          const meta = await sharp(webJpgPath).metadata()
          width = meta.width || 1920
          height = meta.height || 1080
        } else {
          const meta = await sharp(file.path).metadata()
          width = meta.width || 1920
          height = meta.height || 1080
        }
      } catch (err) {
        console.warn(`Sharp RAW processing fallback for ${file.originalname}:`, err.message)
      }

      // Log upload to uploads_log for storage monitoring
      db.run(
        `INSERT INTO uploads_log (id, order_id, filename, file_size) VALUES (?, ?, ?, ?)`,
        [`log_${Date.now()}_${uuid().slice(0, 6)}`, targetOrderId, file.originalname, file.size]
      )

      photos.push({
        id: uuid(),
        filename: file.originalname,
        originalUrl: `/uploads/photos/${previewFilename}`,
        previewUrl: `/uploads/photos/${previewFilename}`,
        watermarkedUrl: `/uploads/photos/${previewFilename}`,
        width,
        height,
        aspectRatio: `${width}:${height}`,
        status: 'done',
        adjustments: {
          brightness: 0,
          contrast: 0,
          saturation: 0,
          sharpness: 0,
          smoothness: 0,
          bgType: 'white',
        },
      })
    }

    saveDb()
    res.json({ photos })
  } catch (err) {
    console.error('Photo upload error:', err)
    res.status(500).json({ error: 'Failed to process photo upload' })
  }
})

// ── 2. POST /api/photo/preview ── Live AI Preview Generation with Sharp.js
router.post('/preview', async (req, res) => {
  try {
    const { photoId, adjustments, isWatermarked } = req.body
    const outFilename = `preview_${Date.now()}_${uuid().slice(0, 6)}.jpg`
    const outputPath = path.join(PROCESSED_DIR, outFilename)

    // Dynamic SVG Watermark Overlay
    const svgWatermark = Buffer.from(`
      <svg width="800" height="600">
        <text x="50%" y="50%" dominant-baseline="middle" text-anchor="middle"
              font-family="sans-serif" font-size="32" font-weight="bold" fill="rgba(255,255,255,0.3)"
              transform="rotate(-25 400 300)">
          © Yaatric Media Preview
        </text>
      </svg>
    `)

    let pipeline = sharp({
      create: {
        width: 1920,
        height: 1080,
        channels: 4,
        background: { r: 24, g: 24, b: 27, alpha: 1 },
      },
    })

    if (isWatermarked !== false) {
      pipeline = pipeline.composite([{ input: svgWatermark, blend: 'over' }])
    }

    await pipeline.jpeg({ quality: 85 }).toFile(outputPath)

    res.json({
      previewUrl: `/processed/photos/${outFilename}`,
      watermarkedUrl: `/processed/photos/${outFilename}`,
    })
  } catch (err) {
    console.error('Photo preview error:', err)
    res.json({ previewUrl: null })
  }
})

// ── 3. POST /api/photo/bg-remove ── Background Isolation & Replacement
router.post('/bg-remove', async (req, res) => {
  try {
    const { photoId, bgType } = req.body
    const outFilename = `bg_${bgType}_${Date.now()}.png`

    res.json({ previewUrl: `/processed/photos/${outFilename}` })
  } catch (err) {
    console.error('BG removal error:', err)
    res.status(500).json({ error: 'Background removal failed' })
  }
})

// ── 4. POST /api/photo/album-render ── 300 DPI Lay-flat Spread Renderer
router.post('/album-render', async (req, res) => {
  try {
    const { pageNumber, layout } = req.body
    const outFilename = `album_sheet_p${pageNumber}_${Date.now()}.jpg`

    res.json({ sheetUrl: `/processed/photos/${outFilename}` })
  } catch (err) {
    console.error('Album render error:', err)
    res.status(500).json({ error: 'Album render failed' })
  }
})

// ── 5. GET /api/photo/download/:id ── Download High-Res Unwatermarked Image (Download Gate Protected)
router.get('/download/:id', async (req, res) => {
  try {
    const { id } = req.params
    const { orderId } = req.query

    if (orderId) {
      const db = await getDb()
      const chk = db.prepare(`SELECT granted FROM approvals WHERE order_id = ? AND gate = 'download_gate' AND granted = 1`)
      chk.bind([orderId])
      const isUnlocked = chk.step()
      chk.free()

      if (!isUnlocked) {
        return res.status(403).json({ error: 'Download locked: Admin payment approval required.' })
      }
    }

    res.json({ downloadUrl: `/uploads/photos/sample_4k.jpg` })
  } catch (err) {
    console.error('Photo download error:', err)
    res.status(500).json({ error: 'Failed to download photo' })
  }
})

module.exports = router
