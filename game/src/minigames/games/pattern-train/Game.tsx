import { useEffect, useRef, useState } from 'react'
import { playSfx } from '../../../audio-director'
import type { Settings } from '../../../store'
import { MiniGameShell } from '../../components/MiniGameShell'
import { calculateStars } from '../../core/session'
import type { GameResult, MiniGameLevel } from '../../core/types'
import { isPatternChoiceCorrect } from './logic'
import type { PatternItem } from './logic'
import type { PatternTrainContent } from './levels'

function CarriageShape({ item }: { item: PatternItem }) {
  return (
    <svg viewBox="0 0 40 40" width={36} height={36} aria-hidden="true">
      {item.shape === 'circle' && <circle cx="20" cy="20" r="14" fill={item.color} stroke="#1e293b" strokeWidth="2.5" />}
      {item.shape === 'square' && <rect x="6" y="6" width="28" height="28" rx="6" fill={item.color} stroke="#1e293b" strokeWidth="2.5" />}
      {item.shape === 'triangle' && <polygon points="20,5 35,34 5,34" fill={item.color} stroke="#1e293b" strokeWidth="2.5" strokeLinejoin="round" />}
      {item.shape === 'star' && (
        <polygon points="20,4 24,14 35,14 26,21 29,33 20,26 11,33 14,21 5,14 16,14" fill={item.color} stroke="#1e293b" strokeWidth="2.5" strokeLinejoin="round" />
      )}
      {item.shape === 'number' && (
        <g>
          <rect x="3" y="5" width="34" height="30" rx="8" fill={item.color} stroke="#1e293b" strokeWidth="2.5" />
          <text x="20" y="25" textAnchor="middle" fill="#fff" fontWeight="900" fontSize="15">{item.label}</text>
        </g>
      )}
    </svg>
  )
}

export function PatternTrainGame({
  level,
  settings,
  onBack,
  onComplete,
}: {
  level: MiniGameLevel<PatternTrainContent>
  settings: Settings
  onBack: () => void
  onComplete: (result: GameResult) => void
}) {
  const [roundIdx, setRoundIdx] = useState(0)
  const [mistakes, setMistakes] = useState(0)
  const [hintsUsed, setHintsUsed] = useState(0)
  const [departing, setDeparting] = useState(false)
  const [feedback, setFeedback] = useState<{ text: string; good: boolean } | null>(null)
  const startedAt = useRef(Date.now())
  const timerRef = useRef<number | null>(null)

  useEffect(() => {
    setRoundIdx(0)
    setMistakes(0)
    setHintsUsed(0)
    setDeparting(false)
    setFeedback(null)
    startedAt.current = Date.now()
    return () => {
      if (timerRef.current !== null) window.clearTimeout(timerRef.current)
    }
  }, [level])

  const round = level.content.rounds[roundIdx]

  function choose(item: PatternItem) {
    if (departing) return
    if (isPatternChoiceCorrect(round, item.id)) {
      playSfx('correct', settings)
      setDeparting(true)
      setFeedback({ text: 'تووت تووت! العربة صحيحة والقطار ينطلق!', good: true })
      timerRef.current = window.setTimeout(() => {
        setDeparting(false)
        if (roundIdx + 1 >= level.content.rounds.length) {
          playSfx('lesson-complete', settings)
          onComplete({
            gameId: 'pattern-train',
            levelId: level.id,
            skillId: level.skillId,
            stars: calculateStars(mistakes, hintsUsed),
            mistakes,
            hintsUsed,
            durationMs: Date.now() - startedAt.current,
          })
        } else {
          setRoundIdx((i) => i + 1)
          setFeedback(null)
        }
      }, 650)
    } else {
      playSfx('try-again', settings)
      setMistakes((m) => m + 1)
      setFeedback({ text: 'ليست هذه العربة! تأمل النمط وحاول مجدداً.', good: false })
    }
  }

  return (
    <MiniGameShell
      title="قطار الأنماط"
      accent="#e9893c"
      level={level}
      progressText={`جولة ${(roundIdx + 1).toLocaleString('ar-EG')} / ${level.content.rounds.length.toLocaleString('ar-EG')}`}
      settings={settings}
      onBack={onBack}
      onHint={() => setHintsUsed((h) => h + 1)}
    >
      <div className="mg-board">
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 8,
            justifyContent: 'center',
            flexWrap: 'wrap',
            padding: '16px 12px',
            borderRadius: 18,
            background: '#e0f2fe',
            border: '2px solid #7dd3fc',
            transform: departing ? 'translateX(-16px)' : 'none',
            transition: 'transform 0.45s ease',
          }}
        >
          <span
            style={{
              padding: '8px 14px',
              borderRadius: 14,
              background: '#ef4444',
              color: '#fff',
              fontWeight: 900,
              border: '2px solid #7f1d1d',
            }}
          >
            🚂 القاطرة
          </span>
          {round.sequence.map((slot, i) => (
            <div
              key={i}
              style={{
                width: 58,
                height: 58,
                borderRadius: 14,
                background: slot ? '#ffffff' : '#fffbeb',
                border: slot ? '2px solid #334155' : '3px dashed #f59e0b',
                display: 'grid',
                placeItems: 'center',
                fontWeight: 900,
                fontSize: '1.2rem',
                color: '#b45309',
              }}
            >
              {slot ? <CarriageShape item={slot} /> : '؟'}
            </div>
          ))}
        </div>

        <div className="mg-choice-row" role="group" aria-label="اختر العربة الناقصة">
          {round.choices.map((c) => (
            <button key={c.id} type="button" className="mg-choice-btn" onClick={() => choose(c)}>
              <CarriageShape item={c} />
              <span>{c.label}</span>
            </button>
          ))}
        </div>

        {feedback && <div className={`mg-feedback ${feedback.good ? 'is-good' : 'is-try'}`}>{feedback.text}</div>}
      </div>
    </MiniGameShell>
  )
}
