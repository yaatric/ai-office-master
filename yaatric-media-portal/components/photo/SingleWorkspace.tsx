'use client'

import React, { useState, useRef } from 'react'
import {
  Sparkles, Move,
  Sliders,
  CheckCircle2,
  Lock,
  Download,
  RotateCcw,
  Sun,
  Contrast,
  Palette,
  Eye,
  Loader2,
  Frame,
  Archive,
} from 'lucide-react'
import BeforeAfterSlider from './BeforeAfterSlider'
import MicroPreviewStrip, { MicroPreset } from './MicroPreviewStrip'
import PrintResizingPanel, { AspectPreset } from './PrintResizingPanel'
import { usePhotoStore, PhotoItem, calculateDynamicPrice, ULTIMATE_STUDIO_PRESETS } from '@/store/photoStore'
import WorkspaceSidebar, { BrandingSettings } from './WorkspaceSidebar'
import { apiFetch } from '@/lib/api'

import BackdropLibraryModal from './BackdropLibraryModal'
import BatchExporter from './BatchExporter'

interface SingleWorkspaceProps {
  photo: PhotoItem
  estimatedPrice?: number
}

const STUDIO_BG_PRESETS = [
  // 1. Solid Studio Colors
  { id: 'transparent', label: 'PNG Cutout', style: 'transparent', colorBox: 'bg-zinc-800 border border-dashed border-zinc-500' },
  { id: 'white', label: 'Studio White', style: '#ffffff', colorBox: 'bg-white border border-zinc-300' },
  { id: 'cream_pastel', label: 'Soft Cream', style: '#fef3c7', colorBox: 'bg-amber-100 border border-amber-300' },
  { id: 'powder_blue', label: 'Ice Blue', style: '#e0f2fe', colorBox: 'bg-sky-100 border border-sky-300' },
  { id: 'matte_black', label: 'Matte Black', style: '#09090b', colorBox: 'bg-black border border-zinc-700' },
  { id: 'charcoal_slate', label: 'Slate Dark', style: 'linear-gradient(135deg, #27272a, #09090b)', colorBox: 'bg-zinc-900 border border-zinc-700' },
  { id: 'midnight_blue', label: 'Royal Blue', style: 'linear-gradient(135deg, #1e3a8a, #090d16)', colorBox: 'bg-blue-900 border border-blue-600' },
  { id: 'warm_amber', label: 'Warm Amber', style: 'linear-gradient(135deg, #78350f, #18181b)', colorBox: 'bg-amber-900 border border-amber-600' },
  { id: 'emerald_green', label: 'Emerald Velvet', style: 'linear-gradient(135deg, #064e3b, #022c22)', colorBox: 'bg-emerald-900 border border-emerald-600' },

  // 2. Realistic Studio & Nature Image Backdrops (all routed through CORS proxy — Locked Spec v4.5 Bug Fix M1)
  { id: 'studio_bokeh', label: 'Studio Bokeh', style: `url(/api/backdrops/proxy?url=${encodeURIComponent('https://images.unsplash.com/photo-1518709268805-4e9042af9f23?q=80&w=1200&auto=format&fit=crop')})`, colorBox: 'bg-violet-900 border border-violet-500' },
  { id: 'luxury_interior', label: 'Luxury Hall', style: `url(/api/backdrops/proxy?url=${encodeURIComponent('https://images.unsplash.com/photo-1600585154340-be6161a56a0c?q=80&w=1200&auto=format&fit=crop')})`, colorBox: 'bg-amber-800 border border-amber-500' },
  { id: 'vintage_wall', label: 'Canvas Wall', style: `url(/api/backdrops/proxy?url=${encodeURIComponent('https://images.unsplash.com/photo-1513694203232-719a280e022f?q=80&w=1200&auto=format&fit=crop')})`, colorBox: 'bg-stone-800 border border-stone-500' },
  { id: 'nature_sunset', label: 'Golden Sunset', style: `url(/api/backdrops/proxy?url=${encodeURIComponent('https://images.unsplash.com/photo-1507525428034-b723cf961d3e?q=80&w=1200&auto=format&fit=crop')})`, colorBox: 'bg-orange-800 border border-orange-500' },
]

