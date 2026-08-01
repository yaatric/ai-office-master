'use client'

import { useState } from 'react'
import { X } from 'lucide-react'
import ShotCard from './ShotCard'
import { Shot, useProjectStore } from '@/store/projectStore'

interface ShotGalleryProps {
  shots: Shot[]
}

export default function ShotGallery({ shots }: ShotGalleryProps) {
  const { selectedShotIds, selectShot, removeShot } = useProjectStore()
  const [previewShot, setPreviewShot] = useState<Shot | null>(null)

  const handleSelect = (shotId: string) => {
    if (selectedShotIds.includes(shotId)) {
      removeShot(shotId)
    } else {
      selectShot(shotId)
    }
  }

  return (
    <div className="w-full">
      {/* Gallery Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3">
        {shots.map((shot) => {
          const order = selectedShotIds.indexOf(shot.id)
          return (
            <ShotCard
              key={shot.id}
              shot={shot}
              isSelected={selectedShotIds.includes(shot.id)}
              selectionOrder={order >= 0 ? order + 1 : undefined}
              onSelect={handleSelect}
              onPreview={setPreviewShot}
            />
          )
        })}
      </div>

      {/* Empty state */}
      {shots.length === 0 && (
        <div className="flex flex-col items-center justify-center h-64 text-zinc-500">
          <p className="text-lg font-medium">No shots uploaded yet</p>
          <p className="text-sm mt-1">Upload footage first to get started</p>
        </div>
      )}

      {/* Video Preview Modal */}
      {previewShot && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm"
          onClick={() => setPreviewShot(null)}
        >
          <div
            className="relative w-full max-w-3xl mx-4 rounded-2xl overflow-hidden bg-zinc-900 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Close button */}
            <button
              className="absolute top-3 right-3 z-10 bg-black/50 rounded-full p-1.5 text-white hover:bg-black/80 transition-colors"
              onClick={() => setPreviewShot(null)}
              aria-label="Close preview"
            >
              <X size={18} />
            </button>

            {/* Video player */}
            <video
              src={previewShot.rawVideoUrl}
              controls
              autoPlay
              className="w-full aspect-video bg-black"
            />

            {/* Shot info */}
            <div className="px-4 py-3 flex items-center justify-between">
              <span className="text-white font-semibold">
                Shot {previewShot.shotNumber}
              </span>
              <span className="text-zinc-400 text-sm">
                {previewShot.filename}
              </span>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
