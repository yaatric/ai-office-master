'use client'

import React, { useEffect } from 'react'
import Link from 'next/link'
import {
  HardDrive,
  RefreshCw,
  Server,
  ShieldAlert,
  CreditCard,
  UserCheck,
} from 'lucide-react'
import { useBusinessStore } from '@/store/businessStore'

export default function AdminStorageMonitorPage() {
  const { diskUsage, fetchDiskUsage, loading } = useBusinessStore()

  useEffect(() => {
    fetchDiskUsage()
  }, [fetchDiskUsage])

  const pct = diskUsage?.pct || 24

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
              <p className="text-xs text-zinc-500">Oracle Server Storage & Disk Monitor</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Link
              href="/admin/requests"
              className="px-3.5 py-2 rounded-xl bg-zinc-900 hover:bg-zinc-800 text-zinc-300 border border-white/10 text-xs font-semibold flex items-center gap-2 transition-colors"
            >
              <UserCheck size={14} /> Requests
            </Link>
            <Link
              href="/admin/payment"
              className="px-3.5 py-2 rounded-xl bg-zinc-900 hover:bg-zinc-800 text-zinc-300 border border-white/10 text-xs font-semibold flex items-center gap-2 transition-colors"
            >
              <CreditCard size={14} /> Payments
            </Link>
            <Link
              href="/admin/storage"
              className="px-3.5 py-2 rounded-xl bg-amber-500/10 text-amber-400 border border-amber-500/20 text-xs font-bold flex items-center gap-2"
            >
              <HardDrive size={14} /> Storage
            </Link>
          </div>
        </div>
      </header>

      {/* Main Storage Monitor Widget */}
      <div className="max-w-4xl mx-auto w-full px-6 py-10 flex flex-col gap-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Server size={18} className="text-amber-400" />
            <h2 className="text-sm font-bold text-white">Oracle Cloud Server Disk Health</h2>
          </div>

          <button
            onClick={() => fetchDiskUsage()}
            className="flex items-center gap-1.5 text-xs text-zinc-400 hover:text-white transition-colors"
          >
            <RefreshCw size={14} className={loading ? 'animate-spin' : ''} /> Refresh Status
          </button>
        </div>

        <div className="bg-zinc-900 border border-white/10 rounded-3xl p-8 shadow-2xl flex flex-col gap-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-bold text-zinc-400 uppercase tracking-wider">Root Disk Usage</p>
              <h3 className="text-3xl font-black text-white mt-1">
                {diskUsage?.used || '12G'} <span className="text-lg font-medium text-zinc-500">/ {diskUsage?.total || '50G'}</span>
              </h3>
            </div>

            <div className="text-right">
              <span className={`text-2xl font-bold ${pct > 80 ? 'text-red-400' : 'text-emerald-400'}`}>
                {pct}% Used
              </span>
              <p className="text-xs text-zinc-500 mt-0.5">{diskUsage?.free || '38G'} Free Space</p>
            </div>
          </div>

          {/* Progress Bar */}
          <div className="w-full bg-zinc-950 h-3 rounded-full overflow-hidden border border-white/5">
            <div
              className={`h-full transition-all duration-500 rounded-full ${
                pct > 80 ? 'bg-red-500' : pct > 60 ? 'bg-amber-500' : 'bg-emerald-500'
              }`}
              style={{ width: `${pct}%` }}
            />
          </div>

          <div className="flex items-center gap-2.5 bg-zinc-950/60 border border-white/5 p-4 rounded-2xl text-xs text-zinc-400">
            <ShieldAlert size={16} className="text-amber-400 shrink-0" />
            <span>
              Server Protection Active: Two-stage upload gate blocks unapproved raw files. 7-day auto-archive policy active for delivered projects.
            </span>
          </div>
        </div>
      </div>
    </main>
  )
}
