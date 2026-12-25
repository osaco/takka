import { useEffect, useRef, useState } from 'react'
import { playSfx } from '../../../audio-director'
import type { Settings } from '../../../store'
import { MiniGameShell } from '../../components/MiniGameShell'
import { calculateStars } from '../../core/session'
import type { GameResult, MiniGameLevel } from '../../core/types'
import { createSortingState, isSortingComplete, placeSortItem } from './logic'
import type { SortingContent } from './levels'

const iconUrl = (path: string) => `${import.meta.env.BASE_URL}${path}`

export function SortingBasketsGame({
  level,
  settings,
  onBack,
  onComplete,
}: {
  level: MiniGameLevel<SortingContent>
  settings: Settings
  onBack: () => void
  onComplete: (result: GameResult) => void
}) {
  const [state, setState] = useState(() => createSortingState(level.content.baskets, level.content.items))
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [feedback, setFeedback] = useState<{ text: string; good: boolean } | null>(null)
  const [hintsUsed, setHintsUsed] = useState(0)
  const startedAt = useRef(Date.now())

  useEffect(() => {
    setState(createSortingState(level.content.baskets, level.content.items))
    setSelectedId(null)
    setFeedback(null)
    setHintsUsed(0)
    startedAt.current = Date.now()
  }, [level])

  function handlePlace(itemId: string, basketId: string) {
    const { next, correct } = placeSortItem(state, itemId, basketId)
    setState(next)
    setSelectedId(null)
    if (correct) {
      playSfx('drag-drop', settings)
      setFeedback({ text: 'أحسنت! في السلة الصحيحة.', good: true })
      if (isSortingComplete(next)) {
        playSfx('lesson-complete', settings)
        onComplete({
          gameId: 'sorting-baskets',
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
      setFeedback({ text: 'جرّب سلة أخرى!', good: false })
    }
  }

  const total = level.content.items.length
  const doneCount = total - state.remaining.length

  return (
    <MiniGameShell
      title="سلال التصنيف"
      accent="#3f9e3c"
      level={level}
      progressText={`${doneCount.toLocaleString('ar-EG')} / ${total.toLocaleString('ar-EG')} عناصر`}
      settings={settings}
      onBack={onBack}
      onHint={() => setHintsUsed((h) => h + 1)}
    >
      <div className="mg-board">
        <div className="mg-baskets">
          {level.content.baskets.map((basket) => {
            const itemsInBasket = state.placed[basket.id] ?? []
            return (
              <div
                key={basket.id}
                role="button"
                tabIndex={0}
                className={`mg-basket${selectedId ? ' is-target' : ''}`}
                style={{ borderColor: basket.accent }}
                onDragOver={(e) => e.preventDefault()}
                onDrop={(e) => {
                  e.preventDefault()
                  const droppedId = e.dataTransfer.getData('text/plain') || selectedId
                  if (droppedId) handlePlace(droppedId, basket.id)
                }}
                onClick={() => {
                  if (selectedId) handlePlace(selectedId, basket.id)
                }}
                onKeyDown={(e) => {
                  if ((e.key === 'Enter' || e.key === ' ') && selectedId) {
                    e.preventDefault()
                    handlePlace(selectedId, basket.id)
                  }
                }}
              >
                {basket.icon && <img src={iconUrl(basket.icon)} alt="" width={36} height={36} style={{ objectFit: 'contain' }} />}
                <strong style={{ color: '#1f2e45' }}>{basket.label}</strong>
                <small style={{ color: '#56657c' }}>
                  {itemsInBasket.length.toLocaleString('ar-EG')} عناصر
                </small>
              </div>
            )
          })}
        </div>

        <div className="mg-token-pool" aria-label="العناصر المتاحة للتصنيف">
          {state.remaining.map((item) => {
            const isSel = selectedId === item.id
            return (
              <button
                key={item.id}
                type="button"
                draggable
                className={`mg-token${isSel ? ' is-selected' : ''}`}
                onDragStart={(e) => {
                  playSfx('drag-pick', settings)
                  e.dataTransfer.setData('text/plain', item.id)
                  setSelectedId(item.id)
                }}
                onClick={() => {
                  playSfx('tap', settings)
                  setSelectedId(isSel ? null : item.id)
                }}
              >
                {item.icon && <img src={iconUrl(item.icon)} alt="" width={24} height={24} style={{ objectFit: 'contain' }} />}
                <span>{item.label}</span>
              </button>
            )
          })}
        </div>

        {feedback && <div className={`mg-feedback ${feedback.good ? 'is-good' : 'is-try'}`}>{feedback.text}</div>}
      </div>
    </MiniGameShell>
  )
}
