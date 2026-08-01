const express = require('express')
const router = express.Router()
const { getDb, saveDb } = require('../db/init')

// ── GET /api/orders/:orderId/recipes ───────────────────────────────────────
router.get('/orders/:orderId/recipes', async (req, res) => {
  try {
    const { orderId } = req.params
    const db = await getDb()
    const stmt = db.prepare('SELECT photo_id, recipe_json, updated_at FROM edit_recipes WHERE order_id = ?')
    stmt.bind([orderId])
    
    const recipes = {}
    while (stmt.step()) {
      const row = stmt.getAsObject()
      try {
        recipes[row.photo_id] = JSON.parse(row.recipe_json)
      } catch (err) {}
    }
    stmt.free()
    
    res.json({ success: true, recipes })
  } catch (err) {
    console.error('Failed to fetch recipes:', err)
    res.status(500).json({ error: 'Failed to fetch edit recipes' })
  }
})

// ── POST /api/orders/:orderId/recipes ──────────────────────────────────────
router.post('/orders/:orderId/recipes', async (req, res) => {
  try {
    const { orderId } = req.params
    const { photoId, recipe } = req.body
    if (!photoId || !recipe) {
      return res.status(400).json({ error: 'photoId and recipe object required' })
    }

    const db = await getDb()
    const recipeId = `recipe_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`
    const jsonStr = JSON.stringify(recipe)

    db.run(
      `INSERT INTO edit_recipes (id, photo_id, order_id, recipe_json, updated_at)
       VALUES (?, ?, ?, ?, CURRENT_TIMESTAMP)
       ON CONFLICT(photo_id, order_id) DO UPDATE SET
       recipe_json = excluded.recipe_json,
       updated_at = CURRENT_TIMESTAMP`,
      [recipeId, photoId, orderId, jsonStr]
    )
    saveDb()

    res.json({ success: true, message: 'Recipe saved successfully' })
  } catch (err) {
    console.error('Failed to save recipe:', err)
    res.status(500).json({ error: 'Failed to save edit recipe' })
  }
})

// ── POST /api/orders/:orderId/batch-recipe ─────────────────────────────────
router.post('/orders/:orderId/batch-recipe', async (req, res) => {
  try {
    const { orderId } = req.params
    const { targetPhotoIds, sourceRecipe, toggles } = req.body

    if (!Array.isArray(targetPhotoIds) || targetPhotoIds.length === 0 || !sourceRecipe) {
      return res.status(400).json({ error: 'targetPhotoIds and sourceRecipe required' })
    }

    const db = await getDb()

    // Build partial recipe payload based on selected toggles
    const payloadToApply = {}
    if (toggles?.colorLighting !== false) {
      payloadToApply.whiteBalance = sourceRecipe.whiteBalance
      payloadToApply.highlights = sourceRecipe.highlights
      payloadToApply.shadows = sourceRecipe.shadows
      payloadToApply.curves = sourceRecipe.curves
      payloadToApply.hslWheels = sourceRecipe.hslWheels
      payloadToApply.weddingPreset = sourceRecipe.weddingPreset
    }
    if (toggles?.detailsVignette !== false) {
      payloadToApply.detail = sourceRecipe.detail
      payloadToApply.optics = sourceRecipe.optics
    }
    if (toggles?.masksJewelry === true) {
      payloadToApply.masks = sourceRecipe.masks
      payloadToApply.jewelrySparkle = sourceRecipe.jewelrySparkle
    }
    if (toggles?.branding === true) {
      payloadToApply.branding = sourceRecipe.branding
    }
    if (toggles?.crop === true) {
      payloadToApply.crop = sourceRecipe.crop
    }

    let updatedCount = 0
    for (const pId of targetPhotoIds) {
      // Fetch current recipe if exists
      const stmt = db.prepare('SELECT recipe_json FROM edit_recipes WHERE order_id = ? AND photo_id = ?')
      stmt.bind([orderId, pId])
      let existingRecipe = {}
      if (stmt.step()) {
        const row = stmt.getAsObject()
        try { existingRecipe = JSON.parse(row.recipe_json) } catch (e) {}
      }
      stmt.free()

      // Merge payload into target
      const mergedRecipe = { ...existingRecipe, ...payloadToApply, photoId: pId }
      const jsonStr = JSON.stringify(mergedRecipe)
      const recipeId = `recipe_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`

      db.run(
        `INSERT INTO edit_recipes (id, photo_id, order_id, recipe_json, updated_at)
         VALUES (?, ?, ?, ?, CURRENT_TIMESTAMP)
         ON CONFLICT(photo_id, order_id) DO UPDATE SET
         recipe_json = excluded.recipe_json,
         updated_at = CURRENT_TIMESTAMP`,
        [recipeId, pId, orderId, jsonStr]
      )
      updatedCount++
    }
    saveDb()

    res.json({ success: true, updatedCount, message: `Applied edit recipe to ${updatedCount} photos` })
  } catch (err) {
    console.error('Failed batch recipe apply:', err)
    res.status(500).json({ error: 'Failed to batch apply recipe' })
  }
})

// ── GET /api/presets ────────────────────────────────────────────────────────
router.get('/presets', async (req, res) => {
  try {
    const studioId = req.query.studioId || 'default_studio'
    const db = await getDb()
    const stmt = db.prepare('SELECT id, name, recipe_fields, is_default, created_at FROM custom_presets WHERE studio_id = ? ORDER BY created_at DESC')
    stmt.bind([studioId])

    const presets = []
    while (stmt.step()) {
      const row = stmt.getAsObject()
      try {
        presets.push({
          id: row.id,
          name: row.name,
          recipeFields: JSON.parse(row.recipe_fields),
          isDefault: !!row.is_default,
          createdAt: row.created_at
        })
      } catch (err) {}
    }
    stmt.free()

    res.json({ success: true, presets })
  } catch (err) {
    console.error('Failed to fetch presets:', err)
    res.status(500).json({ error: 'Failed to fetch presets' })
  }
})

// ── POST /api/presets ───────────────────────────────────────────────────────
router.post('/presets', async (req, res) => {
  try {
    const { studioId = 'default_studio', name, recipeFields, isDefault } = req.body
    if (!name || !recipeFields) {
      return res.status(400).json({ error: 'name and recipeFields required' })
    }

    const db = await getDb()
    const presetId = `preset_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`
    const jsonStr = JSON.stringify(recipeFields)

    if (isDefault) {
      db.run('UPDATE custom_presets SET is_default = 0 WHERE studio_id = ?', [studioId])
    }

    db.run(
      `INSERT INTO custom_presets (id, studio_id, name, recipe_fields, is_default)
       VALUES (?, ?, ?, ?, ?)`,
      [presetId, studioId, name, jsonStr, isDefault ? 1 : 0]
    )
    saveDb()

    res.json({ success: true, presetId, message: 'Custom preset saved successfully' })
  } catch (err) {
    console.error('Failed to save preset:', err)
    res.status(500).json({ error: 'Failed to save preset' })
  }
})

module.exports = router
