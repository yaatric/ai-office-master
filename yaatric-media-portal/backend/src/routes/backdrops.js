const express = require('express')
const router = express.Router()

// Server-side 6-Hour Category Cache (Locked Spec v4.4 Section 3.2)
const categoryCache = new Map()
const CACHE_TTL_MS = 6 * 60 * 60 * 1000

// Category query map — used when Unsplash API key is available
const CATEGORY_QUERIES = {
  studio:   'studio backdrop background spotlight bokeh',
  luxury:   'luxury interior hall ballroom grand',
  nature:   'sunset beach golden hour nature scenery',
  vintage:  'vintage canvas wall texture retro warm',
  minimal:  'minimal clean white studio solid background',
  palaces:  'royal marble palace fort architecture',
  urban:    'city skyline night architecture urban',
  // legacy aliases kept for backward compatibility
  mountains: 'mountain landscape scenery',
  forests:   'deep green forest pine trees',
  oceans:    'tropical ocean beach waterfall',
  restaurants: 'luxury restaurant cafe interior ambience',
}

// Curated per-category Unsplash studio backdrops (used as fallback when no API key is set)
const CATEGORY_MOCK_PHOTOS = {
  wedding_mandap: [
    { id: 'wm1', photo: '1519741497674-611481863552', label: 'Royal Marigold Wedding Mandap' },
    { id: 'wm2', photo: '1583939003579-730e3918a45a', label: 'Floral Stage & Jasmine Arch' },
    { id: 'wm3', photo: '1511285560929-80b456fea0bc', label: 'Festive Indian Bridal Stage' },
    { id: 'wm4', photo: '1544717305-2782549b5136', label: 'Grand Red & Gold Reception Stage' },
    { id: 'wm5', photo: '1532712938310-34cb3982ef74', label: 'Royal Indian Marriage Mandap' },
    { id: 'wm6', photo: '1520854221256-17451cc331bf', label: 'Traditional Flower Canopy Stage' },
    { id: 'wm7', photo: '1519225421980-715cb0215aed', label: 'Luxury Festive Rajbari Setup' },
    { id: 'wm8', photo: '1529636798458-92182e662485', label: 'Elegant Indian Reception Mandap' },
    { id: 'wm9', photo: '1545232979-fbfd43609755', label: 'Indian Floral Marriage Decor' },
  ],
  heritage_palace: [
    { id: 'hp1', photo: '1564507592333-c60657eea523', label: 'Royal Taj Mahal Marble Arches' },
    { id: 'hp2', photo: '1599661046289-e31897846e41', label: 'Rajasthani Fort Jharokha Arch' },
    { id: 'hp3', photo: '1600585154340-be6161a56a0c', label: 'Marble Palace Hall Corridor' },
    { id: 'hp4', photo: '1512917774080-9991f1c4c750', label: 'Opulent Heritage Royal Lounge' },
    { id: 'hp5', photo: '1545324418-cc1a3fa10c00', label: 'Antique Indian Rajbari Courtyard' },
    { id: 'hp6', photo: '1586023492125-27b2c045efd7', label: 'Traditional Carved Arch Hallway' },
    { id: 'hp7', photo: '1578632767115-351597cf2477', label: 'Heritage Haveli Wooden Entrance' },
    { id: 'hp8', photo: '1509198397868-475647b2a1e5', label: 'Amber Fort Golden Courtyard' },
  ],
  studio_canvas: [
    { id: 'sc1', photo: '1579783902614-a3fb3927b675', label: 'Royal Deep Maroon Muslin Canvas' },
    { id: 'sc2', photo: '1513694203232-719a280e022f', label: 'Midnight Navy Blue Studio Canvas' },
    { id: 'sc3', photo: '1579546929518-9e396f3cc809', label: 'Vintage Olive & Sage Green Wash' },
    { id: 'sc4', photo: '1557683316-973673baf926', label: 'Warm Amber & Terracotta Muslin' },
    { id: 'sc5', photo: '1550684848-fac1c5b4e853', label: 'Fine Art Crimson Studio Wash' },
    { id: 'sc6', photo: '1528459801416-a9e53bbf4e17', label: 'Velvet Plum Royal Studio Canvas' },
    { id: 'sc7', photo: '1604147706283-d7119b5b822c', label: 'Classic Charcoal Studio Canvas' },
  ],
  studio_bokeh: [
    { id: 'sb1', photo: '1518709268805-4e9042af9f23', label: 'Classic Dark Studio Bokeh' },
    { id: 'sb2', photo: '1508739773434-c26b3d09e071', label: 'Dark Studio Spotlight Focus' },
    { id: 'sb3', photo: '1534447677768-be436bb09401', label: 'Golden Portrait Spotlight Glow' },
    { id: 'sb4', photo: '1513542789411-b6a5d4f31634', label: 'Cinematic Royal Blue Bokeh' },
    { id: 'sb5', photo: '1509198397868-475647b2a1e5', label: 'Warm Studio Ambient Lighting' },
  ],
  solid_pastel: [
    { id: 'sp1', photo: '1604147706283-d7119b5b822c', label: 'Clean Passport White Studio' },
    { id: 'sp2', photo: '1495121553079-4c61bcce1894', label: 'Studio Passport Neutral Grey' },
    { id: 'sp3', photo: '1499209974431-9dddcece7f88', label: 'Soft Pastel Warm Cream' },
    { id: 'sp4', photo: '1586023492125-27b2c045efd7', label: 'Minimal Pastel Arch Studio' },
    { id: 'sp5', photo: '1557683316-973673baf926', label: 'Royal Solid Studio Blue' },
  ],
  ecommerce_podium: [
    { id: 'ep1', photo: '1586023492125-27b2c045efd7', label: 'White Marble Jewelry Pedestal' },
    { id: 'ep2', photo: '1618221195710-dd6b41faaea6', label: 'Natural Wooden Display Podium' },
    { id: 'ep3', photo: '1513694203232-719a280e022f', label: 'Minimalist Marble Product Shelf' },
    { id: 'ep4', photo: '1557683316-973673baf926', label: 'Luxury Silk Jewelry Display' },
  ],
  golden_nature: [
    { id: 'gn1', photo: '1507525428034-b723cf961d3e', label: 'Golden Hour Beach Sunset' },
    { id: 'gn2', photo: '1519681393784-d120267933ba', label: 'Starry Sky Mountain & Lake' },
    { id: 'gn3', photo: '1470071459604-3b5ec3a7fe05', label: 'Lush Green Outdoor Garden' },
    { id: 'gn4', photo: '1501785888041-af3ef285b470', label: 'Royal Sunset Horizon Scenery' },
  ]
}

