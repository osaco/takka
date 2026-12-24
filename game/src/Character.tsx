import type { Lesson } from './schema'

export type Hero = Lesson['hero'] | 'aamer'

export const characterPoses = [
  'idle', 'walk', 'thinking', 'explaining', 'pointing', 'celebrating',
  'encouraging', 'listening', 'surprised', 'dialogue',
  'eating', 'sleepy', 'happy', 'curious',
] as const

export type Pose = typeof characterPoses[number]

const artBase = import.meta.env?.BASE_URL ?? '/'

export function characterSprite(hero: Hero, pose: Pose = 'idle') {
  return artBase + 'characters/' + hero + '/' + pose + '.png'
}

function SkinOverlay({ hero, skin }: { hero: Hero; skin?: string | null }) {
  if (!skin) return null
  const head = hero === 'mowja' ? 'translate(69 26)' : hero === 'nuqta' ? 'translate(59 29)' : hero === 'addoud' ? 'translate(66 23)' : 'translate(65 24)'
  const neck = hero === 'mowja' ? 'translate(67 60)' : hero === 'nuqta' ? 'translate(62 67)' : hero === 'addoud' ? 'translate(66 74)' : 'translate(63 65)'
  if (skin === 'explorer-hat') {
    return (
      <g className="takka-character__skin" transform={head}>
        <ellipse cx="0" cy="4" rx="23" ry="6" fill="#d9a15b" stroke="#5c3b1e" strokeWidth="2" />
        <path d="M-15 3 Q-14 -14 0 -14 Q14 -14 15 3 Z" fill="#f0c37a" stroke="#5c3b1e" strokeWidth="2" />
        <path d="M-14 0 Q0 4 14 0" fill="none" stroke="#c75c3a" strokeWidth="3.2" strokeLinecap="round" />
        <circle cx="0" cy="-3" r="2.8" fill="#ffe694" stroke="#5c3b1e" strokeWidth="1.2" />
      </g>
    )
  }
  if (skin === 'star-crown') {
    return (
      <g className="takka-character__skin" transform={head}>
        <path d="M-14 5 L-17 -9 L-6 -2 L0 -14 L6 -2 L17 -9 L14 5 Z" fill="#ffd452" stroke="#7d4f16" strokeWidth="2" strokeLinejoin="round" />
        <circle cx="0" cy="-4" r="2.6" fill="#fff6cc" />
        <circle cx="-10" cy="-1" r="1.8" fill="#7bead6" />
        <circle cx="10" cy="-1" r="1.8" fill="#7bead6" />
      </g>
    )
  }
  if (skin === 'golden-scarf') {
    return (
      <g className="takka-character__skin" transform={neck}>
        <path d="M-18 -2 Q0 8 18 -2 L15 6 Q0 14 -15 6 Z" fill="#ffcf5c" stroke="#7a4618" strokeWidth="1.8" />
        <path d="M8 4 L14 18 L6 16 L3 6 Z" fill="#f5a63d" stroke="#7a4618" strokeWidth="1.6" strokeLinejoin="round" />
      </g>
    )
  }
  if (skin === 'lighthouse-cape') {
    return (
      <g className="takka-character__skin" transform={neck}>
        <path d="M-16 0 L16 0 L24 34 Q0 40 -24 34 Z" fill="#2c6eb5" fillOpacity=".88" stroke="#152b4d" strokeWidth="1.8" strokeLinejoin="round" />
        <path d="M-16 1 Q0 8 16 1" fill="none" stroke="#ffd86b" strokeWidth="3.2" strokeLinecap="round" />
        <polygon points="0,10 2.5,16 8,16.8 4,20.5 5,26 0,23 -5,26 -4,20.5 -8,16.8 -2.5,16" fill="#ffe98f" />
      </g>
    )
  }
  return null
}

