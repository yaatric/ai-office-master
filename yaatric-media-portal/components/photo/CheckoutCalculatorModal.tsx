'use client'

import React from 'react'
import { Lock, CheckCircle, FileText } from 'lucide-react'

interface CheckoutCalculatorModalProps {
  isOpen: boolean
  onClose: () => void
  totalPhotosCount: number
  ratePerPhoto?: number
  onProceedToPayment: () => void
  isProcessing: boolean
}

export default function CheckoutCalculatorModal({
  isOpen,
  onClose,
  totalPhotosCount,
  ratePerPhoto = 15,
  onProceedToPayment,
  isProcessing
}: CheckoutCalculatorModalProps) {
  if (!isOpen) return null

  const subtotal = totalPhotosCount * ratePerPhoto
  const discount = totalPhotosCount >= 50 ? subtotal * 0.15 : totalPhotosCount >= 20 ? subtotal * 0.10 : 0
  const finalTotal = Math.max(0, subtotal - discount)

  return (
    <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-4">
      <div className="bg-zinc-900 border border-white/10 p-6 rounded-2xl max-w-md w-full space-y-5 shadow-2xl text-zinc-100">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-white/10 pb-3">
          <div className="flex items-center gap-2">
            <FileText size={18} className="text-amber-400" />
            <h3 className="font-bold text-sm text-white">Checkout & Invoice Calculator</h3>
          </div>
          <button
            onClick={onClose}
            className="text-zinc-400 hover:text-white text-xs font-bold px-2 py-1 rounded-lg bg-white/5"
          >
            ✕
          </button>
        </div>

        {/* Invoice Summary Box */}
        <div className="bg-zinc-950 p-4 rounded-xl border border-white/10 space-y-3 text-xs">
          <div className="flex justify-between text-zinc-300">
            <span>Total Edited Photos:</span>
            <span className="font-mono font-bold text-white">{totalPhotosCount} Photos</span>
          </div>

          <div className="flex justify-between text-zinc-300">
            <span>Studio Rate per Photo:</span>
            <span className="font-mono text-zinc-300">₹{ratePerPhoto} / photo</span>
          </div>

          <div className="flex justify-between text-zinc-300">
            <span>Subtotal:</span>
            <span className="font-mono text-zinc-300">₹{subtotal.toFixed(2)}</span>
          </div>

          {discount > 0 && (
            <div className="flex justify-between text-emerald-400 font-semibold">
              <span>Volume Discount ({totalPhotosCount >= 50 ? '15%' : '10%'}):</span>
              <span className="font-mono">-₹{discount.toFixed(2)}</span>
            </div>
          )}

          <div className="pt-2 border-t border-white/10 flex justify-between text-sm font-bold text-white">
            <span>Final Payable Amount:</span>
            <span className="font-mono text-amber-400">₹{finalTotal.toFixed(2)}</span>
          </div>
        </div>

        {/* Included Features List */}
        <div className="space-y-2 text-xs text-zinc-400">
          <div className="flex items-center gap-2">
            <CheckCircle size={14} className="text-emerald-400" />
            <span>100% Watermark-Free 4K Ultra-HD File Download</span>
          </div>
          <div className="flex items-center gap-2">
            <CheckCircle size={14} className="text-emerald-400" />
            <span>Multi-Size Print & Passport Lab Ready ZIP Package</span>
          </div>
          <div className="flex items-center gap-2">
            <CheckCircle size={14} className="text-emerald-400" />
            <span>Layer 4 Studio PNG Logo & Multilingual Text Overlay Baked-In</span>
          </div>
        </div>

        {/* Payment CTA */}
        <div className="pt-2">
          <button
            onClick={onProceedToPayment}
            disabled={isProcessing}
            className="w-full py-3.5 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:brightness-110 text-xs font-bold text-white shadow-lg shadow-emerald-600/30 flex items-center justify-center gap-2 transition-all disabled:opacity-50"
          >
            <Lock size={15} />
            {isProcessing ? 'Processing Unlock...' : `Unlock & Pay ₹${finalTotal.toFixed(2)}`}
          </button>
        </div>
      </div>
    </div>
  )
}
