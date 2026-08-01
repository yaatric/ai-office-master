'use client'

import React, { useState, useEffect } from 'react'
import { X, Search, Image as ImageIcon, ExternalLink, Loader2 } from 'lucide-react'
import { usePhotoStore } from '@/store/photoStore'

interface BackdropResult {
  id: string
  thumbUrl: string
  fullUrl: string
  photographer: string
  photographerLink: string
  downloadLocation?: string
}

interface BackdropLibraryModalProps {
  isOpen: boolean
  onClose: () => void
  onSelectBackdrop: (backdrop: BackdropResult) => void
}

const CATEGORIES = [
  { id: 'studio_canvas',    label: '🎨 Studio Canvas',        query: 'studio canvas texture' },
  { id: 'wedding_mandap',   label: '💐 Indian Wedding Stage', query: 'indian wedding mandap' },
  { id: 'studio_bokeh',     label: '✨ Studio Bokeh & Light', query: 'studio bokeh spotlight' },
  { id: 'heritage_palace',  label: '🏛️ Royal Palace & Fort', query: 'royal palace fort marble' },
  { id: 'golden_nature',    label: '🌅 Sunset & Nature',      query: 'sunset golden hour nature' },
  { id: 'solid_pastel',     label: '🟦 Solid & Pastel Studio',query: 'minimal solid pastel studio' },
  { id: 'ecommerce_podium', label: '📦 E-Commerce Podium',    query: 'marble podium display' },
]