// Legacy aliases mapped directly to new keys
CATEGORY_MOCK_PHOTOS.studio = CATEGORY_MOCK_PHOTOS.studio_canvas
CATEGORY_MOCK_PHOTOS.minimal = CATEGORY_MOCK_PHOTOS.solid_pastel
CATEGORY_MOCK_PHOTOS.luxury = CATEGORY_MOCK_PHOTOS.heritage_palace
CATEGORY_MOCK_PHOTOS.nature = CATEGORY_MOCK_PHOTOS.wedding_mandap
CATEGORY_MOCK_PHOTOS.vintage = CATEGORY_MOCK_PHOTOS.studio_canvas
CATEGORY_MOCK_PHOTOS.palaces = CATEGORY_MOCK_PHOTOS.heritage_palace
CATEGORY_MOCK_PHOTOS.urban = CATEGORY_MOCK_PHOTOS.studio_bokeh


function buildMockBackdrop(entry, category) {
  const photoId = entry.photo
  const rawUrl = `https://images.unsplash.com/photo-${photoId}?auto=format&fit=crop&w=1920&q=85`
  const thumbUrl = `https://images.unsplash.com/photo-${photoId}?auto=format&fit=crop&w=600&q=80`
  return {
    id: entry.id || `bg_${photoId}`,
    thumbUrl,
    fullUrl: `/api/backdrops/proxy?url=${encodeURIComponent(rawUrl)}`,
    rawUrl,
    photographer: 'Unsplash Studio',
    photographerLink: 'https://unsplash.com',
    downloadLocation: '',
  }
}

