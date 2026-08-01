'use client'

import React, { useState } from 'react'
import {
  Grid,
  CheckCircle2,
  Lock,
  Download,
  Sparkles,
  Sliders,
  Loader2,
  Layers,
  Filter,
  CheckSquare,
  Square,
} from 'lucide-react'
import { usePhotoStore, PhotoItem } from '@/store/photoStore'
import WatermarkOverlay from './WatermarkOverlay'

interface BatchWorkspaceProps {
  photos: PhotoItem[]
}

const PRESET_LUTS = [
  { id: 'cinematic', name: 'Cinematic Teal & Orange', desc: 'Filmmaker color grade' },
  { id: 'wedding_warmth', name: 'Royal Wedding Warmth', desc: 'Soft pastel skin tones' },
  { id: 'golden_hour', name: 'Golden Hour Sunset', desc: 'Warm ambient glow' },
  { id: 'vivid_portrait', name: 'Vivid Studio Portrait', desc: 'Rich contrast & sharp details' },
  { id: 'monochrome', name: 'Classic B&W Film', desc: 'High contrast monochrome' },
]

export default function BatchWorkspace({ photos }: BatchWorkspaceProps) {
  const {
    activeFilter,
    applyFilterToAll,
    isWatermarked,
    paymentCompleted,
    setPaymentCompleted,
    isProcessing,
    setIsProcessing,
    selectPhoto,
  } = usePhotoStore()

  const [selectedIds, setSelectedIds] = useState<string[]>(photos.map((p) => p.id))
  const [selectedLut, setSelectedLut] = useState<string | null>(activeFilter || 'wedding_warmth')

  const toggleSelect = (id: string) => {
    if (selectedIds.includes(id)) {
      setSelectedIds(selectedIds.filter((x) => x !== id))
    } else {
      setSelectedIds([...selectedIds, id])
    }
  }

  const selectAll = () => setSelectedIds(photos.map((p) => p.id))
  const deselectAll = () => setSelectedIds([])

  const handleApplyLutToAll = (lutId: string) => {
    setSelectedLut(lutId)
    applyFilterToAll(lutId)
  }

  const handleSimulatePayment = () => {
    setIsProcessing(true)
    setTimeout(() => {
      setPaymentCompleted(true)
      setIsProcessing(false)
    }, 1500)
  }

  return (
    <div className="w-full flex flex-col gap-6 h-[calc(100vh-140px)]">
      {/* ── Top Batch Control Bar ── */}
      <div className="flex flex-wrap items-center justify-between gap-4 bg-zinc-900 border border-white/10 p-4 rounded-2xl">
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2">
            <Layers size={18} className="text-violet-400" />
            <h2 className="text-base font-bold text-white">Batch Editor ({photos.length} Photos)</h2>
          </div>
          <span className="text-xs text-zinc-500 bg-zinc-800 px-3 py-1 rounded-full border border-white/5">
            {selectedIds.length} Selected for Batch Sync
          </span>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={selectedIds.length === photos.length ? deselectAll : selectAll}
            className="flex items-center gap-1.5 text-xs text-zinc-400 hover:text-white px-3 py-1.5 rounded-lg border border-white/10 transition-colors"
          >
            {selectedIds.length === photos.length ? (
              <>
                <CheckSquare size={14} className="text-violet-400" /> Deselect All
              </>
            ) : (
              <>
                <Square size={14} /> Select All ({photos.length})
              </>
            )}
          </button>

          {!paymentCompleted ? (
            <button
              onClick={handleSimulatePayment}
              disabled={isProcessing}
              className="px-4 py-2 rounded-xl bg-violet-600 hover:bg-violet-500 text-white font-semibold text-xs transition-all flex items-center gap-2 shadow-lg shadow-violet-600/20"
            >
              {isProcessing ? (
                <>
                  <Loader2 size={14} className="animate-spin" /> Unlocking Batch...
                </>
              ) : (
                <>
                  <Lock size={14} /> Unlock Batch High-Res ($19.99)
                </>
              )}
            </button>
          ) : (
            <button
              onClick={() => alert(`Downloading ZIP package for ${selectedIds.length} photos...`)}
              className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-xs transition-all flex items-center gap-2 shadow-lg shadow-emerald-600/20"
            >
              <Download size={14} /> Export ZIP Archive ({selectedIds.length})
            </button>
          )}
        </div>
      </div>

      <div className="flex-1 flex flex-col lg:flex-row gap-6 min-h-0">
        {/* ── Left Area: Multi-Photo Batch Grid View ── */}
        <div className="flex-1 overflow-y-auto bg-zinc-950 border border-white/10 rounded-2xl p-4">
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-5 gap-4">
            {photos.map((photo, index) => {
              const isSelected = selectedIds.includes(photo.id)
              return (
                <div
                  key={photo.id}
                  onClick={() => toggleSelect(photo.id)}
                  className={`group relative rounded-xl overflow-hidden border aspect-square cursor-pointer transition-all duration-200 ${
                    isSelected
                      ? 'border-violet-500 shadow-lg shadow-violet-500/20 ring-2 ring-violet-500/30'
                      : 'border-white/10 hover:border-white/30 bg-zinc-900'
                  }`}
                >
                  <img
                    src={photo.previewUrl || photo.originalUrl}
                    alt={photo.filename}
                    className="w-full h-full object-cover"
                  />

                  {/* Watermark Protection */}
                  <WatermarkOverlay showWatermark={isWatermarked} text="PREVIEW" />

                  {/* Selection Checkbox */}
                  <div className="absolute top-2 left-2 z-30">
                    <div
                      className={`w-5 h-5 rounded-md flex items-center justify-center border transition-all ${
                        isSelected
                          ? 'bg-violet-600 border-violet-400 text-white'
                          : 'bg-black/60 border-white/30 text-transparent'
                      }`}
                    >
                      <CheckCircle2 size={12} />
                    </div>
                  </div>

                  {/* LUT applied badge */}
                  {selectedLut && (
                    <div className="absolute bottom-2 left-2 right-2 z-30 bg-black/70 backdrop-blur-md text-[10px] text-zinc-300 font-medium px-2 py-1 rounded truncate border border-white/10">
                      ✨ {PRESET_LUTS.find((l) => l.id === selectedLut)?.name}
                    </div>
                  )}
                </div>
              )
            })}
          </div>
        </div>

        {/* ── Right Area: Synchronized Preset LUT & Batch Filters ── */}
        <div className="w-full lg:w-80 flex flex-col bg-zinc-900 border border-white/10 rounded-2xl p-5 gap-5 overflow-y-auto">
          <div className="flex items-center gap-2">
            <Filter size={18} className="text-violet-400" />
            <h3 className="text-sm font-bold text-white">Synchronized Preset LUTs</h3>
          </div>
          <p className="text-xs text-zinc-400 leading-relaxed">
            Select a preset style to apply color grading across all {selectedIds.length} selected photos simultaneously.
          </p>

          <div className="flex flex-col gap-3">
            {PRESET_LUTS.map((lut) => {
              const isActive = selectedLut === lut.id
              return (
                <button
                  key={lut.id}
                  onClick={() => handleApplyLutToAll(lut.id)}
                  className={`flex flex-col text-left p-3.5 rounded-xl border transition-all ${
                    isActive
                      ? 'bg-violet-950/40 border-violet-500 text-white shadow-md shadow-violet-500/10'
                      : 'bg-zinc-800/40 border-white/5 text-zinc-400 hover:border-white/20 hover:text-white'
                  }`}
                >
                  <span className="text-sm font-semibold flex items-center justify-between">
                    {lut.name}
                    {isActive && <Sparkles size={14} className="text-violet-400" />}
                  </span>
                  <span className="text-xs text-zinc-500 mt-1">{lut.desc}</span>
                </button>
              )
            })}
          </div>
        </div>
      </div>
    </div>
  )
}
