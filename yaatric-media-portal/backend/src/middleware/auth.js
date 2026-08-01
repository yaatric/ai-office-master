const { getDb } = require('../db/init')

// Middleware to ensure user is logged in
function requireAuth(req, res, next) {
  if (!req.session || !req.session.userId) {
    return res.status(401).json({ error: 'Unauthorized: Please log in first' })
  }
  next()
}

// Middleware to enforce Role-Based Access Control (RBAC)
function requireRole(...allowedRoles) {
  return async (req, res, next) => {
    try {
      if (!req.session || !req.session.userId) {
        return res.status(401).json({ error: 'Unauthorized: Session missing' })
      }

      const db = await getDb()
      const stmt = db.prepare('SELECT id, email, role, status FROM users WHERE id = ?')
      stmt.bind([req.session.userId])

      if (!stmt.step()) {
        stmt.free()
        return res.status(401).json({ error: 'Unauthorized: User account not found' })
      }

      const user = stmt.getAsObject()
      stmt.free()

      if (user.status !== 'active') {
        return res.status(403).json({ error: 'Forbidden: Account is inactive' })
      }

      // Check if user role is in allowedRoles (or defaults to owner if role is null)
      const userRole = user.role || (user.email === 'admin@yaatricmedia.com' ? 'owner' : 'client')

      if (!allowedRoles.includes(userRole) && userRole !== 'owner') {
        return res.status(403).json({ error: `Forbidden: Requires one of [${allowedRoles.join(', ')}] role privileges` })
      }

      req.user = user
      next()
    } catch (err) {
      console.error('RBAC Middleware error:', err)
      res.status(500).json({ error: 'Role authorization check failed' })
    }
  }
}

module.exports = {
  requireAuth,
  requireRole,
}
