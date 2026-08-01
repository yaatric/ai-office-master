'use client'

import React, { useState, useEffect, Suspense } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import {
  FileText,
  Video,
  Camera,
  CheckCircle2,
  Send,
  Loader2,
  Sparkles,
  ShieldCheck,
  Calculator,
  Info,
  Clock,
  User,
  Mail,
  Lock,
} from 'lucide-react'
import { useBusinessStore, ClientBrief } from '@/store/businessStore'
import { PRICING_CONFIG, PricingTier } from '@/lib/pricingConfig'

const PHOTO_TASKS = [
  { id: 'remove_bg', label: 'Background Removal & Transparent PNG' },
  { id: 'skin_retouch', label: 'AI Skin Smoothing & Facial Touch-up' },
  { id: 'color_grade', label: 'Color Correction & Preset LUT Grading' },
  { id: 'print_crop', label: 'Standard Print Crop & Aspect Ratios' },
]

const VIDEO_TASKS = [
  { id: 'rough_cut', label: 'Rough Cut Assembly & Scene Locking' },
  { id: 'clap_removal', label: 'Clapperboard & Slate Auto-Removal' },
  { id: 'audio_sync', label: 'Multi-cam Audio Synchronization' },
  { id: 'color_lut', label: 'Cinematic Color Grading & Titles' },
]

