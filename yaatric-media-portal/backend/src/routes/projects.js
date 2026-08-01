const express = require('express')
const { v4: uuid } = require('uuid')
const { getDb, saveDb } = require('../db/init')

const router = express.Router()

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

// POST /api/project/create
router.post('/create', async (req, res) => {
  try {
    const { name, filmName, category, duration, price } = req.body
    const userId = req.session.userId || 'guest'
    const id = uuid()
    await q((db) => db.run(
      `INSERT INTO projects (id, user_id, name, film_name, category, duration, price) VALUES (?,?,?,?,?,?,?)`,
      [id, userId, name, filmName, category, duration, price || 0]
    ))
    res.json({ success: true, projectId: id })
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

// GET /api/project/list
router.get('/list', async (req, res) => {
  try {
    const userId = req.session.userId || 'guest'
    const result = await q((db) => db.exec(`SELECT * FROM projects WHERE user_id='${userId}' ORDER BY updated_at DESC`))
    res.json(rowsToObjects(result))
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

// GET /api/project/:id
router.get('/:id', async (req, res) => {
  try {
    const result = await q((db) => db.exec(`SELECT * FROM projects WHERE id='${req.params.id}'`))
    const rows = rowsToObjects(result)
    if (!rows.length) return res.status(404).json({ error: 'Project not found' })
    res.json(rows[0])
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

// POST /api/project/render (add to render queue)
router.post('/render', async (req, res) => {
  try {
    const { projectId } = req.body
    const id = uuid()
    await q((db) => db.run(
      `INSERT INTO render_jobs (id, project_id, status, started_at) VALUES (?,?,?,datetime('now'))`,
      [id, projectId, 'queued']
    ))
    // TODO: Trigger FFmpeg worker (Phase 2)
    res.json({ success: true, jobId: id, status: 'queued' })
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

// GET /api/project/:id/status
router.get('/:id/status', async (req, res) => {
  try {
    const result = await q((db) => db.exec(
      `SELECT * FROM render_jobs WHERE project_id='${req.params.id}' ORDER BY rowid DESC LIMIT 1`
    ))
    const rows = rowsToObjects(result)
    res.json(rows.length ? rows[0] : { status: 'not_started' })
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

module.exports = router
