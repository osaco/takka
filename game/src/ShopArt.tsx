/**
 * Custom illustrated SVG artwork for Takka Shop items, achievements, hearts,
 * gems, 6-tier XP crests (every 5 levels up to 30), and play-mode icons — zero raw emojis!
 */
import { badgeTierForLevel } from './gems-store'
import type { RankBadgeTier } from './gems-store'

const iconUrl = (name: string) => `${import.meta.env.BASE_URL}icons/${name}.png`
const chestUrl = (name: string) => `${import.meta.env.BASE_URL}chests/${name}.png`

const SHOP_PNG_ITEMS: Readonly<Record<string, string>> = {
  'explorer-hat': 'explorer-hat',
  'golden-scarf': 'golden-scarf',
  'star-crown': 'crown',
  'lighthouse-cape': 'lighthouse-cape',
  'light-bird': 'light-bird',
  'crystal-butterfly': 'crystal-butterfly',
  'valley-cat': 'valley-cat',
  'wisdom-owl': 'wisdom-owl',
  'extra-heart': 'extra-heart',
  'xp-boost': 'xp-boost',
  'streak-shield': 'streak-shield',
  'sparks-gold': 'sparks-gold',
  'sparks-olive': 'sparks-olive',
  'sparks-bubbles': 'sparks-bubbles',
  'sparks-aurora': 'sparks-aurora',
  'theme-sunset': 'theme-sunset',
  'theme-starlight': 'theme-starlight',
  'theme-orchard': 'theme-orchard',
  'theme-royal': 'theme-royal',
  'palette-classic': 'palette-classic',
  'palette-olive-grove': 'palette-olive-grove',
  'palette-sea-breeze': 'palette-sea-breeze',
  'palette-aurora-gold': 'palette-aurora-gold',
  'decor-lantern-garland': 'decor-lantern-garland',
  'decor-olive-wreath': 'decor-olive-wreath',
  'decor-crystal-chime': 'decor-crystal-chime',
  'decor-golden-arch': 'decor-golden-arch',
  'draw-mowja-bridge': 'draw-mowja-bridge',
  'draw-nuqta-library': 'draw-nuqta-library',
  'draw-addoud-garden': 'draw-addoud-garden',
  'draw-coastal-lighthouse': 'draw-coastal-lighthouse',
  'food-taboon': 'food-taboon',
  'food-lettuce': 'food-lettuce',
  'food-olives': 'food-olives',
  'food-dates': 'food-dates',
  'food-watermelon': 'food-watermelon',
  'food-orange': 'food-orange',
  'food-figs': 'food-figs',
  'food-falafel': 'food-falafel',
  'food-zaatar': 'food-zaatar',
  'food-sardine': 'food-sardine',
  'food-maamoul': 'food-maamoul',
  'room-rug': 'room-rug',
  'room-lantern': 'room-lantern',
  'room-olive-plant': 'room-olive-plant',
  'room-cushion': 'room-cushion',
  'room-bookshelf': 'room-bookshelf',
  'room-clock': 'room-clock',
  'room-sea-window': 'room-sea-window',
  'room-painting': 'room-painting',
  'room-tea-tray': 'room-tea-tray',
  'room-hammock': 'room-hammock',
  'room-star-mobile': 'room-star-mobile',
  'room-kitchen-table': 'room-kitchen-table',
  'room-cozy-bed': 'room-cozy-bed',
  'room-bubble-tub': 'room-bubble-tub',
  'room-velvet-sofa': 'room-velvet-sofa',
  'room-golden-chandelier': 'room-golden-chandelier',
}

function PngIcon({ name, size = 24, className = '', style }: { name: string; size?: number; className?: string; style?: React.CSSProperties }) {
  return (
    <img
      src={iconUrl(name)}
      alt=""
      width={size}
      height={size}
      draggable={false}
      decoding="async"
      aria-hidden="true"
      className={`tk-png-icon ${className}`.trim()}
      style={{ width: size, height: size, objectFit: 'contain', display: 'block', flexShrink: 0, ...style }}
    />
  )
}

export function StarBadgeIcon({ size = 20 }: { size?: number }) {
  return <PngIcon name="star" size={size} />
}

export function CrownIcon({ size = 24 }: { size?: number }) {
  return <PngIcon name="crown" size={size} />
}

export function ShopBoothIcon({ size = 28 }: { size?: number }) {
  return <PngIcon name="shop-booth" size={size} />
}

export function QuestsScrollIcon({ size = 24 }: { size?: number }) {
  return <PngIcon name="quests-scroll" size={size} />
}

