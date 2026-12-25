import { useEffect, useRef, useState } from 'react'
import { playSfx } from '../../../audio-director'
import type { Settings } from '../../../store'
import { MiniGameShell } from '../../components/MiniGameShell'
import { calculateStars } from '../../core/session'
import type { GameResult, MiniGameLevel } from '../../core/types'
import { beamTiltDegrees, isBalanceExact, sumWeights } from './logic'
import type { TreasureBalanceContent } from './levels'

const iconUrl = (path: string) => `${import.meta.env.BASE_URL}${path}`

export function TreasureBalanceGame({
  level,
  settings,
  onBack,
  onComplete,
}: {
  level: MiniGameLevel<TreasureBalanceContent>
  settings: Settings
  onBack: () => void
  onComplete: (result: GameResult) => void
}) {
  const [placedIds, setPlacedIds] = useState<string[]>([])
  const [mistakes, setMistakes] = useState(0)
  const [hintsUsed, setHintsUsed] = useState(0)
  const [solved, setSolved] = useState(false)
  const startedAt = useRef(Date.now())

  useEffect(() => {
    setPlacedIds([])
    setMistakes(0)
    setHintsUsed(0)
    setSolved(false)
    startedAt.current = Date.now()
  }, [level])

  const currentWeight = sumWeights(level.content.weights, placedIds)
  const target = level.content.targetWeight
  const tilt = beamTiltDegrees(target, currentWeight)

  function toggleWeight(id: string) {
    if (solved) return
    const exists = placedIds.includes(id)
    const next = exists ? placedIds.filter((x) => x !== id) : [...placedIds, id]
    setPlacedIds(next)
    const nextWeight = sumWeights(level.content.weights, next)

    if (isBalanceExact(target, nextWeight)) {
      playSfx('scale-balance', settings)
      playSfx('chest-open', settings)
      setSolved(true)
      onComplete({
        gameId: 'treasure-balance',
        levelId: level.id,
        skillId: level.skillId,
        stars: calculateStars(mistakes, hintsUsed),
        mistakes,
        hintsUsed,
        durationMs: Date.now() - startedAt.current,
      })
    } else {
      if (nextWeight > target) setMistakes((m) => m + 1)
      playSfx('scale-tilt', settings)
    }
  }

  return (
    <MiniGameShell
      title="ميزان الكنز"
      accent="#d97706"
      level={level}
      progressText={`الوزن: ${currentWeight.toLocaleString('ar-EG')} / ${target.toLocaleString('ar-EG')}`}
      settings={settings}
      onBack={onBack}
      onHint={() => setHintsUsed((h) => h + 1)}
    >
      <div className="mg-board">
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 20, flexWrap: 'wrap' }}>
          <img
            src={iconUrl(solved ? 'chests/chest-open.png' : 'chests/chest-closed.png')}
            alt=""
            width={108}
            height={108}
            style={{ objectFit: 'contain' }}
          />
          <svg viewBox="0 0 280 150" width={280} height={150} aria-label="ميزان الكفتين">
            <rect x="132" y="34" width="16" height="98" rx="6" fill="#92400e" />
            <rect x="90" y="128" width="100" height="14" rx="7" fill="#78350f" />
            <g transform={`rotate(${tilt} 140 42)`} style={{ transition: 'transform 0.3s ease' }}>
              <rect x="34" y="36" width="212" height="10" rx="5" fill="#f59e0b" stroke="#78350f" strokeWidth="2" />
              <line x1="50" y1="44" x2="50" y2="86" stroke="#78350f" strokeWidth="3" />
              <rect x="20" y="86" width="60" height="14" rx="7" fill="#fbbf24" stroke="#78350f" strokeWidth="2" />
              <text x="50" y="78" textAnchor="middle" fontWeight="900" fontSize="18" fill="#1e293b">
                {target.toLocaleString('ar-EG')}
              </text>
              <line x1="230" y1="44" x2="230" y2="86" stroke="#78350f" strokeWidth="3" />
              <rect x="200" y="86" width="60" height="14" rx="7" fill="#fbbf24" stroke="#78350f" strokeWidth="2" />
              <text x="230" y="78" textAnchor="middle" fontWeight="900" fontSize="18" fill={solved ? '#15803d' : '#1e293b'}>
                {currentWeight.toLocaleString('ar-EG')}
              </text>
            </g>
            <circle cx="140" cy="41" r="9" fill="#fde047" stroke="#78350f" strokeWidth="2.5" />
          </svg>
        </div>

        <div className="mg-token-pool" aria-label="الأوزان المتاحة">
          {level.content.weights.map((w) => {
            const active = placedIds.includes(w.id)
            return (
              <button
                key={w.id}
                type="button"
                className={`mg-token${active ? ' is-selected' : ''}`}
                onClick={() => toggleWeight(w.id)}
              >
                <img src={iconUrl(w.icon)} alt="" width={24} height={24} style={{ objectFit: 'contain' }} />
                <span>{w.label}</span>
              </button>
            )
          })}
        </div>

        {currentWeight > target && (
          <div className="mg-feedback is-try">الكفّة أثقل من المطلوب! أزل أحد الأوزان.</div>
        )}
      </div>
    </MiniGameShell>
  )
}
