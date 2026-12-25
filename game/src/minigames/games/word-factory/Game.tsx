import { useEffect, useRef, useState } from 'react'
import { playSfx } from '../../../audio-director'
import type { Settings } from '../../../store'
import { MiniGameShell } from '../../components/MiniGameShell'
import { calculateStars } from '../../core/session'
import type { GameResult, MiniGameLevel } from '../../core/types'
import { assembledWord, clearFactorySlot, createWordFactoryState, isWordFactoryComplete, pickFactoryTile } from './logic'
import type { WordFactoryContent } from './levels'

const iconUrl = (path: string) => `${import.meta.env.BASE_URL}${path}`

export function WordFactoryGame({
  level,
  settings,
  onBack,
  onComplete,
}: {
  level: MiniGameLevel<WordFactoryContent>
  settings: Settings
  onBack: () => void
  onComplete: (result: GameResult) => void
}) {
  const [pIdx, setPIdx] = useState(0)
  const puzzle = level.content.puzzles[pIdx]
  const [state, setState] = useState(() => createWordFactoryState(puzzle, 77 + pIdx))
  const [totalMistakes, setTotalMistakes] = useState(0)
  const [hintsUsed, setHintsUsed] = useState(0)
  const [feedback, setFeedback] = useState<{ text: string; good: boolean } | null>(null)
  const startedAt = useRef(Date.now())

  useEffect(() => {
    const first = level.content.puzzles[0]
    setPIdx(0)
    setState(createWordFactoryState(first, 77))
    setTotalMistakes(0)
    setHintsUsed(0)
    setFeedback(null)
    startedAt.current = Date.now()
  }, [level])

  function handlePickTile(uid: string) {
    playSfx('drag-pick', settings)
    const next = pickFactoryTile(state, uid)
    setState(next)
    setFeedback(null)
  }

  function handleClearSlot(slotIndex: number) {
    playSfx('tap', settings)
    setState(clearFactorySlot(state, slotIndex))
  }

  function checkWord() {
    if (isWordFactoryComplete(state, puzzle.word)) {
      playSfx('correct', settings)
      if (pIdx + 1 >= level.content.puzzles.length) {
        playSfx('lesson-complete', settings)
        onComplete({
          gameId: 'word-factory',
          levelId: level.id,
          skillId: level.skillId,
          stars: calculateStars(totalMistakes, hintsUsed),
          mistakes: totalMistakes,
          hintsUsed,
          durationMs: Date.now() - startedAt.current,
        })
      } else {
        const nextIdx = pIdx + 1
        setPIdx(nextIdx)
        setState(createWordFactoryState(level.content.puzzles[nextIdx], 77 + nextIdx))
        setFeedback({ text: 'ممتاز! الكلمة التالية على خط الإنتاج.', good: true })
      }
    } else {
      playSfx('try-again', settings)
      setTotalMistakes((m) => m + 1)
      setFeedback({ text: `الكلمة الحالية (${assembledWord(state) || '—'}) غير مطابقة، أعد ترتيب الحروف!`, good: false })
    }
  }

  return (
    <MiniGameShell
      title="مصنع الكلمات"
      accent="#7c3aed"
      level={level}
      progressText={`كلمة ${(pIdx + 1).toLocaleString('ar-EG')} / ${level.content.puzzles.length.toLocaleString('ar-EG')}`}
      settings={settings}
      onBack={onBack}
      onHint={() => setHintsUsed((h) => h + 1)}
    >
      <div className="mg-board">
        <div className="mg-instruction" style={{ background: '#f5f3ff', borderColor: '#c4b5fd' }}>
          {puzzle.icon && <img src={iconUrl(puzzle.icon)} alt="" width={46} height={46} style={{ objectFit: 'contain' }} />}
          <div className="mg-instruction__text">
            <strong>الدليل: {puzzle.clue}</strong>
            <span>اضغط على الحروف بالترتيب لتعبئة الخانات</span>
          </div>
        </div>

        <div className="mg-choice-row" dir={level.dir ?? 'rtl'}>
          {state.slots.map((uid, i) => {
            const tile = uid ? state.tiles.find((t) => t.uid === uid) : null
            return (
              <button
                key={i}
                type="button"
                className="mg-choice-btn"
                style={{
                  minWidth: 56,
                  minHeight: 56,
                  justifyContent: 'center',
                  fontSize: '1.35rem',
                  borderStyle: tile ? 'solid' : 'dashed',
                  borderColor: tile ? '#7c3aed' : '#94a3b8',
                  background: tile ? '#f5f3ff' : '#ffffff',
                }}
                onClick={() => handleClearSlot(i)}
                aria-label={tile ? `حرف ${tile.char}` : 'خانة فارغة'}
              >
                {tile ? tile.char : ''}
              </button>
            )
          })}
        </div>

        <div
          className="mg-token-pool"
          style={{
            background: 'linear-gradient(90deg, #e2e8f0, #cbd5e1)',
            border: '2px solid #64748b',
          }}
        >
          {state.tiles.map((t) => (
            <button
              key={t.uid}
              type="button"
              disabled={t.used}
              className="mg-choice-btn"
              style={{
                minWidth: 50,
                justifyContent: 'center',
                fontSize: '1.25rem',
                opacity: t.used ? 0.35 : 1,
                background: '#fffbeb',
                borderColor: '#d97706',
              }}
              onClick={() => handlePickTile(t.uid)}
            >
              {t.char}
            </button>
          ))}
        </div>

        <div className="mg-choice-row">
          <button type="button" className="primary" onClick={checkWord}>
            شغّل المصنع وتحقق
          </button>
        </div>

        {feedback && <div className={`mg-feedback ${feedback.good ? 'is-good' : 'is-try'}`}>{feedback.text}</div>}
      </div>
    </MiniGameShell>
  )
}
