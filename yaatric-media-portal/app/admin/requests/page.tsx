'use client'

import React, { useEffect } from 'react'
import Link from 'next/link'
import {
  Inbox,
  CheckCircle2,
  Clock,
  ShieldCheck,
  Video,
  Camera,
  RefreshCw,
  HardDrive,
  CreditCard,
  UserCheck,
} from 'lucide-react'
import { useBusinessStore } from '@/store/businessStore'

export default function AdminPendingRequestsPage() {
  const { pendingRequests, fetchPendingRequests, approveUpload, loading } = useBusinessStore()

  useEffect(() => {
    fetchPendingRequests()
  }, [fetchPendingRequests])

  const handleApprove = async (orderId: string) => {
    const ok = await approveUpload(orderId)
    if (ok) {
      alert(`Order ${orderId} approved! Client can now upload raw files to Studio.`)
    }
  }

  return (
    <main className="min-h-screen bg-zinc-950 text-white flex flex-col">
      {/* Admin Navbar */}
      <header className="border-b border-white/10 px-6 py-4 bg-zinc-950/90 backdrop-blur sticky top-0 z-40">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-amber-500 flex items-center justify-center text-zinc-950 font-black text-xs">
              ADMIN
            </div>
            <div>
              <h1 className="text-base font-bold text-white leading-tight">Yaatric Business OS</h1>
              <p className="text-xs text-zinc-500">Stage-1 Intake Approval Queue</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Link
              href="/admin/requests"
              className="px-3.5 py-2 rounded-xl bg-amber-500/10 text-amber-400 border border-amber-500/20 text-xs font-bold flex items-center gap-2"
            >
              <UserCheck size={14} /> Requests ({pendingRequests.length})
            </Link>
            <Link
              href="/admin/payment"
              className="px-3.5 py-2 rounded-xl bg-zinc-900 hover:bg-zinc-800 text-zinc-300 border border-white/10 text-xs font-semibold flex items-center gap-2 transition-colors"
            >
              <CreditCard size={14} /> Payments
            </Link>
            <Link
              href="/admin/storage"
              className="px-3.5 py-2 rounded-xl bg-zinc-900 hover:bg-zinc-800 text-zinc-300 border border-white/10 text-xs font-semibold flex items-center gap-2 transition-colors"
            >
              <HardDrive size={14} /> Storage
            </Link>
          </div>
        </div>
      </header>

      {/* Pending Requests Queue */}
      <div className="max-w-6xl mx-auto w-full px-6 py-8 flex flex-col gap-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Inbox size={18} className="text-amber-400" />
            <h2 className="text-sm font-bold text-white">
              Stage 1 Pending Requests ({pendingRequests.length})
            </h2>
          </div>
          <button
            onClick={() => fetchPendingRequests()}
            className="flex items-center gap-1.5 text-xs text-zinc-400 hover:text-white transition-colors"
          >
            <RefreshCw size={14} className={loading ? 'animate-spin' : ''} /> Refresh Queue
          </button>
        </div>

        {pendingRequests.length === 0 ? (
          <div className="bg-zinc-900 border border-white/10 rounded-2xl p-12 text-center flex flex-col items-center justify-center gap-3">
            <CheckCircle2 size={36} className="text-emerald-400" />
            <div>
              <p className="text-base font-bold text-white">Queue is Clear!</p>
              <p className="text-xs text-zinc-500 mt-1">No pending Stage-1 briefs waiting for approval</p>
            </div>
          </div>
        ) : (
          <div className="flex flex-col gap-4">
            {pendingRequests.map((req) => (
              <div
                key={req.id}
                className="bg-zinc-900 border border-white/10 rounded-2xl p-6 flex flex-col md:flex-row md:items-center justify-between gap-6"
              >
                <div className="flex items-start gap-4">
                  <div className="w-11 h-11 rounded-xl bg-amber-500/20 border border-amber-500/30 flex items-center justify-center text-amber-400 shrink-0">
                    {req.type === 'video' ? <Video size={22} /> : <Camera size={22} />}
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <div className="flex items-center gap-3">
                      <span className="text-base font-bold text-white capitalize">
                        {req.type} Service — {req.category}
                      </span>
                      <span className="text-[11px] font-bold text-amber-400 bg-amber-500/10 px-2.5 py-0.5 rounded-full border border-amber-500/20">
                        Awaiting Upload Gate
                      </span>
                    </div>

                    <p className="text-xs text-zinc-400">
                      Order ID: <code className="text-zinc-300 font-mono">{req.id}</code> • Client: {req.client_email || req.client_id}
                    </p>

                    {req.proxy_note && (
                      <p className="text-xs text-zinc-400 bg-zinc-950/60 border border-white/5 p-2.5 rounded-xl italic">
                        "{req.proxy_note}"
                      </p>
                    )}

                    <div className="flex items-center gap-1.5 flex-wrap mt-1">
                      {req.tasks.map((t, idx) => (
                        <span
                          key={idx}
                          className="text-[10px] font-semibold text-zinc-300 bg-zinc-800 px-2 py-0.5 rounded border border-white/5"
                        >
                          ✓ {t}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-3 shrink-0">
                  <button
                    onClick={() => handleApprove(req.id)}
                    className="w-full md:w-auto px-5 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs transition-all flex items-center justify-center gap-2 shadow-lg shadow-emerald-600/20"
                  >
                    <ShieldCheck size={16} /> Approve & Unlock Upload Gate
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </main>
  )
}
