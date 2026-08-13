'use client'

import React, { useState, useRef } from 'react'
import { UploadCloud, CheckCircle2, AlertCircle, RefreshCw, FileText } from 'lucide-react'

interface FileUploadDropzoneProps {
  orderId: string
  acceptedTypes: string[] // e.g. ['.mp4', '.mov'] or ['.jpg', '.png', '.raw', '.cr2']
  maxSizeMb: number
  onUploadSuccess: (filePath: string) => void
  onUploadError?: (message: string) => void
  compactMode?: boolean // When true, renders a slim inline replace button instead of full dropzone
}

export default function FileUploadDropzone({
  orderId,
  acceptedTypes,
  maxSizeMb,
  onUploadSuccess,
  onUploadError,
  compactMode = false,
}: FileUploadDropzoneProps) {
  const [phase, setPhase] = useState<'idle' | 'dragging' | 'uploading' | 'success' | 'error'>('idle')
  const [progress, setProgress] = useState(0)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)
  const [fileName, setFileName] = useState<string | null>(null)
  const [category, setCategory] = useState<'human' | 'object'>('human')
  const fileInputRef = useRef<HTMLInputElement>(null)

  const handleFileSelect = (file: File) => {
    // 1. Client-Side Validation: File Extension
    const ext = '.' + file.name.split('.').pop()?.toLowerCase()
    const isWildcard = acceptedTypes.some(
      (t) => t === '*' || t === '.*' || t.startsWith('image/') || t.startsWith('video/')
    )
    const isValidExt =
      isWildcard ||
      acceptedTypes.some(
        (t) => t.toLowerCase() === ext || t.toLowerCase() === file.type.toLowerCase()
      )

    if (!isValidExt) {
      const err = `Invalid file extension. Allowed extensions: ${acceptedTypes.join(', ')}`
      setErrorMessage(err)
      setPhase('error')
      if (onUploadError) onUploadError(err)
      return
    }

    // 2. Client-Side Validation: File Size
    const fileSizeMb = file.size / (1024 * 1024)
    if (fileSizeMb > maxSizeMb) {
      const err = `File size (${fileSizeMb.toFixed(1)} MB) exceeds maximum allowed limit (${maxSizeMb} MB)`
      setErrorMessage(err)
      setPhase('error')
      if (onUploadError) onUploadError(err)
      return
    }

    // 3. Start XHR Upload with Real Progress Tracking
    setFileName(file.name)
    setPhase('uploading')
    setProgress(0)
    setErrorMessage(null)

    const formData = new FormData()
    formData.append('orderId', orderId)
    formData.append('category', category)
    formData.append('file', file)

    const xhr = new XMLHttpRequest()
    xhr.withCredentials = true
    xhr.open('POST', '/api/orders/upload', true)

    xhr.upload.onprogress = (e) => {
      if (e.lengthComputable) {
        const percent = Math.round((e.loaded / e.total) * 100)
        setProgress(percent)
      }
    }

    xhr.onload = () => {
      if (xhr.status === 200) {
        try {
          const res = JSON.parse(xhr.responseText)
          setPhase('success')
          onUploadSuccess(res.filePath || res.storedPath || ('/uploads/' + orderId + '/' + file.name))
        } catch {
          setPhase('success')
          onUploadSuccess('/uploads/' + orderId + '/' + file.name)
        }
      } else {
        try {
          const errRes = JSON.parse(xhr.responseText)
          const err = errRes.message || errRes.error || 'Upload failed'
          setErrorMessage(err)
          setPhase('error')
          if (onUploadError) onUploadError(err)
        } catch {
          const err = `Upload failed with status HTTP ${xhr.status}`
          setErrorMessage(err)
          setPhase('error')
          if (onUploadError) onUploadError(err)
        }
      }
    }

    xhr.onerror = () => {
      const err = 'Network connection error during upload'
      setErrorMessage(err)
      setPhase('error')
      if (onUploadError) onUploadError(err)
    }

    xhr.send(formData)
  }

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault()
    if (phase !== 'uploading') setPhase('dragging')
  }

  const handleDragLeave = () => {
    if (phase === 'dragging') setPhase('idle')
  }

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault()
    if (phase === 'uploading') return
    setPhase('idle')
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFileSelect(e.dataTransfer.files[0])
    }
  }

  const handleReset = () => {
    setPhase('idle')
    setProgress(0)
    setErrorMessage(null)
    setFileName(null)
    if (fileInputRef.current) fileInputRef.current.value = ''
  }

  if (compactMode) {
    return (
      <div className="flex items-center gap-3">
        <div className="flex items-center gap-2">
          <label className="text-[11px] text-zinc-400 whitespace-nowrap">
            Select Human or Product for better editing
          </label>
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value as 'human' | 'object')}
            className="text-[11px] bg-zinc-900 border border-white/10 text-white rounded-md px-2 py-1 outline-none focus:border-violet-500/50"
          >
            <option value="human">Human</option>
            <option value="object">Product</option>
          </select>
        </div>
        <input
          ref={fileInputRef}
          type="file"
          accept={acceptedTypes.join(',')}
          className="hidden"
          onChange={(e) => { if (e.target.files?.[0]) handleFileSelect(e.target.files[0]) }}
        />
        <button
          onClick={() => fileInputRef.current?.click()}
          className="text-[11px] font-semibold text-zinc-400 hover:text-violet-400 border border-white/10 hover:border-violet-500/40 bg-zinc-900 hover:bg-violet-500/10 px-3 py-1.5 rounded-lg transition-all flex items-center gap-1.5"
        >
          {phase === 'uploading' ? (
            <><span className="animate-spin">⟳</span> Uploading…</>
          ) : (
            <>↑ Replace File</>
          )}
        </button>
      </div>
    )
  }

  return (
    <div
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      onClick={() => phase === 'idle' && fileInputRef.current?.click()}
      className={`relative w-full rounded-2xl p-8 text-center transition-all duration-200 cursor-pointer ${
        phase === 'dragging'
          ? 'bg-amber-500/10 border-2 border-dashed border-amber-500 shadow-lg shadow-amber-500/10'
          : phase === 'success'
          ? 'bg-emerald-950/20 border border-emerald-500/30'
          : phase === 'error'
          ? 'bg-rose-950/20 border border-rose-500/30'
          : 'bg-zinc-900/90 hover:bg-zinc-900 border border-dashed border-white/20 hover:border-amber-500/50'
      }`}
    >
      <input
        ref={fileInputRef}
        type="file"
        accept={acceptedTypes.join(',')}
        className="hidden"
        onChange={(e) => e.target.files?.[0] && handleFileSelect(e.target.files[0])}
      />

      {phase === 'idle' || phase === 'dragging' ? (
        <div className="flex flex-col items-center gap-3">
          <div className="w-14 h-14 rounded-2xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-400">
            <UploadCloud size={28} />
          </div>
          <div>
            <p className="text-sm font-bold text-white">
              Drag & Drop your raw files here, or <span className="text-amber-400 underline">Browse</span>
            </p>
            <p className="text-xs text-zinc-500 mt-1">
              Supports: {acceptedTypes.join(', ')} (Max: {maxSizeMb} MB)
            </p>
          </div>
        </div>
      ) : phase === 'uploading' ? (
        <div className="flex flex-col items-center gap-3 py-2">
          <div className="w-full flex items-center justify-between text-xs text-zinc-300 font-mono">
            <span className="flex items-center gap-2 font-semibold">
              <FileText size={16} className="text-amber-400" /> {fileName}
            </span>
            <span className="text-amber-400 font-bold">{progress}%</span>
          </div>
          <div className="w-full h-2.5 bg-zinc-950 rounded-full overflow-hidden border border-white/10">
            <div
              className="h-full bg-gradient-to-r from-amber-500 to-amber-400 rounded-full transition-all duration-150"
              style={{ width: `${progress}%` }}
            />
          </div>
          <p className="text-[11px] text-zinc-500 flex items-center gap-1.5">
            <RefreshCw size={12} className="animate-spin text-amber-400" /> Uploading raw file to server storage...
          </p>
        </div>
      ) : phase === 'success' ? (
        <div className="flex flex-col items-center gap-2 py-1">
          <div className="w-12 h-12 rounded-xl bg-emerald-500/20 border border-emerald-500/30 flex items-center justify-center text-emerald-400 mb-1">
            <CheckCircle2 size={24} />
          </div>
          <p className="text-sm font-bold text-white">Upload Complete!</p>
          <p className="text-xs text-zinc-400 font-mono">{fileName}</p>
          <p className="text-[11px] text-emerald-400 font-medium mt-1">
            ✅ Raw file uploaded successfully. Our editors will begin processing.
          </p>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation()
              handleReset()
            }}
            className="mt-2 text-xs text-zinc-500 hover:text-zinc-300 underline transition-colors"
          >
            Replace / Upload Another File
          </button>
        </div>
      ) : (
        <div className="flex flex-col items-center gap-3 py-1">
          <div className="w-12 h-12 rounded-xl bg-rose-500/20 border border-rose-500/30 flex items-center justify-center text-rose-400 mb-1">
            <AlertCircle size={24} />
          </div>
          <p className="text-sm font-bold text-rose-300">Upload Failed</p>
          <p className="text-xs text-rose-400 max-w-md">{errorMessage}</p>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation()
              handleReset()
            }}
            className="mt-2 px-4 py-2 rounded-xl bg-rose-500/20 hover:bg-rose-500/30 text-rose-300 font-bold text-xs border border-rose-500/30 transition-all flex items-center gap-1.5"
          >
            <RefreshCw size={14} /> Try Again
          </button>
        </div>
      )}
    </div>
  )
}
