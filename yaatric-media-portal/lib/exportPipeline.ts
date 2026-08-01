import JSZip from 'jszip'
import { PhotoItem, StudioPresetProfile, ShadowSettings, AspectPresetId } from '@/store/photoStore'

interface ExportDimensions {
  width: number
  height: number
  filename: string
}

const PRESET_DIMENSIONS: Record<AspectPresetId, ExportDimensions> = {
  print_4x6: { width: 1800, height: 1200, filename: 'print_4x6.jpg' },
  print_5x7: { width: 1500, height: 2100, filename: 'print_5x7.jpg' },
  print_8x10: { width: 2400, height: 3000, filename: 'print_8x10.jpg' },
  passport: { width: 1200, height: 1200, filename: 'passport_1x1.jpg' },
  story_9_16: { width: 1080, height: 1920, filename: 'story_9x16.jpg' },
  cinema_16_9: { width: 1920, height: 1080, filename: 'cinema_16x9.jpg' },
}

export async function exportBatchZip(
  photo: PhotoItem,
  selectedBgStyle: string,
  activePresetProfile: StudioPresetProfile | null,
  shadowSettings: ShadowSettings,
  isWatermarked: boolean,
  selectedAspectIds: AspectPresetId[]
): Promise<Blob> {
  const zip = new JSZip()

  // Load subject cutout image bitmap
  const cutoutUrl = photo.previewUrl || photo.originalUrl
  const subjectImg = new Image()
  subjectImg.crossOrigin = 'anonymous'
  subjectImg.src = cutoutUrl
  await new Promise((resolve) => {
    subjectImg.onload = resolve
    subjectImg.onerror = resolve
  })

  // Pre-load remote backdrop bitmap if present
  let backdropImg: HTMLImageElement | null = null
  if (selectedBgStyle.startsWith('url')) {
    const match = selectedBgStyle.match(/url\(['"]?(.*?)['"]?\)/)
    if (match && match[1]) {
      backdropImg = new Image()
      backdropImg.crossOrigin = 'anonymous'
      backdropImg.src = match[1]
      await new Promise((resolve) => {
        backdropImg!.onload = resolve
        backdropImg!.onerror = resolve
      })
    }
  }

  for (const presetId of selectedAspectIds) {
    const target = PRESET_DIMENSIONS[presetId] || PRESET_DIMENSIONS.print_4x6
    const canvas = document.createElement('canvas')
    canvas.width = target.width
    canvas.height = target.height
    const ctx = canvas.getContext('2d')
    if (!ctx) continue

    const { width, height } = target

    // ── Layer 0: Render Backdrop ──
    ctx.clearRect(0, 0, width, height)
    if (selectedBgStyle === 'transparent') {
      ctx.fillStyle = '#ffffff'
      ctx.fillRect(0, 0, width, height)
    } else if (backdropImg && backdropImg.complete) {
      ctx.drawImage(backdropImg, 0, 0, width, height)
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
    } else {
      ctx.fillStyle = selectedBgStyle.startsWith('#') ? selectedBgStyle : '#ffffff'
      ctx.fillRect(0, 0, width, height)
    }

    // ── Layer 0.5: AI Contact Drop Shadow (Locked Spec v4.5 Section 4.1) ──
    if (shadowSettings.enabled && subjectImg.complete) {
      ctx.save()
      ctx.fillStyle = shadowSettings.color || 'rgba(0, 0, 0, 0.45)'
      ctx.filter = `blur(${shadowSettings.blur * 2}px)`
      ctx.beginPath()
      ctx.ellipse(width / 2, height - shadowSettings.offsetY * 2, width * 0.35, height * 0.08, 0, 0, 2 * Math.PI)
      ctx.fill()
      ctx.restore()
    }

    // ── Layer 1 & 2: Subject Cutout with Subject-Only Preset Filter (Locked Spec v4.5 Section 1.3) ──
    if (subjectImg.complete && subjectImg.width > 0) {
      const offscreen = document.createElement('canvas')
      offscreen.width = subjectImg.width
      offscreen.height = subjectImg.height
      const offCtx = offscreen.getContext('2d')

      if (offCtx) {
        offCtx.clearRect(0, 0, offscreen.width, offscreen.height)
        const presetCss = activePresetProfile ? activePresetProfile.filterCss : ''
        offCtx.filter = presetCss.trim() || 'none'
        offCtx.drawImage(subjectImg, 0, 0)

        if (activePresetProfile?.overlayColor && activePresetProfile?.overlayBlendMode) {
          offCtx.globalCompositeOperation = activePresetProfile.overlayBlendMode
          offCtx.fillStyle = activePresetProfile.overlayColor
          offCtx.fillRect(0, 0, offscreen.width, offscreen.height)
          offCtx.globalCompositeOperation = 'source-over'
        }

        ctx.drawImage(offscreen, 0, 0, width, height)
      }
    }

    // ── Stage 4 Watermark Gate (Locked Spec v4.5 Section 5.2) ──
    if (isWatermarked) {
      ctx.save()
      ctx.fillStyle = 'rgba(255, 255, 255, 0.25)'
      ctx.font = `bold ${Math.max(18, Math.floor(width / 25))}px sans-serif`
      ctx.rotate((-30 * Math.PI) / 180)

      for (let y = -height; y < height * 2; y += 120) {
        for (let x = -width; x < width * 2; x += 260) {
          ctx.fillText('YAATRIC MEDIA OS — PREVIEW ONLY', x, y)
        }
      }
      ctx.restore()
    }

    // ── Convert to Blob & Append to ZIP ──
    const blob = await new Promise<Blob | null>((resolve) => {
      canvas.toBlob((b) => resolve(b), 'image/jpeg', 0.95)
    })

    if (blob) {
      zip.file(target.filename, blob)
    }
  }

  return await zip.generateAsync({ type: 'blob' })
}
