import { useId, useState } from 'react'
import type { LearningState } from './engine'
import { dailyProgress, practiceTarget, successTarget } from './daily-progress'
import './daily.css'

const number = new Intl.NumberFormat('ar', { numberingSystem: 'arab' })
const star = 'M106 22 115 42 137 45 121 61 125 83 106 72 87 83 91 61 75 45 97 42Z'

const burstParticles = [
  { tx: '-64px', ty: '-54px', rot: '-35deg', color: '#ffe58d', delay: '0.08s', size: '9px' },
  { tx: '-38px', ty: '-72px', rot: '25deg', color: '#81dfb5', delay: '0.05s', size: '8px' },
  { tx: '-12px', ty: '-82px', rot: '-18deg', color: '#ffc35f', delay: '0.03s', size: '10px' },
  { tx: '18px', ty: '-80px', rot: '30deg', color: '#f9a8d4', delay: '0.06s', size: '8px' },
  { tx: '46px', ty: '-68px', rot: '-40deg', color: '#ffe58d', delay: '0.09s', size: '9px' },
  { tx: '68px', ty: '-46px', rot: '45deg', color: '#81dfb5', delay: '0.11s', size: '7px' },
  { tx: '-54px', ty: '-22px', rot: '15deg', color: '#ffd98a', delay: '0.12s', size: '7px' },
  { tx: '58px', ty: '-18px', rot: '-25deg', color: '#ffc35f', delay: '0.10s', size: '8px' },
]

function Treasure({ opened, ready, celebrate }: { opened: boolean; ready: boolean; celebrate: boolean }) {
  const id = useId()
  const paint = (name: string) => `url(#${id}-${name})`

  return <div className="daily__stage" data-open={opened} data-ready={ready && !opened} data-celebrate={celebrate}>
    {celebrate && opened && <div className="daily__burst" aria-hidden="true">
      <span className="daily__plus">+١ ★</span>
      {burstParticles.map((p, idx) => (
        <span
          key={idx}
          className="daily__particle"
          style={{
            '--tx': p.tx,
            '--ty': p.ty,
            '--rot': p.rot,
            '--pcolor': p.color,
            '--pdelay': p.delay,
            '--psize': p.size,
          } as React.CSSProperties}
        />
      ))}
    </div>}
    <svg className="daily__art" viewBox="0 0 210 145" aria-hidden="true" focusable="false"
      data-open={opened} data-ready={ready && !opened} data-celebrate={celebrate}>
      <defs>
        <linearGradient id={`${id}-front`} x2="0" y2="1">
          <stop stopColor="#a95a5a"/><stop offset=".49" stopColor="#87415a"/><stop offset="1" stopColor="#572d51"/>
        </linearGradient>
        <linearGradient id={`${id}-lid`} x2="0" y2="1">
          <stop stopColor="#e89571"/><stop offset=".51" stopColor="#bd665c"/><stop offset="1" stopColor="#85445a"/>
        </linearGradient>
        <linearGradient id={`${id}-metal`} x2="0" y2="1">
          <stop stopColor="#fff4bd"/><stop offset=".48" stopColor="#ffc768"/><stop offset="1" stopColor="#b87336"/>
        </linearGradient>
        <radialGradient id={`${id}-light`}>
          <stop stopColor="#fff2ad" stopOpacity=".9"/><stop offset="1" stopColor="#ffcb6b" stopOpacity="0"/>
        </radialGradient>
      </defs>
      <ellipse cx="107" cy="128" rx="76" ry="12" fill="#111526" opacity=".55"/>
      {(opened || ready) && <ellipse className="daily__glow" cx="105" cy="57" rx="76" ry="59" fill={paint('light')}/>}
      {opened && <>
        <g className="daily__rays" opacity=".65">
          <polygon points="105,78 52,8 78,4" fill="#ffe999" opacity=".32"/>
          <polygon points="105,78 132,4 162,12" fill="#ffe999" opacity=".28"/>
          <polygon points="105,78 92,0 118,0" fill="#fff6c7" opacity=".42"/>
        </g>
        <path className="daily__sparks" fill="#ffe58d" d="M37 44 40 51 47 54 40 57 37 64 34 57 27 54 34 51ZM167 31 170 39 178 42 170 45 167 53 164 45 156 42 164 39ZM178 70 180 75 185 77 180 79 178 84 176 79 171 77 176 75Z"/>
      </>}
      <g className="daily__body">
        <path d="M44 86 68 71H159L169 88 145 100H53Z" fill="#3a253e" stroke="#e3a25b" strokeWidth="3"/>
        <path d="M44 87H146V119Q146 129 136 130H54Q44 130 44 120Z" fill={paint('front')} stroke="#4c2943" strokeWidth="3"/>
        <path d="M146 87 169 75V111Q169 117 164 120L141 129Q146 126 146 119Z" fill="#542e50" stroke="#4c2943" strokeWidth="3"/>
        <path d="M48 101H143M48 112H143M151 100 165 93M151 111 165 104" stroke="#efb17c" strokeOpacity=".45" strokeWidth="1.5"/>
        <path d="M52 87H63V128H53Q49 126 49 121V88ZM126 87H138V127Q136 129 131 129H126Z" fill={paint('metal')}/>
        <path d="M47 121Q48 127 54 127H136Q144 127 145 120L168 111" fill="none" stroke="#ce9250" strokeWidth="4"/>
        <g className="daily__lid">
          <path d="M44 86V78Q45 58 61 56H133Q147 59 147 79V88Z" fill={paint('lid')} stroke="#593449" strokeWidth="3"/>
          <path d="M131 56 153 44Q167 47 169 66V76L147 88V79Q147 60 131 56Z" fill="#a45253" stroke="#593449" strokeWidth="3"/>
          <path d="M57 58 80 46 153 44 132 56Z" fill="#e78e6c" stroke="#593449" strokeWidth="2"/>
          <path d="M53 86V77Q53 64 62 58L84 46M128 86V77Q128 64 120 57L143 44" fill="none" stroke={paint('metal')} strokeWidth="9"/>
          <path d="M44 86H146L169 74" fill="none" stroke="#ffd082" strokeWidth="4"/>
        </g>
        <path d="M84 87H107V103Q96 113 84 103Z" fill={paint('metal')} stroke="#743d49" strokeWidth="2"/>
        <path d="M94 100 95 96A3 3 0 1 1 98 96L99 100Z" fill="#62374b"/>
      </g>
      {opened && <g className="daily__gem">
        <path d={star} fill="#9d562b" stroke="#683e38" strokeWidth="3" strokeLinejoin="round" transform="translate(0 5)"/>
        <path d={star} fill="#ffc35f" stroke="#fff0ae" strokeWidth="2.5" strokeLinejoin="round"/>
        <path d="M106 22V54L97 42 75 45 106 54 87 83 106 72V54L125 83 121 61 106 54 137 45 115 42Z" fill="#ffe492"/>
        <path d="M106 54 115 42 137 45ZM106 54 106 72 87 83ZM106 54 121 61 125 83Z" fill="#e8a142"/>
      </g>}
    </svg>
  </div>
}

