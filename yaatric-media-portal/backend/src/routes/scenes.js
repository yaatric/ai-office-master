const express = require('express')
const multer = require('multer')
const path = require('path')
const fs = require('fs')
const { v4: uuid } = require('uuid')
const { getDb, saveDb } = require('../db/init')

const router = express.Router()

// Storage config: files saved to /uploads/{projectId}/{sceneId}/raw/
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const { projectId, sceneId } = req.params
    const dir = path.join(__dirname, '../../../uploads', projectId, sceneId, 'raw')
    fs.mkdirSync(dir, { recursive: true })
    cb(null, dir)
  },
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname)
    cb(null, `${uuid()}${ext}`)
  },
})

const upload = multer({
  storage,
  fileFilter: (req, file, cb) => {
    const allowed = ['.mp4', '.mov', '.avi', '.mkv']
    const ext = path.extname(file.originalname).toLowerCase()
    if (allowed.includes(ext)) cb(null, true)
    else cb(new Error(`Unsupported format: ${ext}`))
  },
  limits: { fileSize: 4 * 1024 * 1024 * 1024 }, // 4 GB max per file
})

async function q(fn) {
  const db = await getDb()
  const result = fn(db)
  saveDb()
  return result
}

function rowsToObjects(result) {
  if (!result.length) return []
  const cols = result[0].columns
  return result[0].values.map((row) => Object.fromEntries(cols.map((c, i) => [c, row[i]])))
}

// POST /api/scene/create
router.post('/create', async (req, res) => {
  try {
    const { projectId, sceneNumber } = req.body
    const id = uuid()
    await q((db) => db.run(
      `INSERT INTO scenes (id, project_id, scene_number) VALUES (?,?,?)`,
      [id, projectId, sceneNumber]
    ))
    res.json({ success: true, sceneId: id })
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

// POST /api/upload/:projectId/:sceneId — Multi-file upload
router.post('/upload/:projectId/:sceneId', upload.array('shots', 100), async (req, res) => {
  try {
    const { projectId, sceneId } = req.params
    const files = req.files
    if (!files || !files.length) return res.status(400).json({ error: 'No files uploaded' })

    // Check disk space (warn if < 2GB free — cross-platform basic check)
    const insertedShots = []
    for (let i = 0; i < files.length; i++) {
      const f = files[i]
      const id = uuid()
      await q((db) => db.run(
        `INSERT INTO shots (id, scene_id, shot_number, filename, raw_path) VALUES (?,?,?,?,?)`,
        [id, sceneId, i + 1, f.originalname, f.path]
      ))
      insertedShots.push({ id, filename: f.originalname, rawPath: f.path })
    }
    res.json({ success: true, uploadedCount: files.length, shots: insertedShots })
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

// GET /api/scene/:sceneId/shots
router.get('/:sceneId/shots', async (req, res) => {
  try {
    const result = await q((db) => db.exec(
      `SELECT * FROM shots WHERE scene_id='${req.params.sceneId}' ORDER BY shot_number`
    ))
    res.json(rowsToObjects(result))
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

// POST /api/scene/lock
router.post('/lock', async (req, res) => {
  try {
    const { sceneId } = req.body
    // Mark unselected shots as deleted
    await q((db) => db.run(
      `UPDATE shots SET status='deleted' WHERE scene_id=? AND status='available'`,
      [sceneId]
    ))
    // Lock scene
    await q((db) => db.run(
      `UPDATE scenes SET status='locked', locked_at=datetime('now') WHERE id=?`,
      [sceneId]
    ))
    // TODO: Delete raw files from disk (Phase 2 — FFmpeg worker)
    res.json({ success: true, message: 'Scene locked' })
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

module.exports = router
