const express = require('express')
const session = require('express-session')
const FileStore = require('session-file-store')(session)
const cors = require('cors')
const path = require('path')

const authRoutes = require('./routes/auth')
const projectRoutes = require('./routes/projects')
const sceneRoutes = require('./routes/scenes')
const roughcutRoutes = require('./routes/roughcut')
const photoRoutes = require('./routes/photo')
const intakeRoutes = require('./routes/intake')
const ordersRoutes = require('./routes/orders')
const adminRoutes = require('./routes/admin')
const backdropsRoutes = require('./routes/backdrops')
const recipesRoutes = require('./routes/recipes')
const app = express()
const PORT = process.env.PORT || 4000

// Trust proxy (required for secure session cookies behind Nginx reverse proxy)
app.set('trust proxy', 1)

const allowedOrigins = [
  'https://www.yaatricmedia.com',
  'https://yaatricmedia.com',
  'http://www.yaatricmedia.com',
  'http://yaatricmedia.com',
  'http://localhost:3000',
]

app.use(cors({
  origin: function (origin, callback) {
    if (!origin || allowedOrigins.includes(origin)) {
      callback(null, true)
    } else {
      callback(null, true)
    }
  },
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
}))
app.use(express.json())
app.use(express.urlencoded({ extended: true }))

// Session Store Setup (Persistent disk session store)
const sessionsDir = path.join(__dirname, '../data/sessions')
app.use(session({
  name: 'yaatric.sid',
  store: new FileStore({
    path: sessionsDir,
    logFn: function () {},
  }),
  secret: process.env.SESSION_SECRET || 'yaatric-super-secret-2026',
  resave: false,
  saveUninitialized: false,
  cookie: {
    secure: 'auto',
    httpOnly: true,
    sameSite: 'lax',
    maxAge: 8 * 60 * 60 * 1000,
  },
}))

// Serve uploaded & processed video files
app.use('/uploads', express.static(path.join(__dirname, '../uploads')))
app.use('/processed', express.static(path.join(__dirname, '../processed')))

// ─── Routes ───────────────────────────────────────────────────────────────────
app.use('/api/auth', authRoutes)
app.use('/api/orders', ordersRoutes)
app.use('/api/project', projectRoutes)
app.use('/api/scene', sceneRoutes)
app.use('/api/roughcut', roughcutRoutes)
app.use('/api/photo', photoRoutes)
app.use('/api/intake', intakeRoutes)
app.use('/api/admin', adminRoutes)
app.use('/api/backdrops', backdropsRoutes)
app.use('/api', recipesRoutes)
const driveRoutes = require('./routes/drive')
app.use('/api/drive', driveRoutes)

// Health check
app.get('/api/health', (req, res) => res.json({ status: 'ok', time: new Date().toISOString() }))

// ─── Start ────────────────────────────────────────────────────────────────────
const { seedOwner } = require('./db/seed_owner')

seedOwner().then(() => {
  app.listen(PORT, () => {
    console.log(`🚀 Yaatric API Server running at http://localhost:${PORT}`)
  })
}).catch((err) => {
  console.error('Failed to seed owner account on boot:', err)
  app.listen(PORT, () => {
    console.log(`🚀 Yaatric API Server running at http://localhost:${PORT}`)
  })
})