function PetOverlay({ pet }: { pet?: string | null }) {
  if (!pet) return null
  if (pet === 'light-bird') {
    return (
      <g transform="translate(18 24)"><g className="takka-character__pet">
        <circle cx="0" cy="0" r="11" fill="#7bead6" opacity=".28" />
        <ellipse cx="0" cy="2" rx="8.5" ry="6.5" fill="#6be2cc" stroke="#184d59" strokeWidth="1.7" />
        <path d="M-6 0 Q-13 -7 -4 -5" fill="#aef7e9" stroke="#184d59" strokeWidth="1.5" />
        <path d="M7 1 L12 3 L7 5 Z" fill="#ffca5e" stroke="#7a4618" strokeWidth="1.2" />
        <circle cx="3" cy="0" r="1.5" fill="#183240" />
      </g></g>
    )
  }
  if (pet === 'crystal-butterfly') {
    return (
      <g transform="translate(18 24)"><g className="takka-character__pet">
        <path d="M0 0 Q-12 -11 -11 0 Q-11 9 0 3 Z" fill="#8ecae6" stroke="#1d4d72" strokeWidth="1.5" />
        <path d="M0 0 Q12 -11 11 0 Q11 9 0 3 Z" fill="#b8e4ff" stroke="#1d4d72" strokeWidth="1.5" />
        <line x1="0" y1="-5" x2="0" y2="7" stroke="#263859" strokeWidth="2.2" strokeLinecap="round" />
      </g></g>
    )
  }
  if (pet === 'valley-cat') {
    return (
      <g transform="translate(18 92)"><g className="takka-character__pet">
        <path d="M-9 0 L-7 -12 L-2 -6 L2 -6 L7 -12 L9 0 Q9 9 0 9 Q-9 9 -9 0 Z" fill="#ffcb69" stroke="#693e23" strokeWidth="1.7" strokeLinejoin="round" />
        <circle cx="-3" cy="0" r="1.4" fill="#2b1d28" />
        <circle cx="3" cy="0" r="1.4" fill="#2b1d28" />
        <path d="M-1.5 3 Q0 5 1.5 3" fill="none" stroke="#693e23" strokeWidth="1.3" strokeLinecap="round" />
      </g></g>
    )
  }
  if (pet === 'wisdom-owl') {
    return (
      <g transform="translate(18 24)"><g className="takka-character__pet">
        <ellipse cx="0" cy="2" rx="9" ry="10" fill="#8b5cf6" stroke="#2d1a52" strokeWidth="1.6" />
        <circle cx="-3.5" cy="-1" r="3.4" fill="#fff" stroke="#2d1a52" strokeWidth="1.3" />
        <circle cx="3.5" cy="-1" r="3.4" fill="#fff" stroke="#2d1a52" strokeWidth="1.3" />
        <circle cx="-3.5" cy="-1" r="1.4" fill="#1e1b4b" />
        <circle cx="3.5" cy="-1" r="1.4" fill="#1e1b4b" />
        <polygon points="0,1 -2,4.5 2,4.5" fill="#fbbf24" />
      </g></g>
    )
  }
  return null
}

export function Character({ hero, pose = 'idle', className = '', talking = false, skin = null, pet = null }: {
  hero: Hero; pose?: Pose; className?: string; talking?: boolean; skin?: string | null; pet?: string | null
}) {
  return (
    <svg aria-hidden="true" focusable="false" viewBox="0 0 136 120" className={'takka-character ' + className} data-hero={hero} data-pose={pose} data-talking={talking ? 'true' : undefined}>
      <ellipse className="takka-character__shadow" cx="68" cy="112" rx={hero === 'nuqta' ? 30 : 42} ry="5.5" fill="#3f4a2a" opacity=".22" />
      <g className="takka-character__body">
        <g className="takka-character__sprite">
          <image href={characterSprite(hero, pose)} x="0" y="0" width="136" height="120" />
        </g>
        <SkinOverlay hero={hero} skin={skin} />
      </g>
      <PetOverlay pet={pet} />
    </svg>
  )
}
