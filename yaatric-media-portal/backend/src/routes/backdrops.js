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
  "baby backdrop": "baby photography backdrop studio backdrop",
  "kids": "kids photography backdrop studio",
  "kids backdrop": "kids photography backdrop studio backdrop",
  "portrait": "portrait photography studio backdrop",
  "portrait backdrop": "portrait photography studio backdrop empty stage no people",
  "fashion": "fashion studio photography backdrop",
  "fashion backdrop": "fashion studio photography backdrop empty stage no people",
  "model": "fashion model photoshoot studio background",
  "model backdrop": "fashion model photoshoot studio background empty stage no people",
  "beauty": "beauty photography studio backdrop",
  "beauty backdrop": "beauty photography studio backdrop empty stage no people",
  "maternity": "maternity photography backdrop studio",
  "maternity backdrop": "maternity photography backdrop studio backdrop",
  "family": "family photography studio background",
  "family backdrop": "family photography studio background empty stage no people",
  "couple": "couple photography romantic backdrop",
  "couple backdrop": "couple photography romantic backdrop empty stage no people",
  "prewedding": "Indian pre wedding photography backdrop",
  "prewedding backdrop": "Indian pre wedding photography backdrop empty stage no people",
  "wedding": "Indian wedding photography backdrop",
  "wedding backdrop": "Indian wedding photography backdrop empty stage no people",
  "bengali": "Bengali wedding photography backdrop",
  "bengali backdrop": "Bengali wedding photography backdrop empty stage no people",
  "punjabi": "Punjabi wedding photography backdrop",
  "punjabi backdrop": "Punjabi wedding photography backdrop empty stage no people",
  "southindian": "South Indian wedding photography backdrop",
  "southindian backdrop": "South Indian wedding photography backdrop empty stage no people",
  "royal": "Indian royal palace photography backdrop",
  "royal backdrop": "Indian royal palace photography backdrop empty stage no people",
  "floral": "floral photography studio backdrop",
  "floral backdrop": "floral photography studio backdrop empty stage no people",
  "garden": "garden photography backdrop",
  "garden backdrop": "garden photography backdrop empty stage no people",
  "beach": "tropical beach photography background",
  "beach backdrop": "tropical beach photography background empty stage no people",
  "nature": "natural landscape photography background",
  "nature backdrop": "natural landscape photography background empty stage no people",
  "forest": "forest photography background",
  "forest backdrop": "forest photography background empty stage no people",
  "mountain": "mountain landscape photography background",
  "mountain backdrop": "mountain landscape photography background empty stage no people",
  "lake": "lake landscape photography background",
  "lake backdrop": "lake landscape photography background empty stage no people",
  "waterfall": "waterfall nature photography background",
  "waterfall backdrop": "waterfall nature photography background empty stage no people",
  "sunset": "sunset landscape photography background",
  "sunset backdrop": "sunset landscape photography background empty stage no people",
  "sunrise": "sunrise landscape photography background",
  "sunrise backdrop": "sunrise landscape photography background empty stage no people",
  "sky": "dramatic sky photography background",
  "sky backdrop": "dramatic sky photography background empty stage no people",
  "cloud": "cloudy sky photography background",
  "cloud backdrop": "cloudy sky photography background empty stage no people",
  "studio": "professional studio photography backdrop",
  "studio backdrop": "professional studio photography backdrop empty stage no people",
  "white": "clean white studio photography background",
  "white backdrop": "clean white studio photography background empty stage no people",
  "black": "black studio photography backdrop",
  "black backdrop": "black studio photography backdrop empty stage no people",
  "grey": "grey studio photography backdrop",
  "grey backdrop": "grey studio photography backdrop empty stage no people",
  "minimal": "minimal clean photography studio background",
  "minimal backdrop": "minimal clean photography studio background empty stage no people",
  "luxury": "luxury interior photography background",
  "luxury backdrop": "luxury interior photography background empty stage no people",
  "modern": "modern interior photography background",
  "modern backdrop": "modern interior photography background empty stage no people",
  "classic": "classic elegant interior photography background",
  "classic backdrop": "classic elegant interior photography background empty stage no people",
  "vintage": "vintage photography backdrop interior",
  "vintage backdrop": "vintage photography backdrop interior empty stage no people",
  "cinematic": "cinematic photography background",
  "cinematic backdrop": "cinematic photography background empty stage no people",
  "dramatic": "dramatic studio photography background",
  "dramatic backdrop": "dramatic studio photography background empty stage no people",
  "neon": "neon cinematic studio background",
  "neon backdrop": "neon cinematic studio background empty stage no people",
  "dark": "dark moody studio photography background",
  "dark backdrop": "dark moody studio photography background empty stage no people",
  "gold": "elegant gold photography backdrop",
  "gold backdrop": "elegant gold photography backdrop empty stage no people",
  "silver": "elegant silver photography backdrop",
  "silver backdrop": "elegant silver photography backdrop empty stage no people",
  "wood": "wooden studio photography background",
  "wood backdrop": "wooden studio photography background empty stage no people",
  "brick": "brick wall photography background",
  "brick backdrop": "brick wall photography background empty stage no people",
  "marble": "marble luxury photography background",
  "marble backdrop": "marble luxury photography background empty stage no people",
  "concrete": "concrete studio photography background",
  "concrete backdrop": "concrete studio photography background empty stage no people",
  "wall": "aesthetic wall photography background",
  "wall backdrop": "aesthetic wall photography background empty stage no people",
  "window": "natural window light photography background",
  "window backdrop": "natural window light photography background empty stage no people",
  "indoor": "aesthetic indoor photography background",
  "indoor backdrop": "aesthetic indoor photography background empty stage no people",
  "outdoor": "outdoor lifestyle photography background",
  "outdoor backdrop": "outdoor lifestyle photography background empty stage no people",
  "ecommerce": "minimal ecommerce product photography background",
  "ecommerce backdrop": "minimal ecommerce product photography background empty stage no people",
  "product": "professional product photography backdrop",
  "product backdrop": "professional product photography backdrop empty stage no people",
  "lifestyle": "lifestyle product photography background",
  "lifestyle backdrop": "lifestyle product photography background empty stage no people",
  "catalogue": "clean product catalogue photography background",
  "catalogue backdrop": "clean product catalogue photography background empty stage no people",
  "amazon": "clean ecommerce product photography background",
  "amazon backdrop": "clean ecommerce product photography background empty stage no people",
  "shop": "modern retail product photography background",
  "shop backdrop": "modern retail product photography background empty stage no people",
  "jewellery": "luxury jewellery photography backdrop",
  "jewellery backdrop": "luxury jewellery photography backdrop empty stage no people",
  "watch": "luxury watch product photography background",
  "watch backdrop": "luxury watch product photography background empty stage no people",
  "cosmetics": "cosmetics product photography backdrop",
  "cosmetics backdrop": "cosmetics product photography backdrop empty stage no people",
  "skincare": "skincare product photography background",
  "skincare backdrop": "skincare product photography background empty stage no people",
  "perfume": "perfume product photography backdrop",
  "perfume backdrop": "perfume product photography backdrop empty stage no people",
  "clothing": "fashion clothing photography background",
  "clothing backdrop": "fashion clothing photography background empty stage no people",
  "dress": "fashion dress photography studio background",
  "dress backdrop": "fashion dress photography studio background empty stage no people",
  "saree": "Indian saree fashion photography backdrop",
  "saree backdrop": "Indian saree fashion photography backdrop empty stage no people",
  "shoes": "footwear product photography background",
  "shoes backdrop": "footwear product photography background empty stage no people",
  "bag": "handbag product photography background",
  "bag backdrop": "handbag product photography background empty stage no people",
  "electronics": "electronics product photography background",
  "electronics backdrop": "electronics product photography background empty stage no people",
  "mobile": "smartphone product photography background",
  "mobile backdrop": "smartphone product photography background empty stage no people",
  "laptop": "laptop product photography background",
  "laptop backdrop": "laptop product photography background empty stage no people",
  "furniture": "furniture lifestyle photography interior",
  "furniture backdrop": "furniture lifestyle photography interior empty stage no people",
  "home": "home decor photography background",
  "home backdrop": "home decor photography background empty stage no people",
  "decor": "home decor photography backdrop",
  "decor backdrop": "home decor photography backdrop empty stage no people",
  "food": "food photography restaurant background",
  "food backdrop": "food photography restaurant background empty stage no people",
  "restaurant": "elegant restaurant photography background",
  "restaurant backdrop": "elegant restaurant photography background empty stage no people",
  "cafe": "aesthetic cafe photography background",
  "cafe backdrop": "aesthetic cafe photography background empty stage no people",
  "bakery": "bakery food photography background",
  "bakery backdrop": "bakery food photography background empty stage no people",
  "cake": "cake photography celebration backdrop",
  "cake backdrop": "cake photography celebration backdrop empty stage no people",
  "birthday": "birthday party photography backdrop",
  "birthday backdrop": "birthday party photography backdrop empty stage no people",
  "party": "party celebration photography backdrop",
  "party backdrop": "party celebration photography backdrop empty stage no people",
  "festival": "Indian festival photography backdrop",
  "festival backdrop": "Indian festival photography backdrop empty stage no people",
  "durga": "Durga Puja photography backdrop",
  "durga backdrop": "Durga Puja photography backdrop empty stage no people",
  "diwali": "Diwali Indian festival photography backdrop",
  "diwali backdrop": "Diwali Indian festival photography backdrop empty stage no people",
  "holi": "Holi Indian festival photography backdrop",
  "holi backdrop": "Holi Indian festival photography backdrop empty stage no people",
  "eid": "Eid celebration photography backdrop",
  "eid backdrop": "Eid celebration photography backdrop empty stage no people",
  "christmas": "Christmas photography backdrop",
  "christmas backdrop": "Christmas photography backdrop empty stage no people",
  "pooja": "Indian puja photography backdrop",
  "pooja backdrop": "Indian puja photography backdrop empty stage no people",
  "temple": "Indian temple photography background",
  "temple backdrop": "Indian temple photography background empty stage no people",
  "indian": "Indian cultural photography backdrop",
  "indian backdrop": "Indian cultural photography backdrop empty stage no people",
  "kolkata": "Kolkata photography background",
  "kolkata backdrop": "Kolkata photography background empty stage no people",
  "mumbai": "Mumbai city photography background",
  "mumbai backdrop": "Mumbai city photography background empty stage no people",
  "delhi": "Delhi city photography background",
  "delhi backdrop": "Delhi city photography background empty stage no people",
  "corporate": "professional corporate photography background",
  "corporate backdrop": "professional corporate photography background empty stage no people",
  "office": "modern office photography background",
  "office backdrop": "modern office photography background empty stage no people",
  "business": "professional business photography background",
  "business backdrop": "professional business photography background empty stage no people",
  "education": "educational photography background",
  "education backdrop": "educational photography background empty stage no people",
  "medical": "clean medical photography background",
  "medical backdrop": "clean medical photography background empty stage no people",
  "hospital": "modern hospital interior photography background",
  "hospital backdrop": "modern hospital interior photography background empty stage no people",
  "realestate": "luxury real estate interior photography background",
  "realestate backdrop": "luxury real estate interior photography background empty stage no people",
  "interior": "modern interior photography background",
  "interior backdrop": "modern interior photography background empty stage no people",
  "architecture": "architectural photography background",
  "architecture backdrop": "architectural photography background empty stage no people",
  "building": "modern building photography background",
  "building backdrop": "modern building photography background empty stage no people",
  "city": "modern city photography background",
  "city backdrop": "modern city photography background empty stage no people",
  "street": "urban street photography background",
  "street backdrop": "urban street photography background empty stage no people",
  "automotive": "luxury car photography background",
  "automotive backdrop": "luxury car photography background empty stage no people",
  "car": "automotive photography studio background",
  "car backdrop": "automotive photography studio background empty stage no people",
  "bike": "motorcycle photography background",
  "bike backdrop": "motorcycle photography background empty stage no people",
  "sports": "sports photography stadium background",
  "sports backdrop": "sports photography stadium background empty stage no people",
  "gym": "modern gym photography background",
  "gym backdrop": "modern gym photography background empty stage no people",
  "travel": "travel photography scenic background",
  "travel backdrop": "travel photography scenic background empty stage no people",
  "adventure": "adventure photography landscape background",
  "adventure backdrop": "adventure photography landscape background empty stage no people",
  "wildlife": "wildlife nature photography background",
  "wildlife backdrop": "wildlife nature photography background empty stage no people",
  "bird": "bird nature photography background",
  "bird backdrop": "bird nature photography background empty stage no people",
  "pet": "pet photography studio backdrop",
  "pet backdrop": "pet photography studio backdrop empty stage no people",
  "dog": "dog photography studio background",
  "dog backdrop": "dog photography studio background empty stage no people",
  "cat": "cat photography studio background",
  "cat backdrop": "cat photography studio background empty stage no people",
  "flower": "floral photography background",
  "flower backdrop": "floral photography background empty stage no people",
  "plant": "indoor plant photography background",
  "plant backdrop": "indoor plant photography background empty stage no people",
  "greenery": "green foliage photography background",
  "greenery backdrop": "green foliage photography background empty stage no people",
  "autumn": "autumn photography background",
  "autumn backdrop": "autumn photography background empty stage no people",
  "winter": "winter photography background",
  "winter backdrop": "winter photography background empty stage no people",
  "spring": "spring floral photography background",
  "spring backdrop": "spring floral photography background empty stage no people",
  "summer": "summer outdoor photography background",
  "summer backdrop": "summer outdoor photography background empty stage no people",
  "rain": "rainy cinematic photography background",
  "rain backdrop": "rainy cinematic photography background empty stage no people",
  "night": "night city photography background",
  "night backdrop": "night city photography background empty stage no people",
  "space": "space astronomy photography background",
  "space backdrop": "space astronomy photography background empty stage no people",
  "abstract": "abstract artistic photography background",
  "abstract backdrop": "abstract artistic photography background empty stage no people",
  "texture": "abstract texture photography background",
  "texture backdrop": "abstract texture photography background empty stage no people",
  "paper": "paper texture photography background",
  "paper backdrop": "paper texture photography background empty stage no people",
  "water": "water artistic photography background",
  "water backdrop": "water artistic photography background empty stage no people",
  "smoke": "cinematic smoke photography background",
  "smoke backdrop": "cinematic smoke photography background empty stage no people",
  "bokeh": "soft bokeh photography background",
  "bokeh backdrop": "soft bokeh photography background empty stage no people",
  "lights": "studio lights photography background",
  "lights backdrop": "studio lights photography background empty stage no people",
  "golden": "golden light photography background",
  "golden backdrop": "golden light photography background empty stage no people",
  "boho": "boho interior photography background",
  "boho backdrop": "boho interior photography background empty stage no people",
  "rustic": "rustic photography backdrop",
  "rustic backdrop": "rustic photography backdrop empty stage no people",
  "industrial": "industrial photography background",
  "industrial backdrop": "industrial photography background empty stage no people",
  "traditional": "Indian traditional photography backdrop",
  "traditional backdrop": "Indian traditional photography backdrop empty stage no people",
  "cultural": "Indian cultural photography background",
  "cultural backdrop": "Indian cultural photography background empty stage no people",
  "royalindian": "Indian royal palace photography backdrop",
  "royalindian backdrop": "Indian royal palace photography backdrop empty stage no people",
  "palace": "luxury palace photography background",
  "palace backdrop": "luxury palace photography background empty stage no people"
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
CATEGORY_MOCK_PHOTOS.studio = []
CATEGORY_MOCK_PHOTOS.minimal = []
CATEGORY_MOCK_PHOTOS.luxury = []
CATEGORY_MOCK_PHOTOS.nature = []
CATEGORY_MOCK_PHOTOS.vintage = []
CATEGORY_MOCK_PHOTOS.palaces = []
CATEGORY_MOCK_PHOTOS.urban = []
CATEGORY_MOCK_PHOTOS.ecommerce = []
CATEGORY_MOCK_PHOTOS.product = []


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

