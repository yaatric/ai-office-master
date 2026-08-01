'use client'

import React, { useState } from 'react'
import {
  BookOpen,
  Layout,
  CheckCircle2,
  Lock,
  Download,
  ChevronLeft,
  ChevronRight,
  Sparkles,
  Printer,
  Loader2,
  Image as ImageIcon,
} from 'lucide-react'
import { usePhotoStore, PhotoItem, AlbumSheet } from '@/store/photoStore'
import WatermarkOverlay from './WatermarkOverlay'

interface WeddingWorkspaceProps {
  photos: PhotoItem[]
}

const MOCK_ALBUM_SHEETS: AlbumSheet[] = [
  { id: 'sheet-1', pageNumber: 1, photoIds: ['p1'], layout: 'single_hero', previewUrl: 'https://picsum.photos/seed/wedding1/1200/600' },
  { id: 'sheet-2', pageNumber: 2, photoIds: ['p2', 'p3', 'p4', 'p5'], layout: 'grid_2x2', previewUrl: 'https://picsum.photos/seed/wedding2/1200/600' },
  { id: 'sheet-3', pageNumber: 3, photoIds: ['p6'], layout: 'landscape_spread', previewUrl: 'https://picsum.photos/seed/wedding3/1200/600' },
]

export default function WeddingWorkspace({ photos }: WeddingWorkspaceProps) {
  const {
    isWatermarked,
    paymentCompleted,
    setPaymentCompleted,
    isProcessing,
    setIsProcessing,
  } = usePhotoStore()

  const [activeSheetIndex, setActiveSheetIndex] = useState(0)
  const [selectedLayout, setSelectedLayout] = useState<'single_hero' | 'grid_2x2' | 'landscape_spread'>('landscape_spread')

  const currentSheet = MOCK_ALBUM_SHEETS[activeSheetIndex]

  const handleSimulatePayment = () => {
    setIsProcessing(true)
    setTimeout(() => {
      setPaymentCompleted(true)
      setIsProcessing(false)
    }, 1500)
  }

  return (
    <div className="w-full flex flex-col gap-6 h-[calc(100vh-140px)]">
      {/* ── Top Bar: Wedding Album Controls ── */}
      <div className="flex flex-wrap items-center justify-between gap-4 bg-zinc-900 border border-white/10 p-4 rounded-2xl">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-amber-500/20 border border-amber-500/30 flex items-center justify-center text-amber-400">
            <BookOpen size={18} />
          </div>
          <div>
            <h2 className="text-base font-bold text-white leading-tight">Royal Wedding Album Designer</h2>
            <p className="text-xs text-zinc-500">
              300 DPI Print-Ready Lay-flat Panoramic Spread (12×36 inches)
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1 bg-zinc-950 p-1 rounded-xl border border-white/10 text-xs">
            <button
              onClick={() => setActiveSheetIndex(Math.max(0, activeSheetIndex - 1))}
              disabled={activeSheetIndex === 0}
              className="p-1.5 rounded-lg hover:bg-zinc-800 text-zinc-300 disabled:opacity-30 disabled:hover:bg-transparent"
            >
              <ChevronLeft size={16} />
            </button>
            <span className="px-3 font-semibold text-zinc-300">
              Sheet {activeSheetIndex + 1} / {MOCK_ALBUM_SHEETS.length}
            </span>
            <button
              onClick={() => setActiveSheetIndex(Math.min(MOCK_ALBUM_SHEETS.length - 1, activeSheetIndex + 1))}
              disabled={activeSheetIndex === MOCK_ALBUM_SHEETS.length - 1}
              className="p-1.5 rounded-lg hover:bg-zinc-800 text-zinc-300 disabled:opacity-30 disabled:hover:bg-transparent"
            >
              <ChevronRight size={16} />
            </button>
          </div>

          {!paymentCompleted ? (
            <button
              onClick={handleSimulatePayment}
              disabled={isProcessing}
              className="px-4 py-2 rounded-xl bg-amber-600 hover:bg-amber-500 text-white font-semibold text-xs transition-all flex items-center gap-2 shadow-lg shadow-amber-600/20"
            >
              {isProcessing ? (
                <>
                  <Loader2 size={14} className="animate-spin" /> Rendering 300 DPI...
                </>
              ) : (
                <>
                  <Lock size={14} /> Unlock 300 DPI Album Sheets ($39.99)
                </>
              )}
            </button>
          ) : (
            <button
              onClick={() => alert('Downloading 300 DPI Print-Ready TIFF Album Spread...')}
              className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-xs transition-all flex items-center gap-2 shadow-lg shadow-emerald-600/20"
            >
              <Printer size={14} /> Download 300 DPI TIFF Sheets
            </button>
          )}
        </div>
      </div>

      <div className="flex-1 flex flex-col lg:flex-row gap-6 min-h-0">
        {/* ── Left Area: 300 DPI Panoramic Album Spread Canvas ── */}
        <div className="flex-1 flex flex-col items-center justify-center bg-zinc-950 border border-white/10 rounded-2xl p-6 relative overflow-hidden">
          {/* Panoramic Lay-Flat Album Frame (2:1 Ratio Aspect) */}
          <div className="relative w-full max-w-4xl aspect-[2/1] rounded-xl overflow-hidden shadow-2xl border-4 border-zinc-800 bg-zinc-900 flex">
            {/* Left Page Spread */}
            <div className="w-1/2 h-full relative border-r border-black/40">
              <img
                src={photos[0]?.previewUrl || photos[0]?.originalUrl || currentSheet.previewUrl}
                alt="Left Album Page"
                className="w-full h-full object-cover"
              />
              <WatermarkOverlay showWatermark={isWatermarked} text="300 DPI PREVIEW" />
            </div>

            {/* Right Page Spread */}
            <div className="w-1/2 h-full relative">
              <img
                src={photos[1]?.previewUrl || photos[1]?.originalUrl || currentSheet.previewUrl}
                alt="Right Album Page"
                className="w-full h-full object-cover"
              />
              <WatermarkOverlay showWatermark={isWatermarked} text="300 DPI PREVIEW" />
            </div>

            {/* Center Book Crease Shadow */}
            <div className="absolute top-0 bottom-0 left-1/2 -translate-x-1/2 w-8 bg-gradient-to-r from-black/40 via-black/10 to-black/40 pointer-events-none z-20" />
          </div>

          <div className="mt-4 flex items-center gap-2 text-xs text-zinc-500">
            <Sparkles size={14} className="text-amber-400" />
            Lay-flat crease preview · 300 DPI CMYK color space compliant
          </div>
        </div>

        {/* ── Right Area: Spread Layout Options & Cover Designer ── */}
        <div className="w-full lg:w-80 flex flex-col bg-zinc-900 border border-white/10 rounded-2xl p-5 gap-5 overflow-y-auto">
          <div className="flex items-center gap-2">
            <Layout size={18} className="text-amber-400" />
            <h3 className="text-sm font-bold text-white">Album Spread Layouts</h3>
          </div>

          <div className="flex flex-col gap-3">
            <button
              onClick={() => setSelectedLayout('landscape_spread')}
              className={`p-3.5 rounded-xl border text-left flex items-center justify-between transition-all ${
                selectedLayout === 'landscape_spread'
                  ? 'bg-amber-950/40 border-amber-500 text-white'
                  : 'bg-zinc-800/40 border-white/5 text-zinc-400 hover:border-white/20'
              }`}
            >
              <div>
                <p className="text-xs font-bold">Panoramic Full Spread</p>
                <p className="text-[11px] text-zinc-500 mt-0.5">1 Hero photo across 2 pages</p>
              </div>
              <ImageIcon size={16} className="text-amber-400" />
            </button>

            <button
              onClick={() => setSelectedLayout('grid_2x2')}
              className={`p-3.5 rounded-xl border text-left flex items-center justify-between transition-all ${
                selectedLayout === 'grid_2x2'
                  ? 'bg-amber-950/40 border-amber-500 text-white'
                  : 'bg-zinc-800/40 border-white/5 text-zinc-400 hover:border-white/20'
              }`}
            >
              <div>
                <p className="text-xs font-bold">4-Photo Grid Story</p>
                <p className="text-[11px] text-zinc-500 mt-0.5">2 photos per page grid</p>
              </div>
              <Layout size={16} className="text-amber-400" />
            </button>

            <button
              onClick={() => setSelectedLayout('single_hero')}
              className={`p-3.5 rounded-xl border text-left flex items-center justify-between transition-all ${
                selectedLayout === 'single_hero'
                  ? 'bg-amber-950/40 border-amber-500 text-white'
                  : 'bg-zinc-800/40 border-white/5 text-zinc-400 hover:border-white/20'
              }`}
            >
              <div>
                <p className="text-xs font-bold">Classic Portrait Left/Right</p>
                <p className="text-[11px] text-zinc-500 mt-0.5">Dual portrait showcase</p>
              </div>
              <BookOpen size={16} className="text-amber-400" />
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
