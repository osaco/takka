import { useEffect, useRef, useState } from 'react'
import { playSfx } from '../../../audio-director'
import type { Settings } from '../../../store'
import { MiniGameShell } from '../../components/MiniGameShell'
import { calculateStars } from '../../core/session'
import type { GameResult, MiniGameLevel } from '../../core/types'
import { computeShadowGeometry, isShadowExperimentMatched } from './logic'
import type { ShadowObjectShape } from './logic'
import type { ShadowLabContent } from './levels'

function LabShape({ shape, isShadow = false }: { shape: ShadowObjectShape; isShadow?: boolean }) {
  const fill = isShadow ? 'rgba(15, 23, 42, 0.55)' : undefined
  const stroke = isShadow ? 'none' : '#1e293b'
  return (
    <g>
      {shape === 'cube' && (
        <rect x="-22" y="-26" width="44" height="44" rx="6" fill={fill ?? '#38bdf8'} stroke={stroke} strokeWidth="3" />
      )}
      {shape === 'sphere' && (
        <circle cx="0" cy="-6" r="24" fill={fill ?? '#f472b6'} stroke={stroke} strokeWidth="3" />
      )}
      {shape === 'cone' && (
        <polygon points="0,-34 24,18 -24,18" fill={fill ?? '#fb923c'} stroke={stroke} strokeWidth="3" strokeLinejoin="round" />
      )}
      {shape === 'tree' && (
        <g>
          <rect x="-6" y="0" width="12" height="20" fill={fill ?? '#92400e'} stroke={stroke} strokeWidth="2.5" />
          <circle cx="0" cy="-14" r="22" fill={fill ?? '#4ade80'} stroke={stroke} strokeWidth="3" />
        </g>
      )}
      {shape === 'star' && (
        <polygon
          points="0,-32 8,-10 30,-10 12,4 18,26 0,13 -18,26 -12,4 -30,-10 -8,-10"
          fill={fill ?? '#facc15'}
          stroke={stroke}
          strokeWidth="3"
          strokeLinejoin="round"
        />
      )}
    </g>
  )
}

const ANGLES = [-60, -45, -30, 0, 30, 45, 60]
const DISTANCES = [1, 2, 3]

