/**
 * Custom illustrated SVG artwork for Takka Shop items, achievements, hearts,
 * gems, 6-tier XP crests (every 5 levels up to 30), and play-mode icons — zero raw emojis!
 */
import { badgeTierForLevel } from './gems-store'
import type { RankBadgeTier } from './gems-store'

export function GemIcon({ size = 18 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 28 28" aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id="takka-gem-g" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#e6f8b6" />
          <stop offset="50%" stopColor="#8cc84a" />
          <stop offset="100%" stopColor="#3f7a2a" />
        </linearGradient>
      </defs>
      <polygon points="14,2 24,10 14,26 4,10" fill="url(#takka-gem-g)" stroke="#f6ffdc" strokeWidth="1.5" strokeLinejoin="round" />
      <polygon points="14,2 19,10 14,14 9,10" fill="#f6ffdc" opacity=".75" />
      <polygon points="14,14 24,10 14,26" fill="#2c5a1c" opacity=".35" />
    </svg>
  )
}

export function GoldCoinIcon({ size = 18 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 28 28" aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id="takka-gold-g" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#fff3a1" />
          <stop offset="50%" stopColor="#f6b93b" />
          <stop offset="100%" stopColor="#c97b14" />
        </linearGradient>
      </defs>
      <circle cx="14" cy="14" r="11.5" fill="url(#takka-gold-g)" stroke="#fff6cc" strokeWidth="1.6" />
      <circle cx="14" cy="14" r="8" fill="none" stroke="#9e5a08" strokeWidth="1.3" opacity=".55" />
      <polygon points="14,7.5 15.8,11.6 20.2,12 16.8,14.9 17.8,19.2 14,16.9 10.2,19.2 11.2,14.9 7.8,12 12.2,11.6" fill="#fff7cc" />
    </svg>
  )
}

export function HeartIcon({ filled = true, size = 22 }: { filled?: boolean; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 28 28" aria-hidden="true" focusable="false">
      <path
        d="M14 24.2 C13.3 23.6 3.5 16.7 3.5 9.8 C3.5 6.2 6.3 3.6 9.6 3.6 C11.7 3.6 13.2 4.7 14 6.1 C14.8 4.7 16.3 3.6 18.4 3.6 C21.7 3.6 24.5 6.2 24.5 9.8 C24.5 16.7 14.7 23.6 14 24.2 Z"
        fill={filled ? '#f0674b' : 'rgba(255,255,255,0.14)'}
        stroke={filled ? '#ffd1dc' : 'rgba(255,255,255,0.32)'}
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
      {filled && <ellipse cx="9.6" cy="9" rx="2.3" ry="1.4" transform="rotate(-25 9.6 9)" fill="#fff" opacity=".6" />}
    </svg>
  )
}

const TIER_COLORS: Record<RankBadgeTier, { top: string; bot: string; stroke: string; text: string }> = {
  seedling: { top: '#f7c986', bot: '#c97b36', stroke: '#fff0d1', text: '#2c1810' },
  lantern: { top: '#80f0de', bot: '#1e9a98', stroke: '#e0fffa', text: '#0d2b2e' },
  crystal: { top: '#93c5fd', bot: '#2563eb', stroke: '#e0f2fe', text: '#0f172a' },
  orchard: { top: '#86efac', bot: '#15803d', stroke: '#dcfce7', text: '#052e16' },
  star: { top: '#d8b4fe', bot: '#7e22ce', stroke: '#f3e8ff', text: '#ffffff' },
  legend: { top: '#fef08a', bot: '#d97706', stroke: '#fffbeb', text: '#2e1608' },
}

export function XpShieldIcon({ level, size = 34 }: { level: number; size?: number }) {
  const tier = badgeTierForLevel(level)
  const pal = TIER_COLORS[tier]
  const gradId = `xp-sh-g-${tier}`
  return (
    <svg width={size} height={size} viewBox="0 0 38 38" aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={pal.top} />
          <stop offset="100%" stopColor={pal.bot} />
        </linearGradient>
      </defs>
      {tier === 'legend' && (
        <polygon points="11,7 15,2 19,6 23,2 27,7" fill="#fde047" stroke="#92400e" strokeWidth="1.2" strokeLinejoin="round" />
      )}
      <path d="M19 4 L33 10 V19.5 C33 27.2 26.5 32.8 19 35.8 C11.5 32.8 5 27.2 5 19.5 V10 Z" fill={`url(#${gradId})`} stroke={pal.stroke} strokeWidth="2" />
      {tier === 'star' && <circle cx="19" cy="8.5" r="2" fill="#fef08a" />}
      {tier === 'crystal' && <polygon points="19,6 22,9.5 19,12 16,9.5" fill="#e0f2fe" opacity=".85" />}
      <text x="19" y="24" textAnchor="middle" fill={pal.text} fontSize={level >= 10 ? '12.5' : '14'} fontWeight="900" fontFamily="Tahoma, Arial, sans-serif">
        {level.toLocaleString('ar-EG')}
      </text>
    </svg>
  )
}

