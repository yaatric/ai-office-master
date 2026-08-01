const express = require('express')
const { execFile } = require('child_process')
const path = require('path')
const fs = require('fs')
const { v4: uuid } = require('uuid')
const { getDb, saveDb } = require('../db/init')

const router = express.Router()

const UPLOADS_DIR = path.join(__dirname, '../../../uploads')
const PROCESSED_DIR = path.join(__dirname, '../../../processed')

// Ensure dirs exist
fs.mkdirSync(UPLOADS_DIR, { recursive: true })
fs.mkdirSync(PROCESSED_DIR, { recursive: true })

// ─── Helper: Run FFmpeg ───────────────────────────────────────────────────────
function runFFmpeg(args) {
  return new Promise((resolve, reject) => {
    execFile('ffmpeg', args, { maxBuffer: 50 * 1024 * 1024 }, (err, stdout, stderr) => {
      if (err) reject(new Error(stderr || err.message))
      else resolve({ stdout, stderr })
    })
  })
}

// ─── Helper: Get shot paths from DB ──────────────────────────────────────────
async function getShotPaths(shotIds) {
  const db = await getDb()
  const paths = []
  for (const id of shotIds) {
    const result = db.exec(`SELECT raw_path FROM shots WHERE id='${id}'`)
    if (result.length && result[0].values.length) {
      paths.push(result[0].values[0][0])
    }
  }
  return paths
}

// ─────────────────────────────────────────────────────────────────────────────
// POST /api/roughcut/join
// Body: { sceneId, selectedShotIds: string[] }
// Returns: { previewUrl: string }
// ─────────────────────────────────────────────────────────────────────────────
router.post('/join', async (req, res) => {
  try {
    const { sceneId, selectedShotIds } = req.body
    if (!sceneId || !selectedShotIds?.length) {
      return res.status(400).json({ error: 'sceneId and selectedShotIds required' })
    }

    // Get file paths in selection order
    const shotPaths = await getShotPaths(selectedShotIds)
    const missing = shotPaths.filter((p) => !p || !fs.existsSync(p))
    if (missing.length) {
      // Fallback: if raw files missing (demo mode), return mock URL
      return res.json({ previewUrl: null, demo: true, message: 'Raw files not found — demo mode' })
    }

    // Create output dir
    const outDir = path.join(PROCESSED_DIR, sceneId)
    fs.mkdirSync(outDir, { recursive: true })
    const outPath = path.join(outDir, `roughcut_${uuid()}.mp4`)

    // Build FFmpeg concat list file
    const listPath = path.join(outDir, 'concat_list.txt')
    const listContent = shotPaths.map((p) => `file '${p.replace(/\\/g, '/')}'`).join('\n')
    fs.writeFileSync(listPath, listContent)

    // Run FFmpeg concat (fast, no re-encode for same codec)
    await runFFmpeg([
      '-y',
      '-f', 'concat',
      '-safe', '0',
      '-i', listPath,
      '-c', 'copy',           // No re-encode — ultra fast
      '-movflags', '+faststart',
      outPath,
    ])

    // Save rough cut path to DB
    const db = await getDb()
    db.run(`UPDATE scenes SET rough_cut_path=? WHERE id=?`, [outPath, sceneId])
    saveDb()

    // Return public URL
    const fileName = path.basename(outPath)
    res.json({ previewUrl: `/processed/${sceneId}/${fileName}` })
  } catch (err) {
    console.error('FFmpeg error:', err.message)
    res.status(500).json({ error: err.message })
  }
})

