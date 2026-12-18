import type { Lesson } from './schema'

export type Hero = Lesson['hero']

export const characterPoses = [
  'idle', 'walk', 'thinking', 'explaining', 'pointing', 'celebrating',
  'encouraging', 'listening', 'surprised', 'dialogue',
  'eating', 'sleepy', 'happy', 'curious',
] as const

export type Pose = typeof characterPoses[number]

type Expression = {
  left: number
  right: number
  tilt: number
  eye: 'open' | 'looking' | 'soft' | 'wide'
  mouth: string
}

const expressions: Record<Pose, Expression> = {
  idle:        { left: 0, right: 0, tilt: 0, eye: 'open', mouth: 'M-5 6Q0 12 5 6' },
  walk:        { left: -19, right: 17, tilt: 3, eye: 'open', mouth: 'M-5 6Q0 12 5 6' },
  thinking:    { left: 2, right: -26, tilt: -9, eye: 'looking', mouth: 'M-3 7Q0 5 4 7' },
  explaining:  { left: 27, right: -28, tilt: -3, eye: 'open', mouth: 'M-5 5Q0 8 5 5Q4 13 0 13Q-4 13-5 5Z' },
  pointing:    { left: -8, right: -49, tilt: 5, eye: 'looking', mouth: 'M-5 6Q0 12 5 6' },
  celebrating: { left: 42, right: -46, tilt: -5, eye: 'soft', mouth: 'M-6 5Q0 8 6 5Q5 15 0 15Q-5 15-6 5Z' },
  encouraging: { left: 22, right: -13, tilt: -7, eye: 'soft', mouth: 'M-5 6Q0 11 5 6' },
  listening:   { left: 3, right: 3, tilt: 10, eye: 'looking', mouth: 'M-3 7Q0 9 3 7' },
  surprised:   { left: 21, right: -22, tilt: -4, eye: 'wide', mouth: 'M-4 8a4 4 0 1 0 8 0a4 4 0 1 0-8 0' },
  dialogue:    { left: 15, right: -24, tilt: 3, eye: 'open', mouth: 'M-5 5Q0 8 5 5Q4 13 0 13Q-4 13-5 5Z' },
  eating:      { left: 18, right: -34, tilt: 4, eye: 'soft', mouth: 'M-5 5Q0 14 5 5Q4 12 0 12Q-4 12-5 5Z' },
  sleepy:      { left: -4, right: 6, tilt: -6, eye: 'soft', mouth: 'M-3 8Q0 9 3 8' },
  happy:       { left: 28, right: -32, tilt: -4, eye: 'soft', mouth: 'M-6 5Q0 13 6 5' },
  curious:     { left: 8, right: -18, tilt: 9, eye: 'wide', mouth: 'M-3 7Q0 10 3 7' },
}

function Face({ face, ink = '#23243c' }: { face: Expression; ink?: string }) {
  const pupilX = face.eye === 'looking' ? 1.2 : 0
  const pupilRadius = face.eye === 'wide' ? 3.9 : 3.4
  return (
    <g stroke={ink} strokeWidth="2.2" strokeLinecap="round">
      {face.eye === 'soft' ? (
        <path d="M-14 -3q4-6 8 0M6 -3q4-6 8 0" fill="none" />
      ) : (
        <>
          <ellipse cx="-10" cy="-4" rx="5.3" ry={face.eye === 'wide' ? 7.7 : 6.2} fill="#fff7e9" stroke="none" />
          <ellipse cx="10" cy="-4" rx="5.3" ry={face.eye === 'wide' ? 7.7 : 6.2} fill="#fff7e9" stroke="none" />
          <circle cx={-9 + pupilX} cy="-4" r={pupilRadius} fill={ink} stroke="none" />
          <circle cx={11 + pupilX} cy="-4" r={pupilRadius} fill={ink} stroke="none" />
          <path d="M-11-6h.35M9-6h.35" stroke="#fff7e9" strokeWidth="1.8" />
        </>
      )}
      <path className="takka-character__mouth" d={face.mouth} fill={face.mouth.endsWith('Z') || face.eye === 'wide' ? ink : 'none'} />
    </g>
  )
}

