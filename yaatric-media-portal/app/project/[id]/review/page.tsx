'use client'

import { use } from 'react'
import { ArrowLeft, ArrowRight, Download, Film } from 'lucide-react'
import Link from 'next/link'

// Mock scene data (replaced by API later)
const MOCK_SCENES = [
  { id: 's1', sceneNumber: 1, duration: 142, status: 'locked', lockedAt: '2026-07-24' },
  { id: 's2', sceneNumber: 2, duration: 98,  status: 'locked', lockedAt: '2026-07-24' },
  { id: 's3', sceneNumber: 3, duration: 210, status: 'locked', lockedAt: '2026-07-24' },
]

const MOCK_FINAL_URL = '' // Replaced by real render output URL

export default function ReviewPage({
  params: paramsPromise,
}: {
  params: Promise<{ id: string }>
}) {
  const params = use(paramsPromise)

  const totalDuration = MOCK_SCENES.reduce((a, s) => a + s.duration, 0)

  const fmt = (sec: number) => {
    const m = Math.floor(sec / 60)
    const s = sec % 60
    return `${m}m ${s}s`
  }

  return (
    <main className="min-h-screen bg-zinc-950 text-white">

      {/* Header */}
      <header className="sticky top-0 z-40 bg-zinc-950/90 backdrop-blur border-b border-white/10 px-6 py-4">
        <div className="max-w-5xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Link href="/dashboard" className="text-zinc-400 hover:text-white transition-colors">
              <ArrowLeft size={20} />
            </Link>
            <div>
              <h1 className="text-base font-semibold">Full Movie Review</h1>
              <p className="text-xs text-zinc-500">{MOCK_SCENES.length} Scene • Total {fmt(totalDuration)}</p>
            </div>
          </div>
          <Link
            href={`/project/${params.id}/post`}
            className="flex items-center gap-2 px-4 py-2 rounded-lg bg-violet-600 hover:bg-violet-500 text-white text-sm font-semibold transition-all"
          >
            Post Production
            <ArrowRight size={15} />
          </Link>
        </div>
      </header>

      <div className="max-w-5xl mx-auto px-6 py-8 flex flex-col gap-8">

        {/* Full movie player */}
        <section>
          <h2 className="text-sm font-semibold text-zinc-400 uppercase tracking-widest mb-3">Final Preview</h2>
          <div className="rounded-2xl overflow-hidden bg-zinc-900 border border-white/10 aspect-video flex items-center justify-center">
            {MOCK_FINAL_URL ? (
              <video src={MOCK_FINAL_URL} controls className="w-full h-full" />
            ) : (
              <div className="flex flex-col items-center gap-3 text-zinc-600">
                <Film size={40} />
                <p className="text-sm">Render সম্পন্ন হলে এখানে Full Movie দেখা যাবে</p>
              </div>
            )}
          </div>
        </section>

        {/* Scene list */}
        <section>
          <h2 className="text-sm font-semibold text-zinc-400 uppercase tracking-widest mb-3">Locked Scenes</h2>
          <div className="flex flex-col gap-2">
            {MOCK_SCENES.map((scene) => (
              <div
                key={scene.id}
                className="flex items-center justify-between px-5 py-4 rounded-xl bg-zinc-900 border border-white/10"
              >
                <div className="flex items-center gap-4">
                  <div className="w-9 h-9 rounded-lg bg-violet-600/20 flex items-center justify-center text-violet-400 font-bold text-sm">
                    {scene.sceneNumber}
                  </div>
                  <div>
                    <p className="text-sm font-medium text-white">Scene {scene.sceneNumber}</p>
                    <p className="text-xs text-zinc-500">Duration: {fmt(scene.duration)} • Locked: {scene.lockedAt}</p>
                  </div>
                </div>
                <Link
                  href={`/project/${params.id}/scene/${scene.id}/roughcut`}
                  className="text-xs text-zinc-500 hover:text-violet-400 transition-colors"
                >
                  Review
                </Link>
              </div>
            ))}
          </div>
        </section>

        {/* Download button */}
        <div className="flex justify-center">
          <button
            disabled={!MOCK_FINAL_URL}
            className={`flex items-center gap-2 px-6 py-3 rounded-xl text-sm font-semibold transition-all
              ${MOCK_FINAL_URL
                ? 'bg-emerald-600 hover:bg-emerald-500 text-white'
                : 'bg-zinc-800 text-zinc-500 cursor-not-allowed'
              }`}
          >
            <Download size={16} />
            Final Movie Download করুন
          </button>
        </div>
      </div>
    </main>
  )
}
