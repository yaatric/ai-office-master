'use client'

import React from 'react'
import Link from 'next/link'
import {
  Inbox,
  CreditCard,
  HardDrive,
  Users,
  FileText,
  Shield,
  ArrowRight,
  UserCheck,
} from 'lucide-react'

import { apiFetch } from '@/lib/api'

export default function ExecutiveAdminHubPage() {
  return (
    <main className="min-h-screen bg-zinc-950 text-white flex flex-col">
      {/* Admin Header */}
      <header className="border-b border-white/10 px-6 py-4 bg-zinc-950/90 backdrop-blur sticky top-0 z-40">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-amber-500 flex items-center justify-center text-zinc-950 font-black text-sm">
              HQ
            </div>
            <div>
              <h1 className="text-lg font-bold text-white">Yaatric Executive Admin Hub</h1>
              <p className="text-xs text-zinc-500 font-mono">Blueprint v1.2 — Multi-Admin & Audit Protection</p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2 text-xs font-semibold text-emerald-400 bg-emerald-500/10 px-3.5 py-1.5 rounded-xl border border-emerald-500/20">
              <Shield size={14} /> 4-Digit Secret PIN Active
            </div>
            <button
              onClick={async () => {
                await apiFetch('/api/auth/logout', { method: 'POST' })
                window.location.href = '/admin/login'
              }}
              className="px-3.5 py-1.5 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-zinc-300 font-bold text-xs transition-colors"
            >
              Sign Out
            </button>
          </div>
        </div>
      </header>

      {/* Main Admin Cards */}
      <div className="max-w-6xl mx-auto w-full px-6 py-12 flex flex-col gap-8">
        <div>
          <h2 className="text-xs font-bold text-amber-400 uppercase tracking-wider">
            Executive Control Center
          </h2>
          <p className="text-sm text-zinc-400 mt-1">
            Manage intake briefs, verify offline payments, monitor storage, and audit staff actions
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {/* Card 1: Pending Requests */}
          <Link
            href="/admin/requests"
            className="group bg-zinc-900 border border-white/10 hover:border-amber-500/50 p-6 rounded-3xl transition-all shadow-xl hover:shadow-amber-500/5 flex flex-col justify-between min-h-[200px]"
          >
            <div>
              <div className="w-12 h-12 rounded-2xl bg-amber-500/20 border border-amber-500/30 flex items-center justify-center text-amber-400 mb-4">
                <Inbox size={24} />
              </div>
              <h3 className="text-lg font-bold text-white">1. Stage-1 Request Briefs</h3>
              <p className="text-xs text-zinc-400 mt-1">
                Review client briefs and unlock raw file upload access
              </p>
            </div>

            <div className="flex items-center justify-between text-xs font-bold text-amber-400 mt-6 group-hover:translate-x-1 transition-transform">
              <span>Open Approval Queue</span>
              <ArrowRight size={16} />
            </div>
          </Link>

          {/* Card 2: Offline Payments */}
          <Link
            href="/admin/payment"
            className="group bg-zinc-900 border border-white/10 hover:border-emerald-500/50 p-6 rounded-3xl transition-all shadow-xl hover:shadow-emerald-500/5 flex flex-col justify-between min-h-[200px]"
          >
            <div>
              <div className="w-12 h-12 rounded-2xl bg-emerald-500/20 border border-emerald-500/30 flex items-center justify-center text-emerald-400 mb-4">
                <CreditCard size={24} />
              </div>
              <h3 className="text-lg font-bold text-white">2. Offline Payment & Download Unlock</h3>
              <p className="text-xs text-zinc-400 mt-1">
                Verify UPI/Bank transfers & unlock clean un-watermarked files
              </p>
            </div>

            <div className="flex items-center justify-between text-xs font-bold text-emerald-400 mt-6 group-hover:translate-x-1 transition-transform">
              <span>Open Payment Panel</span>
              <ArrowRight size={16} />
            </div>
          </Link>

          {/* Card 3: Storage Health */}
          <Link
            href="/admin/storage"
            className="group bg-zinc-900 border border-white/10 hover:border-blue-500/50 p-6 rounded-3xl transition-all shadow-xl hover:shadow-blue-500/5 flex flex-col justify-between min-h-[200px]"
          >
            <div>
              <div className="w-12 h-12 rounded-2xl bg-blue-500/20 border border-blue-500/30 flex items-center justify-center text-blue-400 mb-4">
                <HardDrive size={24} />
              </div>
              <h3 className="text-lg font-bold text-white">3. Server Storage Health</h3>
              <p className="text-xs text-zinc-400 mt-1">
                Monitor Oracle Cloud disk space and upload storage logs
              </p>
            </div>

            <div className="flex items-center justify-between text-xs font-bold text-blue-400 mt-6 group-hover:translate-x-1 transition-transform">
              <span>View Disk Health</span>
              <ArrowRight size={16} />
            </div>
          </Link>

          {/* Card 4: Staff Admin Management */}
          <Link
            href="/admin/staff"
            className="group bg-zinc-900 border border-white/10 hover:border-violet-500/50 p-6 rounded-3xl transition-all shadow-xl hover:shadow-violet-500/5 flex flex-col justify-between min-h-[200px]"
          >
            <div>
              <div className="w-12 h-12 rounded-2xl bg-violet-500/20 border border-violet-500/30 flex items-center justify-center text-violet-400 mb-4">
                <Users size={24} />
              </div>
              <h3 className="text-lg font-bold text-white">4. Staff Admin Access</h3>
              <p className="text-xs text-zinc-400 mt-1">
                Add/remove family members and team staff admin accounts
              </p>
            </div>

            <div className="flex items-center justify-between text-xs font-bold text-violet-400 mt-6 group-hover:translate-x-1 transition-transform">
              <span>Manage Staff Admins</span>
              <ArrowRight size={16} />
            </div>
          </Link>

          {/* Card 5: Owner Audit Trail */}
          <Link
            href="/admin/audit"
            className="group bg-zinc-900 border border-white/10 hover:border-amber-500/50 p-6 rounded-3xl transition-all shadow-xl hover:shadow-amber-500/5 flex flex-col justify-between min-h-[200px]"
          >
            <div>
              <div className="w-12 h-12 rounded-2xl bg-amber-500/20 border border-amber-500/30 flex items-center justify-center text-amber-400 mb-4">
                <FileText size={24} />
              </div>
              <h3 className="text-lg font-bold text-white">5. Owner Audit Trail Logs</h3>
              <p className="text-xs text-zinc-400 mt-1">
                Live activity tracker monitoring every action by any staff email
              </p>
            </div>

            <div className="flex items-center justify-between text-xs font-bold text-amber-400 mt-6 group-hover:translate-x-1 transition-transform">
              <span>View Audit Trail</span>
              <ArrowRight size={16} />
            </div>
          </Link>
        </div>
      </div>
    </main>
  )
}
