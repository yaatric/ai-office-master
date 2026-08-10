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

const BACKDROP_QUERIES = [
  "baby photography backdrop studio",
  "baby photography backdrop studio backdrop",
  "kids photography backdrop studio",
  "kids photography backdrop studio backdrop",
  "portrait photography studio backdrop",
  "portrait photography studio backdrop backdrop",
  "fashion studio photography backdrop",
  "fashion studio photography backdrop backdrop",
  "fashion model photoshoot studio background",
  "fashion model photoshoot studio background backdrop",
  "beauty photography studio backdrop",
  "beauty photography studio backdrop backdrop",
  "maternity photography backdrop studio",
  "maternity photography backdrop studio backdrop",
  "family photography studio background",
  "family photography studio background backdrop",
  "couple photography romantic backdrop",
  "couple photography romantic backdrop backdrop",
  "Indian pre wedding photography backdrop",
  "Indian pre wedding photography backdrop backdrop",
  "Indian wedding photography backdrop",
  "Indian wedding photography backdrop backdrop",
  "Bengali wedding photography backdrop",
  "Bengali wedding photography backdrop backdrop",
  "Punjabi wedding photography backdrop",
  "Punjabi wedding photography backdrop backdrop",
  "South Indian wedding photography backdrop",
  "South Indian wedding photography backdrop backdrop",
  "Indian royal palace photography backdrop",
  "Indian royal palace photography backdrop backdrop",
  "floral photography studio backdrop",
  "floral photography studio backdrop backdrop",
  "garden photography backdrop",
  "garden photography backdrop backdrop",
  "tropical beach photography background",
  "tropical beach photography background backdrop",
  "natural landscape photography background",
  "natural landscape photography background backdrop",
  "forest photography background",
  "forest photography background backdrop",
  "mountain landscape photography background",
  "mountain landscape photography background backdrop",
  "lake landscape photography background",
  "lake landscape photography background backdrop",
  "waterfall nature photography background",
  "waterfall nature photography background backdrop",
  "sunset landscape photography background",
  "sunset landscape photography background backdrop",
  "sunrise landscape photography background",
  "sunrise landscape photography background backdrop",
  "dramatic sky photography background",
  "dramatic sky photography background backdrop",
  "cloudy sky photography background",
  "cloudy sky photography background backdrop",
  "professional studio photography backdrop",
  "professional studio photography backdrop backdrop",
  "clean white studio photography background",
  "clean white studio photography background backdrop",
  "black studio photography backdrop",
  "black studio photography backdrop backdrop",
  "grey studio photography backdrop",
  "grey studio photography backdrop backdrop",
  "minimal clean photography studio background",
  "minimal clean photography studio background backdrop",
  "luxury interior photography background",
  "luxury interior photography background backdrop",
  "modern interior photography background",
  "modern interior photography background backdrop",
  "classic elegant interior photography background",
  "classic elegant interior photography background backdrop",
  "vintage photography backdrop interior",
  "vintage photography backdrop interior backdrop",
  "cinematic photography background",
  "cinematic photography background backdrop",
  "dramatic studio photography background",
  "dramatic studio photography background backdrop",
  "neon cinematic studio background",
  "neon cinematic studio background backdrop",
  "dark moody studio photography background",
  "dark moody studio photography background backdrop",
  "elegant gold photography backdrop",
  "elegant gold photography backdrop backdrop",
  "elegant silver photography backdrop",
  "elegant silver photography backdrop backdrop",
  "wooden studio photography background",
  "wooden studio photography background backdrop",
  "brick wall photography background",
  "brick wall photography background backdrop",
  "marble luxury photography background",
  "marble luxury photography background backdrop",
  "concrete studio photography background",
  "concrete studio photography background backdrop",
  "aesthetic wall photography background",
  "aesthetic wall photography background backdrop",
  "natural window light photography background",
  "natural window light photography background backdrop",
  "aesthetic indoor photography background",
  "aesthetic indoor photography background backdrop",
  "outdoor lifestyle photography background",
  "outdoor lifestyle photography background backdrop",
  "minimal ecommerce product photography background",
  "minimal ecommerce product photography background backdrop",
  "professional product photography backdrop",
  "professional product photography backdrop backdrop",
  "lifestyle product photography background",
  "lifestyle product photography background backdrop",
  "clean product catalogue photography background",
  "clean product catalogue photography background backdrop",
  "clean ecommerce product photography background",
  "clean ecommerce product photography background backdrop",
  "modern retail product photography background",
  "modern retail product photography background backdrop",
  "luxury jewellery photography backdrop",
  "luxury jewellery photography backdrop backdrop",
  "luxury watch product photography background",
  "luxury watch product photography background backdrop",
  "cosmetics product photography backdrop",
  "cosmetics product photography backdrop backdrop",
  "skincare product photography background",
  "skincare product photography background backdrop",
  "perfume product photography backdrop",
  "perfume product photography backdrop backdrop",
  "fashion clothing photography background",
  "fashion clothing photography background backdrop",
  "fashion dress photography studio background",
  "fashion dress photography studio background backdrop",
  "Indian saree fashion photography backdrop",
  "Indian saree fashion photography backdrop backdrop",
  "footwear product photography background",
  "footwear product photography background backdrop",
  "handbag product photography background",
  "handbag product photography background backdrop",
  "electronics product photography background",
  "electronics product photography background backdrop",
  "smartphone product photography background",
  "smartphone product photography background backdrop",
  "laptop product photography background",
  "laptop product photography background backdrop",
  "furniture lifestyle photography interior",
  "furniture lifestyle photography interior backdrop",
  "home decor photography background",
  "home decor photography background backdrop",
  "home decor photography backdrop",
  "home decor photography backdrop backdrop",
  "food photography restaurant background",
  "food photography restaurant background backdrop",
  "elegant restaurant photography background",
  "elegant restaurant photography background backdrop",
  "aesthetic cafe photography background",
  "aesthetic cafe photography background backdrop",
  "bakery food photography background",
  "bakery food photography background backdrop",
  "cake photography celebration backdrop",
  "cake photography celebration backdrop backdrop",
  "birthday party photography backdrop",
  "birthday party photography backdrop backdrop",
  "party celebration photography backdrop",
  "party celebration photography backdrop backdrop",
  "Indian festival photography backdrop",
  "Indian festival photography backdrop backdrop",
  "Durga Puja photography backdrop",
  "Durga Puja photography backdrop backdrop",
  "Diwali Indian festival photography backdrop",
  "Diwali Indian festival photography backdrop backdrop",
  "Holi Indian festival photography backdrop",
  "Holi Indian festival photography backdrop backdrop",
  "Eid celebration photography backdrop",
  "Eid celebration photography backdrop backdrop",
  "Christmas photography backdrop",
  "Christmas photography backdrop backdrop",
  "Indian puja photography backdrop",
  "Indian puja photography backdrop backdrop",
  "Indian temple photography background",
  "Indian temple photography background backdrop",
  "Indian cultural photography backdrop",
  "Indian cultural photography backdrop backdrop",
  "Kolkata photography background",
  "Kolkata photography background backdrop",
  "Mumbai city photography background",
  "Mumbai city photography background backdrop",
  "Delhi city photography background",
  "Delhi city photography background backdrop",
  "professional corporate photography background",
  "professional corporate photography background backdrop",
  "modern office photography background",
  "modern office photography background backdrop",
  "professional business photography background",
  "professional business photography background backdrop",
  "educational photography background",
  "educational photography background backdrop",
  "clean medical photography background",
  "clean medical photography background backdrop",
  "modern hospital interior photography background",
  "modern hospital interior photography background backdrop",
  "luxury real estate interior photography background",
  "luxury real estate interior photography background backdrop",
  "modern interior photography background",
  "modern interior photography background backdrop",
  "architectural photography background",
  "architectural photography background backdrop",
  "modern building photography background",
  "modern building photography background backdrop",
  "modern city photography background",
  "modern city photography background backdrop",
  "urban street photography background",
  "urban street photography background backdrop",
  "luxury car photography background",
  "luxury car photography background backdrop",
  "automotive photography studio background",
  "automotive photography studio background backdrop",
  "motorcycle photography background",
  "motorcycle photography background backdrop",
  "sports photography stadium background",
  "sports photography stadium background backdrop",
  "modern gym photography background",
  "modern gym photography background backdrop",
  "travel photography scenic background",
  "travel photography scenic background backdrop",
  "adventure photography landscape background",
  "adventure photography landscape background backdrop",
  "wildlife nature photography background",
  "wildlife nature photography background backdrop",
  "bird nature photography background",
  "bird nature photography background backdrop",
  "pet photography studio backdrop",
  "pet photography studio backdrop backdrop",
  "dog photography studio background",
  "dog photography studio background backdrop",
  "cat photography studio background",
  "cat photography studio background backdrop",
  "floral photography background",
  "floral photography background backdrop",
  "indoor plant photography background",
  "indoor plant photography background backdrop",
  "green foliage photography background",
  "green foliage photography background backdrop",
  "autumn photography background",
  "autumn photography background backdrop",
  "winter photography background",
  "winter photography background backdrop",
  "spring floral photography background",
  "spring floral photography background backdrop",
  "summer outdoor photography background",
  "summer outdoor photography background backdrop",
  "rainy cinematic photography background",
  "rainy cinematic photography background backdrop",
  "night city photography background",
  "night city photography background backdrop",
  "space astronomy photography background",
  "space astronomy photography background backdrop",
  "abstract artistic photography background",
  "abstract artistic photography background backdrop",
  "abstract texture photography background",
  "abstract texture photography background backdrop",
  "paper texture photography background",
  "paper texture photography background backdrop",
  "water artistic photography background",
  "water artistic photography background backdrop",
  "cinematic smoke photography background",
  "cinematic smoke photography background backdrop",
  "soft bokeh photography background",
  "soft bokeh photography background backdrop",
  "studio lights photography background",
  "studio lights photography background backdrop",
  "golden light photography background",
  "golden light photography background backdrop",
  "boho interior photography background",
  "boho interior photography background backdrop",
  "rustic photography backdrop",
  "rustic photography backdrop backdrop",
  "industrial photography background",
  "industrial photography background backdrop",
  "Indian traditional photography backdrop",
  "Indian traditional photography backdrop backdrop",
  "Indian cultural photography background",
  "Indian cultural photography background backdrop",
  "Indian royal palace photography backdrop",
  "Indian royal palace photography backdrop backdrop",
  "luxury palace photography background",
  "luxury palace photography background backdrop"
]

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
  const [showDropdown, setShowDropdown] = useState<boolean>(false)

  const fetchBackdrops = async (categoryKey: string, pageNum: number = 1, queryToSearch?: string) => {
    if (pageNum === 1) {
      setLoading(true)
      setHasMore(true)
    } else {
      setLoadingMore(true)
    }

    const customQ = queryToSearch !== undefined ? queryToSearch : searchQuery
    const queryParam = customQ.trim() ? `&query=${encodeURIComponent(customQ.trim())}` : ''

    try {
      const res = await fetch(`/api/backdrops/search?category=${encodeURIComponent(categoryKey)}${queryParam}&page=${pageNum}&_t=${Date.now()}`, {
        cache: 'no-store',
        headers: { 'Cache-Control': 'no-cache', 'Pragma': 'no-cache' }
      })
      if (res.ok) {
        const data = await res.json()
        if (data.success && Array.isArray(data.results)) {
          if (pageNum === 1) {
            setResults(data.results)
            if (!customQ.trim()) {
              setBackdropCache(categoryKey, data.results)
            }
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
      fetchBackdrops(activeCategory, page + 1, searchQuery)
    }
  }

  useEffect(() => {
    if (!isOpen) return

    const handler = setTimeout(() => {
      fetchBackdrops(activeCategory, 1, searchQuery)
    }, 500)

    return () => clearTimeout(handler)
  }, [isOpen, activeCategory, searchQuery])

  if (!isOpen) return null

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
              onChange={(e) => {
                setSearchQuery(e.target.value)
                setShowDropdown(true)
              }}
              className="w-full pl-9 pr-4 py-2 rounded-xl text-white placeholder-zinc-600 text-xs focus:outline-none transition-all"
              style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)' }}
              onFocus={(e) => {
                e.currentTarget.style.borderColor = 'rgba(124,58,237,0.6)'
                setShowDropdown(true)
              }}
              onBlur={(e) => {
                e.currentTarget.style.borderColor = 'rgba(255,255,255,0.08)'
                setTimeout(() => setShowDropdown(false), 200)
              }}
            />
            {showDropdown && (
              <div
                className="absolute top-full left-0 right-0 mt-1 z-50 rounded-xl overflow-hidden overflow-y-auto"
                style={{
                  maxHeight: '200px',
                  background: '#08080d',
                  border: '1px solid rgba(255,255,255,0.08)',
                  boxShadow: '0 4px 20px rgba(0,0,0,0.5)',
                  scrollbarWidth: 'thin',
                  scrollbarColor: '#3f3f46 transparent',
                }}
              >
                {BACKDROP_QUERIES.filter(q => q.toLowerCase().includes(searchQuery.toLowerCase())).slice(0, 50).map((query, idx) => (
                  <div
                    key={idx}
                    className="px-4 py-2 text-xs text-zinc-300 hover:text-white cursor-pointer transition-colors"
                    style={{ borderBottom: '1px solid rgba(255,255,255,0.03)' }}
                    onMouseDown={() => {
                      setSearchQuery(query)
                      setShowDropdown(false)
                    }}
                    onMouseEnter={(e) => (e.currentTarget.style.background = 'rgba(124,58,237,0.2)')}
                    onMouseLeave={(e) => (e.currentTarget.style.background = 'transparent')}
                  >
                    {query}
                  </div>
                ))}
                {BACKDROP_QUERIES.filter(q => q.toLowerCase().includes(searchQuery.toLowerCase())).length === 0 && (
                  <div className="px-4 py-2 text-xs text-zinc-500">No matching suggestions</div>
                )}
              </div>
            )}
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
          ) : results.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center gap-2" style={{ color: '#52525b' }}>
              <ImageIcon size={34} />
              <p className="text-xs font-semibold">No backdrops found for this query.</p>
            </div>
          ) : (
            <div className="columns-2 sm:columns-3 md:columns-4 gap-4 space-y-4">
              {results.map((item) => (
                <div
                  key={item.id}
                  onClick={() => handleApply(item)}
                  className="group relative flex flex-col cursor-pointer overflow-hidden transition-all duration-300 break-inside-avoid"
                  style={{ background: '#0d0d14', border: '1px solid rgba(255,255,255,0.07)', borderRadius: '14px', boxShadow: '0 4px 15px rgba(0,0,0,0.2)' }}
                  onMouseEnter={(e) => {
                    ;(e.currentTarget as HTMLDivElement).style.borderColor = 'rgba(124,58,237,0.7)'
                    ;(e.currentTarget as HTMLDivElement).style.boxShadow = '0 8px 30px rgba(124,58,237,0.35)'
                    ;(e.currentTarget as HTMLDivElement).style.transform = 'translateY(-2px)'
                  }}
                  onMouseLeave={(e) => {
                    ;(e.currentTarget as HTMLDivElement).style.borderColor = 'rgba(255,255,255,0.07)'
                    ;(e.currentTarget as HTMLDivElement).style.boxShadow = '0 4px 15px rgba(0,0,0,0.2)'
                    ;(e.currentTarget as HTMLDivElement).style.transform = 'translateY(0)'
                  }}
                >
                  <div className="w-full overflow-hidden relative">
                    <img
                      src={item.thumbUrl}
                      alt={item.photographer}
                      className="w-full h-auto object-cover transition-transform duration-500 group-hover:scale-110"
                    />
                    {/* Hover overlay with Apply label */}
                    <div
                      className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300 backdrop-blur-[2px]"
                      style={{ background: 'rgba(0,0,0,0.45)' }}
                    >
                      <span
                        className="text-[11px] font-bold px-4 py-2 rounded-xl"
                        style={{ background: 'linear-gradient(135deg, #7c3aed, #5b21b6)', color: 'white', boxShadow: '0 4px 15px rgba(124,58,237,0.5)' }}
                      >
                        ✓ Apply to Canvas
                      </span>
                    </div>
                  </div>

                  {/* Photographer Attribution (Unsplash Guidelines Compliant) */}
                  <div
                    className="px-3 py-2.5 flex items-center justify-between text-[10px]"
                    style={{ borderTop: '1px solid rgba(255,255,255,0.05)', color: '#a1a1aa' }}
                  >
                    <span className="truncate max-w-[100px] font-medium">📷 {item.photographer}</span>
                    <a
                      href={item.photographerLink}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={(e) => e.stopPropagation()}
                      className="flex items-center gap-1 hover:text-violet-400 transition-colors font-semibold"
                    >
                      Unsplash <ExternalLink size={10} />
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