function Mowja({ face }: { face: Expression }) {
  return (
    <>
      <path d="M30 83Q10 78 10 69Q12 64 17 68l19 6" fill="#67cda8" stroke="#245c65" strokeWidth="2.2" />
      <g transform={'rotate(' + face.left + ' 45 86)'}>
        <path className="takka-character__heel" d="M40 79q11-1 13 8l-2 13q-1 8-14 8q-9-1-7-6l6-4z" fill="#4eb796" stroke="#245c65" strokeWidth="2.2" />
      </g>
      <path d="M49 94Q34 92 31 76q5-18 31-20l29-5q15 1 15 15q-1 21-22 29q-15 7-35-1Z" fill="#b9e2a9" stroke="#245c65" strokeWidth="2.4" />
      <g transform={'rotate(' + face.right / 4 + ' 77 85)'}>
        <path className="takka-character__toe" d="M72 82q17-3 17 6v14q-1 6-10 7h-9q-9-1-7-6l5-4z" fill="#73d8ad" stroke="#245c65" strokeWidth="2.2" />
        <path d="M69 104q4-2 7-1" fill="none" stroke="#398678" strokeWidth="1.7" strokeLinecap="round" />
      </g>
      <path d="M25 80Q17 69 26 50Q36 27 62 31q22 1 31 22q12 25-13 35Q51 101 25 80Z" fill="#e88e7d" stroke="#54374e" strokeWidth="2.6" />
      <path d="M29 78Q35 87 53 89q19 3 33-8" fill="none" stroke="#f9b49a" strokeWidth="4" strokeLinecap="round" />
      <path d="M34 69q0-16 14-22q15-7 27 4q10 10 4 20q-6 11-21 9q-12-2-11-11q2-7 10-8q8-1 9 5" fill="none" stroke="#ffd39c" strokeWidth="4.3" strokeLinecap="round" />
      <path d="M53 36l-3 5m27-1-3 6M24 64l6 2m52-1 7-2" fill="none" stroke="#b86672" strokeWidth="2" strokeLinecap="round" />
      <path d="M35 77q-3-11 5-19q5-6 11-4" fill="none" stroke="#825275" strokeWidth="4.5" strokeLinecap="round" />
      <path d="M22 70q0-5 7-6l12-2q8 0 10 7l1 11q1 8-7 11l-12 2q-8 1-10-6Z" fill="#664768" stroke="#413750" strokeWidth="2.1" />
      <path d="M22 71q12 7 26-6l2 8q-8 8-27 6" fill="#9d6a90" />
      <circle cx="36" cy="78" r="2.6" fill="#ffd38b" />
      <path d="M86 62q-6 4-17 3q7 6 12 8l-10 5q-3 2 1 2q17 2 22-10" fill="#695691" stroke="#49405f" strokeWidth="1.7" strokeLinejoin="round" />
      <path d="M80 62q11 4 22-3l4 6q-11 9-24 6Z" fill="#b3a2e2" stroke="#49405f" strokeWidth="1.8" />
      <g transform={'rotate(' + face.right + ' 98 77)'}>
        <path d="M96 72q7-4 12 4l9 8q3 6-4 9q-5 2-9-2l-9-8q-6-4 1-11Z" fill="#78d7ad" stroke="#245c65" strokeWidth="2.2" />
        <path d="M108 86l2 2" stroke="#439684" strokeWidth="1.5" strokeLinecap="round" />
      </g>
      <g transform={'rotate(' + face.tilt + ' 94 47)'}>
        <path d="M73 40q2-18 21-22q24-5 33 15q8 19-7 28q-11 7-30 4q-19-2-17-25Z" fill="#81dfb5" stroke="#245c65" strokeWidth="2.4" />
        <path d="M84 31q7-9 18-8" stroke="#bceab9" strokeWidth="3.3" strokeLinecap="round" fill="none" />
        <path d="M84 49q-4-4-8 0m43-2q4-4 8 0" fill="none" stroke="#f5a8a1" strokeWidth="3.3" strokeLinecap="round" />
        <path d="M84 25l-9-5l4 11" fill="#81dfb5" stroke="#245c65" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M86 24q-5-7-1-13q7 2 8 11" fill="#ffc96f" stroke="#9a6d62" strokeWidth="1.8" />
        <path d="M85 14l3 6" stroke="#fff0b7" strokeWidth="1.4" strokeLinecap="round" />
        <g transform="translate(103 44)"><Face face={face} /></g>
      </g>
    </>
  )
}

