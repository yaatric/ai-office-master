'use client'

import React, { useState } from 'react'
import {
  ShoppingBag,
  Crop,
  Layers,
  Sun,
  CheckCircle2,
  Lock,
  Download,
  Loader2,
  Sparkles,
  Check,
} from 'lucide-react'
import { usePhotoStore, PhotoItem } from '@/store/photoStore'
import WatermarkOverlay from './WatermarkOverlay'

interface EcommerceWorkspaceProps {
  photo: PhotoItem
}

const MARKETPLACE_RATIOS = [
  { id: 'amazon_1x1', name: 'Amazon Standard', ratio: '1:1 Square (2000×2000px)', desc: 'Pure white background (#FFFFFF) required' },
  { id: 'flipkart_1x1', name: 'Flipkart Listing', ratio: '1:1 Square (1500×1500px)', desc: 'High contrast product focus' },
  { id: 'insta_portrait', name: 'Instagram Shop', ratio: '4:5 Portrait (1080×1350px)', desc: 'Full screen mobile display' },
  { id: 'shopify_original', name: 'Shopify / Web', ratio: 'Original Aspect Ratio', desc: 'Transparent PNG / WebP export' },
]

export default function EcommerceWorkspace({ photo }: EcommerceWorkspaceProps) {
  const {
    isWatermarked,
    paymentCompleted,
    setPaymentCompleted,
    isProcessing,
    setIsProcessing,
    updateAdjustments,
  } = usePhotoStore()

  const [bgMode, setBgMode] = useState<'white' | 'transparent' | 'custom'>('white')
  const [shadowMode, setShadowMode] = useState<'soft' | 'floating' | 'off'>('soft')
  const [activeRatio, setActiveRatio] = useState('amazon_1x1')

  const handleBgChange = (mode: 'white' | 'transparent' | 'custom') => {
    setBgMode(mode)
    updateAdjustments(photo.id, { bgType: mode })
  }

  const handleSimulatePayment = () => {
    setIsProcessing(true)
    setTimeout(() => {
      setPaymentCompleted(true)
      setIsProcessing(false)
    }, 1200)
  }

  return (
    <div className="w-full flex flex-col gap-6 h-[calc(100vh-140px)]">
      {/* ── Top Bar: E-Commerce Controls ── */}
      <div className="flex flex-wrap items-center justify-between gap-4 bg-zinc-900 border border-white/10 p-4 rounded-2xl">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-emerald-500/20 border border-emerald-500/30 flex items-center justify-center text-emerald-400">
            <ShoppingBag size={18} />
          </div>
          <div>
            <h2 className="text-base font-bold text-white leading-tight">E-Commerce Product Studio</h2>
            <p className="text-xs text-zinc-500">
              AI Background Isolation & Marketplace Aspect Ratio Presets
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          {!paymentCompleted ? (
            <button
              onClick={handleSimulatePayment}
              disabled={isProcessing}
              className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-xs transition-all flex items-center gap-2 shadow-lg shadow-emerald-600/20"
            >
              {isProcessing ? (
                <>
                  <Loader2 size={14} className="animate-spin" /> Isolating Background...
                </>
              ) : (
                <>
                  <Lock size={14} /> Unlock Commercial Product License ($9.99)
                </>
              )}
            </button>
          ) : (
            <button
              onClick={() => alert('Downloading Commercial Product PNG (Transparent / White)...')}
              className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-xs transition-all flex items-center gap-2 shadow-lg shadow-emerald-600/20"
            >
              <Download size={14} /> Download Commercial PNG
            </button>
          )}
        </div>
      </div>

      <div className="flex-1 flex flex-col lg:flex-row gap-6 min-h-0">
        {/* ── Left Area: Product Photo Preview Canvas ── */}
        <div className="flex-1 flex flex-col items-center justify-center bg-zinc-950 border border-white/10 rounded-2xl p-6 relative overflow-hidden">
          <div
            className={`relative max-w-md aspect-square w-full rounded-2xl overflow-hidden shadow-2xl border transition-all ${
              bgMode === 'white'
                ? 'bg-white border-zinc-200'
                : bgMode === 'transparent'
                ? 'bg-[radial-gradient(#e5e7eb_1px,transparent_1px)] [background-size:16px_16px] bg-zinc-900 border-zinc-800'
                : 'bg-zinc-900 border-zinc-800'
            }`}
          >
            <img
              src={photo.previewUrl || photo.originalUrl}
              alt="E-commerce Product"
              className={`w-full h-full object-contain p-8 transition-all ${
                shadowMode === 'soft'
                  ? 'drop-shadow-[0_20px_20px_rgba(0,0,0,0.4)]'
                  : shadowMode === 'floating'
                  ? 'drop-shadow-[0_35px_15px_rgba(0,0,0,0.5)]'
                  : ''
              }`}
            />

            {/* Dynamic Watermark Overlay */}
            <WatermarkOverlay showWatermark={isWatermarked} text="E-COMMERCE PREVIEW" />
          </div>

          <div className="mt-4 flex items-center gap-2 text-xs text-zinc-500">
            <Sparkles size={14} className="text-emerald-400" />
            Isolated Subject • {MARKETPLACE_RATIOS.find((r) => r.id === activeRatio)?.ratio}
          </div>
        </div>

        {/* ── Right Area: Background & Marketplace Controls ── */}
        <div className="w-full lg:w-80 flex flex-col bg-zinc-900 border border-white/10 rounded-2xl p-5 gap-5 overflow-y-auto">
          {/* Background Toggle */}
          <div className="flex flex-col gap-2.5">
            <h3 className="text-xs font-bold text-zinc-400 uppercase tracking-wider">
              Background Isolation
            </h3>
            <div className="grid grid-cols-2 gap-2">
              <button
                onClick={() => handleBgChange('white')}
                className={`py-2.5 px-3 rounded-xl border text-xs font-semibold flex items-center justify-center gap-2 transition-all ${
                  bgMode === 'white'
                    ? 'bg-white text-zinc-900 border-white'
                    : 'bg-zinc-800 border-white/10 text-zinc-300 hover:border-white/30'
                }`}
              >
                Pure White (#FFF)
              </button>
              <button
                onClick={() => handleBgChange('transparent')}
                className={`py-2.5 px-3 rounded-xl border text-xs font-semibold flex items-center justify-center gap-2 transition-all ${
                  bgMode === 'transparent'
                    ? 'bg-violet-600 text-white border-violet-500'
                    : 'bg-zinc-800 border-white/10 text-zinc-300 hover:border-white/30'
                }`}
              >
                Transparent PNG
              </button>
            </div>
          </div>

          {/* AI Drop Shadow */}
          <div className="flex flex-col gap-2.5">
            <h3 className="text-xs font-bold text-zinc-400 uppercase tracking-wider">
              AI Drop Shadow Effect
            </h3>
            <div className="grid grid-cols-3 gap-2 text-xs font-medium">
              <button
                onClick={() => setShadowMode('soft')}
                className={`py-2 rounded-lg border transition-all ${
                  shadowMode === 'soft'
                    ? 'bg-violet-950/40 border-violet-500 text-white'
                    : 'bg-zinc-800/40 border-white/5 text-zinc-400'
                }`}
              >
                Soft Natural
              </button>
              <button
                onClick={() => setShadowMode('floating')}
                className={`py-2 rounded-lg border transition-all ${
                  shadowMode === 'floating'
                    ? 'bg-violet-950/40 border-violet-500 text-white'
                    : 'bg-zinc-800/40 border-white/5 text-zinc-400'
                }`}
              >
                Floating
              </button>
              <button
                onClick={() => setShadowMode('off')}
                className={`py-2 rounded-lg border transition-all ${
                  shadowMode === 'off'
                    ? 'bg-violet-950/40 border-violet-500 text-white'
                    : 'bg-zinc-800/40 border-white/5 text-zinc-400'
                }`}
              >
                Off
              </button>
            </div>
          </div>

          {/* Marketplace Presets */}
          <div className="flex flex-col gap-2.5">
            <h3 className="text-xs font-bold text-zinc-400 uppercase tracking-wider">
              Marketplace Ratios
            </h3>
            <div className="flex flex-col gap-2">
              {MARKETPLACE_RATIOS.map((item) => {
                const isActive = activeRatio === item.id
                return (
                  <button
                    key={item.id}
                    onClick={() => setActiveRatio(item.id)}
                    className={`p-3 rounded-xl border text-left flex items-start justify-between transition-all ${
                      isActive
                        ? 'bg-emerald-950/40 border-emerald-500 text-white'
                        : 'bg-zinc-800/40 border-white/5 text-zinc-400 hover:border-white/20'
                    }`}
                  >
                    <div>
                      <p className="text-xs font-bold text-white">{item.name}</p>
                      <p className="text-[11px] text-zinc-400 mt-0.5">{item.ratio}</p>
                    </div>
                    {isActive && <Check size={14} className="text-emerald-400 mt-0.5" />}
                  </button>
                )
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
