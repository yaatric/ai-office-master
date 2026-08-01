import { create } from 'zustand'

// ─── Types ────────────────────────────────────────────────────────────────────

export type WorkspaceMode = 'single' | 'batch' | 'wedding' | 'ecommerce' | 'retouch' | 'album' | 'flex'

export type PhotoCategory =
  | 'portrait' | 'wedding' | 'pre_wedding' | 'fashion' | 'product'
  | 'ecommerce' | 'food' | 'travel' | 'family' | 'passport'
  | 'album_scan' | 'real_estate' | 'social_media'

export interface RetouchTask {
  id: string
  label: string
  action: string
  enabled: boolean
}

export interface PhotoAdjustments {
  brightness: number    // -100 to 100
  contrast: number      // -100 to 100
  saturation: number    // -100 to 100
  sharpness: number     // 0 to 100
  smoothness: number    // 0 to 100
  bgType: 'transparent' | 'white' | 'custom'
}

export interface PhotoItem {
  id: string
  filename: string
  originalUrl: string
  previewUrl: string | null
  watermarkedUrl: string | null
  width: number
  height: number
  aspectRatio: string
  selected: boolean
  status: 'queued' | 'processing' | 'done' | 'error'
  adjustments: PhotoAdjustments
}

export interface AlbumSheet {
  id: string
  pageNumber: number
  photoIds: string[]
  layout: 'single_hero' | 'grid_2x2' | 'landscape_spread'
  previewUrl: string
}

export type StudioPresetCategory = 'wedding' | 'fashion' | 'cinematic' | 'ecommerce' | 'scenery'

export interface StudioPresetProfile {
  id: string
  name: string
  category: StudioPresetCategory
  filterCss: string
  overlayColor?: string
  overlayBlendMode?: GlobalCompositeOperation
}

export interface SubjectTransform {
  scale: number    // 50 to 200, default 100
  offsetX: number  // -100 to 100, default 0
  offsetY: number  // -100 to 100, default 0
}

export interface ShadowSettings {
  enabled: boolean
  blur: number
  offsetY: number
  opacity: number
  color: string
}

export type AspectPresetId = 'print_4x6' | 'print_5x7' | 'print_8x10' | 'passport' | 'story_9_16' | 'cinema_16_9'

