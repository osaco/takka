import { useEffect, useState } from 'react'
import { playCompanionVoice, playSfx } from './audio-director'
import { Character } from './Character'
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
  { id: 'draw-olive-harvest', title: 'موسم قطاف الزيتون (مجانية)', free: true },
  { id: 'draw-souq-arch', title: 'قوس السوق القديم (مجانية)', free: true },
  { id: 'draw-orange-fountain', title: 'نافورة بيارة البرتقال (مجانية)', free: true },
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
  const [aamerCheering, setAamerCheering] = useState(false)
  const [celebratedPages, setCelebratedPages] = useState<Record<string, boolean>>({})

  useEffect(() => {
    setFillsByPage(loadColorMap(profileId))
  }, [profileId])

  useEffect(() => {
    if (!swatches.includes(selectedColor)) setSelectedColor(swatches[0])
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [paletteId])

  useEffect(() => {
    if (!aamerCheering) return
    const timer = window.setTimeout(() => setAamerCheering(false), 1800)
    return () => window.clearTimeout(timer)
  }, [aamerCheering])

  const pageFills = fillsByPage[pageId] ?? {}
  const fillFor = (region: string, fallback = '#f8f4ea') => pageFills[region] ?? fallback

  function greetAamer() {
    setAamerCheering(true)
    playCompanionVoice('aamer', 'hi', settings)
  }

  function paint(region: string) {
    playSfx('tap', settings)
    const prevPageMap = fillsByPage[pageId] ?? {}
    const nextPageMap = { ...prevPageMap, [region]: selectedColor }
    const next = { ...fillsByPage, [pageId]: nextPageMap }
    setFillsByPage(next)
    saveColorMap(profileId, next)
    if (!celebratedPages[pageId] && Object.keys(nextPageMap).length >= 5) {
      setCelebratedPages(prev => ({ ...prev, [pageId]: true }))
      setAamerCheering(true)
      playCompanionVoice('aamer', 'win', settings)
    }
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
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
          <button
            type="button"
            onClick={greetAamer}
            aria-label="تحية عامر الفنان"
            title="اضغط لسماع عامر"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
              padding: '4px 10px 4px 12px',
              borderRadius: '999px',
              border: '1.5px solid rgba(217, 161, 91, 0.55)',
              background: 'rgba(255, 248, 232, 0.92)',
              cursor: 'pointer',
              color: '#3f2e1d',
              fontWeight: 700,
              fontSize: '0.82rem',
            }}
          >
            <span style={{ width: '42px', height: '38px', display: 'inline-flex', flexShrink: 0 }}>
              <Character hero="aamer" pose={aamerCheering ? 'celebrating' : 'happy'} talking={aamerCheering} />
            </span>
            <span>{aamerCheering ? 'أبدعت بالألوان!' : 'عامر · لوّن بذوقك'}</span>
          </button>
          <div>
            <small>دفتر التلوين التفاعلي · 8 لوحات أوفلاين</small>
            <h3>{activePage.title}</h3>
          </div>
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

            {/* Scene 2 (Free): Olive Harvest Terraces */}
            {pageId === 'draw-olive-harvest' && (
              <>
                <path d="M0 140 Q120 118 240 138 T360 134 V220 H0 Z" fill={fillFor('terrace-back', '#ecfdf5')} stroke="#2d3748" strokeWidth="2.5" onClick={() => paint('terrace-back')} />
                <path d="M0 168 Q180 146 360 170 V220 H0 Z" fill={fillFor('terrace-front', '#f5ebe0')} stroke="#2d3748" strokeWidth="2.5" onClick={() => paint('terrace-front')} />
                <path d="M108 170 Q114 134 106 112 L128 112 Q122 136 130 170 Z" fill={fillFor('olive-trunk', '#ede0d4')} stroke="#2d3748" strokeWidth="2.5" onClick={() => paint('olive-trunk')} />
                <ellipse cx="118" cy="86" rx="54" ry="36" fill={fillFor('olive-canopy', '#f0fdf4')} stroke="#2d3748" strokeWidth="2.5" onClick={() => paint('olive-canopy')} />
                <path d="M214 148 H274 L264 186 H224 Z" fill={fillFor('basket', '#fff5e4')} stroke="#2d3748" strokeWidth="2.5" onClick={() => paint('basket')} />
                <circle cx="232" cy="144" r="7" fill={fillFor('olive-1', '#e8f5e9')} stroke="#2d3748" strokeWidth="2" onClick={() => paint('olive-1')} />
                <circle cx="246" cy="140" r="7" fill={fillFor('olive-2', '#e8f5e9')} stroke="#2d3748" strokeWidth="2" onClick={() => paint('olive-2')} />
                <circle cx="258" cy="145" r="7" fill={fillFor('olive-3', '#e8f5e9')} stroke="#2d3748" strokeWidth="2" onClick={() => paint('olive-3')} />
              </>
            )}

            {/* Scene 3 (Free): Old Souq Stone Arch */}
            {pageId === 'draw-souq-arch' && (
              <>
                <rect x="0" y="156" width="360" height="64" fill={fillFor('cobbles', '#f5ebe0')} stroke="#2d3748" strokeWidth="2" onClick={() => paint('cobbles')} />
                <rect x="44" y="42" width="272" height="122" rx="6" fill={fillFor('stone-wall', '#fff8eb')} stroke="#2d3748" strokeWidth="2.5" onClick={() => paint('stone-wall')} />
                <path d="M124 164 V104 Q180 56 236 104 V164 Z" fill={fillFor('arch-opening', '#e0f2fe')} stroke="#2d3748" strokeWidth="3" onClick={() => paint('arch-opening')} />
                <path d="M164 84 H196 L202 104 L180 116 L158 104 Z" fill={fillFor('souq-lantern', '#fffbe6')} stroke="#2d3748" strokeWidth="2.2" onClick={() => paint('souq-lantern')} />
                <rect x="64" y="122" width="44" height="42" rx="4" fill={fillFor('stall-left', '#fee2e2')} stroke="#2d3748" strokeWidth="2.2" onClick={() => paint('stall-left')} />
                <rect x="252" y="122" width="44" height="42" rx="4" fill={fillFor('stall-right', '#fef3c7')} stroke="#2d3748" strokeWidth="2.2" onClick={() => paint('stall-right')} />
              </>
            )}

            {/* Scene 4 (Free): Orange Grove Fountain */}
            {pageId === 'draw-orange-fountain' && (
              <>
                <rect x="0" y="148" width="360" height="72" fill={fillFor('courtyard', '#f5ebe0')} stroke="#2d3748" strokeWidth="2" onClick={() => paint('courtyard')} />
                <path d="M108 164 H252 L240 192 H120 Z" fill={fillFor('basin', '#fff8eb')} stroke="#2d3748" strokeWidth="2.5" onClick={() => paint('basin')} />
                <ellipse cx="180" cy="164" rx="64" ry="12" fill={fillFor('water', '#e0f2fe')} stroke="#2d3748" strokeWidth="2.2" onClick={() => paint('water')} />
                <rect x="168" y="116" width="24" height="46" rx="6" fill={fillFor('pillar', '#fff')} stroke="#2d3748" strokeWidth="2.2" onClick={() => paint('pillar')} />
                <path d="M148 116 Q180 86 212 116 Z" fill={fillFor('splash', '#e0f2fe')} stroke="#2d3748" strokeWidth="2.2" onClick={() => paint('splash')} />
                <circle cx="66" cy="108" r="32" fill={fillFor('orange-tree-left', '#ecfdf5')} stroke="#2d3748" strokeWidth="2.2" onClick={() => paint('orange-tree-left')} />
                <circle cx="62" cy="104" r="7" fill={fillFor('orange-1', '#ffedd5')} stroke="#2d3748" strokeWidth="1.8" onClick={() => paint('orange-1')} />
                <circle cx="294" cy="108" r="32" fill={fillFor('orange-tree-right', '#ecfdf5')} stroke="#2d3748" strokeWidth="2.2" onClick={() => paint('orange-tree-right')} />
                <circle cx="296" cy="106" r="7" fill={fillFor('orange-2', '#ffedd5')} stroke="#2d3748" strokeWidth="1.8" onClick={() => paint('orange-2')} />
              </>
            )}

            {/* Scene 5: Mowja Crystal Bridge */}
            {pageId === 'draw-mowja-bridge' && (
              <>
                <rect x="0" y="145" width="360" height="75" fill={fillFor('river', '#e0f2fe')} stroke="#2d3748" strokeWidth="2" onClick={() => paint('river')} />
                <path d="M30 165 Q180 70 330 165 L330 185 Q180 96 30 185 Z" fill={fillFor('bridge', '#fff')} stroke="#2d3748" strokeWidth="3" onClick={() => paint('bridge')} />
                <ellipse cx="180" cy="116" rx="34" ry="22" fill={fillFor('shell', '#fff5e4')} stroke="#2d3748" strokeWidth="2.5" onClick={() => paint('shell')} />
                <circle cx="218" cy="108" r="14" fill={fillFor('head', '#e8f5e9')} stroke="#2d3748" strokeWidth="2.5" onClick={() => paint('head')} />
              </>
            )}

            {/* Scene 6: Nuqta Library */}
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

            {/* Scene 7: Addoud Olive Garden */}
            {pageId === 'draw-addoud-garden' && (
              <>
                <path d="M0 150 Q120 120 240 150 T360 145 V220 H0 Z" fill={fillFor('hill', '#ecfdf5')} stroke="#2d3748" strokeWidth="2.5" onClick={() => paint('hill')} />
                <rect x="92" y="110" width="24" height="65" rx="6" fill={fillFor('trunk', '#f5ebe0')} stroke="#2d3748" strokeWidth="2.5" onClick={() => paint('trunk')} />
                <circle cx="104" cy="86" r="38" fill={fillFor('canopy', '#f0fdf4')} stroke="#2d3748" strokeWidth="2.5" onClick={() => paint('canopy')} />
                <rect x="210" y="106" width="54" height="52" rx="14" fill={fillFor('addoud', '#fffbeb')} stroke="#2d3748" strokeWidth="2.5" onClick={() => paint('addoud')} />
                <rect x="220" y="118" width="34" height="22" rx="6" fill={fillFor('screen', '#e0f2fe')} stroke="#2d3748" strokeWidth="2" onClick={() => paint('screen')} />
              </>
            )}

            {/* Scene 8: Coastal Lighthouse */}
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
