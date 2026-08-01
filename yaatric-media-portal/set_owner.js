const bcrypt = require('./backend/node_modules/bcryptjs')
const { v4: uuid } = require('./backend/node_modules/uuid')
const { getDb, saveDb } = require('./backend/src/db/init.js')

async function setOwnerAccount() {
  const db = await getDb()

  const email = 'yaatric@gmail.com'
  const password = 'Yaatric@yaatric'
  const pin = '7890'

  const passwordHash = await bcrypt.hash(password, 10)
  const pinHash = await bcrypt.hash(pin, 10)

  // Check if yaatric@gmail.com exists
  const stmt = db.prepare('SELECT id FROM users WHERE email = ?')
  stmt.bind([email])
  const exists = stmt.step()
  stmt.free()

  if (exists) {
    db.run(
      `UPDATE users SET password = ?, role = 'owner', pin_hash = ?, status = 'active' WHERE email = ?`,
      [passwordHash, pinHash, email]
    )
    console.log(`✅ Updated owner account for ${email}`)
  } else {
    const ownerId = `owner_${Date.now()}_${uuid().slice(0, 6)}`
    db.run(
      `INSERT INTO users (id, name, email, password, role, pin_hash, status)
       VALUES (?, 'Yaatric Owner', ?, ?, 'owner', ?, 'active')`,
      [ownerId, email, passwordHash, pinHash]
    )
    console.log(`✅ Created owner account for ${email}`)
  }

  saveDb()
  console.log('🎉 Owner account successfully saved!')
}

setOwnerAccount().catch(console.error)