export const ULTIMATE_STUDIO_PRESETS: StudioPresetProfile[] = [
  // Category A: Indian Wedding & Royal Ceremony
  { id: 'bengali_royal_red', name: 'Bengali Royal Red & Gold', category: 'wedding', filterCss: 'saturate(1.3) contrast(1.15) sepia(0.15) hue-rotate(-5deg)' },
  { id: 'haldi_warmth', name: 'North Indian Haldi Warmth', category: 'wedding', filterCss: 'saturate(1.4) brightness(1.05) sepia(0.25) hue-rotate(10deg)' },
  { id: 'prewedding_sunset', name: 'Pre-Wedding Sunset Glow', category: 'wedding', filterCss: 'saturate(1.25) contrast(1.1) sepia(0.2) hue-rotate(-10deg)' },
  { id: 'sangeet_neon', name: 'Sangeet Vibrant Purple', category: 'wedding', filterCss: 'saturate(1.35) contrast(1.2) hue-rotate(20deg)' },
  { id: 'royal_rajasthani_gold', name: 'Royal Rajasthani Gold', category: 'wedding', filterCss: 'brightness(1.06) contrast(1.18) sepia(0.3) saturate(1.25)' },

  // Category B: High-Fashion & Beauty Portrait
  { id: 'vogue_studio', name: 'Vogue Magazine Studio', category: 'fashion', filterCss: 'contrast(1.25) saturate(1.1) brightness(1.02)' },
  { id: 'porcelain_beauty', name: 'Soft Porcelain Beauty', category: 'fashion', filterCss: 'brightness(1.08) contrast(0.95) saturate(1.05)' },
  { id: 'highkey_white', name: 'Editorial High-Key White', category: 'fashion', filterCss: 'brightness(1.12) contrast(1.2) saturate(0.95)' },
  { id: 'harper_glamour_bw', name: 'Glamour Silky B&W', category: 'fashion', filterCss: 'grayscale(1) contrast(1.25) brightness(1.05)' },

  // Category C: Cinematic Film & LUT Stocks
  { id: 'teal_orange', name: 'Hollywood Teal & Orange', category: 'cinematic', filterCss: 'contrast(1.2) saturate(1.3) hue-rotate(-15deg)' },
  { id: 'kodak_portra', name: 'Kodak Portra 400 Film', category: 'cinematic', filterCss: 'contrast(1.05) saturate(1.1) sepia(0.12)' },
  { id: 'monochrome_noir', name: 'Monochrome High-Contrast Noir', category: 'cinematic', filterCss: 'grayscale(1) contrast(1.35) brightness(0.95)' },
  { id: 'fuji_velvia', name: 'Fuji Velvia Vivid Chrome', category: 'cinematic', filterCss: 'saturate(1.4) contrast(1.25) brightness(1.02)' },
  { id: 'cyberpunk_neon', name: 'Cyberpunk Neon Horizon', category: 'cinematic', filterCss: 'contrast(1.3) saturate(1.4) hue-rotate(180deg)' },

  // Category D: E-Commerce & Product Studio
  { id: 'amazon_white', name: 'Amazon Pure White Studio', category: 'ecommerce', filterCss: 'brightness(1.05) contrast(1.1) saturate(1.02)' },
  { id: 'jewelry_sparkle', name: 'Jewelry & Watch Sparkle', category: 'ecommerce', filterCss: 'contrast(1.3) brightness(1.05) saturate(1.2)' },
  { id: 'apparel_clean', name: 'Clean Neutral Apparel', category: 'ecommerce', filterCss: 'brightness(1.02) contrast(1.08) saturate(1.05)' },
  { id: 'luxury_velvet_dark', name: 'Luxury Velvet Mood', category: 'ecommerce', filterCss: 'contrast(1.35) brightness(0.92) saturate(1.15)' },

  // Category E: Scenery & Outdoor Travel
  { id: 'moody_forest', name: 'Moody Emerald Forest', category: 'scenery', filterCss: 'contrast(1.2) saturate(1.15) hue-rotate(15deg)' },
  { id: 'ocean_horizon', name: 'Deep Royal Ocean Horizon', category: 'scenery', filterCss: 'contrast(1.15) saturate(1.3) hue-rotate(-20deg)' },
  { id: 'golden_hour_safari', name: 'Golden Hour Safari', category: 'scenery', filterCss: 'brightness(1.06) contrast(1.12) sepia(0.22) saturate(1.3)' },
  { id: 'alpine_mist', name: 'Alpine Misty Summit', category: 'scenery', filterCss: 'contrast(1.1) brightness(1.08) saturate(0.9) hue-rotate(-10deg)' },
]

export interface PhotoStoreState {
  workspaceMode: WorkspaceMode
  selectedCategory: PhotoCategory
  photos: PhotoItem[]
  selectedPhotoId: string | null
  albumSheets: AlbumSheet[]
  retouchTasks: RetouchTask[]
  isProcessing: boolean
  isWatermarked: boolean
  paymentCompleted: boolean
  activeFilter: string | null
  error: string | null

  // Locked Spec v4.4 Part 4 State Additions
  cutoutStatus: 'ready' | 'pending' | 'failed' | 'not-started'
  cutoutUrl: string | null
  backgroundPreset: { type: 'solid' | 'gradient' | 'image'; value: string; sourceLabel?: string }
  customBgObjectUrl: string | null
  backdropSearchCache: Record<string, any[]>

  // Locked Spec v4.5 State Additions
  activePresetCategory: StudioPresetCategory
  activePresetProfile: StudioPresetProfile | null
  shadowSettings: ShadowSettings
  subjectTransform: SubjectTransform
  aspectPresetId: AspectPresetId
  showSafetyGrid: boolean
}

