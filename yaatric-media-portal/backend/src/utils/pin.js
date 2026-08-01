const bcrypt = require('bcryptjs')
const { getDb, saveDb } = require('../db/init')

// ── 1. Verify 4-Digit Secret Admin PIN with 5-Attempt Rate Limiting ───────────
async function verifyAdminPin(userId, pinInput) {
  if (!pinInput || pinInput.toString().length !== 4) {
    return { success: false, error: 'PIN must be exactly 4 digits' }
  }

  const db = await getDb()
  const stmt = db.prepare('SELECT id, email, pin_hash, pin_fail_count, pin_locked_until FROM users WHERE id = ?')
  stmt.bind([userId])

  if (!stmt.step()) {
    stmt.free()
    return { success: false, error: 'User account not found' }
  }

  const user = stmt.getAsObject()
  stmt.free()

  const now = new Date()

  // 1. Check if user is currently locked out
  if (user.pin_locked_until) {
    const lockTime = new Date(user.pin_locked_until)
    if (now < lockTime) {
      const remainingMins = Math.ceil((lockTime.getTime() - now.getTime()) / (1000 * 60))
      return {
        success: false,
        isLocked: true,
        remainingMins,
        error: `PIN locked due to 5 failed attempts. Please try again in ${remainingMins} minutes.`,
      }
    } else {
      // Lockout expired, reset fail count
      db.run('UPDATE users SET pin_fail_count = 0, pin_locked_until = NULL WHERE id = ?', [userId])
    }
  }

  // Initial PIN hash fallback from environment or system default
  const defaultPin = process.env.ADMIN_INITIAL_PIN || '7890'
  const currentPinHash = user.pin_hash || (await bcrypt.hash(defaultPin, 10))
  const isMatch = await bcrypt.compare(pinInput.toString(), currentPinHash)

  if (isMatch) {
    // PIN correct — reset fail count & clear lock
    db.run('UPDATE users SET pin_fail_count = 0, pin_locked_until = NULL, pin_hash = ? WHERE id = ?', [
      currentPinHash,
      userId,
    ])
    saveDb()
    return { success: true }
  } else {
    // PIN incorrect — increment fail count
    const failCount = (user.pin_fail_count || 0) + 1
    let lockUntil = null

    if (failCount >= 5) {
      const lockDate = new Date(now.getTime() + 15 * 60 * 1000) // 15 minutes lock
      lockUntil = lockDate.toISOString()
      db.run('UPDATE users SET pin_fail_count = ?, pin_locked_until = ? WHERE id = ?', [failCount, lockUntil, userId])
      saveDb()
      return {
        success: false,
        isLocked: true,
        remainingMins: 15,
        error: 'Too many incorrect PIN attempts! PIN locked for 15 minutes.',
      }
    }

    db.run('UPDATE users SET pin_fail_count = ? WHERE id = ?', [failCount, userId])
    saveDb()
    return {
      success: false,
      attemptsRemaining: 5 - failCount,
      error: `Incorrect 4-digit PIN! ${5 - failCount} attempts remaining before 15-minute lock.`,
    }
  }
}

// ── 2. Reset Admin PIN using Owner Master Password ───────────────────────────
async function resetAdminPin(userId, newPin) {
  if (!newPin || newPin.toString().length !== 4) {
    return { success: false, error: 'New PIN must be exactly 4 digits' }
  }

  const hash = await bcrypt.hash(newPin.toString(), 10)
  const db = await getDb()

  db.run('UPDATE users SET pin_hash = ?, pin_fail_count = 0, pin_locked_until = NULL WHERE id = ?', [hash, userId])
  saveDb()

  return { success: true, message: 'Admin PIN reset successfully!' }
}

module.exports = {
  verifyAdminPin,
  resetAdminPin,
}
