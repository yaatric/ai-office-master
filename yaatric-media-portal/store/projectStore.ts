import { create } from 'zustand'

// ─── Types ────────────────────────────────────────────────────────────────────

export interface Shot {
  id: string
  shotNumber: number
  filename: string
  duration: number          // seconds
  thumbnailUrl: string
  rawVideoUrl: string
  status: 'available' | 'selected' | 'deleted'
}

export interface Scene {
  id: string
  sceneNumber: number
  status: 'uploading' | 'editing' | 'locked'
  lockedAt?: string
  roughCutPath?: string
}

export interface CleanupStep {
  id: string
  action: 'remove_clap' | 'reduce_noise' | 'color_correct' | 'stabilize' | 'trim_silence'
  label: string
  question: string           // AI asks director this
  answered: boolean
  applied: boolean
}

// ─── Store State ──────────────────────────────────────────────────────────────

interface ProjectState {
  // Project identifiers
  projectId: string | null
  sceneId: string | null

  // Shot management
  uploadedShots: Shot[]
  selectedShotIds: string[]  // Ordered list — Director's chosen sequence

  // Rough cut
  roughCutUrl: string | null
  roughCutVersion: number    // Increments on each re-join

  // AI Cleanup loop
  cleanupSteps: CleanupStep[]
  currentCleanupIndex: number

  // Render state
  isRendering: boolean
  renderProgress: number     // 0–100

  // Scene state
  sceneLocked: boolean

  // UI state
  isLoading: boolean
  error: string | null
}

// ─── Store Actions ────────────────────────────────────────────────────────────

interface ProjectActions {
  // Project setup
  setProjectId: (id: string) => void
  setSceneId: (id: string) => void

  // Shot management
  setUploadedShots: (shots: Shot[]) => void
  addUploadedShot: (shot: Shot) => void

  // Core IP: Shot selection & sequence
  selectShot: (shotId: string) => void       // Add to end of sequence
  removeShot: (shotId: string) => void       // Remove from sequence, re-join
  reorderShots: (orderedIds: string[]) => void  // Drag & drop reorder

  // Rough cut
  setRoughCutUrl: (url: string | null) => void
  incrementRoughCutVersion: () => void

  // AI Cleanup
  setCleanupSteps: (steps: CleanupStep[]) => void
  answerCleanupStep: (stepId: string) => void
  nextCleanupStep: () => void

  // Scene lock
  lockScene: () => void

  // Render
  setIsRendering: (val: boolean) => void
  setRenderProgress: (val: number) => void

  // UI helpers
  setIsLoading: (val: boolean) => void
  setError: (msg: string | null) => void
  reset: () => void
}

// ─── Default Cleanup Questions (Director-guided AI) ───────────────────────────

const DEFAULT_CLEANUP_STEPS: CleanupStep[] = [
  {
    id: 'remove_clap',
    action: 'remove_clap',
    label: 'Clapper Removal',
    question: 'Does your video include clapperboard scenes that AI should trim out?',
    answered: false,
    applied: false,
  },
  {
    id: 'reduce_noise',
    action: 'reduce_noise',
    label: 'Background Noise',
    question: 'Is there noticeable background noise in audio that AI should reduce?',
    answered: false,
    applied: false,
  },
  {
    id: 'stabilize',
    action: 'stabilize',
    label: 'Video Stabilization',
    question: 'Are any shots experiencing camera shake that AI should stabilize?',
    answered: false,
    applied: false,
  },
  {
    id: 'trim_silence',
    action: 'trim_silence',
    label: 'Silence Trimming',
    question: 'Are there silent pauses at the beginning or end that should be trimmed?',
    answered: false,
    applied: false,
  },
]

// ─── Initial State ────────────────────────────────────────────────────────────

const initialState: ProjectState = {
  projectId: null,
  sceneId: null,
  uploadedShots: [],
  selectedShotIds: [],
  roughCutUrl: null,
  roughCutVersion: 0,
  cleanupSteps: DEFAULT_CLEANUP_STEPS,
  currentCleanupIndex: 0,
  isRendering: false,
  renderProgress: 0,
  sceneLocked: false,
  isLoading: false,
  error: null,
}

// ─── Zustand Store ────────────────────────────────────────────────────────────

export const useProjectStore = create<ProjectState & ProjectActions>((set, get) => ({
  ...initialState,

  // ── Project setup ──
  setProjectId: (id) => set({ projectId: id }),
  setSceneId: (id) => set({ sceneId: id }),

  // ── Shot management ──
  setUploadedShots: (shots) => set({ uploadedShots: shots }),
  addUploadedShot: (shot) =>
    set((state) => ({ uploadedShots: [...state.uploadedShots, shot] })),

  // ── Core IP: Shot selection ──
  selectShot: (shotId) =>
    set((state) => {
      if (state.selectedShotIds.includes(shotId)) return state
      return { selectedShotIds: [...state.selectedShotIds, shotId] }
    }),

  removeShot: (shotId) =>
    set((state) => ({
      selectedShotIds: state.selectedShotIds.filter((id) => id !== shotId),
    })),

  reorderShots: (orderedIds) => set({ selectedShotIds: orderedIds }),

  // ── Rough cut ──
  setRoughCutUrl: (url) => set({ roughCutUrl: url }),
  incrementRoughCutVersion: () =>
    set((state) => ({ roughCutVersion: state.roughCutVersion + 1 })),

  // ── AI Cleanup ──
  setCleanupSteps: (steps) => set({ cleanupSteps: steps }),
  answerCleanupStep: (stepId) =>
    set((state) => ({
      cleanupSteps: state.cleanupSteps.map((s) =>
        s.id === stepId ? { ...s, answered: true, applied: true } : s
      ),
    })),
  nextCleanupStep: () =>
    set((state) => ({
      currentCleanupIndex: Math.min(
        state.currentCleanupIndex + 1,
        state.cleanupSteps.length - 1
      ),
    })),

  // ── Scene lock ──
  lockScene: () => set({ sceneLocked: true }),

  // ── Render ──
  setIsRendering: (val) => set({ isRendering: val }),
  setRenderProgress: (val) => set({ renderProgress: val }),

  // ── UI ──
  setIsLoading: (val) => set({ isLoading: val }),
  setError: (msg) => set({ error: msg }),
  reset: () => set(initialState),
}))
