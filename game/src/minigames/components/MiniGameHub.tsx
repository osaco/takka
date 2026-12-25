import { lazy, Suspense, useState } from 'react'
import { playSfx } from '../../audio-director'
import type { EconomyState } from '../../gems-store'
import type { Settings } from '../../store'
import { countCompletedInGame } from '../core/session'
import { MINI_GAMES, getMiniGameById } from '../core/registry'
import type { GameResult, MiniGameId } from '../core/types'
import { CompletionModal } from './CompletionModal'
import { LevelSelect } from './LevelSelect'
import './minigames.css'

const iconUrl = (path: string) => `${import.meta.env.BASE_URL}${path}`

const MemoryMatchGame = lazy(() => import('../games/memory-match/Game').then((m) => ({ default: m.MemoryMatchGame })))
const SortingBasketsGame = lazy(() => import('../games/sorting-baskets/Game').then((m) => ({ default: m.SortingBasketsGame })))
const LittleDetectiveGame = lazy(() => import('../games/little-detective/Game').then((m) => ({ default: m.LittleDetectiveGame })))
const FractionRestaurantGame = lazy(() => import('../games/fraction-restaurant/Game').then((m) => ({ default: m.FractionRestaurantGame })))
const PatternTrainGame = lazy(() => import('../games/pattern-train/Game').then((m) => ({ default: m.PatternTrainGame })))
const WordFactoryGame = lazy(() => import('../games/word-factory/Game').then((m) => ({ default: m.WordFactoryGame })))
const VocabularyDoorsGame = lazy(() => import('../games/vocabulary-doors/Game').then((m) => ({ default: m.VocabularyDoorsGame })))
const TreasureBalanceGame = lazy(() => import('../games/treasure-balance/Game').then((m) => ({ default: m.TreasureBalanceGame })))
const MultiplicationMazeGame = lazy(() => import('../games/multiplication-maze/Game').then((m) => ({ default: m.MultiplicationMazeGame })))
const ShadowLaboratoryGame = lazy(() => import('../games/shadow-laboratory/Game').then((m) => ({ default: m.ShadowLaboratoryGame })))

export function MiniGameHub({
  economy,
  settings,
  onCompleteGame,
}: {
  economy?: EconomyState
  settings: Settings
  onCompleteGame?: (result: GameResult) => { awardedGems: number; awardedXp: number }
}) {
  const [activeGameId, setActiveGameId] = useState<MiniGameId | null>(null)
  const [levelIndex, setLevelIndex] = useState<number | null>(null)
  const [completion, setCompletion] = useState<{
    result: GameResult
    awardedGems: number
    awardedXp: number
    objective: string
  } | null>(null)
  const [replayKey, setReplayKey] = useState(0)

  const activeGame = activeGameId ? getMiniGameById(activeGameId) : undefined

  if (activeGame && levelIndex !== null) {
    const level = activeGame.levels[levelIndex]
    if (completion) {
      return (
        <CompletionModal
          stars={completion.result.stars}
          objective={completion.objective}
          awardedGems={completion.awardedGems}
          awardedXp={completion.awardedXp}
          hasNext={levelIndex + 1 < activeGame.levels.length}
          settings={settings}
          onNext={() => {
            setCompletion(null)
            setLevelIndex(levelIndex + 1)
          }}
          onReplay={() => {
            setCompletion(null)
            setReplayKey((k) => k + 1)
          }}
          onBack={() => {
            setCompletion(null)
            setLevelIndex(null)
          }}
        />
      )
    }

    const handleComplete = (result: GameResult) => {
      const reward = onCompleteGame?.(result) ?? { awardedGems: 0, awardedXp: 0 }
      setCompletion({
        result,
        awardedGems: reward.awardedGems,
        awardedXp: reward.awardedXp,
        objective: level.objective,
      })
    }

    const commonProps = {
      key: `${level.id}-${replayKey}`,
      level,
      settings,
      onBack: () => setLevelIndex(null),
      onComplete: handleComplete,
    }

    return (
      <Suspense fallback={<div className="panel" style={{ padding: 24, textAlign: 'center' }}>جارٍ تحميل المغامرة...</div>}>
        {activeGame.id === 'memory-match' && <MemoryMatchGame {...commonProps} />}
        {activeGame.id === 'sorting-baskets' && <SortingBasketsGame {...commonProps} />}
        {activeGame.id === 'little-detective' && <LittleDetectiveGame {...commonProps} />}
        {activeGame.id === 'fraction-restaurant' && <FractionRestaurantGame {...commonProps} />}
        {activeGame.id === 'pattern-train' && <PatternTrainGame {...commonProps} />}
        {activeGame.id === 'word-factory' && <WordFactoryGame {...commonProps} />}
        {activeGame.id === 'vocabulary-doors' && <VocabularyDoorsGame {...commonProps} />}
        {activeGame.id === 'treasure-balance' && <TreasureBalanceGame {...commonProps} />}
        {activeGame.id === 'multiplication-maze' && <MultiplicationMazeGame {...commonProps} />}
        {activeGame.id === 'shadow-laboratory' && <ShadowLaboratoryGame {...commonProps} />}
      </Suspense>
    )
  }

  if (activeGame) {
    return (
      <LevelSelect
        title={activeGame.title}
        subtitle={activeGame.subtitle}
        iconPath={activeGame.iconPath}
        accent={activeGame.accent}
        levels={activeGame.levels}
        progress={economy?.miniGames}
        gameId={activeGame.id}
        settings={settings}
        onSelectLevel={(idx) => setLevelIndex(idx)}
        onBack={() => setActiveGameId(null)}
      />
    )
  }

  return (
    <section className="mg-hub" aria-label="مغامرات تِكّة المصغرة">
      <div className="mg-hub__header">
        <div className="mg-hub__title">
          <img src={iconUrl('icons/trophy.png')} alt="" width={34} height={34} />
          <div>
            <h3>مغامرات تِكّة المصغرة</h3>
            <small style={{ color: '#56657c' }}>١٠ ألعاب تعليمية تفاعلية عبر ٥ عوالم متدرجة</small>
          </div>
        </div>
      </div>

      <div className="mg-hub__grid">
        {MINI_GAMES.map((game) => {
          const done = countCompletedInGame(game.id, game.levels, economy?.miniGames)
          return (
            <button
              key={game.id}
              type="button"
              className="mg-card"
              style={{ '--mg-accent': game.accent } as React.CSSProperties}
              onClick={() => {
                playSfx('panel-reveal', settings)
                setActiveGameId(game.id)
              }}
            >
              <div className="mg-card__top">
                <span className="mg-card__icon">
                  <img src={iconUrl(game.iconPath)} alt="" width={38} height={38} style={{ objectFit: 'contain' }} />
                </span>
                <span className="mg-card__title">
                  <strong>{game.title}</strong>
                  <small>{game.subtitle}</small>
                </span>
              </div>
              <div className="mg-card__meta">
                <span>{done.toLocaleString('ar-EG')} / {game.levels.length.toLocaleString('ar-EG')} مستويات</span>
                <span>ابدأ اللعب ←</span>
              </div>
            </button>
          )
        })}
      </div>
    </section>
  )
}
