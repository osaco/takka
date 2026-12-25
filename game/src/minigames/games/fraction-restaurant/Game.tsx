import { useEffect, useRef, useState } from 'react'
import { Character } from '../../../Art'
import { playCrystalCount, playSfx } from '../../../audio-director'
import type { Settings } from '../../../store'
import { MiniGameShell } from '../../components/MiniGameShell'
import { calculateStars } from '../../core/session'
import type { GameResult, MiniGameLevel } from '../../core/types'
import { isFractionServeValid } from './logic'
import type { FractionRestaurantContent } from './levels'

function slicePath(cx: number, cy: number, r: number, startAngle: number, endAngle: number): string {
  const x1 = cx + r * Math.cos(startAngle)
  const y1 = cy + r * Math.sin(startAngle)
  const x2 = cx + r * Math.cos(endAngle)
  const y2 = cy + r * Math.sin(endAngle)
  const large = endAngle - startAngle > Math.PI ? 1 : 0
  return `M ${cx} ${cy} L ${x1} ${y1} A ${r} ${r} 0 ${large} 1 ${x2} ${y2} Z`
}

export function FractionRestaurantGame({
  level,
  settings,
  onBack,
  onComplete,
}: {
  level: MiniGameLevel<FractionRestaurantContent>
  settings: Settings
  onBack: () => void
  onComplete: (result: GameResult) => void
}) {
  const [orderIdx, setOrderIdx] = useState(0)
  const [cuts, setCuts] = useState(level.content.allowedCuts[0] ?? 2)
  const [selected, setSelected] = useState<boolean[]>(() => Array(level.content.allowedCuts[0] ?? 2).fill(false))
  const [mistakes, setMistakes] = useState(0)
  const [hintsUsed, setHintsUsed] = useState(0)
  const [feedback, setFeedback] = useState<{ text: string; good: boolean } | null>(null)
  const startedAt = useRef(Date.now())

  useEffect(() => {
    const firstCut = level.content.allowedCuts[0] ?? 2
    setOrderIdx(0)
    setCuts(firstCut)
    setSelected(Array(firstCut).fill(false))
    setMistakes(0)
    setHintsUsed(0)
    setFeedback(null)
    startedAt.current = Date.now()
  }, [level])

  const order = level.content.orders[orderIdx]
  const selectedCount = selected.filter(Boolean).length

  function changeCuts(nextCuts: number) {
    playSfx('tap', settings)
    setCuts(nextCuts)
    setSelected(Array(nextCuts).fill(false))
    setFeedback(null)
  }

  function toggleSlice(i: number) {
    const next = selected.map((v, idx) => (idx === i ? !v : v))
    setSelected(next)
    const count = next.filter(Boolean).length
    if (next[i]) playCrystalCount(count, settings)
    else playSfx('tap', settings)
  }

  function serveOrder() {
    if (isFractionServeValid(selectedCount, cuts, order.num, order.den, order.allowEquivalent)) {
      playSfx('correct', settings)
      if (orderIdx + 1 >= level.content.orders.length) {
        playSfx('lesson-complete', settings)
        onComplete({
          gameId: 'fraction-restaurant',
          levelId: level.id,
          skillId: level.skillId,
          stars: calculateStars(mistakes, hintsUsed),
          mistakes,
          hintsUsed,
          durationMs: Date.now() - startedAt.current,
        })
      } else {
        setFeedback({ text: 'طلب لذيذ ومضبوط! إليك الزبون التالي.', good: true })
        const nextCut = level.content.allowedCuts[0] ?? 2
        setOrderIdx((i) => i + 1)
        setCuts(nextCut)
        setSelected(Array(nextCut).fill(false))
      }
    } else {
      playSfx('try-again', settings)
      setMistakes((m) => m + 1)
      setFeedback({ text: `اخترتَ ${selectedCount.toLocaleString('ar-EG')} من ${cuts.toLocaleString('ar-EG')} — راجع الطلب وحاول مجدداً!`, good: false })
    }
  }

  const baseFill = order.food === 'pizza' ? '#fbbf24' : order.food === 'cake' ? '#f472b6' : '#f59e0b'
  const activeFill = order.food === 'pizza' ? '#ef4444' : order.food === 'cake' ? '#db2777' : '#d97706'

  return (
    <MiniGameShell
      title="مطعم الكسور"
      accent="#ef4444"
      level={level}
      progressText={`طلب ${(orderIdx + 1).toLocaleString('ar-EG')} / ${level.content.orders.length.toLocaleString('ar-EG')}`}
      settings={settings}
      onBack={onBack}
      onHint={() => setHintsUsed((h) => h + 1)}
    >
      <div className="mg-board">
        <div className="mg-instruction" style={{ background: '#fff7ed', borderColor: '#fdba74' }}>
          <Character hero={order.customer} pose={feedback?.good ? 'celebrating' : 'pointing'} />
          <div className="mg-instruction__text">
            <strong>{order.label}</strong>
            <span>المحدد حالياً: {selectedCount.toLocaleString('ar-EG')} / {cuts.toLocaleString('ar-EG')}</span>
          </div>
        </div>

        <div className="mg-choice-row" role="group" aria-label="تقطيع الفطيرة">
          {level.content.allowedCuts.map((c) => (
            <button
              key={c}
              type="button"
              className="mg-choice-btn"
              style={{
                borderColor: cuts === c ? '#ef4444' : undefined,
                background: cuts === c ? '#fef2f2' : '#ffffff',
              }}
              onClick={() => changeCuts(c)}
            >
              تقطيع إلى {c.toLocaleString('ar-EG')} قطع
            </button>
          ))}
        </div>

        <div style={{ display: 'grid', placeItems: 'center' }}>
          <svg viewBox="0 0 220 220" width={220} height={220} role="group" aria-label="قطع الطعام">
            <circle cx="110" cy="110" r="96" fill="#d97706" stroke="#78350f" strokeWidth="4" />
            {Array.from({ length: cuts }, (_, i) => {
              const a0 = -Math.PI / 2 + (i * 2 * Math.PI) / cuts
              const a1 = -Math.PI / 2 + ((i + 1) * 2 * Math.PI) / cuts
              const isOn = selected[i]
              return (
                <path
                  key={i}
                  d={slicePath(110, 110, 86, a0, a1)}
                  fill={isOn ? activeFill : baseFill}
                  stroke="#78350f"
                  strokeWidth="3"
                  style={{ cursor: 'pointer', transition: 'fill 0.15s ease' }}
                  onClick={() => toggleSlice(i)}
                />
              )
            })}
          </svg>
        </div>

        <div className="mg-choice-row">
          <button type="button" className="primary" onClick={serveOrder}>
            قدّم الطلب للزبون
          </button>
        </div>

        {feedback && <div className={`mg-feedback ${feedback.good ? 'is-good' : 'is-try'}`}>{feedback.text}</div>}
      </div>
    </MiniGameShell>
  )
}
