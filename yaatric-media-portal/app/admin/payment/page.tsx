'use client'

import React, { useState } from 'react'
import Link from 'next/link'
import {
  CreditCard,
  CheckCircle2,
  Lock,
  Download,
  ShieldCheck,
  Search,
  Loader2,
  HardDrive,
  UserCheck,
  KeyRound,
} from 'lucide-react'
import { useBusinessStore } from '@/store/businessStore'

export default function AdminPaymentVerificationPage() {
  const { verifyPayment, unlockDownload, loading } = useBusinessStore()

  const [orderIdInput, setOrderIdInput] = useState('')
  const [paymentNote, setPaymentNote] = useState('')
  const [pinInput, setPinInput] = useState('7890')
  const [stepStatus, setStepStatus] = useState<string | null>(null)

  const handleVerify = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!orderIdInput) return alert('Please enter an Order ID')

    const ok = await verifyPayment(orderIdInput, paymentNote, pinInput)
    if (ok) {
      setStepStatus('verified')
      alert(`Payment verified for order ${orderIdInput}! Ready for download unlock.`)
    }
  }

  const handleUnlock = async () => {
    if (!orderIdInput) return alert('Please enter an Order ID')

    const ok = await unlockDownload(orderIdInput, pinInput)
    if (ok) {
      setStepStatus('unlocked')
      alert(`High-Res Clean Download UNLOCKED for order ${orderIdInput}! Watermark removed.`)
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
              <p className="text-xs text-zinc-500">Manual Payment Verification & Download Unlock</p>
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
              className="px-3.5 py-2 rounded-xl bg-amber-500/10 text-amber-400 border border-amber-500/20 text-xs font-bold flex items-center gap-2"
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

      {/* Main Payment & Download Unlock Panel */}
      <div className="max-w-3xl mx-auto w-full px-6 py-10 flex flex-col gap-8">
        <div className="bg-zinc-900 border border-white/10 rounded-3xl p-8 shadow-2xl flex flex-col gap-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-2xl bg-emerald-500/20 border border-emerald-500/30 flex items-center justify-center text-emerald-400">
                <CreditCard size={24} />
              </div>
              <div>
                <h2 className="text-lg font-bold text-white">Manual Offline Payment Gate</h2>
                <p className="text-xs text-zinc-400">
                  Verify offline bank transfer / UPI payment before releasing clean files
                </p>
              </div>
            </div>

            {/* Secret 4-Digit PIN */}
            <div className="flex flex-col items-end">
              <span className="text-[10px] font-bold text-amber-400 uppercase tracking-wider flex items-center gap-1">
                <KeyRound size={12} /> Admin Secret PIN
              </span>
              <input
                type="password"
                maxLength={4}
                value={pinInput}
                onChange={(e) => setPinInput(e.target.value)}
                className="w-20 bg-zinc-950 border border-amber-500/40 rounded-lg px-2.5 py-1 text-xs text-center text-amber-400 font-mono mt-1 focus:outline-none"
              />
            </div>
          </div>

          <form onSubmit={handleVerify} className="flex flex-col gap-5">
            {/* Field 1: Order ID */}
            <div className="flex flex-col gap-2">
              <label className="text-xs font-bold text-zinc-400 uppercase tracking-wider">
                1. Enter Client Order ID (Required)
              </label>
              <div className="relative">
                <Search size={18} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-zinc-500" />
                <input
                  type="text"
                  required
                  value={orderIdInput}
                  onChange={(e) => setOrderIdInput(e.target.value)}
                  placeholder="e.g. ord_17218274_a3b2"
                  className="w-full bg-zinc-950 border border-white/10 rounded-xl pl-10 pr-4 py-3 text-xs text-white placeholder-zinc-600 focus:outline-none focus:border-amber-500 font-mono"
                />
              </div>
            </div>

            {/* Field 2: Payment Note (Explicitly Optional) */}
            <div className="flex flex-col gap-2">
              <label className="text-xs font-bold text-zinc-400 uppercase tracking-wider flex items-center justify-between">
                <span>2. Offline Payment Note / UTR / Reference</span>
                <span className="text-emerald-400 font-normal lowercase">(Optional / ফাঁকা রাখা যাবে)</span>
              </label>
              <input
                type="text"
                value={paymentNote}
                onChange={(e) => setPaymentNote(e.target.value)}
                placeholder="e.g. UPI Ref #402910839 - ₹4,999 (Leave blank if SMS verified)"
                className="w-full bg-zinc-950 border border-white/10 rounded-xl px-4 py-3 text-xs text-white placeholder-zinc-600 focus:outline-none focus:border-amber-500"
              />
            </div>

            <div className="flex items-center gap-3 pt-2">
              <button
                type="submit"
                disabled={loading}
                className="flex-1 py-3.5 rounded-xl bg-amber-600 hover:bg-amber-500 text-white font-bold text-xs transition-all flex items-center justify-center gap-2 shadow-lg shadow-amber-600/20"
              >
                {loading ? <Loader2 size={16} className="animate-spin" /> : <ShieldCheck size={16} />}
                Verify Offline Payment
              </button>

              <button
                type="button"
                onClick={handleUnlock}
                disabled={loading}
                className="flex-1 py-3.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs transition-all flex items-center justify-center gap-2 shadow-lg shadow-emerald-600/20"
              >
                {loading ? <Loader2 size={16} className="animate-spin" /> : <Download size={16} />}
                Unlock High-Res Download
              </button>
            </div>
          </form>

          {stepStatus && (
            <div className="bg-emerald-950/30 border border-emerald-500/30 p-4 rounded-2xl flex items-center gap-3 text-xs text-emerald-300">
              <CheckCircle2 size={18} className="text-emerald-400 shrink-0" />
              <span>
                {stepStatus === 'verified'
                  ? 'Payment Verified! Click "Unlock High-Res Download" to release clean files to client.'
                  : 'High-Res Download Unlocked! Client can now download clean files without watermark.'}
              </span>
            </div>
          )}
        </div>
      </div>
    </main>
  )
}
