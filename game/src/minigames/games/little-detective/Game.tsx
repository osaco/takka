import { useEffect, useRef, useState } from 'react'
import { playSfx } from '../../../audio-director'
import type { Settings } from '../../../store'
import { MiniGameShell } from '../../components/MiniGameShell'
import { calculateStars } from '../../core/session'
import type { GameResult, MiniGameLevel } from '../../core/types'
import { createDetectiveState, isDetectiveComplete, tapDetectiveObject } from './logic'
import type { DetectiveObject } from './logic'
import type { LittleDetectiveContent } from './levels'

function renderSvgObject(obj: DetectiveObject) {
  const cx = (obj.x / 100) * 800
  const cy = (obj.y / 100) * 450
  const k = obj.visualKind ?? 'star'
  return (
    <g key={obj.id} transform={`translate(${cx},${cy})`}>
      {k === 'teapot' && (
        <g stroke="#4a2c18" strokeWidth="3.5" strokeLinejoin="round">
          <ellipse cx="0" cy="6" rx="28" ry="22" fill="#ef4444" />
          <path d="M-26 2 Q-42 -8 -36 12" fill="none" strokeWidth="6" />
          <path d="M24 0 Q38 -12 34 -20" fill="none" strokeWidth="6" />
          <ellipse cx="0" cy="-14" rx="14" ry="6" fill="#fca5a5" />
          <circle cx="0" cy="-22" r="5" fill="#fbbf24" />
        </g>
      )}
      {k === 'pan' && (
        <g stroke="#334155" strokeWidth="3.5">
          <circle cx="0" cy="0" r="24" fill="#94a3b8" />
          <circle cx="0" cy="0" r="17" fill="#475569" />
          <rect x="22" y="-5" width="28" height="10" rx="5" fill="#78350f" />
        </g>
      )}
      {k === 'pot' && (
        <g stroke="#475569" strokeWidth="3.5">
          <rect x="-26" y="-12" width="52" height="34" rx="8" fill="#cbd5e1" />
          <rect x="-30" y="-18" width="60" height="10" rx="5" fill="#94a3b8" />
          <circle cx="0" cy="-24" r="5" fill="#f59e0b" />
        </g>
      )}
      {k === 'apple' && (
        <g stroke="#14532d" strokeWidth="3">
          <circle cx="0" cy="4" r="20" fill="#22c55e" />
          <ellipse cx="8" cy="-18" rx="9" ry="5" transform="rotate(-25 8 -18)" fill="#4ade80" />
        </g>
      )}
      {k === 'banana' && (
        <g stroke="#713f12" strokeWidth="3">
          <path d="M-24 12 Q0 -20 26 8 Q0 4 -24 12 Z" fill="#facc15" />
          <path d="M-20 18 Q4 -12 28 14 Q4 10 -20 18 Z" fill="#fde047" />
        </g>
      )}
      {k === 'cat' && (
        <g stroke="#7c2d12" strokeWidth="3">
          <circle cx="0" cy="4" r="20" fill="#fb923c" />
          <polygon points="-16,-10 -20,-26 -4,-14" fill="#fb923c" />
          <polygon points="16,-10 20,-26 4,-14" fill="#fb923c" />
          <circle cx="-7" cy="2" r="3" fill="#1e293b" />
          <circle cx="7" cy="2" r="3" fill="#1e293b" />
        </g>
      )}
      {k === 'book' && (
        <g stroke="#4a2c18" strokeWidth="3.5" strokeLinejoin="round">
          <path d="M-32 -14 Q-16 -22 0 -12 Q16 -22 32 -14 V18 Q16 10 0 18 Q-16 10 -32 18 Z" fill="#fef3c7" />
          <line x1="0" y1="-12" x2="0" y2="18" />
        </g>
      )}
      {k === 'lantern' && (
        <g stroke="#78350f" strokeWidth="3.5">
          <rect x="-16" y="-14" width="32" height="36" rx="8" fill="#fbbf24" />
          <rect x="-10" y="-6" width="20" height="20" rx="4" fill="#fef9c3" />
          <path d="M-10 -14 Q0 -28 10 -14" fill="none" />
        </g>
      )}
      {k === 'scroll' && (
        <g stroke="#78350f" strokeWidth="3.5">
          <rect x="-28" y="-12" width="56" height="24" rx="6" fill="#fde68a" />
          <rect x="-6" y="-14" width="12" height="28" rx="3" fill="#ef4444" />
        </g>
      )}
      {k === 'globe' && (
        <g stroke="#1e3a8a" strokeWidth="3.5">
          <circle cx="0" cy="-4" r="22" fill="#38bdf8" />
          <path d="M-10 -14 Q4 -4 -6 10 Q8 14 14 0" fill="#4ade80" stroke="none" />
          <path d="M-14 24 H14" stroke="#78350f" strokeWidth="5" strokeLinecap="round" />
        </g>
      )}
      {k === 'clock' && (
        <g stroke="#78350f" strokeWidth="4">
          <circle cx="0" cy="0" r="22" fill="#fffbeb" />
          <path d="M0 0 V-12 M0 0 L10 6" stroke="#1e293b" strokeWidth="3" strokeLinecap="round" />
        </g>
      )}
      {k === 'mug' && (
        <g stroke="#1e3a8a" strokeWidth="3.5">
          <rect x="-16" y="-14" width="28" height="30" rx="6" fill="#60a5fa" />
          <path d="M12 -8 Q24 -8 24 2 Q24 12 12 12" fill="none" strokeWidth="4" />
        </g>
      )}
      {k === 'telescope' && (
        <g stroke="#78350f" strokeWidth="3.5">
          <polygon points="-28,-8 22,-22 26,-6 -24,8" fill="#f59e0b" />
          <line x1="0" y1="2" x2="-14" y2="28" strokeWidth="4" />
          <line x1="0" y1="2" x2="14" y2="28" strokeWidth="4" />
        </g>
      )}
      {k === 'compass' && (
        <g stroke="#78350f" strokeWidth="3.5">
          <circle cx="0" cy="0" r="22" fill="#fbbf24" />
          <circle cx="0" cy="0" r="15" fill="#e0f2fe" />
          <polygon points="0,-11 4,0 0,11 -4,0" fill="#ef4444" stroke="none" />
        </g>
      )}
      {k === 'star' && (
        <polygon
          points="0,-24 7,-8 24,-8 10,3 15,20 0,10 -15,20 -10,3 -24,-8 -7,-8"
          fill="#facc15"
          stroke="#854d0e"
          strokeWidth="3.5"
          strokeLinejoin="round"
        />
      )}
      {k === 'gem' && (
        <polygon
          points="0,-24 20,-6 12,20 -12,20 -20,-6"
          fill="#38bdf8"
          stroke="#0369a1"
          strokeWidth="3.5"
          strokeLinejoin="round"
        />
      )}
    </g>
  )
}

