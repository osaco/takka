import { useEffect, useRef, useState } from 'react'
import { playSfx } from '../../../audio-director'
import type { Settings } from '../../../store'
import { MiniGameShell } from '../../components/MiniGameShell'
import { calculateStars } from '../../core/session'
import type { GameResult, MiniGameLevel } from '../../core/types'
import { allDoorsUnlocked, isDoorKeyMatch } from './logic'
import type { VocabDoor } from './logic'
import type { VocabDoorsContent } from './levels'

export function VocabularyDoorsGame({
  level,
  settings,
  onBack,
  onComplete,
}: {
  level: MiniGameLevel<VocabDoorsContent>
  settings: Settings
  onBack: () => void
  onComplete: (result: GameResult) => void
}) {
  const [selectedKey, setSelectedKey] = useState<string | null>(null)
  const [unlocked, setUnlocked] = useState<string[]>([])
  const [usedKeys, setUsedKeys] = useState<string[]>([])
  const [mistakes, setMistakes] = useState(0)
  const [hintsUsed, setHintsUsed] = useState(0)
  const [feedback, setFeedback] = useState<{ text: string; good: boolean } | null>(null)
  const startedAt = useRef(Date.now())

  useEffect(() => {
    setSelectedKey(null)
    setUnlocked([])
    setUsedKeys([])
    setMistakes(0)
    setHintsUsed(0)
    setFeedback(null)
    startedAt.current = Date.now()
  }, [level])

  function tryDoor(door: VocabDoor) {
    if (unlocked.includes(door.id) || !selectedKey) return
    if (isDoorKeyMatch(door, selectedKey)) {
      playSfx('unlock', settings)
      const nextUnlocked = [...unlocked, door.id]
      setUnlocked(nextUnlocked)
      setUsedKeys((k) => [...k, selectedKey])
      setSelectedKey(null)
      setFeedback({ text: 'انفتح الباب السحري!', good: true })

      if (allDoorsUnlocked(level.content.doors, nextUnlocked)) {
        playSfx('lesson-complete', settings)
        onComplete({
          gameId: 'vocabulary-doors',
          levelId: level.id,
          skillId: level.skillId,
          stars: calculateStars(mistakes, hintsUsed),
          mistakes,
          hintsUsed,
          durationMs: Date.now() - startedAt.current,
        })
      }
    } else {
      playSfx('try-again', settings)
      setMistakes((m) => m + 1)
      setFeedback({ text: 'هذا المفتاح لا يفتح هذا الباب، جرّب مفتاحاً آخر!', good: false })
    }
  }

  return (
    <MiniGameShell
      title="أبواب المفردات"
      accent="#6366f1"
      level={level}
      progressText={`${unlocked.length.toLocaleString('ar-EG')} / ${level.content.doors.length.toLocaleString('ar-EG')} أبواب`}
      settings={settings}
      onBack={onBack}
      onHint={() => setHintsUsed((h) => h + 1)}
    >
      <div className="mg-board">
        <div className="mg-baskets">
          {level.content.doors.map((door) => {
            const isOpen = unlocked.includes(door.id)
            return (
              <button
                key={door.id}
                type="button"
                className="mg-basket"
                style={{
                  borderStyle: 'solid',
                  borderColor: isOpen ? '#3f9e3c' : door.color,
                  background: isOpen ? '#e7f8e6' : '#ffffff',
                }}
                onClick={() => tryDoor(door)}
              >
                <svg viewBox="0 0 64 80" width={64} height={80} aria-hidden="true">
                  <path
                    d="M10 76 V28 A22 22 0 0 1 54 28 V76 Z"
                    fill={isOpen ? '#fef3c7' : door.color}
                    stroke="#334155"
                    strokeWidth="3.5"
                  />
                  {!isOpen && <circle cx="44" cy="48" r="4.5" fill="#fbbf24" stroke="#78350f" strokeWidth="2" />}
                  {isOpen && <text x="32" y="52" textAnchor="middle" fontSize="22">✨</text>}
                </svg>
                <strong style={{ color: '#1f2e45', fontSize: '1rem' }}>{door.clue}</strong>
                <small style={{ color: isOpen ? '#1e5b1c' : '#64748b' }}>
                  {isOpen ? 'مفتوح ✓' : selectedKey ? 'اضغط لفتحه بالمفتاح' : 'مقفل'}
                </small>
              </button>
            )
          })}
        </div>

        <div className="mg-token-pool" aria-label="المفاتيح الذهبية">
          {level.content.keys.map((k) => {
            const used = usedKeys.includes(k.id)
            const isSel = selectedKey === k.id
            return (
              <button
                key={k.id}
                type="button"
                disabled={used}
                className={`mg-token${isSel ? ' is-selected' : ''}`}
                style={{
                  opacity: used ? 0.35 : 1,
                  background: isSel ? '#fef3c7' : '#fffbeb',
                  borderColor: isSel ? '#d97706' : '#f59e0b',
                }}
                onClick={() => {
                  playSfx('tap', settings)
                  setSelectedKey(isSel ? null : k.id)
                }}
              >
                <span>🗝️ {k.label}</span>
              </button>
            )
          })}
        </div>

        {feedback && <div className={`mg-feedback ${feedback.good ? 'is-good' : 'is-try'}`}>{feedback.text}</div>}
      </div>
    </MiniGameShell>
  )
}