export function ShadowLaboratoryGame({
  level,
  settings,
  onBack,
  onComplete,
}: {
  level: MiniGameLevel<ShadowLabContent>
  settings: Settings
  onBack: () => void
  onComplete: (result: GameResult) => void
}) {
  const [angle, setAngle] = useState(level.content.mode === 'match-shape' ? level.content.targetAngle : 30)
  const [distance, setDistance] = useState(level.content.mode === 'match-shape' ? level.content.targetDistance : 2)
  const [mistakes, setMistakes] = useState(0)
  const [hintsUsed, setHintsUsed] = useState(0)
  const [feedback, setFeedback] = useState<{ text: string; good: boolean } | null>(null)
  const startedAt = useRef(Date.now())

  useEffect(() => {
    setAngle(level.content.mode === 'match-shape' ? level.content.targetAngle : 30)
    setDistance(level.content.mode === 'match-shape' ? level.content.targetDistance : 2)
    setMistakes(0)
    setHintsUsed(0)
    setFeedback(null)
    startedAt.current = Date.now()
  }, [level])

  const shadow = computeShadowGeometry(angle, distance)
  const targetShadow = computeShadowGeometry(level.content.targetAngle, level.content.targetDistance)

  const rad = (angle * Math.PI) / 180
  const lampRadius = 70 + distance * 22
  const lampX = 180 + Math.sin(rad) * lampRadius
  const lampY = 140 - Math.cos(rad) * lampRadius

  function checkExperiment() {
    if (isShadowExperimentMatched(angle, distance, level.content.targetAngle, level.content.targetDistance, 5)) {
      playSfx('correct', settings)
      playSfx('lesson-complete', settings)
      onComplete({
        gameId: 'shadow-laboratory',
        levelId: level.id,
        skillId: level.skillId,
        stars: calculateStars(mistakes, hintsUsed),
        mistakes,
        hintsUsed,
        durationMs: Date.now() - startedAt.current,
      })
    } else {
      playSfx('try-again', settings)
      setMistakes((m) => m + 1)
      setFeedback({ text: 'راقب موقع الظل وحجمه مقارنة بالهدف وحاول مجدداً!', good: false })
    }
  }

  function pickShape(shape: ShadowObjectShape) {
    if (shape === level.content.objectShape) {
      playSfx('correct', settings)
      playSfx('lesson-complete', settings)
      onComplete({
        gameId: 'shadow-laboratory',
        levelId: level.id,
        skillId: level.skillId,
        stars: calculateStars(mistakes, hintsUsed),
        mistakes,
        hintsUsed,
        durationMs: Date.now() - startedAt.current,
      })
    } else {
      playSfx('try-again', settings)
      setMistakes((m) => m + 1)
      setFeedback({ text: 'هذا المجسم لا يطابق شكل الظل! جرّب مجسماً آخر.', good: false })
    }
  }

  return (
    <MiniGameShell
      title="مختبر الظلال"
      accent="#0284c7"
      level={level}
      progressText={level.content.mode === 'align-light' ? `زاوية ${angle}° · مسافة ${distance}` : 'تطابق الشكل'}
      settings={settings}
      onBack={onBack}
      onHint={() => setHintsUsed((h) => h + 1)}
    >
      <div className="mg-board">
        <div style={{ display: 'grid', placeItems: 'center' }}>
          <svg viewBox="0 0 360 220" style={{ width: '100%', maxWidth: 420, borderRadius: 18, background: '#0f172a' }}>
            <rect x="0" y="162" width="360" height="58" fill="#334155" />
            <line x1={lampX} y1={lampY} x2={180 + shadow.offsetX} y2="178" stroke="rgba(253, 224, 71, 0.25)" strokeWidth="28" />

            {/* Target ghost shadow guide in align-light mode */}
            {level.content.mode === 'align-light' && (
              <g transform={`translate(${180 + targetShadow.offsetX}, 178) scale(${targetShadow.scaleX}, ${targetShadow.scaleY})`}>
                <ellipse cx="0" cy="0" rx="28" ry="22" fill="none" stroke="#fde047" strokeWidth="3" strokeDasharray="5 4" />
              </g>
            )}

            {/* Dynamic calculated shadow */}
            <g transform={`translate(${180 + shadow.offsetX}, 178) scale(${shadow.scaleX}, ${shadow.scaleY})`}>
              <LabShape shape={level.content.objectShape} isShadow />
            </g>

            {/* Object on stand (hidden in match-shape mode) */}
            {level.content.mode === 'align-light' && (
              <g transform="translate(180, 146)">
                <LabShape shape={level.content.objectShape} />
              </g>
            )}

            {/* Interactive Lamp */}
            <g transform={`translate(${lampX}, ${lampY})`}>
              <circle cx="0" cy="0" r="14" fill="#fde047" stroke="#f59e0b" strokeWidth="3" />
              <text x="0" y="5" textAnchor="middle" fontSize="14">💡</text>
            </g>
          </svg>
        </div>

        {level.content.mode === 'align-light' ? (
          <>
            <div className="mg-choice-row" role="group" aria-label="زاوية المصباح">
              {ANGLES.map((a) => (
                <button
                  key={a}
                  type="button"
                  className="mg-choice-btn"
                  style={{ borderColor: angle === a ? '#0284c7' : undefined, background: angle === a ? '#e0f2fe' : '#fff' }}
                  onClick={() => { playSfx('tap', settings); setAngle(a); setFeedback(null) }}
                >
                  {a}°
                </button>
              ))}
            </div>
            <div className="mg-choice-row" role="group" aria-label="مسافة المصباح">
              {DISTANCES.map((d) => (
                <button
                  key={d}
                  type="button"
                  className="mg-choice-btn"
                  style={{ borderColor: distance === d ? '#0284c7' : undefined, background: distance === d ? '#e0f2fe' : '#fff' }}
                  onClick={() => { playSfx('tap', settings); setDistance(d); setFeedback(null) }}
                >
                  مسافة {d === 1 ? 'قريبة (١)' : d === 2 ? 'متوسطة (٢)' : 'بعيدة (٣)'}
                </button>
              ))}
            </div>
            <div className="mg-choice-row">
              <button type="button" className="primary" onClick={checkExperiment}>
                افحص التجربة
              </button>
            </div>
          </>
        ) : (
          <div className="mg-choice-row" role="group" aria-label="اختر المجسم">
            {level.content.choices?.map((c) => (
              <button key={c.id} type="button" className="mg-choice-btn" onClick={() => pickShape(c.shape)}>
                {c.label}
              </button>
            ))}
          </div>
        )}

        {feedback && <div className={`mg-feedback ${feedback.good ? 'is-good' : 'is-try'}`}>{feedback.text}</div>}
      </div>
    </MiniGameShell>
  )
}