export default function BackdropLibraryModal({
  isOpen,
  onClose,
  onSelectBackdrop,
}: BackdropLibraryModalProps) {
  const { backdropSearchCache, setBackdropCache } = usePhotoStore()
  const [activeCategory, setActiveCategory] = useState<string>('studio_canvas')
  const [searchQuery, setSearchQuery] = useState<string>('')
  const [results, setResults] = useState<BackdropResult[]>([])
  const [loading, setLoading] = useState<boolean>(false)
  const [page, setPage] = useState<number>(1)
  const [loadingMore, setLoadingMore] = useState<boolean>(false)
  const [hasMore, setHasMore] = useState<boolean>(true)

  const fetchBackdrops = async (categoryKey: string, pageNum: number = 1) => {
    if (pageNum === 1) {
      setLoading(true)
      setHasMore(true)
    } else {
      setLoadingMore(true)
    }

    try {
      const res = await fetch(`/api/backdrops/search?category=${encodeURIComponent(categoryKey)}&page=${pageNum}&_t=${Date.now()}`, {
        cache: 'no-store',
        headers: { 'Cache-Control': 'no-cache', 'Pragma': 'no-cache' }
      })
      if (res.ok) {
        const data = await res.json()
        if (data.success && Array.isArray(data.results)) {
          if (pageNum === 1) {
            setResults(data.results)
            setBackdropCache(categoryKey, data.results)
          } else {
            setResults((prev) => [...prev, ...data.results])
          }
          setPage(pageNum)
          if (data.results.length < 20) {
            setHasMore(false)
          }
        }
      }
    } catch (err) {
      console.error('Failed to fetch backdrop vault photos:', err)
    } finally {
      setLoading(false)
      setLoadingMore(false)
    }
  }

  const handleScroll = (e: React.UIEvent<HTMLDivElement>) => {
    const { scrollTop, clientHeight, scrollHeight } = e.currentTarget
    if (scrollHeight - scrollTop - clientHeight < 250 && !loading && !loadingMore && hasMore) {
      fetchBackdrops(activeCategory, page + 1)
    }
  }

  useEffect(() => {
    if (isOpen) {
      fetchBackdrops(activeCategory)
    }
  }, [isOpen, activeCategory])

  if (!isOpen) return null

  // Search filters by photographer name OR active category label
  const activeCategoryLabel = CATEGORIES.find((c) => c.id === activeCategory)?.label ?? ''
  const filteredResults = searchQuery.trim()
    ? results.filter(
        (r) =>
          r.photographer.toLowerCase().includes(searchQuery.toLowerCase()) ||
          activeCategoryLabel.toLowerCase().includes(searchQuery.toLowerCase())
      )
    : results

  const handleApply = (item: BackdropResult) => {
    // Fire Unsplash download tracking ping if present (Locked Spec v4.4 Section 3.2 & Part 5 Check 11)
    if (item.downloadLocation) {
      fetch(`/api/backdrops/track-download?location=${encodeURIComponent(item.downloadLocation)}`).catch(() => {})
    }
    onSelectBackdrop(item)
    onClose()
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 backdrop-blur-md p-4 animate-in fade-in duration-200">
      <div
        className="relative w-full max-w-5xl h-[88vh] flex flex-col overflow-hidden shadow-2xl"
        style={{ background: '#08080d', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '20px' }}
      >
        {/* Header */}
        <div
          className="flex items-center justify-between px-6 py-4 shrink-0"
          style={{ borderBottom: '1px solid rgba(255,255,255,0.07)', background: 'rgba(10,10,18,0.9)' }}
        >
          <div className="flex items-center gap-3">
            <div
              className="p-2.5 rounded-xl"
              style={{ background: 'rgba(91,33,182,0.2)', border: '1px solid rgba(124,58,237,0.4)' }}
            >
              <ImageIcon size={18} className="text-violet-400" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-white leading-tight">
                HD Backdrop Collection — Studio &amp; Scenery Library
              </h3>
              <p className="text-[11px] mt-0.5" style={{ color: '#52525b' }}>
                10,000+ Royalty-Free High-Resolution Backdrops · Click any photo to apply
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-2 rounded-xl transition-all duration-200 text-zinc-500 hover:text-white hover:bg-white/10"
          >
            <X size={20} />
          </button>
        </div>

        {/* Search Bar & Category Filter Chips */}
        <div
          className="px-5 py-3 flex flex-col gap-2.5 shrink-0"
          style={{ borderBottom: '1px solid rgba(255,255,255,0.06)', background: 'rgba(8,8,13,0.8)' }}
        >
          <div className="relative">
            <Search size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-zinc-500" />
            <input
              type="text"
              placeholder="Search by keyword or photographer..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-4 py-2 rounded-xl text-white placeholder-zinc-600 text-xs focus:outline-none transition-all"
              style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)' }}
              onFocus={(e) => (e.currentTarget.style.borderColor = 'rgba(124,58,237,0.6)')}
              onBlur={(e) => (e.currentTarget.style.borderColor = 'rgba(255,255,255,0.08)')}
            />
          </div>

          {/* Category Chips */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5" style={{ scrollbarWidth: 'none' }}>
            {CATEGORIES.map((cat) => (
              <button
                key={cat.id}
                onClick={() => {
                  setActiveCategory(cat.id)
                  setSearchQuery('')
                }}
                className="px-3 py-1.5 rounded-lg text-[11px] font-bold whitespace-nowrap transition-all duration-200"
                style={
                  activeCategory === cat.id
                    ? { background: 'linear-gradient(135deg, #5b21b6, #7c3aed)', color: 'white', border: '1px solid rgba(124,58,237,0.7)', boxShadow: '0 2px 10px rgba(124,58,237,0.35)' }
                    : { background: 'rgba(255,255,255,0.03)', color: '#71717a', border: '1px solid rgba(255,255,255,0.07)' }
                }
              >
                {cat.label}
              </button>
            ))}
          </div>
        </div>

        {/* Backdrop Grid Body */}
        <div onScroll={handleScroll} className="flex-1 p-5 overflow-y-auto" style={{ scrollbarWidth: 'thin', scrollbarColor: '#3f3f46 transparent' }}>
          {loading ? (
            <div className="h-full flex flex-col items-center justify-center gap-3" style={{ color: '#52525b' }}>
              <Loader2 size={30} className="animate-spin text-violet-500" />
              <p className="text-xs font-semibold">Loading 4K HD Backdrops...</p>
            </div>
          ) : filteredResults.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center gap-2" style={{ color: '#52525b' }}>
              <ImageIcon size={34} />
              <p className="text-xs font-semibold">No backdrops found for this query.</p>
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
              {filteredResults.map((item) => (
                <div
                  key={item.id}
                  onClick={() => handleApply(item)}
                  className="group relative flex flex-col cursor-pointer overflow-hidden transition-all duration-200"
                  style={{ background: '#0d0d14', border: '1px solid rgba(255,255,255,0.07)', borderRadius: '12px' }}
                  onMouseEnter={(e) => {
                    ;(e.currentTarget as HTMLDivElement).style.borderColor = 'rgba(124,58,237,0.7)'
                    ;(e.currentTarget as HTMLDivElement).style.boxShadow = '0 4px 20px rgba(124,58,237,0.25)'
                  }}
                  onMouseLeave={(e) => {
                    ;(e.currentTarget as HTMLDivElement).style.borderColor = 'rgba(255,255,255,0.07)'
                    ;(e.currentTarget as HTMLDivElement).style.boxShadow = 'none'
                  }}
                >
                  <div className="aspect-[4/3] w-full overflow-hidden relative">
                    <img
                      src={item.thumbUrl}
                      alt={item.photographer}
                      className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                    />
                    {/* Hover overlay with Apply label */}
                    <div
                      className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-200"
                      style={{ background: 'rgba(0,0,0,0.55)' }}
                    >
                      <span
                        className="text-[11px] font-bold px-3 py-1.5 rounded-lg"
                        style={{ background: 'rgba(124,58,237,0.9)', color: 'white' }}
                      >
                        ✓ Apply to Canvas
                      </span>
                    </div>
                  </div>

                  {/* Photographer Attribution (Unsplash Guidelines Compliant) */}
                  <div
                    className="px-2.5 py-2 flex items-center justify-between text-[10px]"
                    style={{ borderTop: '1px solid rgba(255,255,255,0.05)', color: '#52525b' }}
                  >
                    <span className="truncate max-w-[100px]">📷 {item.photographer}</span>
                    <a
                      href={item.photographerLink}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={(e) => e.stopPropagation()}
                      className="flex items-center gap-0.5 hover:text-violet-400 transition-colors"
                    >
                      Unsplash <ExternalLink size={9} />
                    </a>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Infinite Scroll Loader & Pagination Control */}
          {!loading && results.length > 0 && (
            <div className="mt-6 flex flex-col items-center justify-center gap-2 pb-2">
              {loadingMore ? (
                <div className="flex items-center gap-2 text-violet-400 text-xs font-bold py-2">
                  <Loader2 size={16} className="animate-spin text-violet-400" /> Fetching more 4K HD Backdrops...
                </div>
              ) : hasMore ? (
                <button
                  onClick={() => fetchBackdrops(activeCategory, page + 1)}
                  className="px-5 py-2 rounded-xl text-xs font-bold text-violet-300 hover:text-white transition-all bg-violet-950/40 hover:bg-violet-900/60 border border-violet-500/30 shadow-lg"
                >
                  Load 20 More HD Backdrops (Page {page + 1})
                </button>
              ) : (
                <span className="text-[11px] text-zinc-600 font-medium">✨ All available backdrops loaded for this category.</span>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