export function TrophyIcon({ size = 24 }: { size?: number }) {
  return <PngIcon name="trophy" size={size} />
}

export function LanternBadgeIcon({ size = 24 }: { size?: number }) {
  return <PngIcon name="lantern" size={size} />
}

export function MiniChestIcon({ size = 24 }: { size?: number }) {
  return <PngIcon name="chest-mini" size={size} />
}

export function ChestArt({
  state = 'closed',
  variant = 'daily',
  size = 180,
  className = '',
}: {
  state?: 'closed' | 'open'
  variant?: 'daily' | 'weekly'
  size?: number
  className?: string
}) {
  const file = state === 'open' ? 'chest-open' : variant === 'weekly' ? 'chest-weekly' : 'chest-closed'
  return (
    <img
      src={chestUrl(file)}
      alt=""
      width={size}
      height={size}
      draggable={false}
      decoding="async"
      aria-hidden="true"
      className={`tk-chest-img ${className}`.trim()}
      style={{ width: size, height: size, objectFit: 'contain', display: 'block' }}
    />
  )
}

export function GemIcon({ size = 18 }: { size?: number }) {
  return <PngIcon name="gem" size={size} />
}

export function GoldCoinIcon({ size = 18 }: { size?: number }) {
  return <PngIcon name="gold-coin" size={size} />
}

export function HeartIcon({ filled = true, size = 22 }: { filled?: boolean; size?: number }) {
  return (
    <PngIcon
      name="heart"
      size={size}
      style={{
        opacity: filled ? 1 : 0.34,
        filter: filled ? 'none' : 'grayscale(1) brightness(1.05)',
        transition: 'opacity 0.2s ease, filter 0.2s ease, transform 0.2s ease',
      }}
    />
  )
}

const TIER_FILTERS: Record<RankBadgeTier, { filter: string; text: string; stroke: string }> = {
  seedling: { filter: 'hue-rotate(-85deg) saturate(0.95)', text: '#ffffff', stroke: '#5a3412' },
  lantern: { filter: 'hue-rotate(38deg) saturate(1.1)', text: '#ffffff', stroke: '#0c3b3d' },
  crystal: { filter: 'hue-rotate(85deg) saturate(1.12)', text: '#ffffff', stroke: '#102a5c' },
  orchard: { filter: 'none', text: '#ffffff', stroke: '#154217' },
  star: { filter: 'hue-rotate(155deg) saturate(1.15)', text: '#ffffff', stroke: '#35145e' },
  legend: { filter: 'hue-rotate(-62deg) saturate(1.25) brightness(1.06)', text: '#fff8d4', stroke: '#693400' },
}

export function XpShieldIcon({ level, size = 38 }: { level: number; size?: number }) {
  const tier = badgeTierForLevel(level)
  const pal = TIER_FILTERS[tier]
  const label = level.toLocaleString('ar-EG')
  const fontSize = Math.round(size * (level >= 10 ? 0.34 : 0.4))
  return (
    <span
      aria-hidden="true"
      style={{
        position: 'relative',
        display: 'inline-grid',
        placeItems: 'center',
        width: size,
        height: size,
        flexShrink: 0,
      }}
    >
      <PngIcon name="xp-shield" size={size} style={{ filter: pal.filter }} />
      <span
        style={{
          position: 'absolute',
          inset: 0,
          display: 'grid',
          placeItems: 'center',
          paddingTop: Math.round(size * 0.02),
          fontSize,
          lineHeight: 1,
          fontWeight: 900,
          color: pal.text,
          textShadow: `0 2px 0 ${pal.stroke}, 0 -1px 0 ${pal.stroke}, 1px 0 0 ${pal.stroke}, -1px 0 0 ${pal.stroke}`,
          pointerEvents: 'none',
        }}
      >
        {label}
      </span>
    </span>
  )
}

