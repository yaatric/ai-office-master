'use client'

import React, { useState } from 'react'

export interface BatchApplyToggles {
  colorLighting: boolean
  detailsVignette: boolean
  masksJewelry: boolean
  branding: boolean
  crop: boolean
}

interface BatchApplyModalProps {
  isOpen: boolean
  onClose: () => void
  totalPhotosCount: number
  selectedPhotoIds: string[]
  onToggleSelectAll: () => void
  allSelected: boolean
  onConfirmBatchApply: (toggles: BatchApplyToggles) => void
  isApplying: boolean
}

export default function BatchApplyModal({
  isOpen,
  onClose,
  totalPhotosCount,
  selectedPhotoIds,
  onToggleSelectAll,
  allSelected,
  onConfirmBatchApply,
  isApplying
}: BatchApplyModalProps) {
  const [toggles, setToggles] = useState<BatchApplyToggles>({
    colorLighting: true,
    detailsVignette: true,
    masksJewelry: false,
    branding: false,
    crop: false
  })

  if (!isOpen) return null

  return (
    <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-4">
      <div className="bg-zinc-900 border border-white/10 p-6 rounded-2xl max-w-md w-full space-y-5 shadow-2xl text-zinc-100">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-white/10 pb-3">
          <div className="flex items-center gap-2">
            <span className="text-xl">📋</span>
            <h3 className="font-bold text-sm text-white">Paste Edit to Multiple Photos</h3>
          </div>
          <button
            onClick={onClose}
            className="text-zinc-400 hover:text-white text-xs font-bold px-2 py-1 rounded-lg bg-white/5"
          >
            ✕
          </button>
        </div>

        {/* Selection Bar */}
        <div className="flex items-center justify-between bg-zinc-950 p-3 rounded-xl border border-white/10 text-xs">
          <span className="text-zinc-300 font-medium">
            Selected Target Photos: <strong className="text-violet-400 font-mono">{selectedPhotoIds.length}</strong> / {totalPhotosCount}
          </span>
          <button
            onClick={onToggleSelectAll}
            className="px-3 py-1 rounded-lg bg-violet-600/20 text-violet-300 border border-violet-500/30 hover:bg-violet-600/30 text-xs font-bold transition-all"
          >
            {allSelected ? 'Deselect All' : '🔲 Select All'}
          </button>
        </div>

        {/* Option Toggles */}
        <div className="space-y-2.5">
          <p className="text-xs font-bold text-zinc-400 uppercase tracking-wider">What settings to apply?</p>

          <label className="flex items-center justify-between p-3 rounded-xl bg-zinc-950/60 border border-white/10 cursor-pointer hover:border-violet-500/40 transition-all">
            <span className="text-xs font-semibold text-zinc-200">☑ Color & Lighting (WB, Curves, HSL)</span>
            <input
              type="checkbox"
              checked={toggles.colorLighting}
              onChange={(e) => setToggles({ ...toggles, colorLighting: e.target.checked })}
              className="w-4 h-4 accent-violet-500 rounded cursor-pointer"
            />
          </label>

          <label className="flex items-center justify-between p-3 rounded-xl bg-zinc-950/60 border border-white/10 cursor-pointer hover:border-violet-500/40 transition-all">
            <span className="text-xs font-semibold text-zinc-200">☑ Details & Vignette (Sharpen, Lens)</span>
            <input
              type="checkbox"
              checked={toggles.detailsVignette}
              onChange={(e) => setToggles({ ...toggles, detailsVignette: e.target.checked })}
              className="w-4 h-4 accent-violet-500 rounded cursor-pointer"
            />
          </label>

          <label className="flex items-center justify-between p-3 rounded-xl bg-zinc-950/60 border border-white/10 cursor-pointer hover:border-violet-500/40 transition-all">
            <span className="text-xs font-semibold text-zinc-400">☐ Masks & Jewelry Area (Off by default)</span>
            <input
              type="checkbox"
              checked={toggles.masksJewelry}
              onChange={(e) => setToggles({ ...toggles, masksJewelry: e.target.checked })}
              className="w-4 h-4 accent-violet-500 rounded cursor-pointer"
            />
          </label>

          <label className="flex items-center justify-between p-3 rounded-xl bg-zinc-950/60 border border-white/10 cursor-pointer hover:border-violet-500/40 transition-all">
            <span className="text-xs font-semibold text-zinc-400">☐ Studio Logo & Text Overlay (Off by default)</span>
            <input
              type="checkbox"
              checked={toggles.branding}
              onChange={(e) => setToggles({ ...toggles, branding: e.target.checked })}
              className="w-4 h-4 accent-violet-500 rounded cursor-pointer"
            />
          </label>

          <label className="flex items-center justify-between p-3 rounded-xl bg-zinc-950/60 border border-white/10 cursor-pointer hover:border-violet-500/40 transition-all">
            <span className="text-xs font-semibold text-zinc-400">☐ Crop & Straighten Framing (Off by default)</span>
            <input
              type="checkbox"
              checked={toggles.crop}
              onChange={(e) => setToggles({ ...toggles, crop: e.target.checked })}
              className="w-4 h-4 accent-violet-500 rounded cursor-pointer"
            />
          </label>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-white/10">
          <button
            onClick={onClose}
            className="px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-xs font-semibold text-zinc-300 transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={() => onConfirmBatchApply(toggles)}
            disabled={isApplying || selectedPhotoIds.length === 0}
            className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 hover:brightness-110 text-xs font-bold text-white shadow-lg shadow-violet-600/30 transition-all disabled:opacity-50"
          >
            {isApplying ? 'Applying Batch...' : `✅ Paste to ${selectedPhotoIds.length} Photos`}
          </button>
        </div>
      </div>
    </div>
  )
}
