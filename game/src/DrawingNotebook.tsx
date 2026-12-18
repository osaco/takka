import { useEffect, useState } from 'react'
import { playSfx } from './audio-director'
import { SHOP_ITEMS } from './gems-store'
import type { EconomyState } from './gems-store'
import type { Settings } from './store'

type ColoringPage = {
  id: string
  title: string
  free?: boolean
}

const COLORING_PAGES: ColoringPage[] = [
  { id: 'draw-starter-lantern', title: 'فانوس الوادي (مجانية)', free: true },
  { id: 'draw-mowja-bridge', title: 'لوحة جسر البلّور' },
  { id: 'draw-nuqta-library', title: 'لوحة مكتبة الفوانيس' },
  { id: 'draw-addoud-garden', title: 'لوحة بستان السحاب' },
  { id: 'draw-coastal-lighthouse', title: 'لوحة منارة الساحل' },
]

function storageKey(profileId: string) {
  return `takka:coloring:v1:${profileId}`
}

function loadColorMap(profileId: string): Record<string, Record<string, string>> {
  try {
    const raw = localStorage.getItem(storageKey(profileId))
    if (!raw) return {}
    const parsed = JSON.parse(raw)
    return parsed && typeof parsed === 'object' ? parsed : {}
  } catch {
    return {}
  }
}

function saveColorMap(profileId: string, map: Record<string, Record<string, string>>) {
  try {
    localStorage.setItem(storageKey(profileId), JSON.stringify(map))
  } catch {
    // ignore quota errors gracefully
  }
}

