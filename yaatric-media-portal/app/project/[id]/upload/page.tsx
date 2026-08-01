'use client'

import React, { useEffect, useState, use } from 'react'
import Link from 'next/link'
import { ArrowLeft, Video, ShieldCheck, CheckCircle2, AlertTriangle, RefreshCw } from 'lucide-react'
import { apiFetch } from '@/lib/api'
import FileUploadDropzone from '@/components/FileUploadDropzone'

interface OrderDetails {
  id: string
  type: string
  category: string
  duration_tier?: string
  estimated_price: number
  status: string
  uploaded_file_path?: string
}

export default function SimpleVideoUploadPage({ params }: { params: Promise<{ id: string }> }) {
  const resolvedParams = use(params)
  const orderId = resolvedParams.id

  const [order, setOrder] = useState<OrderDetails | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [uploadedPath, setUploadedPath] = useState<string | null>(null)

  useEffect(() => {
    async function fetchOrder() {
      try {
        setLoading(true)
        const res = await apiFetch(`/api/orders/verify-access?orderId=${orderId}`)
        const data = await res.json()

        if (!res.ok || !data.ok) {
          if (res.status === 401 || res.status === 403 || data.reason === 'forbidden') {
            setError('Please log in to access your workspace')
          } else if (res.status === 404 || data.reason === 'not_found') {
            setError('Order not found — please check your orders dashboard')
          } else if (data.reason === 'not_ready') {
            setError('Your brief is under review. Workspace will open once admin approves.')
          } else {
            setError(data.reason || 'Failed to load order details')
          }
          setLoading(false)
          return
        }

        setOrder(data.order)
        if (data.order.uploaded_file_path) {
          setUploadedPath(data.order.uploaded_file_path)
        }
        setLoading(false)
      } catch (err: any) {
        setError('Network error loading order')
        setLoading(false)
      }
    }
    fetchOrder()
  }, [orderId])

  if (loading) {
    return (
      <main className="min-h-screen bg-zinc-950 text-white flex items-center justify-center p-6">
        <div className="flex items-center gap-3 text-zinc-400">
          <RefreshCw size={20} className="animate-spin text-amber-400" />
          <span className="text-sm font-semibold">Loading Video Workspace...</span>
        </div>
      </main>
    )
  }

  if (error || !order) {
    return (
      <main className="min-h-screen bg-zinc-950 text-white flex flex-col items-center justify-center p-6">
        <div className="bg-zinc-900 border border-white/10 rounded-2xl p-8 max-w-md w-full text-center flex flex-col items-center gap-4">
          <AlertTriangle size={36} className="text-rose-400" />
          <div>
            <h2 className="text-lg font-bold text-white">Access Restricted</h2>
            <p className="text-xs text-zinc-400 mt-1">{error || 'Order not ready for upload'}</p>
          </div>
          <Link
            href="/orders"
            className="px-4 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-zinc-950 font-bold text-xs transition-all flex items-center gap-2"
          >
            <ArrowLeft size={16} /> Back to My Orders
          </Link>
        </div>
      </main>
    )
  }

  return (
    <main className="min-h-screen bg-zinc-950 text-white flex flex-col">
      {/* Workspace Header */}
      <header className="border-b border-white/10 px-6 py-4 bg-zinc-950/90 backdrop-blur sticky top-0 z-40">
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Link
              href="/orders"
              className="p-2 rounded-xl bg-zinc-900 hover:bg-zinc-800 text-zinc-400 hover:text-white border border-white/10 text-xs font-semibold flex items-center gap-1.5 transition-colors"
            >
              <ArrowLeft size={16} /> Back
            </Link>
            <div>
              <div className="flex items-center gap-2">
                <Video size={18} className="text-amber-400" />
                <h1 className="text-base font-bold text-white capitalize">
                  {order.category} Video Studio Workspace
                </h1>
              </div>
              <p className="text-xs text-zinc-500 font-mono">Order ID: {order.id}</p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="text-right">
              <p className="text-[10px] text-zinc-500 uppercase font-semibold">Estimated Price</p>
              <p className="text-sm font-black text-amber-400">₹{order.estimated_price}</p>
            </div>
          </div>
        </div>
      </header>

      {/* Main Workspace Area */}
      <div className="max-w-4xl mx-auto w-full px-6 py-10 flex flex-col gap-8">
        {/* Order Details Banner */}
        <div className="bg-zinc-900 border border-white/10 rounded-2xl p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <span className="text-[10px] font-bold text-amber-400 bg-amber-500/10 px-2.5 py-0.5 rounded-full border border-amber-500/20 uppercase tracking-wider">
              {order.type} • {order.category}
            </span>
            <h2 className="text-lg font-bold text-white mt-2 capitalize">
              Raw Video Upload for {order.category} Editing
            </h2>
            <p className="text-xs text-zinc-400 mt-1">
              Upload your raw video files (.mp4, .mov, .mkv, .avi) for professional editing.
            </p>
          </div>
          <div className="shrink-0 text-right">
            <span className="text-xs font-semibold text-emerald-400 bg-emerald-500/10 px-3 py-1 rounded-full border border-emerald-500/20 flex items-center gap-1.5 inline-flex">
              <ShieldCheck size={14} /> Stage 1 Approved
            </span>
          </div>
        </div>

        {/* Upload Dropzone */}
        <div className="flex flex-col gap-3">
          <h3 className="text-sm font-bold text-white">1. Upload Raw Footage</h3>
          <FileUploadDropzone
            orderId={order.id}
            acceptedTypes={['.mp4', '.mov', '.mkv', '.avi']}
            maxSizeMb={4096}
            onUploadSuccess={(filePath) => setUploadedPath(filePath)}
          />
        </div>

        {/* Preview / Status Box */}
        {uploadedPath && (
          <div className="bg-emerald-950/20 border border-emerald-500/30 rounded-2xl p-6 flex flex-col gap-4">
            <div className="flex items-center gap-3">
              <CheckCircle2 size={24} className="text-emerald-400 shrink-0" />
              <div>
                <h4 className="text-sm font-bold text-white">Raw Video File Uploaded!</h4>
                <p className="text-xs text-zinc-400 mt-0.5 font-mono">{uploadedPath}</p>
              </div>
            </div>

            <div className="border-t border-white/10 pt-4 flex items-center justify-between">
              <div>
                <p className="text-xs text-zinc-300 font-semibold">Editing & Watermark Removal</p>
                <p className="text-[11px] text-zinc-500">Our editors are working on your video preview.</p>
              </div>
              <button
                disabled
                className="px-5 py-2.5 rounded-xl bg-amber-500/20 text-amber-400 border border-amber-500/30 font-bold text-xs cursor-not-allowed"
              >
                Unlock & Remove Watermark (₹{order.estimated_price})
              </button>
            </div>
          </div>
        )}
      </div>
    </main>
  )
}
