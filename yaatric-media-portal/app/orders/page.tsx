'use client'

import React, { useEffect, useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import {
  Clock,
  CheckCircle2,
  Lock,
  Upload,
  Download,
  Plus,
  RefreshCw,
  Video,
  Camera,
  Layers,
  LogOut,
  UserCheck,
} from 'lucide-react'
import { useBusinessStore, Order } from '@/store/businessStore'
import { resolveStudioTarget } from '@/lib/studio-routing'

export default function ClientOrdersPage() {
  const router = useRouter()
  const { myOrders, fetchMyOrders, loading } = useBusinessStore()
  const [currentUser, setCurrentUser] = useState<{ id: string; name: string; email: string; role: string } | null>(null)
  const [authChecking, setAuthChecking] = useState<boolean>(true)

  useEffect(() => {
    fetch('/api/auth/me')
      .then((res) => {
        if (!res.ok) throw new Error('Unauthenticated')
        return res.json()
      })
      .then((data) => {
        if (!data || !data.id) {
          router.push('/login?redirect=/orders')
        } else {
          setCurrentUser(data)
          fetchMyOrders()
          setAuthChecking(false)
        }
      })
      .catch(() => {
        router.push('/login?redirect=/orders')
      })
  }, [fetchMyOrders, router])

  const handleLogout = async () => {
    try {
      await fetch('/api/auth/logout', { method: 'POST' })
    } catch (err) {
      console.error('Logout error:', err)
    }
    router.push('/login?redirect=/orders')
  }

  const getStatusBadge = (order: Order) => {
    switch (order.status) {
      case 'pending_approval':
        return (
          <span className="flex items-center gap-1.5 text-xs font-semibold text-amber-400 bg-amber-500/10 px-3 py-1 rounded-full border border-amber-500/20">
            <Clock size={12} /> Stage 1 — Awaiting Admin Approval
          </span>
        )
      case 'approved_upload':
        return (
          <span className="flex items-center gap-1.5 text-xs font-semibold text-emerald-400 bg-emerald-500/10 px-3 py-1 rounded-full border border-emerald-500/20">
            <CheckCircle2 size={12} /> Stage 2 — Upload Unlocked
          </span>
        )
      case 'processing':
        return (
          <span className="flex items-center gap-1.5 text-xs font-semibold text-blue-400 bg-blue-500/10 px-3 py-1 rounded-full border border-blue-500/20">
            <RefreshCw size={12} className="animate-spin" /> Processing in Studio
          </span>
        )
      case 'payment_verified':
      case 'download_unlocked':
        return (
          <span className="flex items-center gap-1.5 text-xs font-semibold text-emerald-400 bg-emerald-500/10 px-3 py-1 rounded-full border border-emerald-500/20">
            <CheckCircle2 size={12} /> High-Res Download Unlocked
          </span>
        )
      default:
        return (
          <span className="flex items-center gap-1.5 text-xs font-semibold text-zinc-400 bg-zinc-800 px-3 py-1 rounded-full border border-white/5">
            <Lock size={12} /> {order.status}
          </span>
        )
    }
  }

  if (authChecking) {
    return (
      <main className="min-h-screen bg-zinc-950 text-white flex items-center justify-center">
        <div className="flex items-center gap-3 bg-zinc-900 border border-white/10 px-6 py-4 rounded-2xl">
          <RefreshCw size={20} className="animate-spin text-violet-500" />
          <span className="text-sm font-semibold text-zinc-300">Verifying Client Session...</span>
        </div>
      </main>
    )
  }

  return (
    <main className="min-h-screen bg-zinc-950 text-white flex flex-col">
      {/* Navbar */}
      <header className="border-b border-white/10 px-6 py-4 bg-zinc-950/90 backdrop-blur sticky top-0 z-40">
        <div className="max-w-6xl mx-auto flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-violet-600 flex items-center justify-center text-white font-bold text-sm">
              YM
            </div>
            <div>
              <h1 className="text-base font-bold leading-tight">Client Order Dashboard</h1>
              {currentUser && (
                <div className="flex items-center gap-1.5 text-xs text-zinc-400 mt-0.5">
                  <UserCheck size={13} className="text-emerald-400" />
                  <span>Logged in as:</span>
                  <span className="text-white font-semibold">{currentUser.name}</span>
                  <span className="text-zinc-500">({currentUser.email})</span>
                </div>
              )}
            </div>
          </div>

          <div className="flex items-center gap-3">
            <Link
              href="/intake"
              className="flex items-center gap-2 px-4 py-2 rounded-xl bg-violet-600 hover:bg-violet-500 text-white text-xs font-bold transition-all shadow-md shadow-violet-600/20"
            >
              <Plus size={16} /> New Request Brief
            </Link>

            <button
              onClick={handleLogout}
              className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-zinc-900 border border-white/10 hover:border-red-500/40 text-zinc-400 hover:text-red-400 text-xs font-semibold transition-all"
              title="Logout from this client account"
            >
              <LogOut size={14} /> Logout
            </button>
          </div>
        </div>
      </header>

      {/* Main Order List */}
      <div className="max-w-6xl mx-auto w-full px-6 py-8 flex flex-col gap-6">
        <div className="flex items-center justify-between">
          <h2 className="text-xs font-bold text-zinc-400 uppercase tracking-wider">
            Your Orders ({myOrders.length})
          </h2>
          <button
            onClick={() => fetchMyOrders()}
            className="flex items-center gap-1.5 text-xs text-zinc-400 hover:text-white transition-colors"
          >
            <RefreshCw size={14} className={loading ? 'animate-spin' : ''} /> Refresh
          </button>
        </div>

        {myOrders.length === 0 ? (
          <div className="bg-zinc-900 border border-white/10 rounded-2xl p-12 text-center flex flex-col items-center justify-center gap-4">
            <Layers size={36} className="text-zinc-600" />
            <div>
              <p className="text-base font-bold text-white">No active orders yet</p>
              <p className="text-xs text-zinc-500 mt-1">Submit a Stage-1 brief to start your first project</p>
            </div>
            <Link
              href="/intake"
              className="mt-2 px-5 py-2.5 rounded-xl bg-violet-600 hover:bg-violet-500 text-white text-xs font-bold transition-all"
            >
              Submit Project Brief
            </Link>
          </div>
        ) : (
          <div className="flex flex-col gap-4">
            {myOrders.map((order) => (
              <div
                key={order.id}
                className="bg-zinc-900 border border-white/10 rounded-2xl p-5 flex flex-col md:flex-row md:items-center justify-between gap-4"
              >
                <div className="flex items-start gap-4">
                  <div className="w-10 h-10 rounded-xl bg-zinc-800 border border-white/10 flex items-center justify-center text-violet-400 shrink-0">
                    {order.type === 'video' ? <Video size={20} /> : <Camera size={20} />}
                  </div>

                  <div className="flex flex-col gap-1">
                    <div className="flex items-center gap-3 flex-wrap">
                      <span className="text-sm font-bold text-white capitalize">
                        {order.type} Service — {order.category}
                      </span>
                      {getStatusBadge(order)}
                    </div>
                    <p className="text-xs text-zinc-500">
                      ID: {order.id} • Created {new Date(order.created_at).toLocaleDateString()}
                    </p>
                  </div>
                </div>

                {/* Dynamic Actions based on Order Status */}
                <div className="flex items-center gap-3 border-t md:border-t-0 border-white/10 pt-3 md:pt-0">
                  {order.status === 'approved_upload' && (() => {
                    const target = resolveStudioTarget(order.id, order.type, order.category)
                    return target ? (
                      <Link
                        href={target.route}
                        className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs transition-all flex items-center gap-2 shadow-lg shadow-emerald-600/20"
                      >
                        <Upload size={14} /> Open {target.label} Studio & Upload Files
                      </Link>
                    ) : (
                      <span className="text-xs text-rose-400 italic">
                        Workspace unavailable — contact support
                      </span>
                    )
                  })()}

                  {order.status === 'download_unlocked' && (
                    <button
                      onClick={() => alert(`Downloading High-Res Un-watermarked files for ${order.id}...`)}
                      className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs transition-all flex items-center gap-2 shadow-lg shadow-emerald-600/20"
                    >
                      <Download size={14} /> Download High-Res Files
                    </button>
                  )}

                  {order.status === 'pending_approval' && (
                    <span className="text-xs text-zinc-500 italic">
                      Admin is reviewing your scope...
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </main>
  )
}