export function LittleDetectiveGame({
  level,
  settings,
  onBack,
  onComplete,
}: {
  level: MiniGameLevel<LittleDetectiveContent>
  settings: Settings
  onBack: () => void
  onComplete: (result: GameResult) => void
}) {
  const [state, setState] = useState(() => createDetectiveState())
  const [feedback, setFeedback] = useState<{ text: string; good: boolean } | null>(null)
  const [hintsUsed, setHintsUsed] = useState(0)
  const [hintTargetId, setHintTargetId] = useState<string | null>(null)
  const startedAt = useRef(Date.now())

  useEffect(() => {
    setState(createDetectiveState())
    setFeedback(null)
    setHintsUsed(0)
    setHintTargetId(null)
    startedAt.current = Date.now()
  }, [level])

  const targets = level.content.objects.filter((o) => o.isTarget)

  function handleTap(obj: DetectiveObject) {
    const { next, outcome } = tapDetectiveObject(level.content.objects, state, obj.id)
    if (outcome === 'already') return
    setState(next)
    setHintTargetId(null)

    if (outcome === 'found') {
      playSfx('correct', settings)
      setFeedback({ text: `رائع! وجدتَ: ${obj.label}`, good: true })
      if (isDetectiveComplete(level.content.objects, next)) {
        playSfx('lesson-complete', settings)
        onComplete({
          gameId: 'little-detective',
          levelId: level.id,
          skillId: level.skillId,
          stars: calculateStars(next.mistakes, hintsUsed),
          mistakes: next.mistakes,
          hintsUsed,
          durationMs: Date.now() - startedAt.current,
        })
      }
    } else {
      playSfx('try-again', settings)
      setFeedback({ text: `هذا (${obj.label}) ليس ضمن المهمة الحالية.`, good: false })
    }
  }

  function handleHint() {
    setHintsUsed((h) => h + 1)
    const nextTarget = targets.find((t) => !state.foundIds.includes(t.id))
    if (nextTarget) setHintTargetId(nextTarget.id)
  }

  const bgPalette =
    level.content.sceneKind === 'kitchen-svg'
      ? { sky: '#fef3c7', floor: '#fed7aa' }
      : level.content.sceneKind === 'library-svg'
        ? { sky: '#ede9fe', floor: '#ddd6fe' }
        : { sky: '#0f172a', floor: '#1e293b' }

  return (
    <MiniGameShell
      title="المحقق الصغير"
      accent="#0284c7"
      level={level}
      progressText={`${state.foundIds.length.toLocaleString('ar-EG')} / ${targets.length.toLocaleString('ar-EG')} أهداف`}
      settings={settings}
      onBack={onBack}
      onHint={handleHint}
    >
      <div className="mg-board">
        <div className="mg-choice-row" aria-label="قائمة الأهداف">
          {targets.map((t) => {
            const found = state.foundIds.includes(t.id)
            return (
              <span
                key={t.id}
                className="mg-shell__badge"
                style={{
                  background: found ? '#e7f8e6' : '#fff',
                  borderColor: found ? '#3f9e3c' : '#cbd5e1',
                  textDecoration: found ? 'line-through' : 'none',
                }}
              >
                {found ? '✓ ' : '🔍 '}
                {t.label}
              </span>
            )
          })}
        </div>

        <div className="mg-detective-scene">
          {level.content.sceneKind === 'garden-img' && level.content.imagePath ? (
            <img
              src={`${import.meta.env.BASE_URL}${level.content.imagePath}`}
              alt={level.title}
              style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
            />
          ) : (
            <svg viewBox="0 0 800 450" style={{ width: '100%', height: '100%', display: 'block' }}>
              <rect width="800" height="270" fill={bgPalette.sky} />
              <rect y="270" width="800" height="180" fill={bgPalette.floor} />
              <line x1="0" y1="270" x2="800" y2="270" stroke="rgba(0,0,0,0.15)" strokeWidth="4" />
              {level.content.objects.map(renderSvgObject)}
            </svg>
          )}

          {level.content.objects.map((obj) => {
            const found = state.foundIds.includes(obj.id)
            const hinted = hintTargetId === obj.id
            return (
              <button
                key={obj.id}
                type="button"
                className={`mg-detective-hotspot${found ? ' is-found' : ''}${hinted ? ' is-hinted' : ''}`}
                style={{
                  left: `${obj.x}%`,
                  top: `${obj.y}%`,
                  width: `${obj.r * 2}%`,
                  height: `${obj.r * 3}%`,
                }}
                aria-label={obj.label}
                onClick={() => handleTap(obj)}
              />
            )
          })}
        </div>

        {feedback && <div className={`mg-feedback ${feedback.good ? 'is-good' : 'is-try'}`}>{feedback.text}</div>}
      </div>
    </MiniGameShell>
  )
}
