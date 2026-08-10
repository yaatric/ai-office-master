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

const KEYWORD_MAPPINGS = {
  "baby": "baby photography backdrop studio",
  "kids": "kids photography backdrop studio",
  "portrait": "portrait photography studio backdrop",
  "fashion": "fashion studio photography backdrop",
  "model": "fashion model photoshoot studio background",
  "beauty": "beauty photography studio backdrop",
  "maternity": "maternity photography backdrop studio",
  "family": "family photography studio background",
  "couple": "couple photography romantic backdrop",
  "prewedding": "Indian pre wedding photography backdrop",
  "wedding": "Indian wedding photography backdrop",
  "bengali": "Bengali wedding photography backdrop",
  "punjabi": "Punjabi wedding photography backdrop",
  "southindian": "South Indian wedding photography backdrop",
  "royal": "Indian royal palace photography backdrop",
  "floral": "floral photography studio backdrop",
  "garden": "garden photography backdrop",
  "beach": "tropical beach photography background",
  "nature": "natural landscape photography background",
  "forest": "forest photography background",
  "mountain": "mountain landscape photography background",
  "lake": "lake landscape photography background",
  "waterfall": "waterfall nature photography background",
  "sunset": "sunset landscape photography background",
  "sunrise": "sunrise landscape photography background",
  "sky": "dramatic sky photography background",
  "cloud": "cloudy sky photography background",
  "studio": "professional studio photography backdrop",
  "white": "clean white studio photography background",
  "black": "black studio photography backdrop",
  "grey": "grey studio photography backdrop",
  "minimal": "minimal clean photography studio background",
  "luxury": "luxury interior photography background",
  "modern": "modern interior photography background",
  "classic": "classic elegant interior photography background",
  "vintage": "vintage photography backdrop interior",
  "cinematic": "cinematic photography background",
  "dramatic": "dramatic studio photography background",
  "neon": "neon cinematic studio background",
  "dark": "dark moody studio photography background",
  "gold": "elegant gold photography backdrop",
  "silver": "elegant silver photography backdrop",
  "wood": "wooden studio photography background",
  "brick": "brick wall photography background",
  "marble": "marble luxury photography background",
  "concrete": "concrete studio photography background",
  "wall": "aesthetic wall photography background",
  "window": "natural window light photography background",
  "indoor": "aesthetic indoor photography background",
  "outdoor": "outdoor lifestyle photography background",
  "ecommerce": "minimal ecommerce product photography background",
  "product": "professional product photography backdrop",
  "lifestyle": "lifestyle product photography background",
  "catalogue": "clean product catalogue photography background",
  "amazon": "clean ecommerce product photography background",
  "shop": "modern retail product photography background",
  "jewellery": "luxury jewellery photography backdrop",
  "watch": "luxury watch product photography background",
  "cosmetics": "cosmetics product photography backdrop",
  "skincare": "skincare product photography background",
  "perfume": "perfume product photography backdrop",
  "clothing": "fashion clothing photography background",
  "dress": "fashion dress photography studio background",
  "saree": "Indian saree fashion photography backdrop",
  "shoes": "footwear product photography background",
  "bag": "handbag product photography background",
  "electronics": "electronics product photography background",
  "mobile": "smartphone product photography background",
  "laptop": "laptop product photography background",
  "furniture": "furniture lifestyle photography interior",
  "home": "home decor photography background",
  "decor": "home decor photography backdrop",
  "food": "food photography restaurant background",
  "restaurant": "elegant restaurant photography background",
  "cafe": "aesthetic cafe photography background",
  "bakery": "bakery food photography background",
  "cake": "cake photography celebration backdrop",
  "birthday": "birthday party photography backdrop",
  "party": "party celebration photography backdrop",
  "festival": "Indian festival photography backdrop",
  "durga": "Durga Puja photography backdrop",
  "diwali": "Diwali Indian festival photography backdrop",
  "holi": "Holi Indian festival photography backdrop",
  "eid": "Eid celebration photography backdrop",
  "christmas": "Christmas photography backdrop",
  "pooja": "Indian puja photography backdrop",
  "temple": "Indian temple photography background",
  "indian": "Indian cultural photography backdrop",
  "kolkata": "Kolkata photography background",
  "mumbai": "Mumbai city photography background",
  "delhi": "Delhi city photography background",
  "corporate": "professional corporate photography background",
  "office": "modern office photography background",
  "business": "professional business photography background",
  "education": "educational photography background",
  "medical": "clean medical photography background",
  "hospital": "modern hospital interior photography background",
  "realestate": "luxury real estate interior photography background",
  "interior": "modern interior photography background",
  "architecture": "architectural photography background",
  "building": "modern building photography background",
  "city": "modern city photography background",
  "street": "urban street photography background",
  "automotive": "luxury car photography background",
  "car": "automotive photography studio background",
  "bike": "motorcycle photography background",
  "sports": "sports photography stadium background",
  "gym": "modern gym photography background",
  "travel": "travel photography scenic background",
  "adventure": "adventure photography landscape background",
  "wildlife": "wildlife nature photography background",
  "bird": "bird nature photography background",
  "pet": "pet photography studio backdrop",
  "dog": "dog photography studio background",
  "cat": "cat photography studio background",
  "flower": "floral photography background",
  "plant": "indoor plant photography background",
  "greenery": "green foliage photography background",
  "autumn": "autumn photography background",
  "winter": "winter photography background",
  "spring": "spring floral photography background",
  "summer": "summer outdoor photography background",
  "rain": "rainy cinematic photography background",
  "night": "night city photography background",
  "space": "space astronomy photography background",
  "abstract": "abstract artistic photography background",
  "texture": "abstract texture photography background",
  "paper": "paper texture photography background",
  "water": "water artistic photography background",
  "smoke": "cinematic smoke photography background",
  "bokeh": "soft bokeh photography background",
  "lights": "studio lights photography background",
  "golden": "golden light photography background",
  "boho": "boho interior photography background",
  "rustic": "rustic photography backdrop",
  "industrial": "industrial photography background",
  "traditional": "Indian traditional photography backdrop",
  "cultural": "Indian cultural photography background",
  "royalindian": "Indian royal palace photography backdrop",
  "palace": "luxury palace photography background"
};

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
    let customQuery = req.query.query ? req.query.query.trim() : null
    if (customQuery) {
      const lowerQuery = customQuery.toLowerCase()
      if (KEYWORD_MAPPINGS[lowerQuery]) {
        customQuery = KEYWORD_MAPPINGS[lowerQuery]
      }
    }
    const page = parseInt(req.query.page) || 1
    const cacheKey = customQuery ? `q_${customQuery}_${page}` : `${category.toLowerCase()}_${page}`

    if (categoryCache.has(cacheKey)) {
      const cachedData = categoryCache.get(cacheKey)
      if (Date.now() - cachedData.timestamp < CACHE_TTL_MS) {
        return res.json({ success: true, cached: true, results: cachedData.results })
      }
    }

    const query = customQuery || CATEGORY_QUERIES[category] || category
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
