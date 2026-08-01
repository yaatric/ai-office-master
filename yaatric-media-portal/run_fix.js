const { getDb, saveDb } = require('./backend/src/db/init')

async function updateAuditLog() {
  const db = await getDb()
  db.run("UPDATE admin_audit_logs SET admin_email = 'yaatric@gmail.com' WHERE admin_email = 'admin@yaatricmedia.com'")
  saveDb()
  console.log('✅ Remote DB audit log updated successfully to yaatric@gmail.com!')
}

updateAuditLog()
