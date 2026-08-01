'use client'

import React, { useState, useRef } from 'react'
import { useRouter } from 'next/navigation'
import { ShieldCheck, Lock, Mail, KeyRound, ArrowRight, ArrowLeft, Loader2, AlertCircle } from 'lucide-react'

import { apiFetch } from '@/lib/api'

export default function AdminLoginPage() {
  const router = useRouter()
  const [step, setStep] = useState<'credentials' | 'pin'>('credentials')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [pinDigits, setPinDigits] = useState(['', '', '', ''])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [attemptsLeft, setAttemptsLeft] = useState<number | null>(null)

  const pinRefs = [
    useRef<HTMLInputElement>(null),
    useRef<HTMLInputElement>(null),
    useRef<HTMLInputElement>(null),
    useRef<HTMLInputElement>(null),
  ]

  // Step 1: Submit Email & Password
  const handleCredentialsSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError(null)

    try {
      const cleanEmail = email.trim().toLowerCase()
      const res = await apiFetch('/api/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: cleanEmail, password }),
      })
      const data = await res.json()
      setLoading(false)

      if (res.ok && data.requiresPin) {
        setStep('pin')
        setTimeout(() => pinRefs[0].current?.focus(), 100)
      } else {
        setError(data.message || 'Invalid admin credentials')
      }
    } catch (err: any) {
      setLoading(false)
      setError(err.message || 'Failed to authenticate')
    }
  }

  // Step 2: Submit 4-Digit PIN
  const handlePinSubmit = async (e?: React.FormEvent) => {
    if (e) e.preventDefault()
    const pin = pinDigits.join('')
    if (pin.length < 4) return

    setLoading(true)
    setError(null)

    try {
      const res = await apiFetch('/api/admin/verify-pin', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ pin }),
      })
      const data = await res.json()
      setLoading(false)

      if (res.ok && data.success) {
        window.location.href = '/admin'
      } else {
        if (res.status === 401 || data.error === 'unauthorized' || data.message?.includes('Unauthorized')) {
          setStep('credentials')
          setError('Session expired or unauthorized. Please log in with your email and password.')
          setPinDigits(['', '', '', ''])
          return
        }
        if (data.attemptsLeft !== undefined) {
          setAttemptsLeft(data.attemptsLeft)
        }
        setError(data.message || data.error || 'Invalid 4-digit PIN')
        setPinDigits(['', '', '', ''])
        pinRefs[0].current?.focus()
      }
    } catch (err: any) {
      setLoading(false)
      setError(err.message || 'Failed to verify PIN')
    }
  }

  const handlePinInput = (index: number, value: string) => {
    if (!/^\d*$/.test(value)) return
    const newDigits = [...pinDigits]
    newDigits[index] = value.slice(-1)
    setPinDigits(newDigits)

    // Auto advance to next box
    if (value && index < 3) {
      pinRefs[index + 1].current?.focus()
    }

    // Auto submit if all 4 digits typed
    if (newDigits.every((d) => d !== '') && newDigits.join('').length === 4) {
      setTimeout(() => handlePinSubmit(), 50)
    }
  }

  const handleKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Backspace' && !pinDigits[index] && index > 0) {
      pinRefs[index - 1].current?.focus()
    }
  }

  const handleSwitchAccount = async () => {
    await apiFetch('/api/auth/logout', { method: 'POST' })
    setStep('credentials')
    setPinDigits(['', '', '', ''])
    setError(null)
  }

  return (
    <main className="min-h-screen bg-zinc-950 text-white flex flex-col items-center justify-center p-6">
      <div className="max-w-md w-full bg-zinc-900 border border-amber-500/20 rounded-3xl p-8 shadow-2xl shadow-amber-500/5 flex flex-col gap-6">
        {/* Brand Header */}
        <div className="flex flex-col items-center text-center gap-2">
          <div className="w-14 h-14 rounded-2xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-400 mb-1">
            <ShieldCheck size={30} />
          </div>
          <h1 className="text-xl font-bold text-white tracking-wide">Yaatric Business OS</h1>
          <p className="text-xs text-amber-400 font-semibold uppercase tracking-wider">
            Admin & Staff Security Portal
          </p>
        </div>

        {error && (
          <div className="bg-rose-950/40 border border-rose-500/30 p-3.5 rounded-xl flex items-center gap-2.5 text-xs text-rose-300">
            <AlertCircle size={18} className="text-rose-400 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {step === 'credentials' ? (
          /* STEP 1: Email & Password Form */
          <form onSubmit={handleCredentialsSubmit} className="flex flex-col gap-4">
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-bold text-zinc-400 uppercase tracking-wider">
                Admin Email ID
              </label>
              <div className="relative">
                <Mail size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-zinc-500" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="admin@yaatricmedia.com"
                  className="w-full bg-zinc-950 border border-white/10 rounded-xl pl-10 pr-3.5 py-3 text-xs text-white placeholder-zinc-600 focus:outline-none focus:border-amber-500"
                />
              </div>
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-bold text-zinc-400 uppercase tracking-wider">
                Account Password
              </label>
              <div className="relative">
                <Lock size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-zinc-500" />
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••••••"
                  className="w-full bg-zinc-950 border border-white/10 rounded-xl pl-10 pr-3.5 py-3 text-xs text-white placeholder-zinc-600 focus:outline-none focus:border-amber-500"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-zinc-950 font-bold text-xs transition-all flex items-center justify-center gap-2 mt-2 shadow-lg shadow-amber-500/20"
            >
              {loading ? (
                <>
                  <Loader2 size={16} className="animate-spin" /> Verifying Credentials...
                </>
              ) : (
                <>
                  Continue to 2-Step PIN <ArrowRight size={16} />
                </>
              )}
            </button>

            <a
              href="/"
              className="text-center text-xs text-zinc-500 hover:text-zinc-400 transition-colors mt-2"
            >
              ← Back to Main Website
            </a>
          </form>
        ) : (
          /* STEP 2: 4-Digit Secret PIN Modal */
          <form onSubmit={handlePinSubmit} className="flex flex-col gap-5 text-center">
            <div>
              <div className="flex items-center justify-center gap-2 text-amber-400 mb-1">
                <KeyRound size={20} />
                <span className="text-xs font-bold uppercase tracking-wider">Step 2 — Enter Secret PIN</span>
              </div>
              <p className="text-[11px] text-zinc-400">
                Enter your 4-digit secret admin PIN
              </p>
            </div>

            {/* 4 Digit Boxes */}
            <div className="flex justify-center gap-3 my-2">
              {pinDigits.map((digit, idx) => (
                <input
                  key={idx}
                  ref={pinRefs[idx]}
                  type="password"
                  maxLength={1}
                  value={digit}
                  onChange={(e) => handlePinInput(idx, e.target.value)}
                  onKeyDown={(e) => handleKeyDown(idx, e)}
                  className="w-12 h-14 bg-zinc-950 border border-white/20 rounded-xl text-center text-xl font-bold font-mono text-amber-400 focus:outline-none focus:border-amber-500 focus:ring-2 focus:ring-amber-500/20"
                />
              ))}
            </div>

            {attemptsLeft !== null && attemptsLeft > 0 && (
              <p className="text-[11px] font-semibold text-rose-400">
                ⚠️ Warning: {attemptsLeft} failed attempt(s) remaining before 15-minute lockout.
              </p>
            )}

            <button
              type="submit"
              disabled={loading || pinDigits.some((d) => d === '')}
              className="w-full py-3.5 rounded-xl bg-amber-500 hover:bg-amber-400 disabled:opacity-50 text-zinc-950 font-bold text-xs transition-all flex items-center justify-center gap-2 shadow-lg shadow-amber-500/20"
            >
              {loading ? (
                <>
                  <Loader2 size={16} className="animate-spin" /> Verifying Secret PIN...
                </>
              ) : (
                <>
                  Unlock Admin Hub <ShieldCheck size={16} />
                </>
              )}
            </button>

            <button
              type="button"
              onClick={handleSwitchAccount}
              className="text-xs text-zinc-500 hover:text-zinc-300 flex items-center justify-center gap-1 transition-colors"
            >
              <ArrowLeft size={14} /> Use a different admin account
            </button>
          </form>
        )}
      </div>
    </main>
  )
}