function IntakeBriefContent() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const { submitBrief, loading } = useBusinessStore()

  // Read URL query parameters if present
  const initialType = (searchParams.get('type') as 'video' | 'photo') || 'video'
  const initialCategory = searchParams.get('category') || 'youtube'
  const initialTier = searchParams.get('tier') || ''

  const [serviceType, setServiceType] = useState<'video' | 'photo'>(initialType)
  const [category, setCategory] = useState(initialCategory)
  const [selectedTierId, setSelectedTierId] = useState(initialTier)
  const [quantity, setQuantity] = useState(1)
  const [selectedTasks, setSelectedTasks] = useState<string[]>(['rough_cut', 'color_lut'])
  const [proxyNote, setProxyNote] = useState('')

  // Guest Account & Auth State
  const [currentUser, setCurrentUser] = useState<any>(null)
  const [clientName, setClientName] = useState('')
  const [clientEmail, setClientEmail] = useState('')
  const [clientPassword, setClientPassword] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  // Check if user is logged in — if not, redirect to login page first
  useEffect(() => {
    fetch('/api/auth/me')
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data && data.id) {
          setCurrentUser(data)
        } else {
          router.push('/login?redirect=/intake')
        }
      })
      .catch(() => {
        router.push('/login?redirect=/intake')
      })
  }, [router])

  // Sync available categories based on selected serviceType
  const availableCategories = Object.values(PRICING_CONFIG).filter(
    (c) => c.type === serviceType
  )

  const activeCategory =
    PRICING_CONFIG[category] || availableCategories[0] || Object.values(PRICING_CONFIG)[0]

  const activeTiers = activeCategory?.tiers || []
  const activeTier = activeTiers.find((t) => t.id === selectedTierId) || activeTiers[0]

  // Calculate live estimated price
  const estimatedPrice = (activeTier?.price || 0) * (quantity || 1)
  const includedRevisions = activeTier?.includedRevisions || 1

  const toggleTask = (id: string) => {
    if (selectedTasks.includes(id)) {
      setSelectedTasks(selectedTasks.filter((t) => t !== id))
    } else {
      setSelectedTasks([...selectedTasks, id])
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsSubmitting(true)

    let userId = currentUser?.id

    // If guest (not logged in), register / login account first
    if (!userId) {
      if (!clientName || !clientEmail || !clientPassword) {
        setIsSubmitting(false)
        return alert('Please enter your Name, Email ID, and Password to create/login your account.')
      }

      try {
        // Try register first
        const regRes = await fetch('/api/auth/register', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            name: clientName,
            email: clientEmail,
            password: clientPassword,
            role: 'client',
          }),
        })

        const regData = await regRes.json()

        if (regRes.ok && regData.userId) {
          userId = regData.userId
        } else if (regRes.status === 409) {
          // If email already exists, try logging in
          const loginRes = await fetch('/api/auth/login', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              email: clientEmail,
              password: clientPassword,
            }),
          })
          const loginData = await loginRes.json()
          if (loginRes.ok && loginData.userId) {
            userId = loginData.userId
          } else {
            setIsSubmitting(false)
            return alert(loginData.error || 'Email already exists. Incorrect password.')
          }
        } else {
          setIsSubmitting(false)
          return alert(regData.error || 'Failed to create account')
        }
      } catch (err: any) {
        setIsSubmitting(false)
        return alert(err.message)
      }
    }

    // Submit Stage-1 brief linked to client userId
    const brief: ClientBrief = {
      type: serviceType,
      category: activeCategory.id,
      duration_tier: activeTier?.id || '',
      quantity,
      estimated_price: estimatedPrice,
      included_revisions: includedRevisions,
      tasks: selectedTasks,
      proxyNote,
    }

    const res = await submitBrief(brief)
    setIsSubmitting(false)

    if (res.success) {
      router.push('/orders')
    } else {
      alert(res.error || 'Failed to submit brief')
    }
  }

  return (
    <main className="min-h-screen bg-zinc-950 text-white flex flex-col justify-center items-center p-6">
      <div className="max-w-2xl w-full bg-zinc-900 border border-white/10 rounded-3xl p-8 shadow-2xl flex flex-col gap-6">
        {/* Header */}
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-2xl bg-violet-600/20 border border-violet-500/30 flex items-center justify-center text-violet-400">
            <FileText size={24} />
          </div>
          <div>
            <h1 className="text-xl font-bold text-white">Stage 1 — Submit Project Brief</h1>
            <p className="text-xs text-zinc-400">
              Submit your project scope & estimated pricing for Admin review before uploading files
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col gap-6">
          {/* Step 1: Select Service Type */}
          <div className="flex flex-col gap-2.5">
            <label className="text-xs font-bold text-zinc-400 uppercase tracking-wider">
              1. Select Service Type
            </label>
            <div className="grid grid-cols-2 gap-3">
              <div
                onClick={() => {
                  setServiceType('video')
                  setCategory('youtube')
                  setSelectedTierId('yt_10m_20m')
                }}
                className={`p-4 rounded-2xl border cursor-pointer transition-all ${
                  serviceType === 'video'
                    ? 'bg-violet-950/40 border-violet-500 shadow-md shadow-violet-500/10'
                    : 'bg-zinc-800/40 border-white/5 text-zinc-400 hover:border-white/20'
                }`}
              >
                <Video size={20} className={serviceType === 'video' ? 'text-violet-400' : 'text-zinc-400'} />
                <p className="text-sm font-bold text-white mt-2">Video Editing Division</p>
                <p className="text-[11px] text-zinc-500 mt-0.5">Reels, Shorts, YouTube & Commercial Ads</p>
              </div>

              <div
                onClick={() => {
                  setServiceType('photo')
                  setCategory('portrait')
                  setSelectedTierId('photo_single')
                }}
                className={`p-4 rounded-2xl border cursor-pointer transition-all ${
                  serviceType === 'photo'
                    ? 'bg-violet-950/40 border-violet-500 shadow-md shadow-violet-500/10'
                    : 'bg-zinc-800/40 border-white/5 text-zinc-400 hover:border-white/20'
                }`}
              >
                <Camera size={20} className={serviceType === 'photo' ? 'text-violet-400' : 'text-zinc-400'} />
                <p className="text-sm font-bold text-white mt-2">Photo & Album Studio</p>
                <p className="text-[11px] text-zinc-500 mt-0.5">Retouch, Batch Event & 300 DPI Albums</p>
              </div>
            </div>
          </div>

          {/* Step 2: Select Category & Duration Tier */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="flex flex-col gap-2">
              <label className="text-xs font-bold text-zinc-400 uppercase tracking-wider">
                2. Category
              </label>
              <select
                value={category}
                onChange={(e) => {
                  setCategory(e.target.value)
                  const cat = PRICING_CONFIG[e.target.value]
                  if (cat && cat.tiers[0]) {
                    setSelectedTierId(cat.tiers[0].id)
                  }
                }}
                className="w-full bg-zinc-950 border border-white/10 rounded-xl p-3 text-xs text-white focus:outline-none focus:border-violet-500"
              >
                {availableCategories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex flex-col gap-2">
              <label className="text-xs font-bold text-zinc-400 uppercase tracking-wider">
                {serviceType === 'video' ? 'Duration / Format Tier' : 'Retouch / Album Tier'}
              </label>
              <select
                value={activeTier?.id || ''}
                onChange={(e) => setSelectedTierId(e.target.value)}
                className="w-full bg-zinc-950 border border-white/10 rounded-xl p-3 text-xs text-white focus:outline-none focus:border-violet-500 font-semibold"
              >
                {activeTiers.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.label} — ₹{t.price}/{t.unit}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Quantity Selector */}
          <div className="flex items-center justify-between bg-zinc-950 border border-white/10 p-3.5 rounded-xl">
            <div>
              <p className="text-xs font-bold text-white">Quantity / File Count</p>
              <p className="text-[11px] text-zinc-500 mt-0.5">Number of videos or photos to process</p>
            </div>
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setQuantity(Math.max(1, quantity - 1))}
                className="w-8 h-8 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-white font-bold text-sm"
              >
                -
              </button>
              <span className="text-sm font-bold text-amber-400 font-mono w-6 text-center">{quantity}</span>
              <button
                type="button"
                onClick={() => setQuantity(quantity + 1)}
                className="w-8 h-8 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-white font-bold text-sm"
              >
                +
              </button>
            </div>
          </div>

          {/* Live Price Estimator Widget */}
          <div className="bg-gradient-to-r from-violet-950/60 to-purple-950/60 border border-violet-500/30 rounded-2xl p-5 flex flex-col gap-2 shadow-lg">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-violet-300">
                <Calculator size={18} />
                <span className="text-xs font-bold uppercase tracking-wider">Live Estimated Price</span>
              </div>
              <span className="text-2xl font-black text-amber-400 font-mono">₹{estimatedPrice}</span>
            </div>

            <div className="flex items-center justify-between text-[11px] text-zinc-400 pt-1 border-t border-white/10">
              <span className="flex items-center gap-1">
                <Clock size={12} className="text-emerald-400" /> Includes {includedRevisions} Free Revision Round(s)
              </span>
              <span className="italic text-zinc-500 flex items-center gap-1">
                <Info size={12} /> Estimated price — final amount confirmed after admin review.
              </span>
            </div>
          </div>

          {/* Step 3: Select Required Tasks */}
          <div className="flex flex-col gap-2.5">
            <label className="text-xs font-bold text-zinc-400 uppercase tracking-wider">
              3. Select Required Editing Tasks
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {(serviceType === 'photo' ? PHOTO_TASKS : VIDEO_TASKS).map((task) => {
                const isChecked = selectedTasks.includes(task.id)
                return (
                  <label
                    key={task.id}
                    className={`p-3 rounded-xl border flex items-center gap-3 cursor-pointer select-none transition-all ${
                      isChecked
                        ? 'bg-violet-950/30 border-violet-500 text-white'
                        : 'bg-zinc-800/40 border-white/5 text-zinc-400'
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={isChecked}
                      onChange={() => toggleTask(task.id)}
                      className="accent-violet-600 w-4 h-4 rounded cursor-pointer"
                    />
                    <span className="text-xs font-semibold">{task.label}</span>
                  </label>
                )
              })}
            </div>
          </div>

          {/* Step 4: Reference Note */}
          <div className="flex flex-col gap-2">
            <label className="text-xs font-bold text-zinc-400 uppercase tracking-wider">
              4. Project Reference Note (Optional)
            </label>
            <textarea
              rows={3}
              value={proxyNote}
              onChange={(e) => setProxyNote(e.target.value)}
              placeholder="e.g. YouTube gaming video, fast-paced editing style preference..."
              className="w-full bg-zinc-950 border border-white/10 rounded-xl p-3.5 text-xs text-white placeholder-zinc-600 focus:outline-none focus:border-violet-500"
            />
          </div>

          {/* Step 5: Client Account & Authentication (If not logged in) */}
          {currentUser ? (
            <div className="bg-emerald-950/20 border border-emerald-500/20 p-3.5 rounded-xl flex items-center gap-3 text-xs text-emerald-300">
              <CheckCircle2 size={18} className="text-emerald-400 shrink-0" />
              <span>
                Logged in as <strong>{currentUser.name || currentUser.email}</strong>. Order will be linked to your account.
              </span>
            </div>
          ) : (
            <div className="flex flex-col gap-3.5 bg-zinc-950/70 border border-amber-500/30 p-5 rounded-2xl">
              <div className="flex items-center gap-2 text-amber-400">
                <User size={18} />
                <span className="text-xs font-bold uppercase tracking-wider">
                  5. Client Account Login / Registration
                </span>
              </div>
              <p className="text-[11px] text-zinc-400">
                Enter your details to automatically register/login your client portal account
              </p>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                <div className="relative">
                  <User size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-500" />
                  <input
                    type="text"
                    required
                    value={clientName}
                    onChange={(e) => setClientName(e.target.value)}
                    placeholder="Full Name"
                    className="w-full bg-zinc-900 border border-white/10 rounded-xl pl-9 pr-3 py-2.5 text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-amber-500"
                  />
                </div>

                <div className="relative">
                  <Mail size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-500" />
                  <input
                    type="email"
                    required
                    value={clientEmail}
                    onChange={(e) => setClientEmail(e.target.value)}
                    placeholder="email@example.com"
                    className="w-full bg-zinc-900 border border-white/10 rounded-xl pl-9 pr-3 py-2.5 text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-amber-500"
                  />
                </div>

                <div className="relative">
                  <Lock size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-500" />
                  <input
                    type="password"
                    required
                    value={clientPassword}
                    onChange={(e) => setClientPassword(e.target.value)}
                    placeholder="Password"
                    className="w-full bg-zinc-900 border border-white/10 rounded-xl pl-9 pr-3 py-2.5 text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-amber-500"
                  />
                </div>
              </div>
            </div>
          )}

          {/* Server Protection Info Badge */}
          <div className="flex items-center gap-2.5 bg-violet-950/20 border border-violet-500/20 p-3 rounded-xl text-xs text-violet-300">
            <ShieldCheck size={16} className="text-violet-400 shrink-0" />
            <span>
              Server Security: Once Admin reviews & approves your brief, full upload access will be unlocked in your Dashboard.
            </span>
          </div>

          {/* Submit CTA Button */}
          <button
            type="submit"
            disabled={loading || isSubmitting}
            className="w-full py-4 rounded-2xl bg-violet-600 hover:bg-violet-500 text-white font-bold text-sm transition-all flex items-center justify-center gap-2 shadow-lg shadow-violet-600/20"
          >
            {loading || isSubmitting ? (
              <>
                <Loader2 size={18} className="animate-spin" /> Submitting Request & Registering...
              </>
            ) : (
              <>
                <Send size={18} /> Submit Brief & Create Order
              </>
            )}
          </button>
        </form>
      </div>
    </main>
  )
}

export default function IntakeBriefPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-zinc-950 text-white flex items-center justify-center">
          <Loader2 className="animate-spin text-violet-500" size={32} />
        </div>
      }
    >
      <IntakeBriefContent />
    </Suspense>
  )
}