export interface PhotoStoreActions {
  setWorkspaceMode: (mode: WorkspaceMode) => void
  setCategory: (cat: PhotoCategory) => void
  addPhotos: (photos: PhotoItem[]) => void
  setPhotos: (photos: PhotoItem[]) => void
  selectPhoto: (id: string | null) => void
  toggleTask: (taskId: string) => void
  enableTask: (taskId: string) => void  // Force-enables a task without toggling (used by Vault auto-activate)
  updateAdjustments: (photoId: string, adjustments: Partial<PhotoAdjustments>) => void
  applyFilterToAll: (filterName: string) => void
  setIsProcessing: (val: boolean) => void
  setIsWatermarked: (val: boolean) => void
  setPaymentCompleted: (status: boolean) => void
  setError: (msg: string | null) => void
  reset: () => void

  // Locked Spec v4.4 Part 4 Actions
  setCutoutStatus: (status: 'ready' | 'pending' | 'failed' | 'not-started', url?: string | null) => void
  setBackgroundPreset: (preset: { type: 'solid' | 'gradient' | 'image'; value: string; sourceLabel?: string }) => void
  setCustomBgObjectUrl: (url: string | null) => void
  setBackdropCache: (category: string, results: any[]) => void

  // Locked Spec v4.5 Actions
  setActivePresetCategory: (category: StudioPresetCategory) => void
  setActivePresetProfile: (preset: StudioPresetProfile | null) => void
  updateShadowSettings: (settings: Partial<ShadowSettings>) => void
  updateSubjectTransform: (transform: Partial<SubjectTransform>) => void
  resetSubjectTransform: () => void
  setAspectPresetId: (presetId: AspectPresetId) => void
  setShowSafetyGrid: (show: boolean) => void
}

// ─── Default Retouch Tasks ───────────────────────────────────────────────────

const DEFAULT_RETOUCH_TASKS: RetouchTask[] = [
  { id: 'face_retouch', label: 'AI Face & Skin Smooth', action: 'face_retouch', enabled: true },
  { id: 'color_correct', label: 'Auto Color & Tone Balance', action: 'color_correct', enabled: true },
  { id: 'remove_bg', label: 'Background Removal & Studio Palette', action: 'remove_bg', enabled: false },
  { id: 'upscale_4k', label: '4K Ultra Detail Upscaling', action: 'upscale_4k', enabled: false },
  { id: 'teeth_whitening', label: 'AI Teeth Whitening', action: 'teeth_whitening', enabled: false },
  { id: 'eye_sparkle', label: 'AI Eye Sparkle & Iris Highlight', action: 'eye_sparkle', enabled: false },
  { id: 'blemish_remover', label: 'AI Blemish & Spot Remover', action: 'blemish_remover', enabled: false },
]

export function calculateDynamicPrice(retouchTasks: RetouchTask[], basePrice = 15): number {
  let price = basePrice
  const hasBg = retouchTasks.some((t) => t.id === 'remove_bg' && t.enabled)
  const has4k = retouchTasks.some((t) => t.id === 'upscale_4k' && t.enabled)
  const hasTeeth = retouchTasks.some((t) => t.id === 'teeth_whitening' && t.enabled)
  const hasEye = retouchTasks.some((t) => t.id === 'eye_sparkle' && t.enabled)
  const hasBlemish = retouchTasks.some((t) => t.id === 'blemish_remover' && t.enabled)

  if (hasBg) price += 8
  if (has4k) price += 10
  if (hasTeeth || hasEye || hasBlemish) price += 8

  return Math.min(price, 49) // Max capped display price at ₹49
}

// ─── Initial State ────────────────────────────────────────────────────────────

const initialState: PhotoStoreState = {
  workspaceMode: 'single',
  selectedCategory: 'portrait',
  photos: [],
  selectedPhotoId: null,
  albumSheets: [],
  retouchTasks: DEFAULT_RETOUCH_TASKS,
  isProcessing: false,
  isWatermarked: true,
  paymentCompleted: false,
  activeFilter: null,
  error: null,

  // Locked Spec v4.4 Part 4 Initial State
  cutoutStatus: 'not-started',
  cutoutUrl: null,
  backgroundPreset: { type: 'gradient', value: 'linear-gradient(135deg, #18181b, #09090b)' },
  customBgObjectUrl: null,
  backdropSearchCache: {},

  // Locked Spec v4.5 Initial State
  activePresetCategory: 'wedding',
  activePresetProfile: ULTIMATE_STUDIO_PRESETS[0],
  subjectTransform: {
    scale: 100,
    offsetX: 0,
    offsetY: 0,
  },
  shadowSettings: {
    enabled: true,
    blur: 18,
    offsetY: 35,
    opacity: 0.45,
    color: 'rgba(0, 0, 0, 0.45)',
  },
  aspectPresetId: 'print_4x6',
  showSafetyGrid: true,
}

