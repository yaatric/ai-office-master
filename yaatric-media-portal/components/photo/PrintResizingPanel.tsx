import React from 'react'
import { Frame, Printer, Smartphone, Eye, EyeOff } from 'lucide-react'
import { usePhotoStore, AspectPresetId } from '@/store/photoStore'

export interface AspectPreset {
  id: AspectPresetId
  label: string
  category: 'indian_print' | 'digital_social'
  ratio: string
  cssAspect: string
  description: string
}

export const ASPECT_PRESETS: AspectPreset[] = [
  // Indian Photo Lab Print Sizes
  { id: 'print_4x6', label: '4 × 6 Inches', category: 'indian_print', ratio: '3:2', cssAspect: '3/2', description: 'Standard Album Postcard Print' },
  { id: 'print_5x7', label: '5 × 7 Inches', category: 'indian_print', ratio: '5:7', cssAspect: '5/7', description: 'Cabinet & Desk Frame Print' },
  { id: 'print_8x10', label: '8 × 10 Inches', category: 'indian_print', ratio: '4:5', cssAspect: '4/5', description: 'Medium Wall Frame / Album Hero' },

  // Digital & Social Ratios
  { id: 'passport', label: '1 : 1 Passport / Square', category: 'digital_social', ratio: '1:1', cssAspect: '1/1', description: 'Official Indian Passport & DP' },
  { id: 'story_9_16', label: '9 : 16 Mobile Story', category: 'digital_social', ratio: '9:16', cssAspect: '9/16', description: 'Reels, Status & Mobile Story' },
  { id: 'cinema_16_9', label: '16 : 9 Cinema Banner', category: 'digital_social', ratio: '16:9', cssAspect: '16/9', description: 'YouTube & Desktop Banner' },
]

interface PrintResizingPanelProps {
  selectedPresetId?: string
  onSelectPreset?: (preset: AspectPreset) => void
}

export default function PrintResizingPanel({
  selectedPresetId,
  onSelectPreset,
}: PrintResizingPanelProps) {
  const { aspectPresetId, setAspectPresetId, showSafetyGrid, setShowSafetyGrid } = usePhotoStore()
  const activeId = selectedPresetId || aspectPresetId

  const handleSelect = (preset: AspectPreset) => {
    setAspectPresetId(preset.id)
    if (onSelectPreset) onSelectPreset(preset)
  }

  const indianPrints = ASPECT_PRESETS.filter((p) => p.category === 'indian_print')
  const digitalRatios = ASPECT_PRESETS.filter((p) => p.category === 'digital_social')

  return (
    <div className="flex flex-col gap-2.5 bg-zinc-900/60 border border-white/10 p-3 rounded-xl max-h-[360px] overflow-y-auto scrollbar-thin">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-1.5">
          <Frame size={14} className="text-violet-400" />
          <h4 className="text-[11px] font-bold text-zinc-300 uppercase tracking-wider">
            📐 Print & Canvas Resizing
          </h4>
        </div>
        <button
          onClick={() => setShowSafetyGrid(!showSafetyGrid)}
          className={`flex items-center gap-1 text-[10px] px-2 py-0.5 rounded border transition-all ${
            showSafetyGrid
              ? 'bg-emerald-600/30 border-emerald-500/40 text-emerald-300 font-bold'
              : 'bg-zinc-800 border-white/10 text-zinc-400'
          }`}
        >
          {showSafetyGrid ? <Eye size={12} /> : <EyeOff size={12} />}
          {showSafetyGrid ? 'Trim Lines ON' : 'Trim Lines OFF'}
        </button>
      </div>

      {/* Section 1: Indian Photo Lab Print Sizes */}
      <div className="flex flex-col gap-1.5">
        <p className="text-[10px] font-bold text-amber-400 flex items-center gap-1 uppercase tracking-wider">
          <Printer size={12} /> Indian Photo Lab Print Standards
        </p>
        <div className="grid grid-cols-2 gap-1.5">
          {indianPrints.map((preset) => {
            const isSelected = activeId === preset.id
            return (
              <button
                key={preset.id}
                onClick={() => handleSelect(preset)}
                className={`p-1.5 rounded-lg border text-left flex flex-col gap-0.5 transition-all ${
                  isSelected
                    ? 'bg-amber-500/20 border-amber-500 text-white ring-1 ring-amber-500/30'
                    : 'bg-zinc-950/60 border-white/5 text-zinc-400 hover:border-white/20 hover:text-white'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-bold text-white">{preset.label}</span>
                  <span className="text-[9px] px-1 py-0.2 rounded bg-zinc-800 text-zinc-400 font-mono">
                    {preset.ratio}
                  </span>
                </div>
                <span className="text-[9px] text-zinc-500 truncate">{preset.description}</span>
              </button>
            )
          })}
        </div>
      </div>

      {/* Section 2: Digital & Social Ratios */}
      <div className="flex flex-col gap-1.5 pt-1.5 border-t border-white/5">
        <p className="text-[10px] font-bold text-blue-400 flex items-center gap-1 uppercase tracking-wider">
          <Smartphone size={12} /> Digital & Social Media Ratios
        </p>
        <div className="grid grid-cols-2 gap-1.5">
          {digitalRatios.map((preset) => {
            const isSelected = activeId === preset.id
            return (
              <button
                key={preset.id}
                onClick={() => handleSelect(preset)}
                className={`p-1.5 rounded-lg border text-left flex flex-col gap-0.5 transition-all ${
                  isSelected
                    ? 'bg-blue-600/20 border-blue-500 text-white ring-1 ring-blue-500/30'
                    : 'bg-zinc-950/60 border-white/5 text-zinc-400 hover:border-white/20 hover:text-white'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-bold text-white">{preset.label}</span>
                  <span className="text-[9px] px-1 py-0.2 rounded bg-zinc-800 text-zinc-400 font-mono">
                    {preset.ratio}
                  </span>
                </div>
                <span className="text-[9px] text-zinc-500 truncate">{preset.description}</span>
              </button>
            )
          })}
        </div>
      </div>
    </div>
  )
}
