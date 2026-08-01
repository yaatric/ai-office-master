'use client'

import { X, GripVertical } from 'lucide-react'
import { Shot, useProjectStore } from '@/store/projectStore'

interface SequenceBarProps {
  selectedShots: Shot[]   // Ordered list of selected shots
}

export default function SequenceBar({ selectedShots }: SequenceBarProps) {
  const { removeShot } = useProjectStore()

  if (selectedShots.length === 0) {
    return (
      <div className="flex items-center justify-center h-24 rounded-xl border-2 border-dashed border-white/10 text-zinc-600 text-sm">
        Gallery থেকে শট সিলেক্ট করুন
      </div>
    )
  }

  return (
    <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-thin scrollbar-thumb-zinc-700">
      {selectedShots.map((shot, index) => (
        <div
          key={shot.id}
          className="relative flex-shrink-0 w-28 group"
        >
          {/* Order number */}
          <div className="absolute -top-2 -left-2 z-10 w-5 h-5 bg-violet-600 rounded-full flex items-center justify-center text-[10px] font-bold text-white shadow">
            {index + 1}
          </div>

          {/* Remove button */}
          <button
            onClick={() => removeShot(shot.id)}
            className="absolute -top-2 -right-2 z-10 w-5 h-5 bg-red-500 hover:bg-red-400 rounded-full flex items-center justify-center shadow transition-colors opacity-0 group-hover:opacity-100"
            aria-label={`Remove shot ${shot.shotNumber}`}
          >
            <X size={10} className="text-white" />
          </button>

          {/* Thumbnail */}
          <div className="aspect-video rounded-lg overflow-hidden bg-zinc-800 border border-white/10">
            {shot.thumbnailUrl ? (
              <img
                src={shot.thumbnailUrl}
                alt={`Shot ${shot.shotNumber}`}
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="w-full h-full bg-zinc-700" />
            )}
          </div>

          <p className="text-[10px] text-zinc-500 text-center mt-1 truncate">
            Shot {shot.shotNumber}
          </p>
        </div>
      ))}
    </div>
  )
}