export function DrawingNotebook({
  profileId,
  economy,
  settings,
  onOpenShop,
}: {
  profileId: string
  economy: EconomyState
  settings: Settings
  onOpenShop?: () => void
}) {
  const palettes = SHOP_ITEMS.filter(i => i.category === 'palette' && economy.owned.includes(i.id))
  const defaultPaletteId =
    economy.equipped.palette && palettes.some(p => p.id === economy.equipped.palette)
      ? economy.equipped.palette
      : (palettes[0]?.id ?? 'palette-classic')

  const [paletteId, setPaletteId] = useState(defaultPaletteId)
  const activePalette = palettes.find(p => p.id === paletteId) ?? palettes[0]
  const swatches = activePalette?.colors ?? ['#f59e0b', '#10b981', '#3b82f6', '#ef4444', '#8b5cf6']

  const [selectedColor, setSelectedColor] = useState(swatches[0])
  const [pageId, setPageId] = useState<string>('draw-starter-lantern')
  const [fillsByPage, setFillsByPage] = useState<Record<string, Record<string, string>>>(() => loadColorMap(profileId))

  useEffect(() => {
    setFillsByPage(loadColorMap(profileId))
  }, [profileId])

  useEffect(() => {
    if (!swatches.includes(selectedColor)) setSelectedColor(swatches[0])
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [paletteId])

  const pageFills = fillsByPage[pageId] ?? {}
  const fillFor = (region: string, fallback = '#f8f4ea') => pageFills[region] ?? fallback

  function paint(region: string) {
    playSfx('tap', settings)
    setFillsByPage(prev => {
      const next = {
        ...prev,
        [pageId]: { ...(prev[pageId] ?? {}), [region]: selectedColor },
      }
      saveColorMap(profileId, next)
      return next
    })
  }

  function resetPage() {
    playSfx('tap', settings)
    setFillsByPage(prev => {
      const next = { ...prev, [pageId]: {} }
      saveColorMap(profileId, next)
      return next
    })
  }

  const activePage = COLORING_PAGES.find(p => p.id === pageId) ?? COLORING_PAGES[0]
  const isPageUnlocked = Boolean(activePage.free || economy.owned.includes(activePage.id))

  return (
    <div className="modeCard drawingCard" dir="rtl">
      <div className="modeHead">
        <div>
          <small>دفتر التلوين التفاعلي · أوفلاين بالكامل</small>
          <h3>{activePage.title}</h3>
        </div>
        <div className="drawingHeadActions">
          {isPageUnlocked && (
            <button type="button" className="modeBtn modeBtn--ghost" onClick={resetPage}>
              مسح التلوين
            </button>
          )}
          {onOpenShop && (
            <button type="button" className="modeBtn" onClick={onOpenShop}>
              ألوان وصفحات جديدة
            </button>
          )}
        </div>
      </div>

      {/* Page Selector */}
      <div className="drawingPages" role="group" aria-label="اختر صفحة التلوين">
        {COLORING_PAGES.map(pg => {
          const unlocked = Boolean(pg.free || economy.owned.includes(pg.id))
          return (
            <button
              key={pg.id}
              type="button"
              className={'drawingPageBtn' + (pageId === pg.id ? ' is-active' : '') + (!unlocked ? ' is-locked' : '')}
              onClick={() => {
                playSfx('tap', settings)
                setPageId(pg.id)
              }}
            >
              {unlocked ? '🎨 ' : '🔒 '}
              {pg.title}
            </button>
          )
        })}
      </div>

      {/* Palette Selector & Swatches */}
      <div className="drawingPaletteRow">
        {palettes.length > 1 && (
          <div className="drawingPaletteTabs">
            {palettes.map(p => (
              <button
                key={p.id}
                type="button"
                className={'drawingPalBtn' + (paletteId === p.id ? ' is-active' : '')}
                onClick={() => {
                  playSfx('tap', settings)
                  setPaletteId(p.id)
                }}
              >
                {p.name}
              </button>
            ))}
          </div>
        )}
        <div className="drawingSwatches" role="group" aria-label="اختر لونًا للتلوين">
          {[...swatches, '#ffffff', '#2d3748'].map(c => (
            <button
              key={c}
              type="button"
              aria-label={`لون ${c}`}
              aria-pressed={selectedColor === c}
              className={'drawingSwatch' + (selectedColor === c ? ' is-selected' : '')}
              style={{ background: c }}
              onClick={() => {
                playSfx('tap', settings)
                setSelectedColor(c)
              }}
            />
          ))}
        </div>
      </div>

      {/* Interactive Tap-to-Color SVG Canvas */}
      {!isPageUnlocked ? (
        <div className="drawingLockedBox">
          <p>هذه اللوحة الجميلة متوفرة في قسم «صفحات رسم» داخل متجر تِكّة!</p>
          {onOpenShop && (
            <button type="button" className="modeBtn" onClick={onOpenShop}>
              افتح المتجر لفتح اللوحة
            </button>
          )}
        </div>
      ) : (
        <div className="drawingCanvasWrap">
          <p className="drawingHint">اضغط على أي جزء من اللوحة لتلوينه باللون المختار:</p>
          <svg
            viewBox="0 0 360 220"
            className="drawingSvg"
            role="img"
            aria-label={`لوحة تلوين ${activePage.title}`}
          >
            {/* Common Sky & Sun/Moon */}
            <rect
              x="0" y="0" width="360" height="145"
              fill={fillFor('sky', '#eef6ff')}
              stroke="#2d3748" strokeWidth="2"
              onClick={() => paint('sky')}
            />
            <circle
              cx="295" cy="46" r="24"
              fill={fillFor('sun', '#fff9db')}
              stroke="#2d3748" strokeWidth="2.5"
              onClick={() => paint('sun')}
            />

            {/* Scene 1: Starter Valley Lantern */}
            {pageId === 'draw-starter-lantern' && (
              <>
                <path d="M0 145 Q180 120 360 145 V220 H0 Z" fill={fillFor('ground', '#e8f5e9')} stroke="#2d3748" strokeWidth="2.5" onClick={() => paint('ground')} />
                <path d="M150 56 H210 L226 86 V152 L202 178 H158 L134 152 V86 Z" fill={fillFor('lantern-body', '#fff5e4')} stroke="#2d3748" strokeWidth="3" onClick={() => paint('lantern-body')} />
                <rect x="156" y="92" width="48" height="54" rx="10" fill={fillFor('lantern-glass', '#fffbe6')} stroke="#2d3748" strokeWidth="2.5" onClick={() => paint('lantern-glass')} />
                <path d="M162 56 Q180 28 198 56 Z" fill={fillFor('lantern-top', '#f8f4ea')} stroke="#2d3748" strokeWidth="2.5" onClick={() => paint('lantern-top')} />
                <polygon points="75,65 81,79 96,81 84,90 88,105 75,97 62,105 66,90 54,81 69,79" fill={fillFor('star-1', '#fff')} stroke="#2d3748" strokeWidth="2" onClick={() => paint('star-1')} />
              </>
            )}

            {/* Scene 2: Mowja Crystal Bridge */}
            {pageId === 'draw-mowja-bridge' && (
              <>
                <rect x="0" y="145" width="360" height="75" fill={fillFor('river', '#e0f2fe')} stroke="#2d3748" strokeWidth="2" onClick={() => paint('river')} />
                <path d="M30 165 Q180 70 330 165 L330 185 Q180 96 30 185 Z" fill={fillFor('bridge', '#fff')} stroke="#2d3748" strokeWidth="3" onClick={() => paint('bridge')} />
                <ellipse cx="180" cy="116" rx="34" ry="22" fill={fillFor('shell', '#fff5e4')} stroke="#2d3748" strokeWidth="2.5" onClick={() => paint('shell')} />
                <circle cx="218" cy="108" r="14" fill={fillFor('head', '#e8f5e9')} stroke="#2d3748" strokeWidth="2.5" onClick={() => paint('head')} />
              </>
            )}

            {/* Scene 3: Nuqta Library */}
            {pageId === 'draw-nuqta-library' && (
              <>
                <rect x="0" y="145" width="360" height="75" fill={fillFor('floor', '#f5ebe0')} stroke="#2d3748" strokeWidth="2" onClick={() => paint('floor')} />
                <rect x="46" y="70" width="110" height="108" rx="8" fill={fillFor('shelf', '#fff')} stroke="#2d3748" strokeWidth="2.5" onClick={() => paint('shelf')} />
                <rect x="60" y="84" width="22" height="36" fill={fillFor('book-1', '#fff5f5')} stroke="#2d3748" strokeWidth="2" onClick={() => paint('book-1')} />
                <rect x="88" y="84" width="22" height="36" fill={fillFor('book-2', '#f0f9ff')} stroke="#2d3748" strokeWidth="2" onClick={() => paint('book-2')} />
                <rect x="116" y="84" width="22" height="36" fill={fillFor('book-3', '#f0fdf4')} stroke="#2d3748" strokeWidth="2" onClick={() => paint('book-3')} />
                <path d="M230 92 Q200 135 208 168 Q230 185 256 168 Q262 135 230 92 Z" fill={fillFor('nuqta', '#f3e8ff')} stroke="#2d3748" strokeWidth="2.5" onClick={() => paint('nuqta')} />
              </>
            )}

            {/* Scene 4: Addoud Olive Garden */}
            {pageId === 'draw-addoud-garden' && (
              <>
                <path d="M0 150 Q120 120 240 150 T360 145 V220 H0 Z" fill={fillFor('hill', '#ecfdf5')} stroke="#2d3748" strokeWidth="2.5" onClick={() => paint('hill')} />
                <rect x="92" y="110" width="24" height="65" rx="6" fill={fillFor('trunk', '#f5ebe0')} stroke="#2d3748" strokeWidth="2.5" onClick={() => paint('trunk')} />
                <circle cx="104" cy="86" r="38" fill={fillFor('canopy', '#f0fdf4')} stroke="#2d3748" strokeWidth="2.5" onClick={() => paint('canopy')} />
                <rect x="210" y="106" width="54" height="52" rx="14" fill={fillFor('addoud', '#fffbeb')} stroke="#2d3748" strokeWidth="2.5" onClick={() => paint('addoud')} />
                <rect x="220" y="118" width="34" height="22" rx="6" fill={fillFor('screen', '#e0f2fe')} stroke="#2d3748" strokeWidth="2" onClick={() => paint('screen')} />
              </>
            )}

            {/* Scene 5: Coastal Lighthouse */}
            {pageId === 'draw-coastal-lighthouse' && (
              <>
                <path d="M0 152 Q90 136 180 152 T360 152 V220 H0 Z" fill={fillFor('sea', '#e0f2fe')} stroke="#2d3748" strokeWidth="2.5" onClick={() => paint('sea')} />
                <polygon points="150,175 164,66 196,66 210,175" fill={fillFor('tower', '#fff')} stroke="#2d3748" strokeWidth="2.5" onClick={() => paint('tower')} />
                <rect x="160" y="42" width="40" height="24" rx="4" fill={fillFor('lamp', '#fef9c3')} stroke="#2d3748" strokeWidth="2.5" onClick={() => paint('lamp')} />
                <polygon points="156,42 180,22 204,42" fill={fillFor('roof', '#fee2e2')} stroke="#2d3748" strokeWidth="2.5" onClick={() => paint('roof')} />
                <path d="M55 162 L95 162 L87 176 L63 176 Z" fill={fillFor('boat', '#fff5e4')} stroke="#2d3748" strokeWidth="2.2" onClick={() => paint('boat')} />
                <polygon points="75,130 75,160 95,156" fill={fillFor('sail', '#fff')} stroke="#2d3748" strokeWidth="2" onClick={() => paint('sail')} />
              </>
            )}
          </svg>
        </div>
      )}
    </div>
  )
}