// ─── Zustand Store Implementation ─────────────────────────────────────────────

export const usePhotoStore = create<PhotoStoreState & PhotoStoreActions>((set, get) => ({
  ...initialState,

  setWorkspaceMode: (mode) => set({ workspaceMode: mode }),

  setCategory: (cat) => set({ selectedCategory: cat }),

  addPhotos: (newPhotos) =>
    set((state) => ({
      photos: [...state.photos, ...newPhotos],
      selectedPhotoId: state.selectedPhotoId || (newPhotos.length > 0 ? newPhotos[0].id : null),
    })),

  setPhotos: (photos) =>
    set({
      photos,
      selectedPhotoId: photos.length > 0 ? photos[0].id : null,
    }),

  selectPhoto: (id) => set({ selectedPhotoId: id }),

  toggleTask: (taskId) =>
    set((state) => ({
      retouchTasks: state.retouchTasks.map((task) =>
        task.id === taskId ? { ...task, enabled: !task.enabled } : task
      ),
    })),

  enableTask: (taskId) =>
    set((state) => ({
      retouchTasks: state.retouchTasks.map((task) =>
        task.id === taskId ? { ...task, enabled: true } : task
      ),
    })),

  updateAdjustments: (photoId, adjustments) =>
    set((state) => ({
      photos: state.photos.map((photo) =>
        photo.id === photoId
          ? { ...photo, adjustments: { ...photo.adjustments, ...adjustments } }
          : photo
      ),
    })),

  applyFilterToAll: (filterName) =>
    set((state) => ({
      activeFilter: filterName,
    })),

  setIsProcessing: (val) => set({ isProcessing: val }),

  setIsWatermarked: (val) => set({ isWatermarked: val }),

  setPaymentCompleted: (status) => set({ paymentCompleted: status }),

  setError: (msg) => set({ error: msg }),

  reset: () => set(initialState),

  // Locked Spec v4.4 Part 4 Actions Implementation
  setCutoutStatus: (status, url = null) =>
    set({
      cutoutStatus: status,
      cutoutUrl: url !== undefined ? url : get().cutoutUrl,
    }),

  setBackgroundPreset: (preset) => set({ backgroundPreset: preset }),

  setCustomBgObjectUrl: (url) => {
    const previousUrl = get().customBgObjectUrl
    if (previousUrl && previousUrl !== url && previousUrl.startsWith('blob:')) {
      try {
        URL.revokeObjectURL(previousUrl)
        console.log('[photoStore] Revoked previous custom BG Blob URL to prevent memory leak.')
      } catch (err) {
        console.warn('[photoStore] Error revoking blob URL:', err)
      }
    }
    set({ customBgObjectUrl: url })
  },

  setBackdropCache: (category, results) =>
    set((state) => ({
      backdropSearchCache: { ...state.backdropSearchCache, [category]: results },
    })),

  // Locked Spec v4.5 Actions Implementation
  setActivePresetCategory: (category) => set({ activePresetCategory: category }),

  setActivePresetProfile: (preset) => set({ activePresetProfile: preset }),

  updateSubjectTransform: (transform) =>
    set((state) => ({
      subjectTransform: { ...state.subjectTransform, ...transform },
    })),
  resetSubjectTransform: () =>
    set({ subjectTransform: { scale: 100, offsetX: 0, offsetY: 0 } }),
  updateShadowSettings: (settings) =>
    set((state) => ({
      subjectTransform: {
    scale: 100,
    offsetX: 0,
    offsetY: 0,
  },
  shadowSettings: { ...state.shadowSettings, ...settings },
    })),

  setAspectPresetId: (presetId) => set({ aspectPresetId: presetId }),

  setShowSafetyGrid: (show) => set({ showSafetyGrid: show }),
}))
