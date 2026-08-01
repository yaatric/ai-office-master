'use client'

import React from 'react'
import { Sparkles, Eye, Sun, Palette, Image as ImageIcon } from 'lucide-react'

export interface MicroPreset {
  id: string
  title: string
  subtitle: string
  icon: React.ReactNode
  filterStyle: string
  bgStyle?: string
  taskIds: string[]
}

interface MicroPreviewStripProps {
  photoUrl: string
  activePresetId: string | null
  onSelectPreset: (preset: MicroPreset) => void
}

export const MICRO_PRESETS: MicroPreset[] = [
  {
    id: 'original',
    title: 'Original Raw',
    subtitle: 'No AI Filters',
    icon: <ImageIcon size={14} className="text-zinc-400" />,
    filterStyle: 'none',
    taskIds: [],
  },
  {
    id: 'portrait_glamour',
    title: 'Portrait Glamour',
    subtitle: 'Smooth & Glow',
    icon: <Sparkles size={14} className="text-violet-400" />,
    filterStyle: 'brightness(108%) contrast(106%) saturate(105%) blur(0.2px)',
    taskIds: ['face_retouch', 'teeth_whitening'],
  },
  {
    id: 'cinematic_bollywood',
    title: 'Cinematic Mood',
    subtitle: 'Rich Tone & Saturation',
    icon: <Palette size={14} className="text-emerald-400" />,
    filterStyle: 'brightness(104%) contrast(118%) saturate(125%)',
    taskIds: ['color_correct', 'eye_sparkle'],
  },
  {
    id: 'studio_white',
    title: 'Studio Cutout',
    subtitle: 'Pure White BG',
    icon: <Sun size={14} className="text-amber-400" />,
    filterStyle: 'brightness(105%) contrast(108%)',
    bgStyle: '#ffffff',
    taskIds: ['remove_bg', 'face_retouch'],
  },
  {
    id: 'warm_vintage',
    title: 'Warm Amber Glow',
    subtitle: 'Retro Golden Tone',
    icon: <Eye size={14} className="text-blue-400" />,
    filterStyle: 'brightness(102%) contrast(110%) saturate(115%) sepia(20%)',
    bgStyle: 'linear-gradient(135deg, #451a03, #18181b)',
    taskIds: ['color_correct', 'remove_bg'],
  },
]

export default function MicroPreviewStrip({
  photoUrl,
  activePresetId,
  onSelectPreset,
}: MicroPreviewStripProps) {
  return (
    <div className="flex flex-col gap-1.5 bg-zinc-900/80 border border-white/10 px-3 py-2 rounded-xl">
      <div className="flex items-center justify-between">
        <h4 className="text-[10px] font-bold uppercase tracking-wider text-zinc-400 flex items-center gap-1.5">
          <Sparkles size={12} className="text-violet-400" /> AI Micro Preview Cards
        </h4>
        <span className="text-[9px] text-zinc-500 font-semibold">Click card to apply</span>
      </div>

      <div className="flex items-center gap-2 overflow-x-auto pb-0.5 scrollbar-thin scrollbar-thumb-zinc-700">
        {MICRO_PRESETS.map((preset) => {
          const isSelected = activePresetId === preset.id
          return (
            <button
              key={preset.id}
              onClick={() => onSelectPreset(preset)}
              className={`flex-shrink-0 flex items-center gap-2 p-1.5 rounded-lg border transition-all text-left group max-w-[125px] ${
                isSelected
                  ? 'bg-violet-950/40 border-violet-500 ring-1 ring-violet-500/20 shadow-md shadow-violet-600/10'
                  : 'bg-zinc-950/60 border-white/5 hover:border-white/20 hover:bg-zinc-900'
              }`}
            >
              {/* Mini Photo Frame */}
              <div
                className="w-10 h-10 rounded-md overflow-hidden relative bg-zinc-900 border border-white/10 shrink-0"
                style={{ background: preset.bgStyle || undefined }}
              >
                <img
                  src={photoUrl}
                  alt={preset.title}
                  className="w-full h-full object-cover"
                  style={{ filter: preset.filterStyle }}
                />
              </div>

              <div className="flex flex-col gap-0.2 min-w-0">
                <span className="text-[10px] font-bold text-white truncate flex items-center gap-1">
                  {preset.title}
                </span>
                <span className="text-[9px] text-zinc-500 truncate">{preset.subtitle}</span>
              </div>
            </button>
          )
        })}
      </div>
    </div>
  )
}
