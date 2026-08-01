'use client'

import { Play, CheckCircle2, Clock } from 'lucide-react'
import { Shot } from '@/store/projectStore'

interface ShotCardProps {
  shot: Shot
  isSelected: boolean
  selectionOrder?: number       // e.g. 3 = 3rd shot in sequence
  onSelect: (shotId: string) => void
  onPreview: (shot: Shot) => void
}

export default function ShotCard({
  shot,
  isSelected,
  selectionOrder,
  onSelect,
  onPreview,
}: ShotCardProps) {
  const formatDuration = (seconds: number) => {
    const m = Math.floor(seconds / 60)
    const s = Math.floor(seconds % 60)
    return `${m}:${s.toString().padStart(2, '0')}`
  }

  return (
    <div
      className={`
        relative group rounded-xl overflow-hidden cursor-pointer
        border-2 transition-all duration-200
        ${isSelected
          ? 'border-violet-500 shadow-lg shadow-violet-500/30 scale-[1.02]'
          : 'border-white/10 hover:border-white/30 hover:scale-[1.01]'
        }
        bg-zinc-900
      `}
      onClick={() => onSelect(shot.id)}
    >
      {/* Thumbnail */}
      <div className="relative aspect-video bg-zinc-800 overflow-hidden">
        {shot.thumbnailUrl ? (
          <img
            src={shot.thumbnailUrl}
            alt={`Shot ${shot.shotNumber}`}
            className="w-full h-full object-cover"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-zinc-600">
            <Play size={32} />
          </div>
        )}

        {/* Duration badge */}
        <div className="absolute bottom-2 right-2 flex items-center gap-1 bg-black/70 text-white text-xs px-2 py-0.5 rounded-full">
          <Clock size={10} />
          <span>{formatDuration(shot.duration)}</span>
        </div>

        {/* Preview button — shows on hover */}
        <button
          className="
            absolute inset-0 flex items-center justify-center
            bg-black/50 opacity-0 group-hover:opacity-100
            transition-opacity duration-150
          "
          onClick={(e) => {
            e.stopPropagation()
            onPreview(shot)
          }}
          aria-label={`Preview shot ${shot.shotNumber}`}
        >
          <div className="bg-white/20 backdrop-blur-sm rounded-full p-3">
            <Play size={20} className="text-white fill-white" />
          </div>
        </button>

        {/* Selection order badge */}
        {isSelected && selectionOrder !== undefined && (
          <div className="absolute top-2 left-2 bg-violet-600 text-white text-xs font-bold w-6 h-6 rounded-full flex items-center justify-center shadow">
            {selectionOrder}
          </div>
        )}
      </div>

      {/* Card footer */}
      <div className="flex items-center justify-between px-3 py-2">
        <span className="text-sm text-zinc-400 font-medium">
          Shot {shot.shotNumber}
        </span>

        {isSelected ? (
          <CheckCircle2 size={18} className="text-violet-400" />
        ) : (
          <div className="w-[18px] h-[18px] rounded-full border-2 border-zinc-600 group-hover:border-zinc-400 transition-colors" />
        )}
      </div>
    </div>
  )
}