export default function SingleWorkspace({ photo, estimatedPrice = 15 }: SingleWorkspaceProps) {
  const {
    retouchTasks,
    toggleTask,
    enableTask,
    updateAdjustments,
    isWatermarked,
    paymentCompleted,
    setPaymentCompleted,
    isProcessing,
    setIsProcessing,
    setCustomBgObjectUrl,
    setBackgroundPreset,
    activePresetCategory,
    setActivePresetCategory,
    activePresetProfile,
    setActivePresetProfile,
    aspectPresetId,
    setAspectPresetId,
    subjectTransform,
    updateSubjectTransform,
    resetSubjectTransform,
    photos,
    selectPhoto,
  } = usePhotoStore()

  const [activeTab, setActiveTab] = useState<'ai_tasks' | 'presets' | 'print_resizing' | 'adjustments'>('ai_tasks')
  const [selectedBgStyle, setSelectedBgStyle] = useState('linear-gradient(135deg, #18181b, #09090b)')
  const [activePresetId, setActivePresetId] = useState<string | null>('original')
  const [isVaultOpen, setIsVaultOpen] = useState<boolean>(false)
  const [isBatchModalOpen, setIsBatchModalOpen] = useState<boolean>(false)
  const [brandingSettings, setBrandingSettings] = useState<BrandingSettings>({
    logoOpacity: 80,
    logoPosition: 'bottom-right',
    logoScale: 20,
    textColor: '#ffffff',
    textOverlay: ''
  })
  const customBgInputRef = useRef<HTMLInputElement>(null)

  const handleSaveCustomPreset = async (name: string) => {
    try {
      const res = await apiFetch('/api/presets', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          studioId: 'default_studio',
          name,
          recipeFields: { adjustments, retouchTasks, activePresetProfile }
        })
      })
      if (res.ok) {
        alert(`Custom Studio Preset "${name}" saved successfully!`)
      }
    } catch (err) {}
  }

  // Map aspectPresetId to CSS aspect ratio string for live morphing (Locked Spec v4.5 Part 3)
  const getCanvasAspectStyle = () => {
    switch (aspectPresetId) {
      case 'print_4x6':
        return '3/2'
      case 'print_5x7':
        return '5/7'
      case 'print_8x10':
        return '4/5'
      case 'passport':
        return '1/1'
      case 'story_9_16':
        return '9/16'
      case 'cinema_16_9':
        return '16/9'
      default:
        return '3/2'
    }
  }

  const handleCustomBgUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0]
      if (!file.type.startsWith('image/')) return
      if (file.size > 15 * 1024 * 1024) {
        alert('Custom background image file must be smaller than 15MB')
        return
      }

      // Memory leak safe Blob URL (Locked Spec v4.4 Section 3.3)
      const objectUrl = URL.createObjectURL(file)
      setCustomBgObjectUrl(objectUrl)
      const bgUrl = `url(${objectUrl})`
      setSelectedBgStyle(bgUrl)
      setBackgroundPreset({ type: 'image', value: bgUrl, sourceLabel: 'Custom Upload' })
    }
  }

  const currentDynamicPrice = calculateDynamicPrice(retouchTasks, estimatedPrice)

  const handleSelectMicroPreset = (preset: MicroPreset) => {
    const presetId = preset.id
    setActivePresetId(presetId)
    if (preset.bgStyle) {
      setSelectedBgStyle(preset.bgStyle)
    }
    if (presetId === 'original') {
      resetAdjustments()
    } else if (presetId === 'vivid') {
      updateAdjustments(photo.id, { saturation: 25, contrast: 15, brightness: 5 })
    } else if (presetId === 'studio') {
      updateAdjustments(photo.id, { brightness: 10, contrast: 20, smoothness: 30 })
    } else if (presetId === 'vintage') {
      updateAdjustments(photo.id, { saturation: -20, contrast: -10, brightness: 5 })
    } else if (presetId === 'bw') {
      updateAdjustments(photo.id, { saturation: -100, contrast: 30 })
    }
  }

  const [adjustments, setAdjustments] = useState({
    brightness: 0,
    contrast: 0,
    saturation: 0,
    sharpness: 0,
    smoothness: 0,
    bgType: 'transparent' as const,
  })

  const handleSliderChange = (key: keyof typeof adjustments, value: number) => {
    const next = { ...adjustments, [key]: value }
    setAdjustments(next)
    updateAdjustments(photo.id, next)
  }

  const handleSimulatePayment = () => {
    setIsProcessing(true)
    setTimeout(() => {
      setPaymentCompleted(true)
      setIsProcessing(false)
    }, 1200)
  }

  const resetAdjustments = () => {
    const initial = {
      brightness: 0,
      contrast: 0,
      saturation: 0,
      sharpness: 0,
      smoothness: 0,
      bgType: 'transparent' as const,
    }
    setAdjustments(initial)
    updateAdjustments(photo.id, initial)
  }

  return (
    <div className="w-full flex flex-col md:flex-row gap-5 h-auto md:h-[calc(100vh-100px)] md:overflow-hidden min-h-[680px]">
      {/* ── Left Area: Interactive Before/After Split Preview Player ── */}
      <div className="flex-1 flex flex-col gap-3 min-h-0 md:overflow-hidden">
        <div
          className="flex-1 relative w-full max-h-[320px] md:max-h-[460px] min-h-[220px] rounded-2xl overflow-hidden transition-all duration-500 ease-in-out mx-auto"
          style={{ aspectRatio: getCanvasAspectStyle() }}
        >
          <BeforeAfterSlider
            beforeUrl={photo.originalUrl}
            afterUrl={photo.previewUrl || photo.originalUrl}
            subjectAlphaUrl={photo.previewUrl || undefined}
            isWatermarked={isWatermarked}
            retouchTasks={retouchTasks}
            adjustments={adjustments}
            selectedBgStyle={selectedBgStyle}
            brandingSettings={brandingSettings}
            className="w-full h-full"
          />
        </div>

        {/* Action Status Bar below Canvas */}
        <div className="flex items-center justify-between bg-zinc-900 border border-white/10 px-4 py-2 rounded-xl shrink-0">
          <div className="flex items-center gap-3">
            <span className="text-xs font-semibold text-white truncate max-w-[180px]">
              {photo.filename}
            </span>
            <span className="text-[11px] px-2 py-0.5 rounded-full bg-zinc-800 text-zinc-400 border border-white/5 font-mono">
              {photo.width} × {photo.height} · {photo.aspectRatio}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => alert(`Saved edit recipe for ${photo.filename}! ✅`)}
              className="text-[11px] font-bold px-3 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white shadow-md flex items-center gap-1 transition-all"
            >
              <span>💾</span> Save Edit
            </button>

            {paymentCompleted ? (
              <span className="flex items-center gap-1.5 text-[11px] font-semibold text-emerald-400 bg-emerald-500/10 px-2.5 py-1 rounded-lg border border-emerald-500/20">
                <CheckCircle2 size={13} /> Unlocked 4K
              </span>
            ) : (
              <span className="flex items-center gap-1.5 text-[11px] font-semibold text-amber-400 bg-amber-500/10 px-2.5 py-1 rounded-lg border border-amber-500/20">
                <Lock size={13} /> Protected
              </span>
            )}
          </div>
        </div>

        {/* Batch Filmstrip Carousel Bar (1-Click Switch between Order Photos) */}
        {photos && photos.length > 0 && (
          <div className="flex items-center gap-2 bg-zinc-950 p-2 rounded-xl border border-white/10 overflow-x-auto shrink-0 scrollbar-none">
            <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider px-1">
              Batch ({photos.length}):
            </span>
            {photos.map((p: any, idx: number) => (
              <button
                key={p.id}
                onClick={() => selectPhoto(p.id)}
                className={`relative shrink-0 w-12 h-12 rounded-lg overflow-hidden border-2 transition-all ${
                  p.id === photo.id
                    ? 'border-violet-500 scale-105 shadow-md shadow-violet-500/40'
                    : 'border-white/10 opacity-70 hover:opacity-100'
                }`}
              >
                <img src={p.originalUrl} alt={`Photo ${idx + 1}`} className="w-full h-full object-cover" />
                <span className="absolute bottom-0 right-0 text-[8px] font-mono font-bold bg-black/80 text-white px-1 rounded-tl">
                  #{idx + 1}
                </span>
              </button>
            ))}
          </div>
        )}

        {/* Micro Visual Preview Cards Strip (Fixed 110px budget) */}
        <div className="shrink-0 max-h-[110px] overflow-hidden">
          <MicroPreviewStrip
            photoUrl={photo.originalUrl}
            activePresetId={activePresetId}
            onSelectPreset={handleSelectMicroPreset}
          />
        </div>
      </div>

      {/* ── Right Sidebar: Emperor-Grade Workspace Control Panel ── */}
      <div className="w-full lg:w-[420px] shrink-0 flex flex-col gap-3">
        <div className="flex-1 max-h-[520px]">
          <WorkspaceSidebar
            adjustments={adjustments}
            onChangeAdjustment={(key, val) => handleSliderChange(key as any, val)}
            retouchTasks={retouchTasks}
            onToggleRetouchTask={toggleTask}
            selectedBgStyle={selectedBgStyle}
            onSelectBg={(style) => {
              setSelectedBgStyle(style)
              const type = style.startsWith('url') ? 'image' : style.startsWith('linear-gradient') ? 'gradient' : 'solid'
              setBackgroundPreset({ type, value: style, sourceLabel: 'Studio Preset' })
            }}
            onOpenBackdropVault={() => setIsVaultOpen(true)}
            activePresetProfile={activePresetProfile}
            onSelectPreset={setActivePresetProfile}
            brandingSettings={brandingSettings}
            onChangeBranding={setBrandingSettings}
            aspectPresetId={aspectPresetId}
            onSelectAspectPreset={setAspectPresetId}
            onSaveCustomPreset={handleSaveCustomPreset}
          />
        </div>

        {/* Bottom CTA / Download Footer */}
        <div className="p-3.5 rounded-2xl border border-white/10 flex flex-col gap-2.5 bg-zinc-950/90 backdrop-blur-xl shadow-xl">
          <button
            onClick={() => setIsBatchModalOpen(true)}
            className="w-full py-2.5 rounded-xl text-xs font-bold transition-all duration-200 flex items-center justify-center gap-2 bg-violet-500/10 text-violet-300 border border-violet-500/30 hover:bg-violet-500/20"
          >
            <Archive size={14} className="text-violet-400" /> 📦 1-Click Multi-Size ZIP Export (Passport, 4x6, Story)
          </button>

          {!paymentCompleted ? (
            <button
              onClick={handleSimulatePayment}
              disabled={isProcessing}
              className="w-full py-3 rounded-xl text-xs font-bold transition-all duration-200 flex items-center justify-center gap-2 bg-gradient-to-r from-violet-600 to-indigo-600 text-white shadow-lg shadow-violet-600/30 hover:brightness-110"
            >
              {isProcessing ? (
                <><Loader2 size={16} className="animate-spin" /> Unlocking High-Res...</>
              ) : (
                <><Lock size={15} /> Unlock &amp; Remove Watermark (₹{currentDynamicPrice})</>
              )}
            </button>
          ) : (
            <button
              onClick={() => {
                const link = document.createElement('a')
                link.href = photo.originalUrl || photo.previewUrl || '#'
                link.download = photo.filename || 'edited_photo.jpg'
                document.body.appendChild(link)
                link.click()
                document.body.removeChild(link)
              }}
              className="w-full py-3 rounded-xl text-xs font-bold transition-all duration-200 flex items-center justify-center gap-2 bg-gradient-to-r from-emerald-600 to-teal-600 text-white shadow-lg shadow-emerald-600/30 hover:brightness-110"
            >
              <Download size={15} /> Download 4K Unwatermarked File
            </button>
          )}
        </div>
      </div>

      {/* 10,000+ HD Backdrop Vault Modal */}
      <BackdropLibraryModal
        isOpen={isVaultOpen}
        onClose={() => setIsVaultOpen(false)}
        onSelectBackdrop={(backdrop) => {
          // Route through backend CORS proxy if not already proxied to prevent canvas tainting
          const finalUrl = backdrop.fullUrl.startsWith('/api/backdrops/proxy')
            ? backdrop.fullUrl
            : `/api/backdrops/proxy?url=${encodeURIComponent(backdrop.fullUrl)}`
          setSelectedBgStyle(`url('${finalUrl}')`)
          setBackgroundPreset({
            type: 'image',
            value: `url('${finalUrl}')`,
            sourceLabel: backdrop.photographer,
          })
          // Auto-activate Background Removal so the backdrop renders immediately on canvas
          enableTask('remove_bg')
        }}
      />

      {/* 1-Click Multi-Size Batch Exporter Modal */}
      <BatchExporter
        photo={photo}
        selectedBgStyle={selectedBgStyle}
        isOpen={isBatchModalOpen}
        onClose={() => setIsBatchModalOpen(false)}
      />
    </div>
  )
}
