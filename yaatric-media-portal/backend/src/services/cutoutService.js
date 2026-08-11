const fs = require('fs')
const path = require('path')
const { exec } = require('child_process')

/**
 * Generate AI Cutout using rembg U2-Net model.
 * Budget: 30000ms (rembg cold-start on first run takes 5–15s for model loading).
 * Locked Spec v4.5 Contract.
 *
 * @param {string} sourceFilePath Absolute path to input image file
 * @param {string} outputDir Absolute directory path for cutout output
 * @param {string} baseFilename Base filename without extension
 * @returns {Promise<{ success: boolean, cutoutPath: string | null, cutoutStatus: 'ready' | 'pending' | 'failed', durationMs: number, error: string | null }>}
 */
async function generateCutout(sourceFilePath, outputDir, baseFilename) {
  const startTime = Date.now()
  const cutoutFilename = `cutout_${baseFilename}.png`
  const cutoutAbsolutePath = path.join(outputDir, cutoutFilename)
  const cutoutRelativePath = `/uploads/${path.basename(outputDir)}/${cutoutFilename}`

  const rembgBin = fs.existsSync('/home/ubuntu/.local/bin/rembg') ? '/home/ubuntu/.local/bin/rembg' : 'rembg'
  const cmd = `"${rembgBin}" i -m isnet-general-use "${sourceFilePath}" "${cutoutAbsolutePath}"`

  return new Promise((resolve) => {
    let completed = false

    // 60000ms Timeout Budget — allows rembg cold-start model loading (5–15s) + inference (Locked Spec v4.5)
    const timer = setTimeout(() => {
      if (!completed) {
        completed = true
        const durationMs = Date.now() - startTime
        console.warn(`[cutoutService] Timeout of 60000ms exceeded for ${baseFilename}. Marking cutoutStatus as 'pending'.`)
        resolve({
          success: false,
          cutoutPath: null,
          cutoutStatus: 'pending',
          durationMs,
          error: 'Cutout generation timed out (60000ms cap)',
        })
      }
    }, 60000)

    exec(cmd, { timeout: 60000 }, (err) => {
      if (completed) return
      completed = true
      clearTimeout(timer)

      const durationMs = Date.now() - startTime

      if (!err && fs.existsSync(cutoutAbsolutePath)) {
        console.log(`[cutoutService] Cutout generated successfully in ${durationMs}ms: ${cutoutRelativePath}`)
        resolve({
          success: true,
          cutoutPath: cutoutRelativePath,
          cutoutStatus: 'ready',
          durationMs,
          error: null,
        })
      } else {
        const errorMsg = err ? err.message : 'Cutout file not written'
        console.error(`[cutoutService Error] Failed after ${durationMs}ms: ${errorMsg}`)
        resolve({
          success: false,
          cutoutPath: null,
          cutoutStatus: 'failed',
          durationMs,
          error: errorMsg,
        })
      }
    })
  })
}

module.exports = { generateCutout }
