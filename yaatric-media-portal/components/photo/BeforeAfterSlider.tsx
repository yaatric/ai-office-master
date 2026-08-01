import React, { useState, useRef, useCallback, useEffect } from 'react'
import WatermarkOverlay from './WatermarkOverlay'
import { usePhotoStore, AspectPresetId } from '@/store/photoStore'
import { apiFetch } from '@/lib/api'

interface BeforeAfterSliderProps {
  beforeUrl: string
  afterUrl: string
  subjectAlphaUrl?: string
  isWatermarked?: boolean
  className?: string
  retouchTasks?: Array<{ id: string; action: string; enabled: boolean }>
  adjustments?: { brightness: number; contrast: number; saturation: number }
  selectedBgStyle?: string
  brandingSettings?: {
    textOverlay?: string
    fontFamily?: string
    textColor?: string
    logoPosition?: string
  }
}

interface SubjectBounds {
  x: number
  y: number
  width: number
  height: number
  footY: number
}

export default function BeforeAfterSlider({
  beforeUrl,
  afterUrl,
  subjectAlphaUrl,
  isWatermarked = true,
  className = '',
  retouchTasks = [],
  adjustments = { brightness: 0, contrast: 0, saturation: 0 },
  selectedBgStyle = 'linear-gradient(135deg, #18181b, #09090b)',
  brandingSettings
}: BeforeAfterSliderProps) {
  const {
    activePresetProfile,
    shadowSettings,
    subjectTransform,
    updateSubjectTransform,
    resetSubjectTransform,
    aspectPresetId,
    showSafetyGrid,
  } = usePhotoStore()

  const [sliderPosition, setSliderPosition] = useState(50) // percentage 0 - 100
  const [isDragging, setIsDragging] = useState(false)
  const [backdropVersion, setBackdropVersion] = useState(0) // increments when remote backdrop bitmap is ready
  const [subjectVersion, setSubjectVersion] = useState(0)   // increments when alpha cutout bitmap is ready

  // RAW Preview State Machine (Locked Spec v4.4 Part 4)
  const [rawPreviewUrl, setRawPreviewUrl] = useState<string | null>(null)
  const [rawPreviewStatus, setRawPreviewStatus] = useState<'pending' | 'ready' | 'failed' | null>(null)
  const [rawPreviewError, setRawPreviewError] = useState<string | null>(null)

  const isRawFile = (url: string) => {
    if (!url) return false
    return /\.(nef|cr2|cr3|arw|raf|orf|rw2|dng|pef|srw)(\?|$)/i.test(url)
  }

  // Extract orderId from URL or context
  const getOrderId = () => {
    if (typeof window !== 'undefined') {
      const match = window.location.search.match(/orderId=([^&]+)/)
      if (match) return match[1]
    }
    const matchUrl = beforeUrl?.match(/\/uploads\/([^/]+)\//)
    if (matchUrl) return matchUrl[1]
    return null
  }

  const orderId = getOrderId()

  // Initialize RAW status on prop change
  useEffect(() => {
    if (isRawFile(beforeUrl)) {
      setRawPreviewStatus('pending')
      setRawPreviewError(null)
    } else {
      setRawPreviewStatus(null)
    }
  }, [beforeUrl])

  // Poll rawPreviewStatus every 2.5s (Locked Spec Part 4)
  useEffect(() => {
    if (rawPreviewStatus !== 'pending' || !orderId) return

    const interval = setInterval(async () => {
      try {
        const res = await apiFetch(`/api/orders/${orderId}/raw-preview-status`)
        const data = await res.json()
        if (data.rawPreviewStatus === 'ready' && data.rawPreviewUrl) {
          setRawPreviewUrl(data.rawPreviewUrl)
          setRawPreviewStatus('ready')
          clearInterval(interval)
        } else if (data.rawPreviewStatus === 'failed') {
          setRawPreviewError(data.rawPreviewError || 'প্রিভিউ তৈরি করা যায়নি — আবার চেষ্টা করুন')
          setRawPreviewStatus('failed')
          clearInterval(interval)
        }
      } catch (err) {
        console.error('Polling raw-preview-status error:', err)
      }
    }, 2500)

    // 45s Client-side Timeout Cap (Locked Spec Part 4)
    const timeout = setTimeout(() => {
      if (rawPreviewStatus === 'pending') {
        setRawPreviewStatus('failed')
        setRawPreviewError('প্রিভিউ প্রসেসিং টাইমআউট হয়েছে — আবার চেষ্টা করুন')
        clearInterval(interval)
      }
    }, 45000)

    return () => {
      clearInterval(interval)
      clearTimeout(timeout)
    }
  }, [rawPreviewStatus, orderId])

  const handleRetryRawPreview = async (e: React.MouseEvent) => {
    e.stopPropagation()
    if (!orderId) return
    setRawPreviewStatus('pending')
    setRawPreviewError(null)
    try {
      await apiFetch(`/api/orders/${orderId}/retry-raw-preview`, { method: 'POST' })
    } catch (err: any) {
      setRawPreviewStatus('failed')
      setRawPreviewError(err.message || 'রিট্রাই ব্যর্থ হয়েছে — আবার চেষ্টা করুন')
    }
  }
  const containerRef = useRef<HTMLDivElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const cachedAlphaBitmapRef = useRef<ImageBitmap | null>(null)
  const cachedOriginalBitmapRef = useRef<ImageBitmap | null>(null)
  const cachedBackdropBitmapRef = useRef<ImageBitmap | null>(null)
  const subjectBoundsRef = useRef<SubjectBounds | null>(null)
  const offscreenCanvasRef = useRef<HTMLCanvasElement | null>(null)

  // Calculate dynamic AI retouch filter string
  const hasFace = retouchTasks.some((t) => t.id === 'face_retouch' && t.enabled)
  const hasColor = retouchTasks.some((t) => t.id === 'color_correct' && t.enabled)
  const hasBg = retouchTasks.some((t) => t.id === 'remove_bg' && t.enabled)
  const hasUpscale = retouchTasks.some((t) => t.id === 'upscale_4k' && t.enabled)
  const hasTeeth = retouchTasks.some((t) => t.id === 'teeth_whitening' && t.enabled)
  const hasEye = retouchTasks.some((t) => t.id === 'eye_sparkle' && t.enabled)
  const hasBlemish = retouchTasks.some((t) => t.id === 'blemish_remover' && t.enabled)

  let bVal = 100 + (adjustments.brightness || 0)
  let cVal = 100 + (adjustments.contrast || 0)
  let sVal = 100 + (adjustments.saturation || 0)
  let blurVal = (((adjustments as any).smoothness || 0) / 100) * 1.2

  if (hasFace) {
    bVal += 4
    cVal += 5
  }
  if (hasColor) {
    sVal += 20
    cVal += 10
  }
  if (hasUpscale) {
    cVal += 8
    sVal += 5
  }
  if (hasTeeth) {
    bVal += 3
    cVal += 4
  }
  if (hasEye) {
    cVal += 6
    sVal += 5
  }
  if (hasBlemish) {
    blurVal += 0.2
  }

  const aiFilterStyle = `brightness(${bVal}%) contrast(${cVal}%) saturate(${sVal}%) ${
    blurVal > 0 ? `blur(${blurVal}px)` : ''
  }`

  // Resolve transparent cutout PNG URL (e.g. cutout_IMG_9884.png)
  const effectiveCutoutUrl = subjectAlphaUrl
    ? subjectAlphaUrl.includes('cutout_')
      ? subjectAlphaUrl
      : subjectAlphaUrl.replace(/\/([^/]+)$/, '/cutout_$1').replace(/\.[^.]+$/, '.png')
    : undefined

  // Pre-cache original subject bitmap as fallback (Locked Spec v4.5 Section 1.1)
  const effectiveOriginalUrl = afterUrl || beforeUrl
  useEffect(() => {
    if (!effectiveOriginalUrl) return
    const img = new Image()
    img.crossOrigin = 'anonymous'
    img.src = effectiveOriginalUrl
    img.onload = async () => {
      try {
        cachedOriginalBitmapRef.current = await createImageBitmap(img)
      } catch (err) {
        cachedOriginalBitmapRef.current = null
      }
    }
    img.onerror = () => {
      cachedOriginalBitmapRef.current = null
    }
  }, [effectiveOriginalUrl])

  // Pre-cache subject alpha bitmap and compute bounding box (Locked Spec v4.5 Section 4.1)
  useEffect(() => {
    if (!effectiveCutoutUrl) {
      cachedAlphaBitmapRef.current = null
      subjectBoundsRef.current = null
      return
    }
    const img = new Image()
    img.crossOrigin = 'anonymous'
    img.src = effectiveCutoutUrl
    img.onload = async () => {
      try {
        const bitmap = await createImageBitmap(img)
        cachedAlphaBitmapRef.current = bitmap
        setSubjectVersion((v) => v + 1) // trigger canvas re-render when cutout bitmap is ready

        // Scan alpha channel for exact subject bounds & foot Y-coordinate
        const tempCanvas = document.createElement('canvas')
        tempCanvas.width = bitmap.width
        tempCanvas.height = bitmap.height
        const tempCtx = tempCanvas.getContext('2d')
        if (tempCtx) {
          tempCtx.drawImage(bitmap, 0, 0)
          const imgData = tempCtx.getImageData(0, 0, bitmap.width, bitmap.height)
          const data = imgData.data

          let minX = bitmap.width
          let minY = bitmap.height
          let maxX = 0
          let maxY = 0

          for (let y = 0; y < bitmap.height; y += 4) {
            for (let x = 0; x < bitmap.width; x += 4) {
              const alpha = data[(y * bitmap.width + x) * 4 + 3]
              if (alpha > 20) {
                if (x < minX) minX = x
                if (x > maxX) maxX = x
                if (y < minY) minY = y
                if (y > maxY) maxY = y
              }
            }
          }

          if (maxX > minX && maxY > minY) {
            subjectBoundsRef.current = {
              x: minX,
              y: minY,
              width: maxX - minX,
              height: maxY - minY,
              footY: maxY,
            }
          } else {
            subjectBoundsRef.current = {
              x: 0,
              y: 0,
              width: bitmap.width,
              height: bitmap.height,
              footY: bitmap.height,
            }
          }
        }
      } catch (err) {
        cachedAlphaBitmapRef.current = null
        subjectBoundsRef.current = null
      }
    }
    img.onerror = () => {
      cachedAlphaBitmapRef.current = null
      subjectBoundsRef.current = null
    }
  }, [effectiveCutoutUrl])

  // Pre-cache remote backdrop image bitmap if selectedBgStyle is url(...)
  useEffect(() => {
    if (!selectedBgStyle.startsWith('url')) {
      cachedBackdropBitmapRef.current = null
      return
    }
    const match = selectedBgStyle.match(/url\(['"]?(.*?)['"]?\)/)
    if (!match || !match[1]) return

    // bgImgUrl is already proxied from SingleWorkspace; load directly
    const bgImgUrl = match[1]
    cachedBackdropBitmapRef.current = null // reset while loading so canvas shows fallback gradient
    const img = new Image()
    img.crossOrigin = 'anonymous'
    img.src = bgImgUrl
    img.onload = async () => {
      try {
        cachedBackdropBitmapRef.current = await createImageBitmap(img)
        setBackdropVersion((v) => v + 1) // trigger canvas re-render now that bitmap is ready
      } catch (err) {
        cachedBackdropBitmapRef.current = null
      }
    }
    img.onerror = () => {
      cachedBackdropBitmapRef.current = null
    }
  }, [selectedBgStyle])

  // 5-Layer Canvas Compositing Pipeline (Locked Spec v4.5 Section 1.1)
  // Runs when: (a) Background Removal is active OR (b) a Studio Preset is selected
  useEffect(() => {
    const shouldRenderCanvas = hasBg || !!activePresetProfile
    if (!shouldRenderCanvas || !canvasRef.current || !containerRef.current) return
    const canvas = canvasRef.current
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const width = containerRef.current.clientWidth || 800
    const height = containerRef.current.clientHeight || 500
    const dpr = window.devicePixelRatio || 1

    // High-DPI Canvas Scaling
    canvas.width = width * dpr
    canvas.height = height * dpr
    ctx.scale(dpr, dpr)
    ctx.clearRect(0, 0, width, height)

    // Bug Fix 1 — HD Quality Smoothing: prevents blurry/pixelated cutout rendering
    ctx.imageSmoothingEnabled = true
    ctx.imageSmoothingQuality = 'high'

    // Bug Fix 2 — object-fit:contain alignment helper.
    // Computes the exact draw bounds so canvas content matches how <img object-fit:contain> renders,
    // ensuring BEFORE and AFTER subjects align 1-to-1 when the split slider is moved.
    const containBounds = (bitmapW: number, bitmapH: number) => {
      const baseScale = Math.min(width / bitmapW, height / bitmapH)
      const userScale = (subjectTransform?.scale ?? 100) / 100
      const finalScale = baseScale * userScale
      const drawW = bitmapW * finalScale
      const drawH = bitmapH * finalScale
      
      const userOffsetX = ((subjectTransform?.offsetX ?? 0) / 100) * (width * 0.4)
      const userOffsetY = ((subjectTransform?.offsetY ?? 0) / 100) * (height * 0.4)
      
      const drawX = (width - drawW) / 2 + userOffsetX
      const drawY = (height - drawH) / 2 + userOffsetY
      return { drawX, drawY, drawW, drawH, userScale }
    }

    // ── PRESET-ONLY MODE: No background removal, but a studio preset is active ──
    // Apply studio preset filter to the entire image (not subject-only)
    if (!hasBg && activePresetProfile) {
      const fullBitmap = cachedOriginalBitmapRef.current
      if (fullBitmap) {
        if (!offscreenCanvasRef.current) offscreenCanvasRef.current = document.createElement('canvas')
        const offscreen = offscreenCanvasRef.current
        offscreen.width = fullBitmap.width
        offscreen.height = fullBitmap.height
        const offCtx = offscreen.getContext('2d')
        if (offCtx) {
          offCtx.imageSmoothingEnabled = true
          offCtx.imageSmoothingQuality = 'high'
          offCtx.clearRect(0, 0, offscreen.width, offscreen.height)
          offCtx.filter = `${aiFilterStyle} ${activePresetProfile.filterCss}`.trim()
          offCtx.drawImage(fullBitmap, 0, 0)
          if (activePresetProfile.overlayColor && activePresetProfile.overlayBlendMode) {
            offCtx.globalCompositeOperation = activePresetProfile.overlayBlendMode
            offCtx.fillStyle = activePresetProfile.overlayColor
            offCtx.fillRect(0, 0, offscreen.width, offscreen.height)
            offCtx.globalCompositeOperation = 'source-over'
          }
          const { drawX, drawY, drawW, drawH } = containBounds(fullBitmap.width, fullBitmap.height)
          ctx.drawImage(offscreen, drawX, drawY, drawW, drawH)
        }
      } else {
        // Original bitmap not yet loaded — show dark gradient placeholder
        const grad = ctx.createLinearGradient(0, 0, width, height)
        grad.addColorStop(0, '#18181b')
        grad.addColorStop(1, '#09090b')
        ctx.fillStyle = grad
        ctx.fillRect(0, 0, width, height)
      }
      return // preset-only mode complete — no backdrop/shadow/cutout layers needed
    }

    // ── Layer 0: Render Studio Backdrop ──
    if (selectedBgStyle === 'transparent') {
      const size = 16
      for (let y = 0; y < height; y += size) {
        for (let x = 0; x < width; x += size) {
          ctx.fillStyle = (x / size + y / size) % 2 === 0 ? '#27272a' : '#18181b'
          ctx.fillRect(x, y, size, size)
        }
      }
    } else if (selectedBgStyle.startsWith('url') && cachedBackdropBitmapRef.current) {
      ctx.drawImage(cachedBackdropBitmapRef.current, 0, 0, width, height)
    } else if (selectedBgStyle.startsWith('url') && !cachedBackdropBitmapRef.current) {
      const grad = ctx.createLinearGradient(0, 0, width, height)
      grad.addColorStop(0, '#18181b')
      grad.addColorStop(1, '#09090b')
      ctx.fillStyle = grad
      ctx.fillRect(0, 0, width, height)
    } else if (selectedBgStyle.startsWith('linear-gradient')) {
      const grad = ctx.createLinearGradient(0, 0, width, height)
      if (selectedBgStyle.includes('#1e3a8a')) {
        grad.addColorStop(0, '#1e3a8a')
        grad.addColorStop(1, '#090d16')
      } else if (selectedBgStyle.includes('#78350f')) {
        grad.addColorStop(0, '#78350f')
        grad.addColorStop(1, '#18181b')
      } else if (selectedBgStyle.includes('#064e3b')) {
        grad.addColorStop(0, '#064e3b')
        grad.addColorStop(1, '#022c22')
      } else {
        grad.addColorStop(0, '#27272a')
        grad.addColorStop(1, '#09090b')
      }
      ctx.fillStyle = grad
      ctx.fillRect(0, 0, width, height)
    } else if (
      selectedBgStyle.startsWith('#') ||
      selectedBgStyle.startsWith('rgb') ||
      selectedBgStyle.startsWith('hsl')
    ) {
      ctx.fillStyle = selectedBgStyle
      ctx.fillRect(0, 0, width, height)
    } else {
      const grad = ctx.createLinearGradient(0, 0, width, height)
      grad.addColorStop(0, '#27272a')
      grad.addColorStop(1, '#09090b')
      ctx.fillStyle = grad
      ctx.fillRect(0, 0, width, height)
    }

    // ── Layer 0.5 & Layer 1: Subject Cutout Engine ──
    const isServerCutoutReady = !!cachedAlphaBitmapRef.current
    const activeSubjectBitmap = cachedAlphaBitmapRef.current || cachedOriginalBitmapRef.current

    // Layer 0.5: AI Contact Grounding Drop Shadow (Realistic Studio Foot Grounding)
    if (hasBg && activeSubjectBitmap) {
      ctx.save()
      const bounds = subjectBoundsRef.current
      const shadowBlur = shadowSettings.blur || 18
      const shadowColor = shadowSettings.color || 'rgba(0, 0, 0, 0.45)'

      ctx.fillStyle = shadowColor
      ctx.filter = `blur(${shadowBlur}px)`
      ctx.beginPath()

      const origRef = cachedOriginalBitmapRef.current
      const refW = origRef ? origRef.width : activeSubjectBitmap.width
      const refH = origRef ? origRef.height : activeSubjectBitmap.height
      const { drawX, drawY, drawW, drawH } = containBounds(refW, refH)
      const scaleX = drawW / refW
      const scaleY = drawH / refH

      if (bounds && bounds.width > 0 && bounds.footY > 0 && isServerCutoutReady) {
        const subjectCenterX = drawX + (bounds.x + bounds.width / 2) * scaleX
        const subjectFootY = drawY + bounds.footY * scaleY - 6
        const shadowRadiusX = Math.max((bounds.width * scaleX) * 0.42, 25)
        const shadowRadiusY = Math.max(shadowRadiusX * 0.2, 8)
        ctx.ellipse(subjectCenterX, subjectFootY, shadowRadiusX, shadowRadiusY, 0, 0, 2 * Math.PI)
      } else {
        ctx.ellipse(drawX + drawW / 2, drawY + drawH - 12, drawW * 0.35, Math.max(drawH * 0.05, 10), 0, 0, 2 * Math.PI)
      }

      ctx.fill()
      ctx.restore()
      // Reset imageSmoothingQuality after shadow blur filter reset
      ctx.imageSmoothingEnabled = true
      ctx.imageSmoothingQuality = 'high'
    }

    // Layer 1 & 2: Render Subject Cutout onto Main Canvas
    // Only uses clean server AI transparent PNG. Never draws corrupted pixels.
    if (isServerCutoutReady && activeSubjectBitmap) {
      if (!offscreenCanvasRef.current) {
        offscreenCanvasRef.current = document.createElement('canvas')
      }
      const offscreen = offscreenCanvasRef.current
      offscreen.width = activeSubjectBitmap.width
      offscreen.height = activeSubjectBitmap.height
      const offCtx = offscreen.getContext('2d')

      if (offCtx) {
        offCtx.imageSmoothingEnabled = true
        offCtx.imageSmoothingQuality = 'high'
        offCtx.clearRect(0, 0, offscreen.width, offscreen.height)

        // Layer 2: Combine AI retouch filters + Studio Preset Filter
        const presetCss = activePresetProfile ? activePresetProfile.filterCss : ''
        offCtx.filter = `${aiFilterStyle} ${presetCss}`.trim()
        offCtx.drawImage(activeSubjectBitmap, 0, 0)

        // Overlay blend mode if specified by active preset
        if (activePresetProfile?.overlayColor && activePresetProfile?.overlayBlendMode) {
          offCtx.globalCompositeOperation = activePresetProfile.overlayBlendMode
          offCtx.fillStyle = activePresetProfile.overlayColor
          offCtx.fillRect(0, 0, offscreen.width, offscreen.height)
          offCtx.globalCompositeOperation = 'source-over'
        }

        // Layer 1: Draw using original-image containBounds for pixel-perfect BEFORE/AFTER 1-to-1 alignment.
        const origRef = cachedOriginalBitmapRef.current
        const refW = origRef ? origRef.width : activeSubjectBitmap.width
        const refH = origRef ? origRef.height : activeSubjectBitmap.height
        const { drawX, drawY, drawW, drawH } = containBounds(refW, refH)

        if (hasBg) {
          // 4K Ultra-Sharp Crisp Rendering (Zero blur overlay on subject face/body)
          ctx.save()
          ctx.imageSmoothingEnabled = true
          ctx.imageSmoothingQuality = 'high'
          ctx.drawImage(offscreen, drawX, drawY, drawW, drawH)
          ctx.restore()
        } else {
          ctx.drawImage(offscreen, drawX, drawY, drawW, drawH)
        }
      }
    } else if (hasBg && !isServerCutoutReady) {
      // Server AI cutout still generating — show elegant loading indicator on canvas
      ctx.save()
      ctx.fillStyle = 'rgba(0, 0, 0, 0.45)'
      ctx.fillRect(0, 0, width, height)
      ctx.fillStyle = 'rgba(255, 255, 255, 0.92)'
      ctx.font = `bold ${Math.max(14, width * 0.022)}px Inter, sans-serif`
      ctx.textAlign = 'center'
      ctx.textBaseline = 'middle'
      ctx.fillText('⏳ AI Background Removal in progress...', width / 2, height / 2)
      ctx.font = `${Math.max(11, width * 0.016)}px Inter, sans-serif`
      ctx.fillStyle = 'rgba(255,255,255,0.6)'
      ctx.fillText('This may take up to 30 seconds on first use', width / 2, height / 2 + Math.max(22, width * 0.032))
      ctx.restore()
    }
  }, [hasBg, selectedBgStyle, backdropVersion, subjectVersion, aiFilterStyle, activePresetProfile, shadowSettings, subjectTransform])

  const handleMove = useCallback((clientX: number) => {
    if (!containerRef.current) return
    const rect = containerRef.current.getBoundingClientRect()
    const x = clientX - rect.left
    let position = (x / rect.width) * 100
    if (position < 0) position = 0
    if (position > 100) position = 100
    setSliderPosition(position)
  }, [])

  const handleTouchMove = useCallback(
    (e: TouchEvent) => {
      if (!isDragging) return
      if (e.cancelable) e.preventDefault()
      handleMove(e.touches[0].clientX)
    },
    [isDragging, handleMove]
  )

  const handleMouseMove = useCallback(
    (e: MouseEvent) => {
      if (!isDragging) return
      handleMove(e.clientX)
    },
    [isDragging, handleMove]
  )

  const handleMouseUp = useCallback(() => {
    setIsDragging(false)
  }, [])

  useEffect(() => {
    const container = containerRef.current
    if (isDragging && container) {
      window.addEventListener('mousemove', handleMouseMove)
      window.addEventListener('mouseup', handleMouseUp)
      container.addEventListener('touchmove', handleTouchMove, { passive: false })
      window.addEventListener('touchend', handleMouseUp)
    }
    return () => {
      window.removeEventListener('mousemove', handleMouseMove)
      window.removeEventListener('mouseup', handleMouseUp)
      if (container) {
        container.removeEventListener('touchmove', handleTouchMove)
      }
      window.removeEventListener('touchend', handleMouseUp)
    }
  }, [isDragging, handleMouseMove, handleMouseUp, handleTouchMove])

  // Interactive Canvas Mouse Drag & Wheel Scaling (Isolated Drag)
  const isSubjectDraggingRef = useRef(false)
  const startMouseRef = useRef({ x: 0, y: 0 })
  const startOffsetRef = useRef({ x: 0, y: 0 })

  const handleCanvasMouseDown = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = containerRef.current?.getBoundingClientRect()
    if (!rect) return
    const clickXPercent = ((e.clientX - rect.left) / rect.width) * 100
    
    // Split comparison slider handle clicked
    if (Math.abs(clickXPercent - sliderPosition) < 6) {
      setIsDragging(true)
      handleMove(e.clientX)
      return
    }

    if (hasBg) {
      isSubjectDraggingRef.current = true
      startMouseRef.current = { x: e.clientX, y: e.clientY }
      startOffsetRef.current = { x: subjectTransform?.offsetX || 0, y: subjectTransform?.offsetY || 0 }
    }
  }

  const handleCanvasMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (isDragging) {
      handleMove(e.clientX)
      return
    }
    if (isSubjectDraggingRef.current && hasBg) {
      const deltaX = Math.round((e.clientX - startMouseRef.current.x) / 3)
      const deltaY = Math.round((e.clientY - startMouseRef.current.y) / 3)
      const newX = Math.max(-100, Math.min(100, startOffsetRef.current.x + deltaX))
      const newY = Math.max(-100, Math.min(100, startOffsetRef.current.y + deltaY))
      updateSubjectTransform({ offsetX: newX, offsetY: newY })
    }
  }

  const handleCanvasMouseUp = () => {
    isSubjectDraggingRef.current = false
    setIsDragging(false)
  }

  const handleCanvasWheel = (e: React.WheelEvent<HTMLDivElement>) => {
    if (!hasBg) return
    const currentScale = subjectTransform?.scale || 100
    const delta = e.deltaY < 0 ? 5 : -5
    const newScale = Math.max(50, Math.min(200, currentScale + delta))
    updateSubjectTransform({ scale: newScale })
  }

  return (
    <div
      ref={containerRef}
      className={`relative overflow-hidden select-none cursor-grab active:cursor-grabbing rounded-2xl bg-zinc-900 border border-white/10 ${className}`}
      onMouseDown={handleCanvasMouseDown}
      onMouseMove={handleCanvasMouseMove}
      onMouseUp={handleCanvasMouseUp}
      onMouseLeave={handleCanvasMouseUp}
      onWheel={handleCanvasWheel}
      onTouchStart={(e) => {
        setIsDragging(true)
        handleMove(e.touches[0].clientX)
      }}
    >
      {/* Floating Canvas Transform Badge & Reset Control */}
      {hasBg && (
        <div className="absolute top-3 right-3 z-30 flex items-center gap-2 bg-black/60 backdrop-blur-md px-2.5 py-1 rounded-xl border border-white/10 text-[11px] font-bold text-violet-300 shadow-xl">
          <span>🔍 {subjectTransform?.scale || 100}%</span>
          <button
            onClick={(e) => {
              e.stopPropagation()
              resetSubjectTransform()
            }}
            className="hover:text-white bg-white/10 hover:bg-white/20 px-2 py-0.5 rounded text-[10px] text-zinc-300 transition-colors"
          >
            ↺ Reset
          </button>
        </div>
      )}
      {/* BEFORE Image (Underneath) */}
      {rawPreviewStatus === 'pending' ? (
        <div className="absolute inset-0 w-full h-full flex flex-col items-center justify-center bg-zinc-950/90 text-zinc-300 p-6 text-center z-10">
          <div className="w-10 h-10 border-3 border-violet-500 border-t-transparent rounded-full animate-spin mb-4" />
          <p className="font-bold text-base text-zinc-200">📷 DSLR RAW CAMERA IMAGE DETECTED</p>
          <p className="text-xs text-zinc-400 mt-1">Generating High-Res Web-JPEG Preview...</p>
        </div>
      ) : rawPreviewStatus === 'failed' ? (
        <div className="absolute inset-0 w-full h-full flex flex-col items-center justify-center bg-zinc-950/95 text-rose-300 p-6 text-center z-20">
          <p className="font-bold text-base text-rose-400">⚠️ {rawPreviewError || 'প্রিভিউ তৈরি করা যায়নি — আবার চেষ্টা করুন'}</p>
          <button
            onClick={handleRetryRawPreview}
            className="mt-4 px-4 py-2 bg-violet-600 hover:bg-violet-500 text-white text-xs font-bold rounded-lg transition-colors shadow-lg cursor-pointer pointer-events-auto"
          >
            🔄 আবার চেষ্টা করুন
          </button>
        </div>
      ) : (
        <img
          src={rawPreviewUrl || beforeUrl}
          alt="Original Before"
          onError={(e) => {
            const target = e.currentTarget
            if (afterUrl && afterUrl !== beforeUrl && !afterUrl.toLowerCase().endsWith('.nef')) {
              target.src = afterUrl
            }
          }}
          className="absolute inset-0 w-full h-full object-contain pointer-events-none"
        />
      )}
      <div className="absolute top-4 left-4 z-10 bg-black/60 backdrop-blur-md text-white text-xs font-semibold px-3 py-1.5 rounded-lg border border-white/10">
        BEFORE (Original)
      </div>

      {/* AFTER Image (Clipped overlay on top) */}
      <div
        className="absolute inset-0 overflow-hidden pointer-events-none z-10"
        style={{
          width: `${sliderPosition}%`,
        }}
      >
        <div
          className="absolute inset-y-0 left-0"
          style={{
            width: containerRef.current ? `${containerRef.current.clientWidth}px` : '100%',
            height: containerRef.current ? `${containerRef.current.clientHeight}px` : '100%',
          }}
        >
          {(hasBg || !!activePresetProfile) ? (
            <canvas ref={canvasRef} className="w-full h-full object-contain" />
          ) : (
            <img
              src={afterUrl || beforeUrl}
              alt="AI Retouched After"
              className="w-full h-full object-contain pointer-events-none"
              style={{
                filter: `${aiFilterStyle} ${(activePresetProfile as any)?.filterCss || ''}`.trim(),
              }}
            />
          )}
        </div>
        <div className="absolute top-4 left-4 z-20 bg-violet-600/80 backdrop-blur-md text-white text-xs font-semibold px-3 py-1.5 rounded-lg border border-violet-400/30">
          AFTER (AI Preview)
        </div>
      </div>

      {/* ── Layer 3: Print Safety Grid Overlay (DOM/SVG Sibling with pointer-events: none) (Locked Spec v4.5 Section 1.2) ── */}
      {showSafetyGrid && (
        <div className="absolute inset-0 pointer-events-none z-20 overflow-hidden">
          <svg className="w-full h-full">
            {/* 5% Red Margin Cut Lines for Print Presets */}
            {aspectPresetId.startsWith('print') && (
              <rect
                x="5%"
                y="5%"
                width="90%"
                height="90%"
                fill="none"
                stroke="rgba(239, 68, 68, 0.7)"
                strokeWidth="1.5"
                strokeDasharray="6 4"
              />
            )}

            {/* Passport Oval Guide Lines */}
            {aspectPresetId === 'passport' && (
              <ellipse
                cx="50%"
                cy="45%"
                rx="28%"
                ry="36%"
                fill="none"
                stroke="rgba(34, 197, 94, 0.8)"
                strokeWidth="2"
                strokeDasharray="4 4"
              />
            )}

            {/* Story 9:16 Text Safe Guides */}
            {aspectPresetId === 'story_9_16' && (
              <rect
                x="8%"
                y="12%"
                width="84%"
                height="76%"
                fill="none"
                stroke="rgba(59, 130, 246, 0.6)"
                strokeWidth="1.5"
                strokeDasharray="4 4"
              />
            )}
          </svg>
        </div>
      )}

      {/* ── Layer 4: Studio Branding Live Text Overlay (Bakes into Export) ── */}
      {brandingSettings?.textOverlay && (
        <div
          className={`absolute pointer-events-none z-30 px-4 py-2 font-bold transition-all ${
            brandingSettings.logoPosition === 'top-left'
              ? 'top-5 left-5'
              : brandingSettings.logoPosition === 'top-right'
              ? 'top-5 right-5'
              : brandingSettings.logoPosition === 'bottom-left'
              ? 'bottom-5 left-5'
              : 'bottom-5 right-5'
          }`}
          style={{
            color: brandingSettings.textColor || '#ffffff',
            fontFamily: brandingSettings.fontFamily || 'inherit',
            fontSize: '20px',
            textShadow: '0 2px 10px rgba(0,0,0,0.85), 0 0 4px rgba(0,0,0,0.9)'
          }}
        >
          {brandingSettings.textOverlay}
        </div>
      )}

      {/* Dynamic Watermark Protection */}
      <WatermarkOverlay showWatermark={isWatermarked} />

      {/* Slider Split Line */}
      <div
        className="absolute top-0 bottom-0 z-30 w-1 bg-white shadow-[0_0_12px_rgba(255,255,255,0.8)] pointer-events-none"
        style={{ left: `${sliderPosition}%` }}
      >
        {/* Slider Center Knob */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-white text-zinc-900 shadow-xl border-2 border-violet-600 flex items-center justify-center text-xs font-black">
          ◄►
        </div>
      </div>
    </div>
  )
}