function Mission({ label, value, target }: { label: string; value: number; target: number }) {
  return <li className="daily__mission">
    <span>{label}</span>
    <progress value={value} max={target} aria-label={label}/>
    <bdi className="daily__tally">{number.format(value)} / {number.format(target)}</bdi>
  </li>
}

export function Daily({ learning, day, opened, onOpen }: {
  learning: LearningState
  day: string
  opened: string[]
  onOpen: () => void
}) {
  const heading = useId()
  const [celebratedDay, setCelebratedDay] = useState<string>()
  const progress = dailyProgress(learning, day, opened)
  const streak = progress.streak === 1 ? 'يوم واحد' : progress.streak === 2 ? 'يومان' :
    `${number.format(progress.streak)} ${progress.streak <= 10 && progress.streak > 2 ? 'أيام' : 'يومًا'}`

  return <section className="daily" aria-labelledby={heading} dir="rtl">
    <div className="daily__tasks">
      <h2 id={heading}>مهمّات اليوم</h2>
      <ul>
        <Mission label="حاول في ٣ أنشطة" value={progress.practiced} target={practiceTarget}/>
        <Mission label="أجب إجابة صحيحة" value={progress.succeeded} target={successTarget}/>
      </ul>
      <p className="daily__streak">
        <span aria-hidden="true">✦</span>
        {progress.streak ? `تدرّبت ${streak} على التوالي!` : 'ابدأ سلسلة تدريبك اليوم'}
      </p>
    </div>
    <div className="daily__treasure">
      <Treasure opened={progress.openedToday} ready={progress.ready} celebrate={celebratedDay === day}/>
      {progress.ready && !progress.openedToday && <button type="button" className="daily__open"
        onClick={() => { setCelebratedDay(day); onOpen() }}>افتح الصندوق</button>}
      <div role="status">
        {progress.openedToday && <p className="daily__reward">أضفت نجمة إلى مجموعتك!</p>}
        {!progress.ready && !progress.openedToday && <p className="daily__hint">أكمل المهمّات لتفتح الصندوق</p>}
        <p className="daily__collection"><span aria-hidden="true">★</span> نجومك <bdi>{number.format(progress.collected)}</bdi></p>
      </div>
    </div>
  </section>
}
