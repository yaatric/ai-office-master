'use client'

import React, { useEffect, useState, use } from 'react'
import Link from 'next/link'
import { notFound, useSearchParams } from 'next/navigation'
import { ArrowLeft, Camera, RefreshCw, AlertTriangle, ShieldCheck } from 'lucide-react'
import { apiFetch } from '@/lib/api'
import SingleWorkspace from '@/components/photo/SingleWorkspace'
import FileUploadDropzone from '@/components/FileUploadDropzone'

interface OrderDetails {
  id: string
  type: string
  category: string
  estimated_price: number
  status: string
  uploaded_file_path?: string
}

const VALID_PHOTO_MODES = ['retouch', 'album', 'flex']

export default function WorkspacePage({
  params: paramsPromise,
}: {
  params: Promise<{ mode: string }>
}) {
  const params = use(paramsPromise)
  const mode = params.mode

  if (!VALID_PHOTO_MODES.includes(mode)) {
    notFound()
  }

  const searchParams = useSearchParams()
  const orderId = searchParams.get('orderId') || ''

  const [order, setOrder] = useState<OrderDetails | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [uploadedPath, setUploadedPath] = useState<string | null>(null)

  useEffect(() => {
    if (!orderId) {
      setError('Missing orderId in URL query')
      setLoading(false)
      return
    }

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
          <RefreshCw size={20} className="animate-spin text-violet-400" />
          <span className="text-sm font-semibold">Loading Photo Studio...</span>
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
            className="px-4 py-2.5 rounded-xl bg-violet-600 hover:bg-violet-500 text-white font-bold text-xs transition-all flex items-center gap-2"
          >
            <ArrowLeft size={16} /> Back to My Orders
          </Link>
        </div>
      </main>
    )
  }

  const activePhotoItem = {
    id: order.id,
    filename: uploadedPath ? uploadedPath.split('/').pop() || 'raw_photo.jpg' : 'No Photo Uploaded',
    originalUrl: uploadedPath || 'https://picsum.photos/seed/sample/1200/800',
    previewUrl: uploadedPath || 'https://picsum.photos/seed/sample/1200/800',
    watermarkedUrl: null,
    width: 1920,
    height: 1080,
    aspectRatio: '16:9',
    selected: true,
    status: 'done' as const,
    adjustments: {
      brightness: 0,
      contrast: 0,
      saturation: 0,
      sharpness: 0,
      smoothness: 0,
      bgType: 'transparent' as const,
    },
  }

  return (
    <main className="min-h-screen bg-zinc-950 text-white flex flex-col">
      {/* Top Navbar */}
      <header className="sticky top-0 z-40 bg-zinc-950/90 backdrop-blur border-b border-white/10 px-6 py-3">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Link
              href="/orders"
              className="p-2 rounded-xl bg-zinc-900 hover:bg-zinc-800 text-zinc-400 hover:text-white border border-white/10 text-xs font-semibold flex items-center gap-1.5 transition-colors"
            >
              <ArrowLeft size={16} /> Back
            </Link>
            <div className="flex items-center gap-2">
              <Camera size={18} className="text-violet-400" />
              <h1 className="text-sm font-bold capitalize">
                Photo Studio — {mode} Workspace ({order.category})
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <span className="text-xs font-semibold text-emerald-400 bg-emerald-500/10 px-3 py-1 rounded-full border border-emerald-500/20 flex items-center gap-1.5">
              <ShieldCheck size={14} /> Stage 1 Approved
            </span>
            <div className="text-right ml-2">
              <p className="text-[10px] text-zinc-500 uppercase font-semibold">Estimated Price</p>
              <p className="text-sm font-black text-amber-400">₹{order.estimated_price}</p>
            </div>
          </div>
        </div>
      </header>

      {/* Main Workspace Area */}
      <div className="flex-1 max-w-7xl mx-auto w-full px-6 py-6 flex flex-col gap-6">
        {/* Compact Photo Upload Status Bar */}
        {!uploadedPath ? (
          <div className="bg-zinc-900/60 border border-white/10 rounded-2xl p-4">
            <h3 className="text-xs font-bold text-zinc-300 uppercase tracking-wider mb-2">
              1. Upload Raw Photo File
            </h3>
            <FileUploadDropzone
              orderId={order.id}
              acceptedTypes={['.jpg','.jpeg','.png','.webp','.heic','.heif','.raw','.cr2','.cr3','.nef','.arw','.dng','.raf','.rw2','.orf','.tif','.tiff','.bmp','.svg','image/*']}
              maxSizeMb={100}
              onUploadSuccess={(filePath) => setUploadedPath(filePath)}
            />
          </div>
        ) : (
          <div className="flex items-center justify-between bg-emerald-500/10 border border-emerald-500/20 rounded-xl px-4 py-2 shrink-0">
            <div className="flex items-center gap-2">
              <span className="text-emerald-400 text-xs">✓</span>
              <span className="text-xs font-semibold text-emerald-300 truncate max-w-[260px]">
                {uploadedPath.split('/').pop()}
              </span>
              <span className="text-[10px] text-zinc-500">uploaded</span>
            </div>
            <FileUploadDropzone
              orderId={order.id}
              acceptedTypes={['.jpg','.jpeg','.png','.webp','.heic','.heif','.raw','.cr2','.cr3','.nef','.arw','.dng','.raf','.rw2','.orf','.tif','.tiff','.bmp','.svg','image/*']}
              maxSizeMb={100}
              onUploadSuccess={(filePath) => setUploadedPath(filePath)}
              compactMode
            />
          </div>
        )}

        {/* Retouch / Proofing Workspace */}
        <SingleWorkspace photo={activePhotoItem} estimatedPrice={order.estimated_price} />
      </div>
    </main>
  )
}