// ─────────────────────────────────────────────────────────────────────────────
// POST /api/roughcut/thumbnail
// Body: { shotId, rawPath }
// Returns: { thumbnailUrl: string }
// ─────────────────────────────────────────────────────────────────────────────
router.post('/thumbnail', async (req, res) => {
  try {
    const { shotId, rawPath } = req.body
    if (!rawPath || !fs.existsSync(rawPath)) {
      return res.status(400).json({ error: 'rawPath not found' })
    }

    const thumbDir = path.join(PROCESSED_DIR, 'thumbnails')
    fs.mkdirSync(thumbDir, { recursive: true })
    const thumbPath = path.join(thumbDir, `${shotId}.jpg`)

    // Extract frame at 1 second
    await runFFmpeg([
      '-y', '-i', rawPath,
      '-ss', '00:00:01',
      '-vframes', '1',
      '-q:v', '2',
      '-vf', 'scale=640:360:force_original_aspect_ratio=decrease',
      thumbPath,
    ])

    // Save thumbnail path to DB
    const db = await getDb()
    db.run(`UPDATE shots SET thumbnail_path=? WHERE id=?`, [thumbPath, shotId])
    saveDb()

    res.json({ thumbnailUrl: `/processed/thumbnails/${shotId}.jpg` })
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

// ─────────────────────────────────────────────────────────────────────────────
// POST /api/roughcut/cleanup
// Body: { sceneId, action }
// Actions: remove_clap | reduce_noise | stabilize | trim_silence
// ─────────────────────────────────────────────────────────────────────────────
router.post('/cleanup', async (req, res) => {
  try {
    const { sceneId, action } = req.body

    // Get current rough cut path
    const db = await getDb()
    const result = db.exec(`SELECT rough_cut_path FROM scenes WHERE id='${sceneId}'`)
    if (!result.length || !result[0].values[0][0]) {
      return res.status(400).json({ error: 'No rough cut found. Join shots first.' })
    }

    const inputPath = result[0].values[0][0]
    if (!fs.existsSync(inputPath)) {
      return res.status(404).json({ error: 'Rough cut file not found on disk' })
    }

    const outDir = path.dirname(inputPath)
    const outPath = path.join(outDir, `cleanup_${action}_${uuid()}.mp4`)

    let ffmpegArgs = []

    switch (action) {
      case 'reduce_noise':
        ffmpegArgs = [
          '-y', '-i', inputPath,
          '-af', 'highpass=f=200,lowpass=f=3000',   // Basic noise reduction filter
          '-c:v', 'copy',
          outPath,
        ]
        break

      case 'stabilize':
        // Two-pass stabilization
        const vidstabPath = path.join(outDir, 'vidstab.trf')
        await runFFmpeg([
          '-y', '-i', inputPath,
          '-vf', `vidstabdetect=stepsize=6:shakiness=10:accuracy=15:result=${vidstabPath.replace(/\\/g, '/')}`,
          '-f', 'null', '-',
        ])
        ffmpegArgs = [
          '-y', '-i', inputPath,
          '-vf', `vidstabtransform=input=${vidstabPath.replace(/\\/g, '/')}:zoom=1:smoothing=30`,
          '-c:a', 'copy',
          outPath,
        ]
        break

      case 'trim_silence':
        ffmpegArgs = [
          '-y', '-i', inputPath,
          '-af', 'silenceremove=start_periods=1:start_duration=1:start_threshold=-50dB',
          '-c:v', 'copy',
          outPath,
        ]
        break

      case 'remove_clap':
        // Skip first 2 seconds (clapper is usually in the first few frames)
        ffmpegArgs = [
          '-y', '-ss', '2',
          '-i', inputPath,
          '-c', 'copy',
          outPath,
        ]
        break

      default:
        return res.status(400).json({ error: `Unknown action: ${action}` })
    }

    await runFFmpeg(ffmpegArgs)

    // Update DB with new path
    db.run(`UPDATE scenes SET rough_cut_path=? WHERE id=?`, [outPath, sceneId])
    saveDb()

    const fileName = path.basename(outPath)
    res.json({ previewUrl: `/processed/${sceneId}/${fileName}`, action, success: true })
  } catch (err) {
    console.error('Cleanup error:', err.message)
    res.status(500).json({ error: err.message })
  }
})

module.exports = router
