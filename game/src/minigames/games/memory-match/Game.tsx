import { useEffect, useRef, useState } from 'react'
import { playSfx } from '../../../audio-director'
import type { Settings } from '../../../store'
import { MiniGameShell } from '../../components/MiniGameShell'
import { calculateStars } from '../../core/session'
import type { GameResult, MiniGameLevel } from '../../core/types'
import { clearMemoryFlipped, createMemoryState, flipMemoryCard, isMemoryComplete } from './logic'
import type { MemoryMatchContent } from './levels'

const iconUrl = (path: string) => `${import.meta.env.BASE_URL}${path}`

export function MemoryMatchGame({
  level,
  settings,
  onBack,
  onComplete,
}: {
  level: MiniGameLevel<MemoryMatchContent>
  settings: Settings
  onBack: () => void
  onComplete: (result: GameResult) => void
}) {
  const [state, setState] = useState(() => createMemoryState(level.content.pairs, level.content.seed))
  const [hintsUsed, setHintsUsed] = useState(0)
  const startedAt = useRef(Date.now())
  const timerRef = useRef<number | null>(null)

  useEffect(() => {
    setState(createMemoryState(level.content.pairs, level.content.seed))
    setHintsUsed(0)
    startedAt.current = Date.now()
    return () => {
      if (timerRef.current !== null) window.clearTimeout(timerRef.current)
    }
  }, [level])

  function handleFlip(index: number) {
    const { next, outcome } = flipMemoryCard(state, index)
    if (outcome === 'ignored') return
    setState(next)

    if (outcome === 'first') {
      playSfx('tap', settings)
      return
    }
    if (outcome === 'match') {
      playSfx('correct', settings)
      if (isMemoryComplete(next)) {
        playSfx('lesson-complete', settings)
        onComplete({
          gameId: 'memory-match',
          levelId: level.id,
          skillId: level.skillId,
          stars: calculateStars(next.mistakes, hintsUsed),
          mistakes: next.mistakes,
          hintsUsed,
          durationMs: Date.now() - startedAt.current,
        })
      }
      return
    }
    if (outcome === 'mismatch') {
      playSfx('try-again', settings)
      if (timerRef.current !== null) window.clearTimeout(timerRef.current)
      timerRef.current = window.setTimeout(() => {
        setState((cur) => clearMemoryFlipped(cur))
      }, 650)
    }
  }

  const matchedPairs = state.cards.filter((c) => c.matched).length / 2
  const totalPairs = level.content.pairs.length

  return (
    <MiniGameShell
      title="ذاكرة الوادي"
      accent="#f5b452"
      level={level}
      progressText={`${matchedPairs.toLocaleString('ar-EG')} / ${totalPairs.toLocaleString('ar-EG')} أزواج · ${state.moves.toLocaleString('ar-EG')} خطوة`}
      settings={settings}
      onBack={onBack}
      onHint={() => setHintsUsed((h) => h + 1)}
    >
      <div className="mg-board">
        <div
          className="mg-memory-grid"
          style={{ gridTemplateColumns: `repeat(${level.content.columns}, minmax(88px, 118px))` }}
        >
          {state.cards.map((card, i) => {
            const isOpen = card.matched || state.flipped.includes(i)
            return (
              <button
                key={card.uid}
                type="button"
                className={`mg-memory-card${isOpen ? ' is-open' : ''}${card.matched ? ' is-matched' : ''}`}
                aria-label={isOpen ? card.label : 'بطاقة مغلقة'}
                onClick={() => handleFlip(i)}
              >
                {isOpen ? (
                  <span style={{ display: 'grid', placeItems: 'center', gap: 4 }}>
                    {card.icon && <img src={iconUrl(card.icon)} alt="" width={34} height={34} style={{ objectFit: 'contain' }} />}
                    <span>{card.label}</span>
                  </span>
                ) : (
                  <img src={iconUrl('icons/star.png')} alt="" width={30} height={30} style={{ opacity: 0.85 }} />
                )}
              </button>
            )
          })}
        </div>
      </div>
    </MiniGameShell>
  )
}
