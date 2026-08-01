'use client'

import { use, useEffect, useMemo, useState } from 'react'
import { ArrowLeft, ArrowRight, Lock, RotateCcw, Loader2 } from 'lucide-react'
import Link from 'next/link'
import SequenceBar from '@/components/SequenceBar'
import { useProjectStore, Shot } from '@/store/projectStore'
import { api } from '@/lib/api'

// Mock shots — same as gallery (later from API/store)
const MOCK_SHOTS: Shot[] = Array.from({ length: 12 }, (_, i) => ({
  id: `shot-${i + 1}`,
  shotNumber: i + 1,
  filename: `scene_01_take_${i + 1}.mp4`,
  duration: Math.floor(Math.random() * 120) + 10,
  thumbnailUrl: `https://picsum.photos/seed/${i + 10}/640/360`,
  rawVideoUrl: '',
  status: 'available',
}))

export default function RoughCutPage({
  params: paramsPromise,
}: {
  params: Promise<{ id: string; sceneId: string }>
}) {
  const params = use(paramsPromise)
  const {
    setProjectId, setSceneId, setUploadedShots,
    uploadedShots, selectedShotIds, removeShot,
    roughCutUrl, setRoughCutUrl,
    sceneLocked, lockScene,
  } = useProjectStore()

  const [isJoining, setIsJoining] = useState(false)
  const [showLockConfirm, setShowLockConfirm] = useState(false)

  useEffect(() => {
    setProjectId(params.id)
    setSceneId(params.sceneId)
    if (uploadedShots.length === 0) setUploadedShots(MOCK_SHOTS)
  }, [params.id, params.sceneId])

  // Ordered selected Shot objects
  const selectedShots = useMemo(
    () => selectedShotIds
      .map((id) => uploadedShots.find((s) => s.id === id))
      .filter(Boolean) as Shot[],
    [selectedShotIds, uploadedShots]
  )

  // Total duration
  const totalDuration = useMemo(
    () => selectedShots.reduce((acc, s) => acc + s.duration, 0),
    [selectedShots]
  )

  const formatDuration = (sec: number) => {
    const m = Math.floor(sec / 60)
    const s = Math.floor(sec % 60)
    return `${m}m ${s}s`
  }

  // Real API join — calls FFmpeg on backend
  const handleJoin = async () => {
    if (selectedShotIds.length === 0) return
    setIsJoining(true)
    try {
      const result = await api.roughcut.join(params.sceneId, selectedShotIds)
      if (result.previewUrl) {
        setRoughCutUrl(`http://localhost:4000${result.previewUrl}`)
      } else if (result.demo) {
        // Demo mode: no raw files on disk yet
        setRoughCutUrl(null)
        alert('Demo mode: Upload real video files to see the rough cut preview.')
      }
    } catch (err) {
      console.error('Join failed:', err)
      alert('FFmpeg join failed. Is the backend server running on port 4000?')
    } finally {
      setIsJoining(false)
    }
  }

  const handleLockConfirm = () => {
    lockScene()
    setShowLockConfirm(false)
  }

  return (
    <main className="min-h-screen bg-zinc-950 text-white flex flex-col">

      {/* Top bar */}
      <header className="sticky top-0 z-40 bg-zinc-950/90 backdrop-blur border-b border-white/10 px-6 py-4">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Link
              href={`/project/${params.id}/scene/${params.sceneId}/gallery`}
              className="text-zinc-400 hover:text-white transition-colors"
              aria-label="Back to gallery"
            >
              <ArrowLeft size={20} />
            </Link>
            <div>
              <h1 className="text-base font-semibold">Rough Cut — Scene {params.sceneId}</h1>
              <p className="text-xs text-zinc-500">
                {selectedShots.length} shots • Total {formatDuration(totalDuration)}
              </p>
            </div>
          </div>

          {/* Lock Scene button */}
          {!sceneLocked && (
            <button
              onClick={() => setShowLockConfirm(true)}
              disabled={selectedShots.length === 0}
              className={`
                flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold transition-all
                ${selectedShots.length > 0
                  ? 'bg-emerald-600 hover:bg-emerald-500 text-white'
                  : 'bg-zinc-800 text-zinc-500 cursor-not-allowed'
                }
              `}
            >
              <Lock size={15} />
              Lock Scene
            </button>
          )}
          {sceneLocked && (
            <span className="flex items-center gap-2 text-emerald-400 text-sm font-semibold">
              <Lock size={15} />
              Scene Locked ✓
            </span>
          )}
        </div>
      </header>

      <div className="flex-1 max-w-7xl mx-auto w-full px-6 py-8 flex flex-col gap-8">

        {/* ── Preview Player ── */}
        <section>
          <h2 className="text-sm font-semibold text-zinc-400 uppercase tracking-widest mb-3">
            Rough Cut Preview
          </h2>
          <div className="relative rounded-2xl overflow-hidden bg-zinc-900 border border-white/10 aspect-video flex items-center justify-center">
            {roughCutUrl ? (
              <video
                key={roughCutUrl}
                src={roughCutUrl}
                controls
                className="w-full h-full object-contain"
              />
            ) : (
              <div className="flex flex-col items-center gap-3 text-zinc-600">
                <div className="w-16 h-16 rounded-full bg-zinc-800 flex items-center justify-center">
                  <ArrowRight size={28} className="text-zinc-500" />
                </div>
                <p className="text-sm">Select shots and click "Join Shots"</p>
              </div>
            )}
          </div>

          {/* Join button */}
          <div className="mt-4 flex gap-3">
            <button
              onClick={handleJoin}
              disabled={isJoining || selectedShots.length === 0 || sceneLocked}
              className={`
                flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold transition-all
                ${selectedShots.length > 0 && !sceneLocked
                  ? 'bg-violet-600 hover:bg-violet-500 text-white'
                  : 'bg-zinc-800 text-zinc-500 cursor-not-allowed'
                }
              `}
            >
              {isJoining
                ? <><Loader2 size={16} className="animate-spin" /> Joining...</>
                : <><ArrowRight size={16} /> Join Shots</>
              }
            </button>

            {roughCutUrl && !sceneLocked && (
              <button
                onClick={() => setRoughCutUrl(null)}
                className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm text-zinc-400 hover:text-white border border-white/10 hover:border-white/30 transition-all"
              >
                <RotateCcw size={15} />
                Reset
              </button>
            )}
          </div>
        </section>

        {/* ── Sequence Bar ── */}
        <section>
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-sm font-semibold text-zinc-400 uppercase tracking-widest">
              Shot Sequence ({selectedShots.length})
            </h2>
            <Link
              href={`/project/${params.id}/scene/${params.sceneId}/gallery`}
              className="text-xs text-violet-400 hover:text-violet-300 transition-colors"
            >
              + Add More Shots
            </Link>
          </div>
          <SequenceBar selectedShots={selectedShots} />
          {selectedShots.length > 0 && !sceneLocked && (
            <p className="text-xs text-zinc-600 mt-2">
              💡 Hover over a shot thumbnail and click ❌ to remove it from sequence
            </p>
          )}
        </section>
      </div>

      {/* ── Scene Lock Confirm Modal ── */}
      {showLockConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm px-4">
          <div className="bg-zinc-900 rounded-2xl border border-white/10 p-6 max-w-sm w-full shadow-2xl">
            <h3 className="text-lg font-bold text-white mb-2">⚠️ Lock Scene?</h3>
            <p className="text-sm text-zinc-400 mb-6">
              Locking this scene will clear raw temporary footage from the server. This action cannot be undone.
            </p>
            <div className="flex gap-3">
              <button
                onClick={() => setShowLockConfirm(false)}
                className="flex-1 py-2.5 rounded-xl border border-white/10 text-zinc-300 hover:bg-white/5 text-sm transition-all"
              >
                Cancel
              </button>
              <button
                onClick={handleLockConfirm}
                className="flex-1 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-sm font-semibold transition-all"
              >
                Yes, Lock Scene
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  )
}