function Nuqta({ face }: { face: Expression }) {
  return (
    <>
      <path d="M41 86q-5 18 12 18q11 0 15-13m11 0q4 14 14 11q11-3 9-17" fill="#63449c" stroke="#392b6b" strokeWidth="2.4" strokeLinecap="round" />
      <g transform={'rotate(' + face.left + ' 37 71)'}>
        <path d="M43 69q-13 11-24 3q-6-5-4-10q3-4 8 0q6 7 13 3" fill="#a993e0" stroke="#392b6b" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
      </g>
      <g transform={'rotate(' + face.right + ' 99 72)'}>
        <path d="M97 65q11 5 16-3q6-5 8 0q3 5-4 10q-10 8-21 2" fill="#a993e0" stroke="#392b6b" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
      </g>
      <g transform={'rotate(' + face.tilt + ' 68 68)'}>
        <path d="M69 17Q51 29 41 49q-11 23-1 36q11 16 29 14q34 0 37-22q2-12-7-24Q82 31 69 17Z" fill="#9977d6" stroke="#392b6b" strokeWidth="2.8" strokeLinejoin="round" />
        <path d="M44 73q-3-21 19-42q-10 18-9 27q1 6-7 15z" fill="#c1a7ef" />
        <path d="M55 86q12 7 25 3" stroke="#b395e4" strokeWidth="3.5" strokeLinecap="round" fill="none" />
        <circle cx="72" cy="17" r="9.5" fill="#ffd070" stroke="#5e446d" strokeWidth="2" />
        <path d="M68 14q3-3 6-1" fill="none" stroke="#fff4c5" strokeWidth="2" strokeLinecap="round" />
        <path d="M51 73l4-1m31 1 4 1" fill="none" stroke="#ffc0b5" strokeWidth="3.5" strokeLinecap="round" />
        <g transform="translate(71 66)"><Face face={face} ink="#312253" /></g>
        <path d="M58 46l-5 7m30-11 2 3" fill="none" stroke="#a995e1" strokeWidth="2.5" strokeLinecap="round" />
      </g>
    </>
  )
}

function Addoud({ face }: { face: Expression }) {
  return (
    <>
      <path className="takka-character__heel" d="M42 89h18v9q-2 6-9 6H42q-6-1-4-5Z" fill="#99765d" stroke="#533d58" strokeWidth="2.3" />
      <path className="takka-character__toe" d="M76 89h18l4 10q2 5-4 5h-9q-8 0-9-5Z" fill="#99765d" stroke="#533d58" strokeWidth="2.3" />
      <g transform={'rotate(' + face.left + ' 38 66)'}>
        <path d="M40 62q-12 1-15 13" stroke="#533d58" strokeWidth="5.5" fill="none" strokeLinecap="round" />
        <path d="M20 77q0-6 6-6t6 6q-1 6-6 6q-6 0-6-6Z" fill="#ffc878" stroke="#533d58" strokeWidth="2" />
      </g>
      <g transform={'rotate(' + face.right + ' 98 66)'}>
        <path d="M97 62q12 1 15 13" stroke="#533d58" strokeWidth="5.5" fill="none" strokeLinecap="round" />
        <path d="M107 77q0-6 6-6t6 6q-1 6-6 6q-6 0-6-6Z" fill="#ffc878" stroke="#533d58" strokeWidth="2" />
      </g>
      <g transform={'rotate(' + face.tilt + ' 67 70)'}>
        <path d="M57 37h23l-1-9H57Z" fill="#ba8a51" stroke="#533d58" strokeWidth="2" />
        <path d="M58 13q9 0 10 9q1-9 10-9q5 0 5 6q0 6-6 8H59q-7-3-7-8t6-6Z" fill="#e9b36d" stroke="#533d58" strokeWidth="2.2" />
        <path d="M36 58l-6 1v13l7 1m63-15 7 1v13l-7 1" fill="#e79867" stroke="#533d58" strokeWidth="2.3" strokeLinejoin="round" />
        <rect x="35" y="35" width="66" height="61" rx="24" fill="#f9be69" stroke="#533d58" strokeWidth="2.8" />
        <path d="M43 54q4-13 18-13" fill="none" stroke="#ffdc90" strokeWidth="3.9" strokeLinecap="round" />
        <rect x="47" y="48" width="42" height="34" rx="13" fill="#52617b" stroke="#533d58" strokeWidth="2.2" />
        <rect x="50" y="51" width="36" height="28" rx="10" fill="#678da0" />
        <g transform="translate(68 64) scale(.87)"><Face face={face} ink="#26334e" /></g>
        <path d="M60 89h16" fill="none" stroke="#a76656" strokeWidth="2.4" strokeLinecap="round" />
        <circle cx="42.5" cy="68" r="2" fill="#8d5c5d" />
        <circle cx="93.5" cy="68" r="2" fill="#8d5c5d" />
        <path d="M52 88h.1m31 0h.1" stroke="#fff0ad" strokeWidth="2.9" strokeLinecap="round" />
      </g>
    </>
  )
}

