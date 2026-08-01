// Central Photo API Service — handles image uploads, AI preview processing, background removal & album spreads

const BASE = ''

async function photoFetch<T = any>(path: string, options?: RequestInit): Promise<T> {
  const res = await fetch(`${BASE}${path}`, {
    credentials: 'include',
    ...options,
  })

  if (!res.ok) {
    let msg = `API Error ${res.status}`
    try {
      const data = await res.json()
      msg = data.error || data.message || msg
    } catch {}
    throw new Error(msg)
  }

  return res.json()
}

export const photoApi = {
  // Upload batch of photos
  uploadPhotos: async (files: File[]): Promise<{ photos: any[] }> => {
    const formData = new FormData()
    files.forEach((f) => formData.append('photos', f))

    return photoFetch('/api/photo/upload', {
      method: 'POST',
      body: formData,
    })
  },

  // Generate live AI preview for a photo with adjustments
  generatePreview: async (
    photoId: string,
    adjustments: any,
    isWatermarked: boolean = true
  ): Promise<{ previewUrl: string; watermarkedUrl?: string }> => {
    return photoFetch('/api/photo/preview', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ photoId, adjustments, isWatermarked }),
    })
  },

  // Background removal / background color replacement
  removeBackground: async (
    photoId: string,
    bgType: 'transparent' | 'white' | 'custom'
  ): Promise<{ previewUrl: string }> => {
    return photoFetch('/api/photo/bg-remove', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ photoId, bgType }),
    })
  },

  // Render 300 DPI Wedding Album sheet preview
  renderAlbumSheet: async (
    pageNumber: number,
    photoIds: string[],
    layout: string
  ): Promise<{ sheetUrl: string }> => {
    return photoFetch('/api/photo/album-render', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ pageNumber, photoIds, layout }),
    })
  },

  // Download high-resolution unwatermarked image post payment
  downloadHighRes: async (photoId: string): Promise<{ downloadUrl: string }> => {
    return photoFetch(`/api/photo/download/${photoId}`)
  },
}
