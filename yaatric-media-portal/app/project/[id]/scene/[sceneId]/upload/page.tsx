'use client'

import { use, useState, useCallback, useRef } from 'react'
import { Upload, X, Film, CheckCircle2, Loader2, ArrowRight } from 'lucide-react'
import Link from 'next/link'
import { useProjectStore } from '@/store/projectStore'

interface UploadFile {
  id: string
  file: File
  preview: string
  progress: number
  status: 'queued' | 'uploading' | 'done' | 'error'
}

export default function UploadPage({
  params: paramsPromise,
}: {
  params: Promise<{ id: string; sceneId: string }>
}) {
  const params = use(paramsPromise)
  const [files, setFiles] = useState<UploadFile[]>([])
  const [isDragging, setIsDragging] = useState(false)
  const inputRef = useRef<HTMLInputElement>(null)

  const allDone = files.length > 0 && files.every((f) => f.status === 'done')
  const isUploading = files.some((f) => f.status === 'uploading')

  const addFiles = useCallback((newFiles: FileList | File[]) => {
    const videoFiles = Array.from(newFiles).filter((f) =>
      f.type.startsWith('video/')
    )
    const mapped: UploadFile[] = videoFiles.map((f) => ({
      id: `${f.name}-${Date.now()}-${Math.random()}`,
      file: f,
      preview: URL.createObjectURL(f),
      progress: 0,
      status: 'queued',
    }))
    setFiles((prev) => [...prev, ...mapped])
  }, [])

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault()
      setIsDragging(false)
      addFiles(e.dataTransfer.files)
    },
    [addFiles]
  )

  const removeFile = (id: string) => {
    setFiles((prev) => prev.filter((f) => f.id !== id))
  }

  // Simulate upload (replaced by real Uppy.js chunked upload in backend phase)
  const handleUploadAll = async () => {
    for (const f of files.filter((f) => f.status === 'queued')) {
      setFiles((prev) =>
        prev.map((x) => (x.id === f.id ? { ...x, status: 'uploading' } : x))
      )
      // Simulate chunk progress
      for (let p = 10; p <= 100; p += 10) {
        await new Promise((r) => setTimeout(r, 150))
        setFiles((prev) =>
          prev.map((x) => (x.id === f.id ? { ...x, progress: p } : x))
        )
      }
      setFiles((prev) =>
        prev.map((x) => (x.id === f.id ? { ...x, status: 'done', progress: 100 } : x))
      )
    }
  }

  const formatSize = (bytes: number) => {
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
  }

  return (
    <main className="min-h-screen bg-zinc-950 text-white">

      {/* Header */}
      <header className="sticky top-0 z-40 bg-zinc-950/90 backdrop-blur border-b border-white/10 px-6 py-4">
        <div className="max-w-3xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Film size={20} className="text-violet-400" />
            <div>
              <h1 className="text-base font-semibold">Footage Upload — Scene {params.sceneId}</h1>
              <p className="text-xs text-zinc-500">Supports MP4, MOV, AVI, MKV</p>
            </div>
          </div>

          {allDone && (
            <Link
              href={`/project/${params.id}/scene/${params.sceneId}/gallery`}
              className="flex items-center gap-2 px-4 py-2 rounded-lg bg-violet-600 hover:bg-violet-500 text-white text-sm font-semibold transition-all"
            >
              View Gallery
              <ArrowRight size={15} />
            </Link>
          )}
        </div>
      </header>

      <div className="max-w-3xl mx-auto px-6 py-8 flex flex-col gap-6">

        {/* Drop Zone */}
        <div
          onDrop={handleDrop}
          onDragOver={(e) => { e.preventDefault(); setIsDragging(true) }}
          onDragLeave={() => setIsDragging(false)}
          onClick={() => inputRef.current?.click()}
          className={`
            relative border-2 border-dashed rounded-2xl p-12 flex flex-col items-center justify-center
            cursor-pointer transition-all duration-200 text-center
            ${isDragging
              ? 'border-violet-500 bg-violet-500/10 scale-[1.01]'
              : 'border-white/10 hover:border-white/30 bg-zinc-900/50 hover:bg-zinc-900'
            }
          `}
        >
          <div className={`w-16 h-16 rounded-full flex items-center justify-center mb-4 transition-colors ${isDragging ? 'bg-violet-600/30' : 'bg-zinc-800'}`}>
            <Upload size={28} className={isDragging ? 'text-violet-300' : 'text-zinc-500'} />
          </div>
          <p className="text-white font-semibold text-lg mb-1">
            {isDragging ? 'Drop files here!' : 'Drag & drop video files here'}
          </p>
          <p className="text-zinc-500 text-sm">or click to browse files</p>
          <p className="text-zinc-600 text-xs mt-2">MP4 · MOV · AVI · MKV</p>

          <input
            ref={inputRef}
            type="file"
            multiple
            accept="video/mp4,video/quicktime,video/x-msvideo,video/x-matroska"
            className="hidden"
            id="upload-file-input"
            onChange={(e) => e.target.files && addFiles(e.target.files)}
          />
        </div>

        {/* File list */}
        {files.length > 0 && (
          <div className="flex flex-col gap-3">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-semibold text-zinc-400">{files.length} Files</h2>
              {!isUploading && !allDone && (
                <button
                  onClick={handleUploadAll}
                  className="flex items-center gap-2 px-4 py-2 rounded-lg bg-violet-600 hover:bg-violet-500 text-white text-sm font-semibold transition-all"
                  id="upload-all-btn"
                >
                  <Upload size={14} />
                  Upload All
                </button>
              )}
              {isUploading && (
                <span className="flex items-center gap-2 text-sm text-violet-400">
                  <Loader2 size={14} className="animate-spin" />
                  Uploading...
                </span>
              )}
            </div>

            {files.map((f, idx) => (
              <div
                key={f.id}
                className="flex items-center gap-4 rounded-xl bg-zinc-900 border border-white/10 px-4 py-3"
              >
                {/* Thumbnail */}
                <video
                  src={f.preview}
                  className="w-16 h-10 rounded-lg object-cover bg-zinc-800 flex-shrink-0"
                  muted
                />

                {/* Info + progress */}
                <div className="flex-1 min-w-0">
                  <p className="text-sm text-white truncate">{f.file.name}</p>
                  <p className="text-xs text-zinc-500">{formatSize(f.file.size)}</p>
                  {f.status === 'uploading' && (
                    <div className="mt-1.5 w-full h-1 bg-zinc-800 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-violet-600 rounded-full transition-all duration-150"
                        style={{ width: `${f.progress}%` }}
                      />
                    </div>
                  )}
                </div>

                {/* Status */}
                <div className="flex-shrink-0">
                  {f.status === 'done' && <CheckCircle2 size={18} className="text-emerald-400" />}
                  {f.status === 'uploading' && <Loader2 size={18} className="text-violet-400 animate-spin" />}
                  {f.status === 'queued' && (
                    <button
                      onClick={() => removeFile(f.id)}
                      className="text-zinc-600 hover:text-red-400 transition-colors"
                      aria-label="Remove file"
                    >
                      <X size={18} />
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Done banner */}
        {allDone && (
          <div className="rounded-2xl border border-emerald-500/30 bg-emerald-950/20 p-5 text-center">
            <CheckCircle2 size={28} className="text-emerald-400 mx-auto mb-2" />
            <p className="text-white font-semibold">All footage uploaded successfully!</p>
            <p className="text-zinc-400 text-sm mt-1">Proceed to the Gallery to select shots.</p>
          </div>
        )}
      </div>
    </main>
  )
}