export function ShopItemArt({ id, size = 54 }: { id: string; size?: number }) {
  const pngName = SHOP_PNG_ITEMS[id]
  if (pngName) {
    return <PngIcon name={pngName} size={size} />
  }
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden="true" focusable="false">
      {id === 'sparks-gold' && (
        <g>
          <polygon points="32,8 37,24 54,24 40,34 45,50 32,40 19,50 24,34 10,24 27,24" fill="#ffd54f" stroke="#7d4a10" strokeWidth="2" />
          <circle cx="14" cy="14" r="3" fill="#fff5b8" />
          <circle cx="51" cy="48" r="3.5" fill="#7bead6" />
        </g>
      )}
      {id === 'sparks-olive' && (
        <g>
          <path d="M14 48 Q32 42 50 16" fill="none" stroke="#3c6e47" strokeWidth="3.5" strokeLinecap="round" />
          <ellipse cx="26" cy="36" rx="10" ry="5" transform="rotate(-35 26 36)" fill="#52b788" stroke="#1b4332" strokeWidth="1.8" />
          <ellipse cx="39" cy="27" rx="10" ry="5" transform="rotate(-20 39 27)" fill="#74c69d" stroke="#1b4332" strokeWidth="1.8" />
          <circle cx="34" cy="40" r="5" fill="#2d6a4f" stroke="#b7e4c7" strokeWidth="1.5" />
        </g>
      )}
      {id === 'sparks-bubbles' && (
        <g>
          <circle cx="24" cy="36" r="13" fill="#72b5f7" fillOpacity=".75" stroke="#fff" strokeWidth="2" />
          <circle cx="42" cy="24" r="10" fill="#ff8fab" fillOpacity=".8" stroke="#fff" strokeWidth="2" />
          <circle cx="44" cy="44" r="7" fill="#c77dff" fillOpacity=".85" stroke="#fff" strokeWidth="2" />
          <circle cx="20" cy="31" r="3" fill="#fff" opacity=".8" />
        </g>
      )}
      {id === 'sparks-aurora' && (
        <g>
          <path d="M8 42 Q22 14 36 32 T58 20" fill="none" stroke="#7bead6" strokeWidth="6" strokeLinecap="round" />
          <path d="M8 48 Q24 22 38 38 T58 28" fill="none" stroke="#c77dff" strokeWidth="5" strokeLinecap="round" opacity=".85" />
          <circle cx="20" cy="18" r="3" fill="#ffe066" />
          <circle cx="48" cy="44" r="3.5" fill="#ffe066" />
        </g>
      )}
      {id === 'theme-sunset' && (
        <g>
          <rect x="8" y="10" width="48" height="44" rx="12" fill="#f49d56" stroke="#5d2d1d" strokeWidth="2.2" />
          <circle cx="32" cy="34" r="11" fill="#ffe587" />
          <path d="M8 42 Q32 34 56 42 V46 Q56 54 48 54 H16 Q8 54 8 46 Z" fill="#5e3053" />
        </g>
      )}
      {id === 'theme-starlight' && (
        <g>
          <rect x="8" y="10" width="48" height="44" rx="12" fill="#1c2a54" stroke="#7c98ff" strokeWidth="2.2" />
          <path d="M36 20 A11 11 0 1 0 46 36 A9 9 0 1 1 36 20 Z" fill="#ffe587" />
          <circle cx="20" cy="22" r="2.2" fill="#fff" />
          <circle cx="46" cy="22" r="1.8" fill="#7bead6" />
          <circle cx="24" cy="42" r="2" fill="#fff" />
        </g>
      )}
      {id === 'theme-orchard' && (
        <g>
          <rect x="8" y="10" width="48" height="44" rx="12" fill="#cdeed9" stroke="#2d6a4f" strokeWidth="2.2" />
          <circle cx="32" cy="30" r="12" fill="#40916c" />
          <rect x="29" y="38" width="6" height="12" rx="2" fill="#7f4f24" />
          <circle cx="28" cy="27" r="2.5" fill="#d8f3dc" />
          <circle cx="36" cy="31" r="2.5" fill="#ffd166" />
        </g>
      )}
      {id === 'theme-royal' && (
        <g>
          <rect x="8" y="10" width="48" height="44" rx="12" fill="#3b2266" stroke="#ffd86b" strokeWidth="2.2" />
          <path d="M18 42 L22 24 L32 32 L42 24 L46 42 Z" fill="#ffd86b" />
          <circle cx="32" cy="21" r="3" fill="#7bead6" />
        </g>
      )}

      {/* Valley Coloring Palettes (ألوان الوادي) */}
      {(id === 'palette-classic' || id === 'palette-olive-grove' || id === 'palette-sea-breeze' || id === 'palette-aurora-gold') && (() => {
        const swatches =
          id === 'palette-olive-grove' ? ['#2d6a4f', '#52b788', '#95d5b2', '#d4a373', '#bc6c25'] :
          id === 'palette-sea-breeze' ? ['#0284c7', '#38bdf8', '#2dd4bf', '#fb7185', '#fde047'] :
          id === 'palette-aurora-gold' ? ['#7c3aed', '#c084fc', '#f472b6', '#fbbf24', '#34d399'] :
          ['#f59e0b', '#10b981', '#3b82f6', '#ef4444', '#8b5cf6']
        return (
          <g>
            <path d="M32 10 C17 10 8 20 8 33 C8 46 18 54 31 54 C37 54 40 50 40 46 C40 43 38 41 41 39 C44 37 56 38 56 27 C56 17 45 10 32 10 Z" fill="#f7e8cc" stroke="#6d4526" strokeWidth="2.2" />
            <circle cx="21" cy="26" r="4.5" fill={swatches[0]} />
            <circle cx="31" cy="20" r="4.5" fill={swatches[1]} />
            <circle cx="43" cy="22" r="4.5" fill={swatches[2]} />
            <circle cx="20" cy="39" r="4.5" fill={swatches[3]} />
            <circle cx="31" cy="44" r="4.5" fill={swatches[4]} />
            <circle cx="46" cy="32" r="3.5" fill="#1b2847" />
          </g>
        )
      })()}

      {/* Valley Decorations (زينة) */}
      {id === 'decor-lantern-garland' && (
        <g>
          <path d="M8 18 Q32 28 56 18" fill="none" stroke="#ffd86b" strokeWidth="2.5" strokeLinecap="round" />
          <rect x="13" y="23" width="10" height="15" rx="4" fill="#fbbf24" stroke="#78350f" strokeWidth="1.8" />
          <rect x="27" y="26" width="10" height="16" rx="4" fill="#38bdf8" stroke="#1e3a8a" strokeWidth="1.8" />
          <rect x="41" y="23" width="10" height="15" rx="4" fill="#f472b6" stroke="#831843" strokeWidth="1.8" />
          <circle cx="18" cy="30" r="2.2" fill="#fffbeb" />
          <circle cx="32" cy="34" r="2.4" fill="#fffbeb" />
          <circle cx="46" cy="30" r="2.2" fill="#fffbeb" />
        </g>
      )}
      {id === 'decor-olive-wreath' && (
        <g>
          <circle cx="32" cy="32" r="19" fill="none" stroke="#3c6e47" strokeWidth="3.5" strokeDasharray="3 2" />
          <ellipse cx="16" cy="24" rx="7" ry="3.5" transform="rotate(-40 16 24)" fill="#52b788" stroke="#1b4332" strokeWidth="1.5" />
          <ellipse cx="48" cy="24" rx="7" ry="3.5" transform="rotate(40 48 24)" fill="#52b788" stroke="#1b4332" strokeWidth="1.5" />
          <ellipse cx="16" cy="40" rx="7" ry="3.5" transform="rotate(40 16 40)" fill="#74c69d" stroke="#1b4332" strokeWidth="1.5" />
          <ellipse cx="48" cy="40" rx="7" ry="3.5" transform="rotate(-40 48 40)" fill="#74c69d" stroke="#1b4332" strokeWidth="1.5" />
          <polygon points="32,12 34.5,17 40,17.5 36,21 37,26 32,23.5 27,26 28,21 24,17.5 29.5,17" fill="#ffd54f" />
        </g>
      )}
      {id === 'decor-crystal-chime' && (
        <g>
          <rect x="14" y="12" width="36" height="5" rx="2.5" fill="#93c5fd" stroke="#1e3a8a" strokeWidth="1.8" />
          <line x1="21" y1="17" x2="21" y2="30" stroke="#e0f2fe" strokeWidth="2" />
          <line x1="32" y1="17" x2="32" y2="35" stroke="#e0f2fe" strokeWidth="2" />
          <line x1="43" y1="17" x2="43" y2="28" stroke="#e0f2fe" strokeWidth="2" />
          <polygon points="21,28 26,36 21,44 16,36" fill="#60a5fa" stroke="#eff6ff" strokeWidth="1.6" />
          <polygon points="32,33 38,43 32,53 26,43" fill="#7bead6" stroke="#eff6ff" strokeWidth="1.6" />
          <polygon points="43,26 48,34 43,42 38,34" fill="#c084fc" stroke="#eff6ff" strokeWidth="1.6" />
        </g>
      )}
      {id === 'decor-golden-arch' && (
        <g>
          <path d="M12 52 V30 A20 20 0 0 1 52 30 V52" fill="none" stroke="#facc15" strokeWidth="7" strokeLinecap="round" />
          <path d="M12 52 V30 A20 20 0 0 1 52 30 V52" fill="none" stroke="#fef08a" strokeWidth="2.5" strokeDasharray="5 5" />
          <polygon points="32,8 35,14 41,15 36.5,19 37.5,25 32,22 26.5,25 27.5,19 23,15 29,14" fill="#7bead6" stroke="#164e63" strokeWidth="1.5" />
        </g>
      )}

      {/* Drawing Pages (صفحات رسم) */}
      {(id === 'draw-mowja-bridge' || id === 'draw-nuqta-library' || id === 'draw-addoud-garden' || id === 'draw-coastal-lighthouse') && (() => {
        const frameColor =
          id === 'draw-mowja-bridge' ? '#38bdf8' :
          id === 'draw-nuqta-library' ? '#a78bfa' :
          id === 'draw-addoud-garden' ? '#34d399' : '#fbbf24'
        return (
          <g>
            <rect x="12" y="8" width="40" height="48" rx="6" fill="#fffdf7" stroke={frameColor} strokeWidth="3" />
            <path d="M18 42 Q32 28 46 42" fill="none" stroke="#334155" strokeWidth="2.2" strokeLinecap="round" />
            <circle cx="32" cy="24" r="6" fill="none" stroke={frameColor} strokeWidth="2.2" />
            <path d="M22 48 H42" stroke="#cbd5e1" strokeWidth="2.5" strokeLinecap="round" />
            <path d="M40 16 L54 30 L49 35 L35 21 Z" fill="#f59e0b" stroke="#78350f" strokeWidth="1.6" strokeLinejoin="round" />
          </g>
        )
      })()}

      {/* Mowja's Room Foods (11 Palestinian/coastal foods) */}
      {id === 'food-taboon' && (
        <g>
          <ellipse cx="32" cy="36" rx="22" ry="15" fill="#e9b872" stroke="#7c4a1d" strokeWidth="2.2" />
          <ellipse cx="32" cy="34" rx="16" ry="10" fill="#f4cf91" />
          <circle cx="23" cy="32" r="2.2" fill="#b87333" /><circle cx="34" cy="29" r="2.4" fill="#b87333" />
          <circle cx="41" cy="36" r="2.1" fill="#b87333" /><circle cx="29" cy="39" r="2" fill="#b87333" />
        </g>
      )}
      {id === 'food-lettuce' && (
        <g>
          <path d="M16 42 Q12 24 26 20 Q32 10 40 20 Q54 24 48 42 Q32 52 16 42 Z" fill="#52b788" stroke="#1b4332" strokeWidth="2.2" />
          <path d="M22 40 Q24 26 32 22 Q40 26 42 40" fill="#95d5b2" opacity=".75" />
          <path d="M32 45 V24 M32 34 L24 29 M32 36 L40 31" stroke="#d8f3dc" strokeWidth="2" strokeLinecap="round" />
        </g>
      )}
      {id === 'food-olives' && (
        <g>
          <path d="M16 44 Q32 36 48 20" fill="none" stroke="#3c6e47" strokeWidth="2.8" strokeLinecap="round" />
          <ellipse cx="26" cy="36" rx="8" ry="10" transform="rotate(-20 26 36)" fill="#74c69d" stroke="#1b4332" strokeWidth="2" />
          <ellipse cx="40" cy="34" rx="8" ry="10" transform="rotate(15 40 34)" fill="#52b788" stroke="#1b4332" strokeWidth="2" />
          <circle cx="23" cy="32" r="2" fill="#d8f3dc" /><circle cx="38" cy="30" r="2" fill="#d8f3dc" />
        </g>
      )}
      {id === 'food-dates' && (
        <g>
          <ellipse cx="25" cy="36" rx="9" ry="13" transform="rotate(-25 25 36)" fill="#a45a2a" stroke="#532812" strokeWidth="2" />
          <ellipse cx="40" cy="35" rx="9" ry="13" transform="rotate(22 40 35)" fill="#c07a44" stroke="#532812" strokeWidth="2" />
          <path d="M22 29 Q25 35 28 41 M38 28 Q41 35 43 41" stroke="#e9b872" strokeWidth="1.8" strokeLinecap="round" fill="none" />
        </g>
      )}
      {id === 'food-watermelon' && (
        <g>
          <path d="M10 38 A22 22 0 0 0 54 38 Z" fill="#2d6a4f" stroke="#1b4332" strokeWidth="2.2" />
          <path d="M14 38 A18 18 0 0 0 50 38 Z" fill="#ff5d73" />
          <circle cx="24" cy="44" r="1.8" fill="#1e2438" /><circle cx="32" cy="47" r="1.8" fill="#1e2438" /><circle cx="40" cy="44" r="1.8" fill="#1e2438" />
        </g>
      )}
      {id === 'food-orange' && (
        <g>
          <circle cx="32" cy="36" r="17" fill="#ffa94d" stroke="#8a440c" strokeWidth="2.2" />
          <ellipse cx="37" cy="17" rx="7" ry="3.5" transform="rotate(-20 37 17)" fill="#52b788" stroke="#1b4332" strokeWidth="1.6" />
          <circle cx="25" cy="30" r="3" fill="#fff3c4" opacity=".6" />
        </g>
      )}
      {id === 'food-figs' && (
        <g>
          <path d="M26 20 Q16 32 18 42 A11 11 0 0 0 36 42 Q38 32 28 20 Z" fill="#7b4b94" stroke="#3b1d52" strokeWidth="2" />
          <path d="M40 23 Q32 34 34 44 A10 10 0 0 0 50 44 Q52 34 42 23 Z" fill="#9c6ade" stroke="#3b1d52" strokeWidth="2" />
          <circle cx="42" cy="41" r="4" fill="#ff8fab" opacity=".8" />
        </g>
      )}
      {id === 'food-falafel' && (
        <g>
          <circle cx="24" cy="38" r="11" fill="#c98532" stroke="#5e3711" strokeWidth="2" />
          <circle cx="40" cy="38" r="11" fill="#d99b43" stroke="#5e3711" strokeWidth="2" />
          <circle cx="32" cy="27" r="11" fill="#e3ab52" stroke="#5e3711" strokeWidth="2" />
          <circle cx="29" cy="25" r="1.6" fill="#fff4d1" /><circle cx="35" cy="28" r="1.6" fill="#fff4d1" />
        </g>
      )}
      {id === 'food-zaatar' && (
        <g>
          <circle cx="32" cy="34" r="20" fill="#e9b872" stroke="#7c4a1d" strokeWidth="2.2" />
          <circle cx="32" cy="34" r="15" fill="#407a49" />
          <circle cx="26" cy="30" r="1.8" fill="#e9c46a" /><circle cx="36" cy="29" r="1.8" fill="#e9c46a" />
          <circle cx="31" cy="38" r="1.8" fill="#e9c46a" /><circle cx="39" cy="37" r="1.5" fill="#e9c46a" />
        </g>
      )}
      {id === 'food-sardine' && (
        <g>
          <path d="M12 34 Q28 20 48 34 Q28 48 12 34 Z" fill="#63b3ed" stroke="#1e486e" strokeWidth="2.2" />
          <polygon points="46,34 56,25 56,43" fill="#4299e1" stroke="#1e486e" strokeWidth="2" strokeLinejoin="round" />
          <circle cx="21" cy="32" r="2.2" fill="#1a202c" /><path d="M27 29 Q33 34 27 39" fill="none" stroke="#bee3f8" strokeWidth="1.8" />
        </g>
      )}
      {id === 'food-maamoul' && (
        <g>
          <circle cx="32" cy="34" r="18" fill="#f6c453" stroke="#855217" strokeWidth="2.2" />
          <circle cx="32" cy="34" r="12" fill="none" stroke="#c98524" strokeWidth="1.8" strokeDasharray="3 3" />
          <path d="M32 22 V46 M20 34 H44" stroke="#c98524" strokeWidth="1.6" opacity=".65" />
          <circle cx="32" cy="34" r="4" fill="#a45a2a" />
        </g>
      )}

      {/* Mowja's Room Decor (11 Gold room items) */}
      {id === 'room-rug' && (
        <g>
          <rect x="8" y="20" width="48" height="26" rx="5" fill="#e07a5f" stroke="#6b2d21" strokeWidth="2.2" />
          <rect x="14" y="25" width="36" height="16" rx="2" fill="#f4d58d" stroke="#9e3d2a" strokeWidth="1.8" />
          <polygon points="32,27 38,33 32,39 26,33" fill="#2a9d8f" />
        </g>
      )}
      {id === 'room-lantern' && (
        <g>
          <path d="M26 16 H38 L42 24 V44 L36 50 H28 L22 44 V24 Z" fill="#f6c453" stroke="#6d3c14" strokeWidth="2.2" />
          <rect x="27" y="26" width="10" height="16" rx="3" fill="#fff7c2" />
          <path d="M28 16 Q32 9 36 16" fill="none" stroke="#6d3c14" strokeWidth="2.2" />
        </g>
      )}
      {id === 'room-olive-plant' && (
        <g>
          <path d="M22 40 H42 L39 54 H25 Z" fill="#c97b4b" stroke="#66341a" strokeWidth="2" />
          <path d="M32 40 V22 M32 32 L22 24 M32 30 L42 22" stroke="#2d6a4f" strokeWidth="2.6" strokeLinecap="round" />
          <ellipse cx="22" cy="23" rx="6" ry="3.5" transform="rotate(-25 22 23)" fill="#52b788" />
          <ellipse cx="42" cy="21" rx="6" ry="3.5" transform="rotate(25 42 21)" fill="#74c69d" />
          <ellipse cx="32" cy="18" rx="5" ry="3.5" fill="#52b788" />
        </g>
      )}
      {id === 'room-cushion' && (
        <g>
          <rect x="12" y="20" width="40" height="28" rx="12" fill="#a78bfa" stroke="#4c1d95" strokeWidth="2.2" />
          <path d="M35 27 A7 7 0 1 0 41 39 A5.5 5.5 0 1 1 35 27 Z" fill="#fde047" />
        </g>
      )}
      {id === 'room-bookshelf' && (
        <g>
          <rect x="12" y="16" width="40" height="34" rx="4" fill="#c68b59" stroke="#5c3518" strokeWidth="2.2" />
          <line x1="12" y1="33" x2="52" y2="33" stroke="#5c3518" strokeWidth="2.2" />
          <rect x="16" y="20" width="6" height="11" fill="#ef476f" /><rect x="24" y="21" width="6" height="10" fill="#118ab2" />
          <rect x="32" y="19" width="6" height="12" fill="#06d6a0" /><rect x="18" y="36" width="7" height="11" fill="#ffd166" />
          <rect x="28" y="37" width="7" height="10" fill="#a78bfa" />
        </g>
      )}
      {id === 'room-clock' && (
        <g>
          <circle cx="32" cy="34" r="18" fill="#fff7e6" stroke="#854d1b" strokeWidth="3.5" />
          <path d="M32 34 V23 M32 34 L40 38" stroke="#3b2210" strokeWidth="2.6" strokeLinecap="round" />
          <circle cx="32" cy="34" r="2.5" fill="#e76f51" />
        </g>
      )}
      {id === 'room-sea-window' && (
        <g>
          <rect x="12" y="14" width="40" height="36" rx="8" fill="#60a5fa" stroke="#5c3b1e" strokeWidth="3" />
          <circle cx="42" cy="23" r="4.5" fill="#fde047" />
          <path d="M14 38 Q24 33 32 38 T50 38 V48 H14 Z" fill="#2563eb" />
          <line x1="32" y1="14" x2="32" y2="50" stroke="#5c3b1e" strokeWidth="2.2" />
        </g>
      )}
      {id === 'room-painting' && (
        <g>
          <rect x="10" y="16" width="44" height="32" rx="4" fill="#1e3a5f" stroke="#d99b43" strokeWidth="3.5" />
          <path d="M14 40 Q32 24 50 40" fill="none" stroke="#7bead6" strokeWidth="3" />
          <circle cx="32" cy="25" r="4" fill="#ffe587" />
        </g>
      )}
      {id === 'room-tea-tray' && (
        <g>
          <ellipse cx="32" cy="44" rx="22" ry="7" fill="#d4a373" stroke="#663c18" strokeWidth="2" />
          <rect x="20" y="28" width="12" height="14" rx="3" fill="#fff7e6" stroke="#663c18" strokeWidth="1.8" />
          <rect x="22" y="32" width="8" height="8" fill="#81c784" />
          <circle cx="40" cy="37" r="5" fill="#f6c453" stroke="#663c18" strokeWidth="1.8" />
        </g>
      )}
      {id === 'room-hammock' && (
        <g>
          <path d="M10 22 Q32 50 54 22" fill="none" stroke="#60a5fa" strokeWidth="6" strokeLinecap="round" />
          <path d="M14 26 Q32 45 50 26" fill="none" stroke="#dbeafe" strokeWidth="2.5" strokeDasharray="4 4" />
          <line x1="10" y1="22" x2="10" y2="12" stroke="#7c4a1d" strokeWidth="2" />
          <line x1="54" y1="22" x2="54" y2="12" stroke="#7c4a1d" strokeWidth="2" />
        </g>
      )}
      {id === 'room-star-mobile' && (
        <g>
          <path d="M16 16 Q32 22 48 16" fill="none" stroke="#d99b43" strokeWidth="2.5" strokeLinecap="round" />
          <line x1="20" y1="18" x2="20" y2="34" stroke="#cbd5e1" strokeWidth="1.5" />
          <line x1="32" y1="20" x2="32" y2="42" stroke="#cbd5e1" strokeWidth="1.5" />
          <line x1="44" y1="18" x2="44" y2="32" stroke="#cbd5e1" strokeWidth="1.5" />
          <polygon points="20,30 22,35 27,35 23,38 24,43 20,40 16,43 17,38 13,35 18,35" fill="#fde047" />
          <polygon points="32,38 34,43 39,43 35,46 36,51 32,48 28,51 29,46 25,43 30,43" fill="#7bead6" />
          <polygon points="44,28 46,33 51,33 47,36 48,41 44,38 40,41 41,36 37,33 42,33" fill="#fde047" />
        </g>
      )}
      {id === 'room-kitchen-table' && (
        <g>
          <rect x="10" y="24" width="44" height="9" rx="3" fill="#d99b43" stroke="#663c18" strokeWidth="2.2" />
          <rect x="15" y="33" width="6" height="19" rx="2" fill="#a86a28" stroke="#663c18" strokeWidth="1.8" />
          <rect x="43" y="33" width="6" height="19" rx="2" fill="#a86a28" stroke="#663c18" strokeWidth="1.8" />
          <circle cx="32" cy="21" r="4" fill="#ff6b81" /><rect x="27" y="23" width="10" height="3" rx="1" fill="#fff7e6" />
        </g>
      )}
      {id === 'room-cozy-bed' && (
        <g>
          <rect x="10" y="28" width="44" height="18" rx="5" fill="#818cf8" stroke="#312e81" strokeWidth="2.2" />
          <rect x="10" y="18" width="10" height="28" rx="3" fill="#a86a28" stroke="#5c3518" strokeWidth="2" />
          <rect x="20" y="24" width="12" height="7" rx="3" fill="#fff7e6" />
          <path d="M22 36 Q38 32 52 36" fill="none" stroke="#c7d2fe" strokeWidth="3" strokeLinecap="round" />
        </g>
      )}
      {id === 'room-bubble-tub' && (
        <g>
          <path d="M10 30 H54 V40 A12 12 0 0 1 42 52 H22 A12 12 0 0 1 10 40 Z" fill="#e0f2fe" stroke="#0369a1" strokeWidth="2.2" />
          <circle cx="22" cy="25" r="5" fill="#7dd3fc" stroke="#fff" strokeWidth="1.5" />
          <circle cx="33" cy="22" r="6" fill="#bae6fd" stroke="#fff" strokeWidth="1.5" />
          <circle cx="44" cy="26" r="4.5" fill="#7dd3fc" stroke="#fff" strokeWidth="1.5" />
        </g>
      )}
      {id === 'room-velvet-sofa' && (
        <g>
          <rect x="12" y="22" width="40" height="16" rx="6" fill="#f472b6" stroke="#831843" strokeWidth="2.2" />
          <rect x="8" y="32" width="48" height="14" rx="5" fill="#ec4899" stroke="#831843" strokeWidth="2.2" />
          <rect x="14" y="46" width="5" height="6" rx="1.5" fill="#7c4a1d" /><rect x="45" y="46" width="5" height="6" rx="1.5" fill="#7c4a1d" />
        </g>
      )}
      {id === 'room-golden-chandelier' && (
        <g>
          <line x1="32" y1="8" x2="32" y2="26" stroke="#fbbf24" strokeWidth="3" />
          <path d="M14 26 Q32 36 50 26" fill="none" stroke="#d97706" strokeWidth="3" strokeLinecap="round" />
          <circle cx="16" cy="24" r="4.5" fill="#fef08a" stroke="#b45309" strokeWidth="1.5" />
          <circle cx="32" cy="29" r="5.5" fill="#fef08a" stroke="#b45309" strokeWidth="1.5" />
          <circle cx="48" cy="24" r="4.5" fill="#fef08a" stroke="#b45309" strokeWidth="1.5" />
        </g>
      )}
    </svg>
  )
}

export function AchievementArt({ tier, done, size = 46 }: { tier: 'bronze' | 'silver' | 'gold'; done: boolean; size?: number }) {
  const name = tier === 'gold' ? 'ach-gold' : tier === 'silver' ? 'ach-silver' : 'ach-bronze'
  return (
    <PngIcon
      name={name}
      size={size}
      style={{
        opacity: done ? 1 : 0.42,
        filter: done ? 'drop-shadow(0 3px 6px rgba(43,34,25,0.2))' : 'grayscale(0.75)',
        transition: 'opacity 0.2s ease, filter 0.2s ease',
      }}
    />
  )
}
