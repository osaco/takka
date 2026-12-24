import { useId, useState } from 'react'
import type { LearningState } from './engine'
import { dailyProgress, practiceTarget, successTarget } from './daily-progress'
import { ChestArt, StarBadgeIcon } from './ShopArt'
import './daily.css'

const number = new Intl.NumberFormat('ar', { numberingSystem: 'arab' })

const burstParticles = [
  { tx: '-64px', ty: '-54px', rot: '-35deg', color: '#ffe58d', delay: '0.08s', size: '9px' },
  { tx: '-38px', ty: '-72px', rot: '25deg', color: '#48aeff', delay: '0.05s', size: '8px' },
  { tx: '-12px', ty: '-82px', rot: '-18deg', color: '#ffc35f', delay: '0.03s', size: '10px' },
  { tx: '18px', ty: '-80px', rot: '30deg', color: '#69db7c', delay: '0.06s', size: '8px' },
  { tx: '46px', ty: '-68px', rot: '-40deg', color: '#ffe58d', delay: '0.09s', size: '9px' },
  { tx: '68px', ty: '-46px', rot: '45deg', color: '#48aeff', delay: '0.11s', size: '7px' },
  { tx: '-54px', ty: '-22px', rot: '15deg', color: '#ffd98a', delay: '0.12s', size: '7px' },
  { tx: '58px', ty: '-18px', rot: '-25deg', color: '#ffc35f', delay: '0.10s', size: '8px' },
]

function Treasure({ opened, ready, celebrate }: { opened: boolean; ready: boolean; celebrate: boolean }) {
  return (
    <div className="daily__stage" data-open={opened} data-ready={ready && !opened} data-celebrate={celebrate}>
      {celebrate && opened && (
        <div className="daily__burst" aria-hidden="true">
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
        </div>
      )}
      <div className="daily__artWrap" data-open={opened} data-ready={ready && !opened} data-celebrate={celebrate}>
        <span className="daily__glow" aria-hidden="true" />
        <span className="daily__shadow" aria-hidden="true" />
        <ChestArt state={opened ? 'open' : 'closed'} variant="daily" size={146} className="daily__chestImg" />
      </div>
    </div>
  )
}

function Mission({ label, value, target }: { label: string; value: number; target: number }) {
  return (
    <li className="daily__mission">
      <span>{label}</span>
      <progress value={value} max={target} aria-label={label} />
      <bdi className="daily__tally">{number.format(value)} / {number.format(target)}</bdi>
    </li>
  )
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

  return (
    <section className="daily" aria-labelledby={heading} dir="rtl">
      <div className="daily__tasks">
        <h2 id={heading}>مهمّات اليوم</h2>
        <ul>
          <Mission label="حاول في ٣ أنشطة" value={progress.practiced} target={practiceTarget} />
          <Mission label="أجب إجابة صحيحة" value={progress.succeeded} target={successTarget} />
        </ul>
        <p className="daily__streak">
          <span aria-hidden="true">✦</span>
          {progress.streak ? `تدرّبت ${streak} على التوالي!` : 'ابدأ سلسلة تدريبك اليوم'}
        </p>
      </div>
      <div className="daily__treasure">
        <Treasure opened={progress.openedToday} ready={progress.ready} celebrate={celebratedDay === day} />
        {progress.ready && !progress.openedToday && (
          <button
            type="button"
            className="daily__open"
            onClick={() => { setCelebratedDay(day); onOpen() }}
          >
            افتح الصندوق
          </button>
        )}
        <div role="status">
          {progress.openedToday && <p className="daily__reward">أضفت نجمة إلى مجموعتك!</p>}
          {!progress.ready && !progress.openedToday && <p className="daily__hint">أكمل المهمّات لتفتح الصندوق</p>}
          <p className="daily__collection">
            <StarBadgeIcon size={17} />
            <span>نجومك <bdi>{number.format(progress.collected)}</bdi></span>
          </p>
        </div>
      </div>
    </section>
  )
}
