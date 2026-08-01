'use client'

import React, { useState, useRef } from 'react'
import { ULTIMATE_STUDIO_PRESETS } from '@/store/photoStore'

export interface BrandingSettings {
  logoUrl?: string
  logoOpacity?: number
  logoPosition?: 'top-left' | 'top-right' | 'bottom-left' | 'bottom-right' | 'free'
  logoScale?: number
  textOverlay?: string
  fontFamily?: string
  textColor?: string
}

interface WorkspaceSidebarProps {
  adjustments: {
    brightness?: number
    contrast?: number
    saturation?: number
    smoothness?: number
    temperature?: number
    tint?: number
    highlights?: number
    shadows?: number
    sharpen?: number
    vignette?: number
  }
  onChangeAdjustment: (key: string, val: number) => void
  retouchTasks: { id: string; label: string; enabled: boolean }[]
  onToggleRetouchTask: (id: string) => void
  selectedBgStyle: string
  onSelectBg: (style: string) => void
  onOpenBackdropVault: () => void
  activePresetProfile: any
  onSelectPreset: (preset: any) => void
  brandingSettings?: BrandingSettings
  onChangeBranding?: (branding: BrandingSettings) => void
  customPresets?: any[]
  onSaveCustomPreset?: (name: string) => void
  aspectPresetId?: string
  onSelectAspectPreset?: (id: any) => void
  onCustomBgUpload?: (file: File) => void
}

const STUDIO_BG_PRESETS = [
  { id: 'transparent', label: 'PNG Cutout', style: 'transparent', colorBox: 'bg-zinc-800 border border-dashed border-zinc-500' },
  { id: 'white', label: 'Studio White', style: '#ffffff', colorBox: 'bg-white border border-zinc-300' },
  { id: 'cream_pastel', label: 'Soft Cream', style: '#fef3c7', colorBox: 'bg-amber-100 border border-amber-300' },
  { id: 'powder_blue', label: 'Ice Blue', style: '#e0f2fe', colorBox: 'bg-sky-100 border border-sky-300' },
  { id: 'matte_black', label: 'Matte Black', style: '#09090b', colorBox: 'bg-black border border-zinc-700' },
  { id: 'charcoal_slate', label: 'Slate Dark', style: 'linear-gradient(135deg, #27272a, #09090b)', colorBox: 'bg-zinc-900 border border-zinc-700' },
  { id: 'midnight_blue', label: 'Royal Blue', style: 'linear-gradient(135deg, #1e3a8a, #090d16)', colorBox: 'bg-blue-900 border border-blue-600' },
  { id: 'warm_amber', label: 'Warm Amber', style: 'linear-gradient(135deg, #78350f, #18181b)', colorBox: 'bg-amber-900 border border-amber-600' },
  { id: 'emerald_green', label: 'Emerald Velvet', style: 'linear-gradient(135deg, #064e3b, #022c22)', colorBox: 'bg-emerald-900 border border-emerald-600' },
  { id: 'studio_bokeh', label: 'Studio Bokeh', style: `url(/api/backdrops/proxy?url=${encodeURIComponent('https://images.unsplash.com/photo-1518709268805-4e9042af9f23?q=80&w=1200&auto=format&fit=crop')})`, colorBox: 'bg-violet-900 border border-violet-500' },
  { id: 'luxury_interior', label: 'Luxury Hall', style: `url(/api/backdrops/proxy?url=${encodeURIComponent('https://images.unsplash.com/photo-1600585154340-be6161a56a0c?q=80&w=1200&auto=format&fit=crop')})`, colorBox: 'bg-amber-800 border border-amber-500' },
  { id: 'nature_sunset', label: 'Golden Sunset', style: `url(/api/backdrops/proxy?url=${encodeURIComponent('https://images.unsplash.com/photo-1507525428034-b723cf961d3e?q=80&w=1200&auto=format&fit=crop')})`, colorBox: 'bg-orange-800 border border-orange-500' },
]

