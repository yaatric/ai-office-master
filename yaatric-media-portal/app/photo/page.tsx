'use client'

import React, { useState } from 'react'
import { useRouter } from 'next/navigation'
import {
  Camera,
  Layers,
  ShoppingBag,
  BookOpen,
  Sliders,
  Send,
  ArrowRight,
  ShieldCheck,
  Sparkles,
} from 'lucide-react'

export default function PhotoHubPage() {
  const router = useRouter()
  const [selectedCat, setSelectedCat] = useState<string>('portrait')

  const handleOrderService = (categoryOverride?: string) => {
    const cat = categoryOverride || selectedCat
    router.push(`/intake?type=photo&category=${cat}`)
  }

  return (
    <main className="min-h-screen bg-zinc-950 text-white flex flex-col">
      {/* Top Navbar */}
      <header className="border-b border-white/10 px-6 py-4 bg-zinc-950/90 backdrop-blur sticky top-0 z-40">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-violet-600 flex items-center justify-center text-white">
              <Camera size={22} />
            </div>
            <div>
              <h1 className="text-lg font-bold">Photo & Album Studio Division</h1>
              <p className="text-xs text-zinc-500">AI Retouching, 300 DPI Albums & Batch Photo Processing</p>
            </div>
          </div>
          <button
            onClick={() => router.push('/intake?type=photo')}
            className="px-4 py-2 rounded-xl bg-violet-600 hover:bg-violet-500 text-white font-bold text-xs flex items-center gap-2 transition-all"
          >
            <Send size={14} /> Submit Photo Brief
          </button>
        </div>
      </header>

      <div className="max-w-6xl mx-auto w-full px-6 py-10 flex flex-col gap-10">
        {/* Section 1: Choose Photo Service Tier */}
        <section>
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-xs font-bold uppercase tracking-wider text-violet-400">
                1. Select Photo Service Tier
              </h2>
              <p className="text-xs text-zinc-400 mt-0.5">Click any service tier to launch Stage-1 Order Brief</p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {/* Single Portrait Tier */}
            <div
              onClick={() => handleOrderService('portrait')}
              className="p-5 rounded-2xl border bg-zinc-900 border-white/10 hover:border-violet-500 hover:bg-violet-950/20 cursor-pointer transition-all flex flex-col justify-between group"
            >
              <div>
                <Sliders size={24} className="text-violet-400 mb-3 group-hover:scale-110 transition-transform" />
                <h3 className="text-base font-bold text-white mb-1">Single Portrait Studio</h3>
                <p className="text-xs text-zinc-400 mb-3">Skin Smoothing, Facial Touch-up & Color Fix (₹15/photo)</p>
              </div>
              <div className="pt-3 border-t border-white/10 flex items-center justify-between text-xs font-bold text-violet-400">
                <span>Order Portrait Tier</span>
                <ArrowRight size={14} />
              </div>
            </div>

            {/* Batch Event Tier */}
            <div
              onClick={() => handleOrderService('batch')}
              className="p-5 rounded-2xl border bg-zinc-900 border-white/10 hover:border-blue-500 hover:bg-blue-950/20 cursor-pointer transition-all flex flex-col justify-between group"
            >
              <div>
                <Layers size={24} className="text-blue-400 mb-3 group-hover:scale-110 transition-transform" />
                <h3 className="text-base font-bold text-white mb-1">Batch Event Editing</h3>
                <p className="text-xs text-zinc-400 mb-3">Bulk Event Color & Exposure Fix (₹250 / 20 Photos)</p>
              </div>
              <div className="pt-3 border-t border-white/10 flex items-center justify-between text-xs font-bold text-blue-400">
                <span>Order Batch Tier</span>
                <ArrowRight size={14} />
              </div>
            </div>

            {/* Wedding Album Tier */}
            <div
              onClick={() => handleOrderService('wedding')}
              className="p-5 rounded-2xl border bg-zinc-900 border-white/10 hover:border-amber-500 hover:bg-amber-950/20 cursor-pointer transition-all flex flex-col justify-between group"
            >
              <div>
                <BookOpen size={24} className="text-amber-400 mb-3 group-hover:scale-110 transition-transform" />
                <h3 className="text-base font-bold text-white mb-1">Royal Wedding Album</h3>
                <p className="text-xs text-zinc-400 mb-3">12"x36" 300 DPI Lay-flat Panoramic Spread (₹1,499)</p>
              </div>
              <div className="pt-3 border-t border-white/10 flex items-center justify-between text-xs font-bold text-amber-400">
                <span>Order Wedding Tier</span>
                <ArrowRight size={14} />
              </div>
            </div>

            {/* E-Commerce Tier */}
            <div
              onClick={() => handleOrderService('ecommerce')}
              className="p-5 rounded-2xl border bg-zinc-900 border-white/10 hover:border-emerald-500 hover:bg-emerald-950/20 cursor-pointer transition-all flex flex-col justify-between group"
            >
              <div>
                <ShoppingBag size={24} className="text-emerald-400 mb-3 group-hover:scale-110 transition-transform" />
                <h3 className="text-base font-bold text-white mb-1">E-Commerce Studio</h3>
                <p className="text-xs text-zinc-400 mb-3">Pure White Background & Transparent PNG Cutout (₹20/photo)</p>
              </div>
              <div className="pt-3 border-t border-white/10 flex items-center justify-between text-xs font-bold text-emerald-400">
                <span>Order Product Tier</span>
                <ArrowRight size={14} />
              </div>
            </div>
          </div>
        </section>

        {/* Security & Stage-1 Order Banner */}
        <section className="bg-gradient-to-r from-violet-950/60 to-purple-950/60 border border-violet-500/30 rounded-3xl p-8 flex flex-col md:flex-row items-center justify-between gap-6 shadow-2xl">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-2xl bg-violet-600/20 border border-violet-500/30 flex items-center justify-center text-violet-400 shrink-0">
              <ShieldCheck size={26} />
            </div>
            <div>
              <h3 className="text-lg font-bold text-white">Stage-1 Gated Security Workflow</h3>
              <p className="text-xs text-zinc-300 mt-1 max-w-xl">
                Submit your project scope in Stage 1. Once Admin approves your brief, full upload access will be unlocked in your Client Dashboard.
              </p>
            </div>
          </div>

          <button
            onClick={() => handleOrderService('portrait')}
            className="px-6 py-4 rounded-2xl bg-violet-600 hover:bg-violet-500 text-white font-bold text-sm transition-all flex items-center gap-2 shrink-0 shadow-lg shadow-violet-600/30"
          >
            <Sparkles size={18} /> Start Photo Project Brief <ArrowRight size={18} />
          </button>
        </section>
      </div>
    </main>
  )
}
