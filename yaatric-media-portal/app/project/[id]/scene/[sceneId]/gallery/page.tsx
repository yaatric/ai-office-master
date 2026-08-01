'use client'

import { use, useEffect } from 'react'
import { ArrowRight, Film } from 'lucide-react'
import ShotGallery from '@/components/ShotGallery'
import { useProjectStore, Shot } from '@/store/projectStore'

// ─── Mock Data (replaced by real API data later) ─────────────────────────────
const MOCK_SHOTS: Shot[] = Array.from({ length: 12 }, (_, i) => ({
  id: `shot-${i + 1}`,
  shotNumber: i + 1,
  filename: `scene_01_take_${i + 1}.mp4`,
  duration: Math.floor(Math.random() * 120) + 10,
  thumbnailUrl: `https://picsum.photos/seed/${i + 10}/640/360`,
  rawVideoUrl: '',
  status: 'available',
}))

// ─────────────────────────────────────────────────────────────────────────────

export default function GalleryPage({
  params: paramsPromise,
}: {
  params: Promise<{ id: string; sceneId: string }>
}) {
  const params = use(paramsPromise)
  const {
    setProjectId,
    setSceneId,
    setUploadedShots,
    uploadedShots,
    selectedShotIds,
  } = useProjectStore()

  useEffect(() => {
    setProjectId(params.id)
    setSceneId(params.sceneId)
    setUploadedShots(MOCK_SHOTS)
  }, [params.id, params.sceneId, setProjectId, setSceneId, setUploadedShots])

  return (
    <main className="min-h-screen bg-zinc-950 text-white">
      {/* Top bar */}
      <header className="sticky top-0 z-40 bg-zinc-950/90 backdrop-blur border-b border-white/10 px-6 py-4">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Film size={22} className="text-violet-400" />
            <div>
              <h1 className="text-base font-semibold leading-tight">Scene {params.sceneId} — Shot Gallery</h1>
              <p className="text-xs text-zinc-500">
                {uploadedShots.length} shots uploaded • {selectedShotIds.length} selected
              </p>
            </div>
          </div>

          <button
            disabled={selectedShotIds.length === 0}
            className={`
              flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold
              transition-all duration-200
              ${selectedShotIds.length > 0
                ? 'bg-violet-600 hover:bg-violet-500 text-white'
                : 'bg-zinc-800 text-zinc-500 cursor-not-allowed'
              }
            `}
            aria-label="Proceed to rough cut"
          >
            View Rough Cut
            <ArrowRight size={16} />
          </button>
        </div>
      </header>

      {/* Page content */}
      <div className="max-w-7xl mx-auto px-6 py-8">
        {/* Instruction banner */}
        <div className="mb-6 rounded-xl bg-violet-950/40 border border-violet-500/20 px-5 py-4">
          <p className="text-sm text-violet-300 font-medium">
            📽️ All uploaded shots are displayed below. Click to select shots in your desired sequence to generate the Rough Cut.
          </p>
        </div>

        {/* Shot Gallery */}
        <ShotGallery shots={uploadedShots} />
      </div>
    </main>
  )
}