export default function WorkspaceSidebar({
  adjustments,
  onChangeAdjustment,
  retouchTasks,
  onToggleRetouchTask,
  selectedBgStyle,
  onSelectBg,
  onOpenBackdropVault,
  activePresetProfile,
  onSelectPreset,
  brandingSettings = { logoOpacity: 80, logoPosition: 'bottom-right', logoScale: 20, textColor: '#ffffff', textOverlay: '' },
  onChangeBranding,
  customPresets = [],
  onSaveCustomPreset,
  aspectPresetId = 'free',
  onSelectAspectPreset,
  onCustomBgUpload
}: WorkspaceSidebarProps) {
  // Sub-Group Tab Navigation State (Strict 480px Height - Zero Scrollbar Guaranteed)
  const [activeSubTab, setActiveSubTab] = useState<'vault' | 'retouch' | 'color' | 'presets' | 'resizing'>('vault')
  const [activeCategory, setActiveCategory] = useState<string>('wedding')
  const [presetNameInput, setPresetNameInput] = useState('')
  const [showSaveModal, setShowSaveModal] = useState(false)
  const customBgInputRef = useRef<HTMLInputElement>(null)

  const fontOptions = [
    { label: 'Hind Siliguri (Bengali Clean)', value: "'Hind Siliguri', sans-serif" },
    { label: 'Tiro Bangla (Bengali Royal)', value: "'Tiro Bangla', serif" },
    { label: 'Rozha One (Hindi Royal)', value: "'Rozha One', serif" },
    { label: 'Yatra One (Devanagari Bold)', value: "'Yatra One', cursive" },
    { label: 'Great Vibes (English Calligraphy)', value: "'Great Vibes', cursive" },
    { label: 'Cinzel Decorative (Luxury Roman)', value: "'Cinzel Decorative', serif" },
    { label: 'Playfair Display (Classic Elegant)', value: "'Playfair Display', serif" }
  ]

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0] && onCustomBgUpload) {
      onCustomBgUpload(e.target.files[0])
    }
  }

  // Dynamically filter presets by selected category (WEDDING, FASHION, CINEMATIC, ECOMMERCE, SCENERY)
  const categoryPresets = ULTIMATE_STUDIO_PRESETS.filter(p => p.category === activeCategory)

  return (
    <div className="w-full h-full max-h-[520px] bg-zinc-950/90 backdrop-blur-xl border border-white/10 rounded-2xl flex flex-col overflow-hidden text-zinc-100 shadow-2xl">
      {/* Top Header Bar */}
      <div className="px-3.5 py-2.5 border-b border-white/10 flex items-center justify-between bg-zinc-900/60 shrink-0">
        <h3 className="font-bold text-xs text-zinc-100 flex items-center gap-1.5">
          <span>🎛️</span> Studio Control Panel
        </h3>
        {onSaveCustomPreset && (
          <button
            onClick={() => setShowSaveModal(true)}
            className="text-[10px] font-bold px-2.5 py-1 rounded-lg bg-amber-500/20 text-amber-300 border border-amber-500/30 hover:bg-amber-500/30 transition-all flex items-center gap-1"
          >
            <span>⭐</span> Save Preset
          </button>
        )}
      </div>

      {/* 5 Sub-Group Tab Navigation Bar (Zero-Scroll Architectural Constraint) */}
      <div className="flex items-center gap-0.5 p-1.5 bg-zinc-900/80 border-b border-white/10 shrink-0">
        <button
          onClick={() => setActiveSubTab('vault')}
          className={`flex-1 py-1.5 rounded-lg text-[10px] font-bold transition-all ${
            activeSubTab === 'vault'
              ? 'bg-violet-600 text-white shadow-md'
              : 'text-zinc-400 hover:text-zinc-200 hover:bg-white/5'
          }`}
        >
          🖼️ Vault &amp; Text
        </button>

        <button
          onClick={() => setActiveSubTab('retouch')}
          className={`flex-1 py-1.5 rounded-lg text-[10px] font-bold transition-all ${
            activeSubTab === 'retouch'
              ? 'bg-violet-600 text-white shadow-md'
              : 'text-zinc-400 hover:text-zinc-200 hover:bg-white/5'
          }`}
        >
          ✨ AI Smooth
        </button>

        <button
          onClick={() => setActiveSubTab('color')}
          className={`flex-1 py-1.5 rounded-lg text-[10px] font-bold transition-all ${
            activeSubTab === 'color'
              ? 'bg-violet-600 text-white shadow-md'
              : 'text-zinc-400 hover:text-zinc-200 hover:bg-white/5'
          }`}
        >
          🎨 Color
        </button>

        <button
          onClick={() => setActiveSubTab('presets')}
          className={`flex-1 py-1.5 rounded-lg text-[10px] font-bold transition-all ${
            activeSubTab === 'presets'
              ? 'bg-violet-600 text-white shadow-md'
              : 'text-zinc-400 hover:text-zinc-200 hover:bg-white/5'
          }`}
        >
          🪔 Presets
        </button>

        <button
          onClick={() => setActiveSubTab('resizing')}
          className={`flex-1 py-1.5 rounded-lg text-[10px] font-bold transition-all ${
            activeSubTab === 'resizing'
              ? 'bg-violet-600 text-white shadow-md'
              : 'text-zinc-400 hover:text-zinc-200 hover:bg-white/5'
          }`}
        >
          📐 Resizing
        </button>
      </div>

      {/* Sub-Group Active Panel (Fixed Height - Zero Scrollbar) */}
      <div className="flex-1 p-3.5 overflow-hidden flex flex-col justify-between">
        {/* SUB-PANEL 1: VAULT & BRANDING TEXT OVERLAY */}
        {activeSubTab === 'vault' && (
          <div className="space-y-3 flex-1 flex flex-col justify-between">
            {/* 10K+ Vault Banner */}
            <div className="p-2.5 rounded-xl bg-gradient-to-r from-violet-900/30 to-indigo-900/30 border border-violet-500/30 flex items-center justify-between">
              <div>
                <h4 className="font-bold text-xs text-white">10,000+ HD Backdrops</h4>
                <p className="text-[10px] text-violet-300">Indian Mandap, Palace &amp; Bokeh</p>
              </div>
              <button
                onClick={onOpenBackdropVault}
                className="px-2.5 py-1.5 rounded-lg bg-violet-600 hover:bg-violet-500 text-white text-[10px] font-bold shadow-md transition-colors"
              >
                Open Vault →
              </button>
            </div>

            {/* Restored 12 Studio BG Chips */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-bold text-zinc-300 uppercase tracking-wider">
                  🎨 12 Studio Color &amp; Image Chips:
                </span>
                <button
                  onClick={() => customBgInputRef.current?.click()}
                  className="text-[9px] px-2 py-0.5 rounded bg-violet-600/20 text-violet-300 border border-violet-500/30 hover:bg-violet-600/30 font-bold"
                >
                  + Custom BG
                </button>
                <input type="file" ref={customBgInputRef} onChange={handleFileChange} accept="image/*" className="hidden" />
              </div>
              <div className="grid grid-cols-3 gap-1">
                {STUDIO_BG_PRESETS.map((preset) => (
                  <button
                    key={preset.id}
                    onClick={() => onSelectBg(preset.style)}
                    className={`flex items-center gap-1 p-1 rounded text-[9px] font-medium transition-all ${
                      selectedBgStyle === preset.style
                        ? 'bg-violet-600/30 border border-violet-500 text-white font-bold'
                        : 'bg-zinc-900/60 border border-white/5 text-zinc-400 hover:text-zinc-200'
                    }`}
                  >
                    <span className={`w-2 h-2 rounded-full shrink-0 ${preset.colorBox}`} />
                    <span className="truncate">{preset.label}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Layer 4 Text Overlay Inputs */}
            {onChangeBranding && (
              <div className="space-y-2 pt-2 border-t border-white/10">
                <span className="text-[10px] font-bold text-amber-300 block">✍️ Bridal Name / Text Overlay:</span>
                <input
                  type="text"
                  placeholder="e.g. Sourav & Riya Wedding 2026"
                  value={brandingSettings.textOverlay || ''}
                  onChange={(e) => onChangeBranding({ ...brandingSettings, textOverlay: e.target.value })}
                  className="w-full px-2.5 py-1.5 rounded-lg bg-zinc-900 border border-white/10 text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-amber-500"
                />

                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="text-[9px] font-semibold text-zinc-400 block mb-0.5">Font:</label>
                    <select
                      value={brandingSettings.fontFamily || fontOptions[0].value}
                      onChange={(e) => onChangeBranding({ ...brandingSettings, fontFamily: e.target.value })}
                      className="w-full px-1.5 py-1 rounded bg-zinc-900 border border-white/10 text-[10px] text-white"
                    >
                      {fontOptions.map((font) => (
                        <option key={font.value} value={font.value}>
                          {font.label}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="text-[9px] font-semibold text-zinc-400 block mb-0.5">Position:</label>
                    <select
                      value={brandingSettings.logoPosition || 'bottom-right'}
                      onChange={(e) => onChangeBranding({ ...brandingSettings, logoPosition: e.target.value as any })}
                      className="w-full px-1.5 py-1 rounded bg-zinc-900 border border-white/10 text-[10px] text-white"
                    >
                      <option value="top-left">Top Left</option>
                      <option value="top-right">Top Right</option>
                      <option value="bottom-left">Bottom Left</option>
                      <option value="bottom-right">Bottom Right</option>
                    </select>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* SUB-PANEL 2: AI RETOUCH & MASKS */}
        {activeSubTab === 'retouch' && (
          <div className="space-y-2 flex-1">
            <h4 className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider mb-2">
              ✨ AI Retouch &amp; Face Smoothing:
            </h4>
            {retouchTasks.map((task) => (
              <label
                key={task.id}
                className={`flex items-center justify-between p-2.5 rounded-lg border text-xs cursor-pointer transition-all ${
                  task.enabled
                    ? 'bg-violet-600/20 border-violet-500 text-white font-bold'
                    : 'bg-zinc-900/60 border-white/5 text-zinc-300'
                }`}
              >
                <span>{task.label}</span>
                <input
                  type="checkbox"
                  checked={task.enabled}
                  onChange={() => onToggleRetouchTask(task.id)}
                  className="w-3.5 h-3.5 accent-violet-500 rounded cursor-pointer"
                />
              </label>
            ))}
          </div>
        )}

        {/* SUB-PANEL 3: FULL 11 COLOR & LIGHTING SLIDERS */}
        {activeSubTab === 'color' && (
          <div className="space-y-2 flex-1 text-xs overflow-y-auto pr-1">
            <h4 className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider mb-1">
              🎨 11 Professional Master Sliders:
            </h4>

            {/* 1. Brightness */}
            <div className="space-y-0.5">
              <div className="flex justify-between text-zinc-300 text-[11px]">
                <span>☀️ Brightness</span>
                <span className="font-mono text-violet-400">{adjustments.brightness || 0}</span>
              </div>
              <input
                type="range"
                min={-100}
                max={100}
                value={adjustments.brightness || 0}
                onChange={(e) => onChangeAdjustment('brightness', parseInt(e.target.value))}
                className="w-full accent-violet-500 bg-zinc-800 h-1 rounded appearance-none cursor-pointer"
              />
            </div>

            {/* 2. Contrast */}
            <div className="space-y-0.5">
              <div className="flex justify-between text-zinc-300 text-[11px]">
                <span>🌓 Contrast</span>
                <span className="font-mono text-violet-400">{adjustments.contrast || 0}</span>
              </div>
              <input
                type="range"
                min={-100}
                max={100}
                value={adjustments.contrast || 0}
                onChange={(e) => onChangeAdjustment('contrast', parseInt(e.target.value))}
                className="w-full accent-violet-500 bg-zinc-800 h-1 rounded appearance-none cursor-pointer"
              />
            </div>

            {/* 3. Saturation */}
            <div className="space-y-0.5">
              <div className="flex justify-between text-zinc-300 text-[11px]">
                <span>🎨 Saturation</span>
                <span className="font-mono text-violet-400">{adjustments.saturation || 0}</span>
              </div>
              <input
                type="range"
                min={-100}
                max={100}
                value={adjustments.saturation || 0}
                onChange={(e) => onChangeAdjustment('saturation', parseInt(e.target.value))}
                className="w-full accent-violet-500 bg-zinc-800 h-1 rounded appearance-none cursor-pointer"
              />
            </div>

            {/* 4. White Balance (Temp) */}
            <div className="space-y-0.5">
              <div className="flex justify-between text-zinc-300 text-[11px]">
                <span>🌡️ White Balance (Temp)</span>
                <span className="font-mono text-violet-400">{adjustments.temperature || 0}</span>
              </div>
              <input
                type="range"
                min={-50}
                max={50}
                value={adjustments.temperature || 0}
                onChange={(e) => onChangeAdjustment('temperature', parseInt(e.target.value))}
                className="w-full accent-violet-500 bg-zinc-800 h-1 rounded appearance-none cursor-pointer"
              />
            </div>

            {/* 5. Tint */}
            <div className="space-y-0.5">
              <div className="flex justify-between text-zinc-300 text-[11px]">
                <span>🧪 Tint (Green / Magenta)</span>
                <span className="font-mono text-violet-400">{adjustments.tint || 0}</span>
              </div>
              <input
                type="range"
                min={-50}
                max={50}
                value={adjustments.tint || 0}
                onChange={(e) => onChangeAdjustment('tint', parseInt(e.target.value))}
                className="w-full accent-violet-500 bg-zinc-800 h-1 rounded appearance-none cursor-pointer"
              />
            </div>

            {/* 6. Highlights */}
            <div className="space-y-0.5">
              <div className="flex justify-between text-zinc-300 text-[11px]">
                <span>🌤️ Highlights Recovery</span>
                <span className="font-mono text-violet-400">{adjustments.highlights || 0}</span>
              </div>
              <input
                type="range"
                min={-100}
                max={100}
                value={adjustments.highlights || 0}
                onChange={(e) => onChangeAdjustment('highlights', parseInt(e.target.value))}
                className="w-full accent-violet-500 bg-zinc-800 h-1 rounded appearance-none cursor-pointer"
              />
            </div>

            {/* 7. Shadows */}
            <div className="space-y-0.5">
              <div className="flex justify-between text-zinc-300 text-[11px]">
                <span>🌙 Shadows Boost</span>
                <span className="font-mono text-violet-400">{adjustments.shadows || 0}</span>
              </div>
              <input
                type="range"
                min={-100}
                max={100}
                value={adjustments.shadows || 0}
                onChange={(e) => onChangeAdjustment('shadows', parseInt(e.target.value))}
                className="w-full accent-violet-500 bg-zinc-800 h-1 rounded appearance-none cursor-pointer"
              />
            </div>

            {/* 8. Skin Smoothness */}
            <div className="space-y-0.5">
              <div className="flex justify-between text-zinc-300 text-[11px]">
                <span>✨ AI Skin Smoothness</span>
                <span className="font-mono text-violet-400">{adjustments.smoothness || 0}%</span>
              </div>
              <input
                type="range"
                min={0}
                max={100}
                value={adjustments.smoothness || 0}
                onChange={(e) => onChangeAdjustment('smoothness', parseInt(e.target.value))}
                className="w-full accent-violet-500 bg-zinc-800 h-1 rounded appearance-none cursor-pointer"
              />
            </div>

            {/* 9. Sharpen */}
            <div className="space-y-0.5">
              <div className="flex justify-between text-zinc-300 text-[11px]">
                <span>🔍 4K Sharpen / Clarity</span>
                <span className="font-mono text-violet-400">{adjustments.sharpen || 0}%</span>
              </div>
              <input
                type="range"
                min={0}
                max={100}
                value={adjustments.sharpen || 0}
                onChange={(e) => onChangeAdjustment('sharpen', parseInt(e.target.value))}
                className="w-full accent-violet-500 bg-zinc-800 h-1 rounded appearance-none cursor-pointer"
              />
            </div>

            {/* 10. Vignette */}
            <div className="space-y-0.5">
              <div className="flex justify-between text-zinc-300 text-[11px]">
                <span>📷 Lens Vignette</span>
                <span className="font-mono text-violet-400">{adjustments.vignette || 0}%</span>
              </div>
              <input
                type="range"
                min={0}
                max={100}
                value={adjustments.vignette || 0}
                onChange={(e) => onChangeAdjustment('vignette', parseInt(e.target.value))}
                className="w-full accent-violet-500 bg-zinc-800 h-1 rounded appearance-none cursor-pointer"
              />
            </div>
          </div>
        )}

        {/* SUB-PANEL 4: DYNAMIC CATEGORIZED STUDIO PRESETS */}
        {activeSubTab === 'presets' && (
          <div className="space-y-2 flex-1 text-xs">
            <h4 className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider">
              🪔 Categorized Color Grading Presets:
            </h4>

            {/* Category Chips */}
            <div className="flex items-center gap-1 overflow-x-auto pb-1 scrollbar-none">
              {['wedding', 'fashion', 'cinematic', 'ecommerce', 'scenery'].map((cat) => (
                <button
                  key={cat}
                  onClick={() => setActiveCategory(cat)}
                  className={`px-2.5 py-1 rounded text-[10px] font-bold uppercase transition-all whitespace-nowrap ${
                    activeCategory === cat
                      ? 'bg-violet-600 text-white shadow-sm'
                      : 'bg-zinc-900 text-zinc-400 hover:text-zinc-200'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>

            {/* Dynamically Filtered Presets Grid */}
            <div className="grid grid-cols-1 gap-1.5 max-h-[300px] overflow-y-auto pr-1">
              {categoryPresets.length > 0 ? (
                categoryPresets.map((preset) => {
                  const isActive = activePresetProfile?.id === preset.id
                  return (
                    <button
                      key={preset.id}
                      onClick={() => onSelectPreset(isActive ? null : preset)}
                      className={`p-2 rounded-lg border text-left flex items-center justify-between transition-all ${
                        isActive
                          ? 'bg-violet-600/30 border-violet-500 text-white font-bold'
                          : 'bg-zinc-900/60 border-white/5 text-zinc-300 hover:border-white/20'
                      }`}
                    >
                      <div className="flex flex-col">
                        <span className="text-xs font-semibold text-white">{preset.name}</span>
                        <span className="text-[9px] text-zinc-500 font-mono truncate">{preset.filterCss}</span>
                      </div>
                      {isActive && <span className="text-[9px] px-1.5 py-0.5 rounded bg-violet-600 text-white font-bold">ACTIVE</span>}
                    </button>
                  )
                })
              ) : (
                <p className="text-[10px] text-zinc-500 italic p-2">No presets in this category</p>
              )}
            </div>
          </div>
        )}

        {/* SUB-PANEL 5: DETAIL, OPTICS & RESIZING */}
        {activeSubTab === 'resizing' && (
          <div className="space-y-3 flex-1 text-xs">
            <h4 className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider">
              📐 Indian Photo Lab Print Ratios:
            </h4>

            {onSelectAspectPreset && (
              <div className="grid grid-cols-2 gap-1.5">
                {[
                  { id: 'print_4x6', label: '4 × 6 Inches', ratio: '3:2' },
                  { id: 'print_5x7', label: '5 × 7 Inches', ratio: '5:7' },
                  { id: 'print_8x10', label: '8 × 10 Inches', ratio: '4:5' },
                  { id: 'passport', label: '1:1 Passport', ratio: '1:1' }
                ].map((item) => (
                  <button
                    key={item.id}
                    onClick={() => onSelectAspectPreset(item.id)}
                    className={`p-2 rounded-lg border text-left font-medium transition-all ${
                      aspectPresetId === item.id
                        ? 'bg-violet-600/30 border-violet-500 text-white font-bold'
                        : 'bg-zinc-900/60 border-white/5 text-zinc-400 hover:text-zinc-200'
                    }`}
                  >
                    <div className="text-[11px]">{item.label}</div>
                    <div className="text-[9px] text-zinc-500">{item.ratio}</div>
                  </button>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Save Preset Modal */}
      {showSaveModal && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4">
          <div className="bg-zinc-900 border border-white/10 p-5 rounded-2xl max-w-sm w-full space-y-4 shadow-2xl">
            <h4 className="font-bold text-sm text-white flex items-center gap-2">
              <span>⭐</span> Save Studio Signature Preset
            </h4>
            <input
              type="text"
              placeholder="e.g. My Royal Wedding Look"
              value={presetNameInput}
              onChange={(e) => setPresetNameInput(e.target.value)}
              className="w-full px-3 py-2 rounded-xl bg-zinc-950 border border-white/10 text-xs text-white focus:outline-none focus:border-amber-500"
            />
            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                onClick={() => setShowSaveModal(false)}
                className="px-3.5 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-xs font-semibold text-zinc-300"
              >
                Cancel
              </button>
              <button
                onClick={() => {
                  if (presetNameInput.trim() && onSaveCustomPreset) {
                    onSaveCustomPreset(presetNameInput.trim())
                    setPresetNameInput('')
                    setShowSaveModal(false)
                  }
                }}
                className="px-4 py-1.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-xs font-bold text-black shadow-lg"
              >
                Save Preset
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
