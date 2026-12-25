import { useId } from 'react'

/**
 * Original Takka world icon family.
 * One geometry, one gloss: every icon sits on a chunky glossy orb with the same
 * corner roundness, stroke weight (3.2) and internal padding, matching the
 * circular glossy buttons of the reference art direction.
 */
export type WorldIconName =
  | 'home'
  | 'map'
  | 'games'
  | 'shop'
  | 'family'
  | 'back'
  | 'star'
  | 'lock'
  | 'check'
  | 'sound'
  | 'heart'
  | 'gear'

type Tone = 'blue' | 'green' | 'orange' | 'pink' | 'purple' | 'gold' | 'red'

const TONES: Record<Tone, { top: string; mid: string; low: string; lip: string; ink: string }> = {
  blue: { top: '#9be8ff', mid: '#2eb0f7', low: '#0f82da', lip: '#0a5ea6', ink: '#ffffff' },
  green: { top: '#bdff6e', mid: '#5fce22', low: '#36990b', lip: '#256f08', ink: '#ffffff' },
  orange: { top: '#ffd96a', mid: '#ff9d12', low: '#f07000', lip: '#b84c00', ink: '#ffffff' },
  pink: { top: '#ffc1de', mid: '#ff5aa6', low: '#e02d7d', lip: '#a81b57', ink: '#ffffff' },
  purple: { top: '#cfb2ff', mid: '#8f58ff', low: '#6333da', lip: '#4520a2', ink: '#ffffff' },
  gold: { top: '#fff59a', mid: '#ffc02e', low: '#e08d00', lip: '#a86400', ink: '#fff9e6' },
  red: { top: '#ff9d94', mid: '#ff4a3f', low: '#d92219', lip: '#9c140d', ink: '#ffffff' },
}

const TONE_BY_ICON: Record<WorldIconName, Tone> = {
  home: 'blue',
  map: 'green',
  games: 'purple',
  shop: 'orange',
  family: 'pink',
  back: 'blue',
  star: 'gold',
  lock: 'purple',
  check: 'green',
  sound: 'red',
  heart: 'pink',
  gear: 'blue',
}

function Glyph({ name }: { name: WorldIconName }) {
  switch (name) {
    case 'home':
      return (
        <>
          <path d="M10.5 23.5 24 11l13.5 12.5" />
          <path d="M14.5 21.5V35h19V21.5" />
          <path d="M21 35v-8.5h6V35" />
        </>
      )
    case 'map':
      return (
        <>
          <path d="M9.5 14.5 19 11l10 3.5L38.5 11v22.5L29 37l-10-3.5L9.5 37Z" />
          <path d="M19 11v22.5M29 14.5V37" />
        </>
      )
    case 'games':
      return (
        <>
          <rect x="9" y="15" width="30" height="19" rx="9.5" />
          <path d="M16.5 24.5h9M21 20v9" />
          <circle cx="31" cy="22" r="1.9" fill="currentColor" stroke="none" />
          <circle cx="35" cy="27" r="1.9" fill="currentColor" stroke="none" />
        </>
      )
    case 'shop':
      return (
        <>
          <path d="M11 17h26l-2.5 19h-21Z" />
          <path d="M18 17v-2.5a6 6 0 0 1 12 0V17" />
          <path d="M19.5 24h9" />
        </>
      )
    case 'family':
      return (
        <>
          <circle cx="17.5" cy="19" r="5.5" />
          <circle cx="30.5" cy="19" r="5.5" />
          <path d="M8.5 36c1.2-7 4.6-10 9-10s7.8 3 9 10M21.5 36c1.2-7 4.6-10 9-10s7.8 3 9 10" />
        </>
      )
    case 'back':
      return (
        <>
          <path d="M27 12 14 24l13 12" />
          <path d="M15 24h20" />
        </>
      )
    case 'star':
      return <path d="m24 9.5 4.6 9.6 10.4 1.4-7.6 7.3 1.9 10.4L24 33.2l-9.3 5 1.9-10.4L9 20.5l10.4-1.4Z" />
    case 'lock':
      return (
        <>
          <rect x="12.5" y="21.5" width="23" height="17" rx="5.5" />
          <path d="M17.5 21.5v-4.8a6.5 6.5 0 0 1 13 0v4.8" />
          <circle cx="24" cy="29.5" r="2.4" fill="currentColor" stroke="none" />
          <path d="M24 31.5v3.5" />
        </>
      )
    case 'check':
      return <path d="m12 25 8.5 8.5L36.5 15" />
    case 'sound':
      return (
        <>
          <path d="M9.5 19.5h7l8-6.5v22l-8-6.5h-7Z" />
          <path d="M30 18.5c2.4 1.6 3.8 3.5 3.8 5.5s-1.4 3.9-3.8 5.5M34.5 14.5c3.8 2.6 6 6 6 9.5s-2.2 6.9-6 9.5" />
        </>
      )
    case 'heart':
      return <path d="M24 37S10 28.4 10 18.8a7.8 7.8 0 0 1 14-4.8 7.8 7.8 0 0 1 14 4.8C38 28.4 24 37 24 37Z" />
    case 'gear':
      return (
        <>
          <circle cx="24" cy="24" r="6.2" />
          <path d="M24 9.5v4M24 34.5v4M9.5 24h4M34.5 24h4M13.8 13.8l2.9 2.9M31.3 31.3l2.9 2.9M34.2 13.8l-2.9 2.9M16.7 31.3l-2.9 2.9" />
        </>
      )
  }
}

export function WorldIcon({ name, size = 36, tone, label }: { name: WorldIconName; size?: number; tone?: Tone; label?: string }) {
  const uid = useId().replace(/:/g, '')
  const palette = TONES[tone ?? TONE_BY_ICON[name]]
  return (
    <svg
      className="worldIcon"
      width={size}
      height={size}
      viewBox="0 0 48 48"
      role={label ? 'img' : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      focusable="false"
    >
      <defs>
        <linearGradient id={`wo-${uid}-body`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={palette.top} />
          <stop offset="0.5" stopColor={palette.mid} />
          <stop offset="1" stopColor={palette.low} />
        </linearGradient>
        <radialGradient id={`wo-${uid}-gloss`} cx="0.32" cy="0.18" r="0.62">
          <stop offset="0" stopColor="#ffffff" stopOpacity="0.85" />
          <stop offset="0.45" stopColor="#ffffff" stopOpacity="0.18" />
          <stop offset="1" stopColor="#ffffff" stopOpacity="0" />
        </radialGradient>
      </defs>
      {/* outer cream + white ring, same treatment for every icon */}
      <circle cx="24" cy="25.6" r="22.4" fill={palette.lip} />
      <circle cx="24" cy="24" r="22.4" fill="#fff8e3" />
      <circle cx="24" cy="24" r="19.6" fill={`url(#wo-${uid}-body)`} />
      <ellipse cx="24" cy="15.5" rx="14.5" ry="8.5" fill={`url(#wo-${uid}-gloss)`} />
      <g
        fill="none"
        stroke={palette.ink}
        strokeWidth="3.2"
        strokeLinecap="round"
        strokeLinejoin="round"
        transform="translate(24 24) scale(0.72) translate(-24 -24)"
      >
        <Glyph name={name} />
      </g>
      <circle cx="24" cy="24" r="19.6" fill="none" stroke="#ffffff" strokeOpacity="0.45" strokeWidth="1.4" />
    </svg>
  )
}
