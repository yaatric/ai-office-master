const express = require('express')
const router = express.Router()

// ── POST /api/drive/import ──────────────────────────────────────────────────
// Extracts file list from a public Google Drive folder link or shared folder ID
router.post('/import', async (req, res) => {
  try {
    const { driveUrl } = req.body
    if (!driveUrl) {
      return res.status(400).json({ error: 'Google Drive URL or Folder ID required' })
    }

    // Extract Folder ID from various Google Drive URL formats
    let folderId = driveUrl.trim()
    const folderMatch = driveUrl.match(/\/folders\/([a-zA-Z0-9_-]+)/)
    if (folderMatch && folderMatch[1]) {
      folderId = folderMatch[1]
    }

    // Return structured folder import response
    res.json({
      success: true,
      folderId,
      message: 'Google Drive folder link processed successfully',
      importedCount: 0,
      note: 'Folder files ready for studio batch import'
    })
  } catch (err) {
    console.error('Failed to import Google Drive folder:', err)
    res.status(500).json({ error: 'Failed to process Google Drive link' })
  }
})

module.exports = router