function SkinOverlay({ hero, skin }: { hero: Hero; skin?: string | null }) {
  if (!skin) return null
  const head = hero === 'mowja' ? 'translate(99 20)' : hero === 'nuqta' ? 'translate(70 15)' : 'translate(68 18)'
  const neck = hero === 'mowja' ? 'translate(92 63)' : hero === 'nuqta' ? 'translate(70 84)' : 'translate(68 88)'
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
      <g className="takka-character__pet" transform="translate(18 24)">
        <circle cx="0" cy="0" r="11" fill="#7bead6" opacity=".28" />
        <ellipse cx="0" cy="2" rx="8.5" ry="6.5" fill="#6be2cc" stroke="#184d59" strokeWidth="1.7" />
        <path d="M-6 0 Q-13 -7 -4 -5" fill="#aef7e9" stroke="#184d59" strokeWidth="1.5" />
        <path d="M7 1 L12 3 L7 5 Z" fill="#ffca5e" stroke="#7a4618" strokeWidth="1.2" />
        <circle cx="3" cy="0" r="1.5" fill="#183240" />
      </g>
    )
  }
  if (pet === 'crystal-butterfly') {
    return (
      <g className="takka-character__pet" transform="translate(18 24)">
        <path d="M0 0 Q-12 -11 -11 0 Q-11 9 0 3 Z" fill="#8ecae6" stroke="#1d4d72" strokeWidth="1.5" />
        <path d="M0 0 Q12 -11 11 0 Q11 9 0 3 Z" fill="#b8e4ff" stroke="#1d4d72" strokeWidth="1.5" />
        <line x1="0" y1="-5" x2="0" y2="7" stroke="#263859" strokeWidth="2.2" strokeLinecap="round" />
      </g>
    )
  }
  if (pet === 'valley-cat') {
    return (
      <g className="takka-character__pet" transform="translate(18 92)">
        <path d="M-9 0 L-7 -12 L-2 -6 L2 -6 L7 -12 L9 0 Q9 9 0 9 Q-9 9 -9 0 Z" fill="#ffcb69" stroke="#693e23" strokeWidth="1.7" strokeLinejoin="round" />
        <circle cx="-3" cy="0" r="1.4" fill="#2b1d28" />
        <circle cx="3" cy="0" r="1.4" fill="#2b1d28" />
        <path d="M-1.5 3 Q0 5 1.5 3" fill="none" stroke="#693e23" strokeWidth="1.3" strokeLinecap="round" />
      </g>
    )
  }
  if (pet === 'wisdom-owl') {
    return (
      <g className="takka-character__pet" transform="translate(18 24)">
        <ellipse cx="0" cy="2" rx="9" ry="10" fill="#8b5cf6" stroke="#2d1a52" strokeWidth="1.6" />
        <circle cx="-3.5" cy="-1" r="3.4" fill="#fff" stroke="#2d1a52" strokeWidth="1.3" />
        <circle cx="3.5" cy="-1" r="3.4" fill="#fff" stroke="#2d1a52" strokeWidth="1.3" />
        <circle cx="-3.5" cy="-1" r="1.4" fill="#1e1b4b" />
        <circle cx="3.5" cy="-1" r="1.4" fill="#1e1b4b" />
        <polygon points="0,1 -2,4.5 2,4.5" fill="#fbbf24" />
      </g>
    )
  }
  return null
}

const rigs = { mowja: Mowja, nuqta: Nuqta, addoud: Addoud }

export function Character({ hero, pose = 'idle', className = '', talking = false, skin = null, pet = null }: {
  hero: Hero; pose?: Pose; className?: string; talking?: boolean; skin?: string | null; pet?: string | null
}) {
  const Rig = rigs[hero]
  return (
    <svg aria-hidden="true" focusable="false" viewBox="0 0 136 120" className={'takka-character ' + className} data-hero={hero} data-pose={pose} data-talking={talking ? 'true' : undefined}>
      <ellipse className="takka-character__shadow" cx="70" cy="111" rx={hero === 'nuqta' ? 28 : 47} ry="5.3" fill="#24294a" opacity=".19" />
      <g className="takka-character__body">
        <Rig face={expressions[pose]} />
        <SkinOverlay hero={hero} skin={skin} />
      </g>
      <PetOverlay pet={pet} />
      {pose === 'celebrating' && (
        <g className="takka-character__rays" fill="#ffd074">
          <path d="M20 18l2.5 5.5 5.5 2.5-5.5 2.5L20 34l-2.5-5.5L12 26l5.5-2.5zm95 2 2 5 5 2-5 2-2 5-2-5-5-2 5-2z" />
          <circle cx="38" cy="12" r="2.2" /><circle cx="127" cy="42" r="2.4" />
        </g>
      )}
      {pose === 'listening' && (
        <path d="M119 11q5 2 6 7m-6 0q2 1 2.5 4" fill="none" stroke="#e3a45f" strokeWidth="2.5" strokeLinecap="round" />
      )}
    </svg>
  )
}