export function ShopItemArt({ id, size = 54 }: { id: string; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden="true" focusable="false">
      {id === 'explorer-hat' && (
        <g>
          <ellipse cx="32" cy="43" rx="26" ry="7" fill="#d88d3a" stroke="#532d18" strokeWidth="2.2" />
          <path d="M16 41 C18 22 46 22 48 41 Z" fill="#f5b856" stroke="#532d18" strokeWidth="2.2" />
          <path d="M18 37 Q32 42 46 37" fill="none" stroke="#1e7b74" strokeWidth="4.5" strokeLinecap="round" />
          <polygon points="32,27 34.4,32 39.5,32.6 35.5,36 36.8,41 32,38.2 27.2,41 28.5,36 24.5,32.6 29.6,32" fill="#fff3b0" />
        </g>
      )}
      {id === 'golden-scarf' && (
        <g>
          <path d="M12 24 Q32 36 52 24 L50 36 Q32 47 14 36 Z" fill="#f5b442" stroke="#663718" strokeWidth="2.2" strokeLinejoin="round" />
          <path d="M38 35 L46 53 L35 55 L29 38 Z" fill="#ffd977" stroke="#663718" strokeWidth="2.2" strokeLinejoin="round" />
          <path d="M18 29 Q32 38 46 29" fill="none" stroke="#fff4c4" strokeWidth="2.5" strokeDasharray="4 4" />
        </g>
      )}
      {id === 'star-crown' && (
        <g>
          <path d="M10 46 L14 20 L25 32 L32 14 L39 32 L50 20 L54 46 Z" fill="#ffd54f" stroke="#754114" strokeWidth="2.3" strokeLinejoin="round" />
          <rect x="10" y="44" width="44" height="7" rx="3" fill="#f59e0b" stroke="#754114" strokeWidth="2" />
          <circle cx="32" cy="14" r="4" fill="#fff7c2" stroke="#754114" strokeWidth="1.5" />
          <circle cx="14" cy="20" r="3" fill="#7bead6" />
          <circle cx="50" cy="20" r="3" fill="#7bead6" />
          <circle cx="32" cy="36" r="3.5" fill="#ff5d73" />
        </g>
      )}
      {id === 'lighthouse-cape' && (
        <g>
          <path d="M22 14 L42 14 L54 52 Q32 58 10 52 Z" fill="#2c6eb5" stroke="#152b4d" strokeWidth="2.3" strokeLinejoin="round" />
          <path d="M26 14 L38 14 L44 50 Q32 54 20 50 Z" fill="#4f9cf0" opacity=".65" />
          <path d="M21 15 Q32 23 43 15" fill="none" stroke="#ffd86b" strokeWidth="4" strokeLinecap="round" />
          <polygon points="32,27 35,34 42,35 37,40 38,47 32,43 26,47 27,40 22,35 29,34" fill="#ffe98f" />
        </g>
      )}
      {id === 'light-bird' && (
        <g>
          <ellipse cx="31" cy="36" rx="16" ry="13" fill="#63dfd0" stroke="#164b52" strokeWidth="2.2" />
          <path d="M20 35 Q12 24 26 29" fill="#b7fff5" stroke="#164b52" strokeWidth="2" />
          <polygon points="46,33 55,36 46,40" fill="#ffb703" stroke="#754114" strokeWidth="1.5" strokeLinejoin="round" />
          <circle cx="39" cy="32" r="2.7" fill="#17213e" />
          <circle cx="40" cy="31" r="1" fill="#fff" />
          <path d="M16 40 L9 46 L17 45 Z" fill="#32b5a8" />
        </g>
      )}
      {id === 'crystal-butterfly' && (
        <g>
          <ellipse cx="20" cy="27" rx="12" ry="10" transform="rotate(-22 20 27)" fill="#7ec8f7" stroke="#1d4469" strokeWidth="2" />
          <ellipse cx="44" cy="27" rx="12" ry="10" transform="rotate(22 44 27)" fill="#7ec8f7" stroke="#1d4469" strokeWidth="2" />
          <ellipse cx="22" cy="41" rx="9" ry="7" transform="rotate(18 22 41)" fill="#b9e4ff" stroke="#1d4469" strokeWidth="2" />
          <ellipse cx="42" cy="41" rx="9" ry="7" transform="rotate(-18 42 41)" fill="#b9e4ff" stroke="#1d4469" strokeWidth="2" />
          <rect x="30" y="20" width="4" height="25" rx="2" fill="#23375c" />
          <circle cx="20" cy="27" r="3" fill="#fff6c7" />
          <circle cx="44" cy="27" r="3" fill="#fff6c7" />
        </g>
      )}
      {id === 'valley-cat' && (
        <g>
          <polygon points="16,28 20,12 29,22" fill="#f4a261" stroke="#5d3018" strokeWidth="2.2" strokeLinejoin="round" />
          <polygon points="48,28 44,12 35,22" fill="#f4a261" stroke="#5d3018" strokeWidth="2.2" strokeLinejoin="round" />
          <circle cx="32" cy="36" r="16" fill="#ffb86c" stroke="#5d3018" strokeWidth="2.2" />
          <circle cx="26" cy="34" r="2.6" fill="#1e2438" />
          <circle cx="38" cy="34" r="2.6" fill="#1e2438" />
          <polygon points="32,38 29,41 35,41" fill="#e76f51" />
          <path d="M27 44 Q32 48 37 44" fill="none" stroke="#5d3018" strokeWidth="2" strokeLinecap="round" />
        </g>
      )}
      {id === 'wisdom-owl' && (
        <g>
          <ellipse cx="32" cy="36" rx="17" ry="18" fill="#8b5cf6" stroke="#2d1a52" strokeWidth="2.2" />
          <ellipse cx="32" cy="42" rx="10" ry="10" fill="#ede9fe" />
          <circle cx="25" cy="29" r="6.5" fill="#fff" stroke="#2d1a52" strokeWidth="2" />
          <circle cx="39" cy="29" r="6.5" fill="#fff" stroke="#2d1a52" strokeWidth="2" />
          <circle cx="25" cy="29" r="3" fill="#1e1b4b" />
          <circle cx="39" cy="29" r="3" fill="#1e1b4b" />
          <polygon points="32,32 29,38 35,38" fill="#fbbf24" stroke="#78350f" strokeWidth="1.5" />
          <path d="M18 20 L25 23 M46 20 L39 23" stroke="#ffe066" strokeWidth="3" strokeLinecap="round" />
        </g>
      )}
      {id === 'extra-heart' && (
        <g>
          <path d="M32 54 C30 52 10 38 10 23 C10 15 16 10 23 10 C27.5 10 30.5 12.4 32 15.5 C33.5 12.4 36.5 10 41 10 C48 10 54 15 54 23 C54 38 34 52 32 54 Z" fill="#ff5470" stroke="#ffe0e8" strokeWidth="2.5" />
          <path d="M32 23 V37 M25 30 H39" stroke="#fff" strokeWidth="4" strokeLinecap="round" />
        </g>
      )}
      {id === 'xp-boost' && (
        <g>
          <polygon points="34,8 14,35 30,35 26,56 50,27 34,27" fill="#5ce1d6" stroke="#144952" strokeWidth="2.3" strokeLinejoin="round" />
          <text x="45" y="52" textAnchor="middle" fill="#ffe587" fontSize="15" fontWeight="900">×٢</text>
        </g>
      )}
      {id === 'streak-shield' && (
        <g>
          <path d="M32 8 L52 16 V32 C52 44 43 52 32 56 C21 52 12 44 12 32 V16 Z" fill="#ffca5e" stroke="#6d3c14" strokeWidth="2.4" />
          <path d="M32 16 C37 24 41 29 41 35 A9 9 0 1 1 23 35 C23 29 27 24 32 16 Z" fill="#ff6b35" />
        </g>
      )}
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
  const fill = !done ? '#3b4a69' : tier === 'gold' ? '#ffd54f' : tier === 'silver' ? '#cbd5e1' : '#e09f6d'
  const stroke = !done ? '#64748b' : tier === 'gold' ? '#fff4b8' : tier === 'silver' ? '#f8fafc' : '#fde2c4'
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" aria-hidden="true" focusable="false">
      <polygon points="24,4 30,16 44,18 34,27 36,41 24,34 12,41 14,27 4,18 18,16" fill={fill} stroke={stroke} strokeWidth="2.2" strokeLinejoin="round" />
      {done && <circle cx="24" cy="23" r="5" fill="#fff" opacity=".6" />}
    </svg>
  )
}
