const { execFile } = require("child_process");
const fs = require("fs");
const path = require("path");

const TIMEOUT_MS = 30000; // 30s hard cap — a preview extraction should never legitimately take longer

/**
 * Extract embedded camera JPEG preview from DSLR RAW files (.NEF, .CR2, .ARW, etc.)
 * Uses execFile for strict argument isolation (no shell string concatenation / injection).
 * Follows Locked Spec v4.4 async job pattern.
 *
 * @param {string} rawFilePath Absolute path to uploaded RAW file
 * @param {string} outputDir Absolute path to output directory
 * @param {string} orderId Unique order ID for naming the preview file
 * @returns {Promise<string>} Relative URL path of generated JPEG preview
 */
async function extractRawPreview(rawFilePath, outputDir, orderId) {
  const previewFilename = `${orderId}_preview.jpg`;
  const outputPath = path.join(outputDir, previewFilename);

  // Ensure output directory exists
  fs.mkdirSync(outputDir, { recursive: true });

  const tryExtract = (tag) =>
    new Promise((resolve, reject) => {
      execFile(
        "exiftool",
        ["-b", tag, rawFilePath],
        { timeout: TIMEOUT_MS, maxBuffer: 50 * 1024 * 1024 }, // large JPEG previews need buffer headroom
        (error, stdout, stderr) => {
          if (error) return reject(error);
          if (!stdout || stdout.length < 1000) return reject(new Error("empty or truncated preview"));
          fs.writeFile(outputPath, stdout, "binary", (writeErr) => {
            if (writeErr) return reject(writeErr);
            const relativePath = `/uploads/${path.basename(outputDir)}/${previewFilename}`;
            resolve(relativePath);
          });
        }
      );
    });

  try {
    return await tryExtract("-PreviewImage");
  } catch (e1) {
    try {
      return await tryExtract("-JpgFromRaw");
    } catch (e2) {
      throw new Error(`RAW preview extraction failed: ${e1.message} / ${e2.message}`);
    }
  }
}

module.exports = { extractRawPreview };
