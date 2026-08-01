'use client'

import React, { useState } from 'react'
import { X, Download, Archive, Lock, CheckCircle2, Loader2, Sparkles } from 'lucide-react'
import { usePhotoStore, PhotoItem, AspectPresetId } from '@/store/photoStore'
import { exportBatchZip } from '@/lib/exportPipeline'

interface BatchExporterProps {
  photo: PhotoItem
  selectedBgStyle: string
  isOpen: boolean
  onClose: () => void
}

const EXPORT_PRESETS: { id: AspectPresetId; label: string; dimensions: string }[] = [
  { id: 'passport', label: '🆔 Passport 1:1 Square', dimensions: '1200 × 1200 px' },
  { id: 'print_4x6', label: '🖼️ 4" × 6" Postcard Print', dimensions: '1800 × 1200 px' },
  { id: 'story_9_16', label: '📱 9:16 Mobile Story / Reel', dimensions: '1080 × 1920 px' },
  { id: 'print_5x7', label: '🖼️ 5" × 7" Cabinet Frame', dimensions: '1500 × 2100 px' },
  { id: 'print_8x10', label: '🖼️ 8" × 10" Hero Album', dimensions: '2400 × 3000 px' },
  { id: 'cinema_16_9', label: '📺 16:9 Cinema Banner', dimensions: '1920 × 1080 px' },
]

export default function BatchExporter({
  photo,
  selectedBgStyle,
  isOpen,
  onClose,
}: BatchExporterProps) {
  const {
    activePresetProfile,
    shadowSettings,
    isWatermarked,
    paymentCompleted,
  } = usePhotoStore()

  const [selectedIds, setSelectedIds] = useState<AspectPresetId[]>([
    'passport',
    'print_4x6',
    'story_9_16',
  ])
  const [isExporting, setIsExporting] = useState<boolean>(false)

  if (!isOpen) return null

  const togglePreset = (id: AspectPresetId) => {
    if (selectedIds.includes(id)) {
      if (selectedIds.length === 1) return // Keep at least one selected
      setSelectedIds(selectedIds.filter((p) => p !== id))
    } else {
      setSelectedIds([...selectedIds, id])
    }
  }

  const handleDownloadZip = async () => {
    setIsExporting(true)
    try {
      const zipBlob = await exportBatchZip(
        photo,
        selectedBgStyle,
        activePresetProfile,
        shadowSettings,
        isWatermarked,
        selectedIds
      )

      const url = URL.createObjectURL(zipBlob)
      const a = document.createElement('a')
      a.href = url
      a.download = `yaatric_${photo.id || 'export'}_batch.zip`
      document.body.appendChild(a)
      a.click()
      document.body.removeChild(a)
      URL.revokeObjectURL(url)
    } catch (err) {
      console.error('Batch export failed:', err)
      alert('Failed to generate ZIP package. Please try again.')
    } finally {
      setIsExporting(false)
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-md p-4 animate-in fade-in duration-200">
      <div className="relative w-full max-w-lg bg-zinc-950 border border-white/10 rounded-2xl flex flex-col overflow-hidden shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-white/10 bg-zinc-900/60">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-violet-600/20 text-violet-400 border border-violet-500/30">
              <Archive size={20} />
            </div>
            <div>
              <h3 className="text-base font-bold text-white leading-tight">
                📦 1-Click Multi-Size Batch Exporter
              </h3>
              <p className="text-xs text-zinc-400 mt-0.5">
                Generate Passport, 4x6 Print, and Story Sizes in a Single ZIP Package
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-2 rounded-xl text-zinc-400 hover:text-white hover:bg-white/10 transition-all"
          >
            <X size={20} />
          </button>
        </div>

        {/* Security & Payment Gate Status Badge (Locked Spec v4.5 Section 5.2) */}
        <div className="px-6 pt-4">
          {paymentCompleted ? (
            <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs font-semibold flex items-center gap-2">
              <CheckCircle2 size={16} /> Unlocked High-Res Unwatermarked 4K Export
            </div>
          ) : (
            <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-400 text-xs font-semibold flex items-center gap-2">
              <Lock size={16} /> Watermarked Preview Export (Unlock Unwatermarked 4K for ₹49)
            </div>
          )}
        </div>

        {/* Checkbox Presets Grid */}
        <div className="p-6 flex flex-col gap-3">
          <p className="text-xs font-bold text-zinc-400 uppercase tracking-wider">
            Select Export Dimensions:
          </p>

          <div className="grid grid-cols-1 gap-2.5">
            {EXPORT_PRESETS.map((preset) => {
              const isChecked = selectedIds.includes(preset.id)
              return (
                <label
                  key={preset.id}
                  onClick={() => togglePreset(preset.id)}
                  className={`p-3.5 rounded-xl border flex items-center justify-between transition-all cursor-pointer select-none ${
                    isChecked
                      ? 'bg-violet-950/40 border-violet-500 text-white ring-1 ring-violet-500/30'
                      : 'bg-zinc-900/40 border-white/5 text-zinc-400 hover:border-white/20'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <input
                      type="checkbox"
                      checked={isChecked}
                      onChange={() => {}}
                      className="accent-violet-600 w-4 h-4 rounded cursor-pointer"
                    />
                    <span className="text-xs font-bold text-white">{preset.label}</span>
                  </div>
                  <span className="text-[10px] text-zinc-500 font-mono">
                    {preset.dimensions}
                  </span>
                </label>
              )
            })}
          </div>
        </div>

        {/* Action Download Footer */}
        <div className="p-6 pt-2 border-t border-white/10 bg-zinc-900/40 flex items-center justify-between gap-3">
          <button
            onClick={onClose}
            className="px-4 py-2.5 rounded-xl text-xs font-bold text-zinc-400 hover:text-white bg-zinc-900 border border-white/10 transition-all"
          >
            Cancel
          </button>

          <button
            onClick={handleDownloadZip}
            disabled={isExporting}
            className="flex-1 py-3 rounded-xl bg-violet-600 hover:bg-violet-500 text-white font-bold text-xs transition-all flex items-center justify-center gap-2 shadow-lg shadow-violet-600/25 disabled:opacity-50"
          >
            {isExporting ? (
              <>
                <Loader2 size={16} className="animate-spin" /> Packaging ZIP File...
              </>
            ) : (
              <>
                <Download size={16} /> Download {selectedIds.length}-File ZIP Package
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  )
}
