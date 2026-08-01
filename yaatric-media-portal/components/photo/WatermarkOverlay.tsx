'use client'

import React from 'react'

interface WatermarkOverlayProps {
  showWatermark?: boolean
  text?: string
}

export default function WatermarkOverlay({
  showWatermark = true,
  text = '© Yaatric Media Preview',
}: WatermarkOverlayProps) {
  if (!showWatermark) return null

  return (
    <div className="absolute inset-0 pointer-events-none z-20 flex items-center justify-center overflow-hidden select-none">
      {/* Tilted repeating watermark grid with ultra-subtle non-intrusive opacity */}
      <div className="w-[150%] h-[150%] flex flex-wrap items-center justify-center gap-14 -rotate-12 opacity-[0.09]">
        {Array.from({ length: 24 }).map((_, i) => (
          <div
            key={i}
            className="text-white font-extrabold text-sm tracking-[0.25em] uppercase drop-shadow-[0_1px_3px_rgba(0,0,0,0.6)]"
          >
            {text}
          </div>
        ))}
      </div>
    </div>
  )
}
