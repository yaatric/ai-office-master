'use client'

import React, { useEffect, useState } from 'react'
import Link from 'next/link'
import { Film, Clock, CheckCircle2, Loader2, Plus, ArrowRight, AlertCircle, FileText } from 'lucide-react'
import { resolveStudioTarget } from '@/lib/studio-routing'

interface ClientOrder {
  id: string
  type: 'video' | 'photo'
  category: string
  duration_tier?: string
  estimated_price?: number
  status: string
  created_at: string
}

const CATEGORY_LABELS: Record<string, string> = {
  reels: 'Instagram Reel',
  youtube: 'YouTube Vlog',
  commercial: 'Commercial Ad',
  podcast: 'Podcast Video',
  corporate: 'Corporate Video',
  retouch: 'Photo Retouch',
  album: 'Wedding Album',
  'flex-design': 'Flex & Banner',
}

const STATUS_CONFIG: Record<string, { label: string; color: string; bg: string }> = {
  pending_approval: { label: '⏳ Pending Admin Upload Gate Approval', color: 'text-amber-400', bg: 'bg-amber-400/10' },
  approved_upload: { label: '🚀 Ready for File Upload', color: 'text-emerald-400', bg: 'bg-emerald-400/10' },
  editing_in_progress: { label: '🎨 Editing in Progress', color: 'text-blue-400', bg: 'bg-blue-400/10' },
  payment_verified: { label: '💳 Payment Verified', color: 'text-emerald-400', bg: 'bg-emerald-400/10' },
  download_ready: { label: '⚡ Clean Download Ready', color: 'text-violet-400', bg: 'bg-violet-400/10' },
}

export default function DashboardPage() {
  const [orders, setOrders] = useState<ClientOrder[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    fetch('/api/orders/my-orders')
      .then((res) => {
        if (!res.ok) throw new Error('Please log in to view your projects')
        return res.json()
      })
      .then((data) => {
        setOrders(data)
        setLoading(false)
      })
      .catch((err: any) => {
        setError(err.message || 'Failed to fetch client projects')
        setLoading(false)
      })
  }, [])

  return (
    <main className="min-h-screen bg-zinc-950 text-white">
      {/* Top navbar */}
      <header className="border-b border-white/10 px-6 py-4 sticky top-0 bg-zinc-950/90 backdrop-blur z-40">
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2">
            <Film size={22} className="text-violet-400" />
            <span className="text-lg font-bold tracking-tight">Yaatric Client Hub</span>
          </Link>
          <div className="flex items-center gap-3">
            <Link
              href="/orders"
              className="px-3.5 py-1.5 rounded-xl bg-zinc-900 border border-white/10 hover:border-violet-500/50 text-xs font-semibold text-zinc-300 transition-colors"
            >
              My Orders & Status
            </Link>
          </div>
        </div>
      </header>

      <div className="max-w-6xl mx-auto px-6 py-10">
        {/* Page title */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
          <div>
            <h1 className="text-2xl font-bold">Your Client Projects</h1>
            <p className="text-zinc-400 text-sm mt-1">
              Track active video & photo editing projects and launch studio workspaces
            </p>
          </div>
          <Link
            href="/intake?type=video&category=youtube"
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-violet-600 hover:bg-violet-500 text-white text-sm font-semibold transition-all shadow-lg shadow-violet-600/20 self-start sm:self-auto"
          >
            <Plus size={16} />
            Submit New Project Brief
          </Link>
        </div>

        {loading ? (
          <div className="flex items-center justify-center py-20">
            <Loader2 className="animate-spin text-violet-500" size={32} />
          </div>
        ) : error ? (
          <div className="bg-rose-950/40 border border-rose-500/30 p-6 rounded-2xl flex items-center gap-3 text-rose-300">
            <AlertCircle size={20} className="shrink-0" />
            <span>{error}</span>
          </div>
        ) : orders.length === 0 ? (
          /* Empty State */
          <div className="bg-zinc-900 border border-white/10 rounded-3xl p-12 text-center flex flex-col items-center gap-4">
            <div className="w-16 h-16 rounded-2xl bg-violet-500/10 border border-violet-500/30 flex items-center justify-center text-violet-400">
              <FileText size={32} />
            </div>
            <h2 className="text-lg font-bold text-white">No Active Projects Yet</h2>
            <p className="text-sm text-zinc-400 max-w-md">
              Start by submitting your first Video or Photo editing project brief. Once approved by our team, your studio workspace will unlock here.
            </p>
            <Link
              href="/intake?type=video&category=youtube"
              className="mt-2 px-5 py-3 rounded-xl bg-violet-600 hover:bg-violet-500 text-white text-xs font-bold transition-all shadow-lg shadow-violet-600/20"
            >
              Start First Project Brief →
            </Link>
          </div>
        ) : (
          /* Real Database Order Cards */
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {orders.map((order) => {
              const statusCfg = STATUS_CONFIG[order.status] || {
                label: order.status,
                color: 'text-zinc-400',
                bg: 'bg-zinc-800',
              }
              const categoryLabel = CATEGORY_LABELS[order.category] || order.category
              const studioTarget = resolveStudioTarget(order.id, order.type, order.category)

              return (
                <div
                  key={order.id}
                  className="rounded-3xl bg-zinc-900 border border-white/10 hover:border-violet-500/40 transition-all p-6 flex flex-col justify-between min-h-[220px] shadow-xl"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-3">
                      <span className="text-xs font-bold uppercase tracking-wider text-amber-400 bg-amber-400/10 px-2.5 py-1 rounded-lg border border-amber-400/20">
                        {order.type.toUpperCase()} • {categoryLabel}
                      </span>
                      <span className="text-[11px] text-zinc-500 font-mono">#{order.id.slice(0, 8)}</span>
                    </div>

                    <h3 className="text-base font-bold text-white mb-2">
                      {categoryLabel} Project
                    </h3>

                    <div className={`inline-flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-xl font-medium mb-4 ${statusCfg.bg} ${statusCfg.color}`}>
                      <span>{statusCfg.label}</span>
                    </div>
                  </div>

                  <div className="pt-4 border-t border-white/5 flex flex-col gap-3">
                    <div className="flex items-center justify-between text-xs text-zinc-400">
                      <span>Est. Price: ₹{order.estimated_price || 0}</span>
                      <span>{new Date(order.created_at).toLocaleDateString()}</span>
                    </div>

                    {order.status === 'approved_upload' || order.status === 'editing_in_progress' ? (
                      studioTarget ? (
                        <Link
                          href={studioTarget.route}
                          className="w-full py-3 rounded-xl bg-violet-600 hover:bg-violet-500 text-white font-bold text-xs transition-all flex items-center justify-center gap-2 shadow-lg shadow-violet-600/20"
                        >
                          🚀 Open {studioTarget.label} Studio <ArrowRight size={14} />
                        </Link>
                      ) : (
                        <div className="bg-rose-950/40 border border-rose-500/30 p-2.5 rounded-xl text-[11px] text-rose-300 text-center">
                          Workspace unavailable — contact support
                        </div>
                      )
                    ) : (
                      <div className="text-[11px] text-zinc-500 italic text-center py-2 bg-zinc-950/50 rounded-xl">
                        Waiting for Admin Gate Approval
                      </div>
                    )}
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </div>
    </main>
  )
}
