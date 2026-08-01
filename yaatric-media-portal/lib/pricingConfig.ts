// ─── Central Configurable Pricing & Duration Matrix (Yaatric Media) ───────────

export interface PricingTier {
  id: string
  label: string
  price: number // in INR
  unit: string // 'video' | 'photo' | 'batch' | 'album'
  includedRevisions: number
  description: string
}

export interface PricingCategory {
  id: string
  name: string
  type: 'video' | 'photo'
  tiers: PricingTier[]
}

export const PRICING_CONFIG: Record<string, PricingCategory> = {
  // ── 1. Video Division Tiers ──────────────────────────────────────────────────
  reels: {
    id: 'reels',
    name: 'Instagram Reels & Shorts',
    type: 'video',
    tiers: [
      {
        id: 'reel_quick',
        label: 'Quick Reel / Short (15s – 30s)',
        price: 80,
        unit: 'video',
        includedRevisions: 1,
        description: 'Auto-captions, Hook zoom, Trending audio sync',
      },
      {
        id: 'reel_viral',
        label: 'Viral Creator Short (30s – 60s)',
        price: 150,
        unit: 'video',
        includedRevisions: 1,
        description: 'Sound FX, Motion graphics, Color pop, B-roll overlays',
      },
    ],
  },
  youtube: {
    id: 'youtube',
    name: 'YouTube Long-Form Videos',
    type: 'video',
    tiers: [
      {
        id: 'yt_5m_10m',
        label: 'Standard Vlog / Essay (5m – 10m)',
        price: 499,
        unit: 'video',
        includedRevisions: 1,
        description: 'Jump-cut assembly, B-roll overlay, Audio denoise',
      },
      {
        id: 'yt_10m_20m',
        label: 'Premium Creator Cut (10m – 20m)',
        price: 999,
        unit: 'video',
        includedRevisions: 2,
        description: 'Multi-cam sync, Custom intro/outro, Lower thirds, LUTs',
      },
      {
        id: 'yt_20m_plus',
        label: 'Masterclass & Documentary (20m+)',
        price: 1499,
        unit: 'video',
        includedRevisions: 2,
        description: 'Full cinematic storytelling, Chapter markers, Sound FX mix',
      },
    ],
  },
  commercial: {
    id: 'commercial',
    name: 'Commercial & Brand Ads',
    type: 'video',
    tiers: [
      {
        id: 'ad_30s',
        label: '4K Brand Ad (30s Broadcast)',
        price: 1999,
        unit: 'video',
        includedRevisions: 2,
        description: 'Color LUT grading, Sound design, Licensed music',
      },
      {
        id: 'ad_60s_90s',
        label: 'Extended Brand Story (60s – 90s)',
        price: 3499,
        unit: 'video',
        includedRevisions: 3,
        description: 'VFX clean-up, Title animation, 4K Master export',
      },
    ],
  },

  // ── 2. Photo Division Tiers ──────────────────────────────────────────────────
  portrait: {
    id: 'portrait',
    name: 'Portrait & Studio Retouch',
    type: 'photo',
    tiers: [
      {
        id: 'photo_single',
        label: 'Single Studio Portrait Retouch',
        price: 15,
        unit: 'photo',
        includedRevisions: 1,
        description: 'Skin smoothing, Eye pop, Color correction',
      },
    ],
  },
  batch: {
    id: 'batch',
    name: 'Batch Event Editing (Multi-photo)',
    type: 'photo',
    tiers: [
      {
        id: 'photo_batch_20',
        label: 'Bulk Event Batch (Up to 20 Photos)',
        price: 250,
        unit: 'batch',
        includedRevisions: 1,
        description: 'Synchronized LUT apply, Batch exposure & color fix',
      },
    ],
  },
  wedding: {
    id: 'wedding',
    name: 'Royal Wedding Master Albums',
    type: 'photo',
    tiers: [
      {
        id: 'album_12x36',
        label: '12"x36" Royal Album (10 Spreads)',
        price: 1499,
        unit: 'album',
        includedRevisions: 2,
        description: '300 DPI Lay-flat panoramic spread design',
      },
    ],
  },
  ecommerce: {
    id: 'ecommerce',
    name: 'E-Commerce & Product Studio',
    type: 'photo',
    tiers: [
      {
        id: 'photo_ecom',
        label: 'Product BG Removal & Cutout',
        price: 20,
        unit: 'photo',
        includedRevisions: 1,
        description: 'Pure White (#FFFFFF) / PNG Transparent cutout',
      },
    ],
  },
}
