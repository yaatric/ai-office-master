'use client'

import { use, useState } from 'react'
import { ArrowLeft, CheckCircle2, Film, Image, Type, Users } from 'lucide-react'
import Link from 'next/link'

export default function PostPage({
  params: paramsPromise,
}: {
  params: Promise<{ id: string }>
}) {
  const params = use(paramsPromise)

  const [titleText, setTitleText] = useState('')
  const [directorName, setDirectorName] = useState('')
  const [castNames, setCastNames] = useState('')
  const [submitted, setSubmitted] = useState(false)

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    setSubmitted(true)
  }

  return (
    <main className="min-h-screen bg-zinc-950 text-white">

      {/* Header */}
      <header className="sticky top-0 z-40 bg-zinc-950/90 backdrop-blur border-b border-white/10 px-6 py-4">
        <div className="max-w-2xl mx-auto flex items-center gap-3">
          <Link href={`/project/${params.id}/review`} className="text-zinc-400 hover:text-white transition-colors">
            <ArrowLeft size={20} />
          </Link>
          <div>
            <h1 className="text-base font-semibold">Post Production</h1>
            <p className="text-xs text-zinc-500">Title Card, Cast & Crew, Poster</p>
          </div>
        </div>
      </header>

      <div className="max-w-2xl mx-auto px-6 py-8">

        {submitted ? (
          <div className="flex flex-col items-center justify-center gap-4 py-24 text-center">
            <CheckCircle2 size={48} className="text-emerald-400" />
            <h2 className="text-xl font-bold text-white">Post Production তথ্য সংরক্ষিত!</h2>
            <p className="text-zinc-400 text-sm">AI এখন Title Card, Credits ও Poster তৈরি করবে।</p>
            <Link
              href={`/project/${params.id}/review`}
              className="mt-4 px-6 py-2.5 rounded-xl bg-violet-600 hover:bg-violet-500 text-white text-sm font-semibold transition-all"
            >
              Review Page-এ ফিরুন
            </Link>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="flex flex-col gap-6">

            {/* Title Card */}
            <section className="bg-zinc-900 rounded-2xl border border-white/10 p-5">
              <div className="flex items-center gap-2 mb-4">
                <Type size={16} className="text-violet-400" />
                <h2 className="text-sm font-semibold">Title Card</h2>
              </div>
              <div className="flex flex-col gap-3">
                <div>
                  <label className="block text-xs text-zinc-400 mb-1.5" htmlFor="post-film-title">Film Title</label>
                  <input
                    id="post-film-title"
                    type="text"
                    placeholder="e.g. Ek Din"
                    value={titleText}
                    onChange={(e) => setTitleText(e.target.value)}
                    className="w-full bg-zinc-800 border border-white/10 rounded-xl px-4 py-2.5 text-white text-sm placeholder:text-zinc-600 focus:outline-none focus:border-violet-500 transition-colors"
                  />
                </div>
                <div>
                  <label className="block text-xs text-zinc-400 mb-1.5" htmlFor="post-director">Director Name</label>
                  <input
                    id="post-director"
                    type="text"
                    placeholder="e.g. Suben Das"
                    value={directorName}
                    onChange={(e) => setDirectorName(e.target.value)}
                    className="w-full bg-zinc-800 border border-white/10 rounded-xl px-4 py-2.5 text-white text-sm placeholder:text-zinc-600 focus:outline-none focus:border-violet-500 transition-colors"
                  />
                </div>
              </div>
            </section>

            {/* Cast & Crew */}
            <section className="bg-zinc-900 rounded-2xl border border-white/10 p-5">
              <div className="flex items-center gap-2 mb-4">
                <Users size={16} className="text-violet-400" />
                <h2 className="text-sm font-semibold">Cast & Crew</h2>
              </div>
              <div>
                <label className="block text-xs text-zinc-400 mb-1.5" htmlFor="post-cast">Cast Names (comma separated)</label>
                <textarea
                  id="post-cast"
                  rows={3}
                  placeholder="e.g. Arjun Roy, Priya Sen, Ratan Das"
                  value={castNames}
                  onChange={(e) => setCastNames(e.target.value)}
                  className="w-full bg-zinc-800 border border-white/10 rounded-xl px-4 py-2.5 text-white text-sm placeholder:text-zinc-600 focus:outline-none focus:border-violet-500 transition-colors resize-none"
                />
              </div>
            </section>

            {/* Poster */}
            <section className="bg-zinc-900 rounded-2xl border border-white/10 p-5">
              <div className="flex items-center gap-2 mb-4">
                <Image size={16} className="text-violet-400" />
                <h2 className="text-sm font-semibold">Poster Frame</h2>
              </div>
              <p className="text-xs text-zinc-500">
                AI স্বয়ংক্রিয়ভাবে সবচেয়ে সুন্দর frame-টি poster হিসেবে বেছে নেবে।
              </p>
              <div className="mt-3 rounded-xl border-2 border-dashed border-white/10 h-28 flex items-center justify-center text-zinc-600 text-sm">
                <Film size={20} className="mr-2" /> Auto-selected from best frame
              </div>
            </section>

            {/* Submit */}
            <button
              type="submit"
              id="post-submit-btn"
              className="w-full py-3 rounded-xl bg-violet-600 hover:bg-violet-500 text-white text-sm font-semibold transition-all"
            >
              ✅ Save করুন ও Post Production শুরু করুন
            </button>
          </form>
        )}
      </div>
    </main>
  )
}