router.get('/search', async (req, res) => {
  try {
    // Disable all browser & proxy HTTP caching for backdrop search endpoint
    res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate')
    res.setHeader('Pragma', 'no-cache')
    res.setHeader('Expires', '0')

    let rawCategory = (req.query.category || 'studio_canvas').toLowerCase()
    
    // Resolve legacy category aliases to authentic Indian studio category keys
    const categoryMap = {
      studio: 'studio_canvas',
      minimal: 'solid_pastel',
      luxury: 'heritage_palace',
      palaces: 'heritage_palace',
      nature: 'wedding_mandap',
      vintage: 'studio_canvas',
      urban: 'studio_bokeh'
    }
    const category = categoryMap[rawCategory] || rawCategory
    const page = parseInt(req.query.page) || 1
    const query = CATEGORY_QUERIES[category] || category
    const accessKey = process.env.UNSPLASH_ACCESS_KEY || ''

    if (accessKey) {
      const url = `https://api.unsplash.com/search/photos?query=${encodeURIComponent(query)}&page=${page}&per_page=20&client_id=${accessKey}`
      const response = await fetch(url)
      if (response.ok) {
        const data = await response.json()
        const results = data.results.map((img) => ({
          id: img.id,
          thumbUrl: img.urls.small,
          fullUrl: `/api/backdrops/proxy?url=${encodeURIComponent(img.urls.regular)}`,
          rawUrl: img.urls.full,
          photographer: img.user.name,
          photographerLink: img.user.links.html,
          downloadLocation: img.links.download_location,
        }))
        categoryCache.set(cacheKey, { timestamp: Date.now(), results })
        return res.json({ success: true, cached: false, results })
      }
    }

    // Fallback: per-category curated photo sets (unique per category)
    const curatedSet = CATEGORY_MOCK_PHOTOS[category] || CATEGORY_MOCK_PHOTOS['studio_canvas'] || CATEGORY_MOCK_PHOTOS['wedding_mandap'] || []
    const mockBackdrops = curatedSet.map((entry) => buildMockBackdrop(entry, category))

    res.json({ success: true, cached: false, results: mockBackdrops })
  } catch (err) {
    console.error('Backdrop Search Error:', err)
    res.status(500).json({ success: false, error: err.message })
  }
})



// ── 2. GET /api/backdrops/proxy ── CORS Image Proxy (Locked Spec v4.5 Part 6)
router.get('/proxy', async (req, res) => {
  try {
    const imageUrl = req.query.url
    if (!imageUrl) {
      return res.status(400).send('Missing url parameter')
    }

    const response = await fetch(imageUrl)
    if (!response.ok) {
      return res.status(response.status).send('Failed to fetch remote image')
    }

    const arrayBuffer = await response.arrayBuffer()
    const buffer = Buffer.from(arrayBuffer)

    res.setHeader('Access-Control-Allow-Origin', '*')
    res.setHeader('Content-Type', response.headers.get('content-type') || 'image/jpeg')
    res.setHeader('Cache-Control', 'public, max-age=86400')

    res.send(buffer)
  } catch (err) {
    console.error('Backdrop Proxy Error:', err)
    res.status(500).send('Image proxy error')
  }
})

// ── 3. GET /api/backdrops/track-download ── Unsplash Download Tracking Ping
router.get('/track-download', async (req, res) => {
  try {
    const downloadLocation = req.query.location
    if (downloadLocation && process.env.UNSPLASH_ACCESS_KEY) {
      fetch(`${downloadLocation}?client_id=${process.env.UNSPLASH_ACCESS_KEY}`).catch(() => {})
    }
    res.json({ ok: true })
  } catch (err) {
    res.json({ ok: false })
  }
})

module.exports = router
