import { useEffect, useRef, useState } from 'react'
import { playSfx } from '../../../audio-director'
import type { Settings } from '../../../store'
import { MiniGameShell } from '../../components/MiniGameShell'
import { calculateStars } from '../../core/session'
import type { GameResult, MiniGameLevel } from '../../core/types'
import { isAdjacentCoord, isValidMazeCell } from './logic'
import type { MazeCoord } from './logic'
import type { MultiplicationMazeContent } from './levels'

export function MultiplicationMazeGame({
  level,
  settings,
  onBack,
  onComplete,
}: {
  level: MiniGameLevel<MultiplicationMazeContent>
  settings: Settings
  onBack: () => void
  onComplete: (result: GameResult) => void
}) {
  const { maze } = level.content
  const [pos, setPos] = useState<MazeCoord>(maze.start)
  const [visited, setVisited] = useState<string[]>([`${maze.start.r}-${maze.start.c}`])
  const [mistakes, setMistakes] = useState(0)
  const [hintsUsed, setHintsUsed] = useState(0)
  const [feedback, setFeedback] = useState<{ text: string; good: boolean } | null>(null)
  const startedAt = useRef(Date.now())

  useEffect(() => {
    setPos(maze.start)
    setVisited([`${maze.start.r}-${maze.start.c}`])
    setMistakes(0)
    setHintsUsed(0)
    setFeedback(null)
    startedAt.current = Date.now()
  }, [level, maze.start])

  function stepTo(r: number, c: number) {
    const target: MazeCoord = { r, c }
    if (!isAdjacentCoord(pos, target)) {
      playSfx('tap', settings)
      setFeedback({ text: 'انتقل إلى خانة مجاورة (أعلى، أسفل، يمين، يسار).', good: false })
      return
    }
    const val = maze.grid[r][c]
    if (val === null) return

    if (!isValidMazeCell(val, maze.divisor)) {
      playSfx('try-again', settings)
      setMistakes((m) => m + 1)
      setFeedback({ text: `العدد ${val.toLocaleString('ar-EG')} ليس من مضاعفات ${maze.divisor.toLocaleString('ar-EG')}!`, good: false })
      return
    }

    playSfx('hero-hop', settings)
    setPos(target)
    setVisited((v) => (v.includes(`${r}-${c}`) ? v : [...v, `${r}-${c}`]))
    setFeedback({ text: 'خطوة صحيحة!', good: true })

    if (r === maze.goal.r && c === maze.goal.c) {
      playSfx('lesson-complete', settings)
      onComplete({
        gameId: 'multiplication-maze',
        levelId: level.id,
        skillId: level.skillId,
        stars: calculateStars(mistakes, hintsUsed),
        mistakes,
        hintsUsed,
        durationMs: Date.now() - startedAt.current,
      })
    }
  }

  return (
    <MiniGameShell
      title="متاهة الضرب"
      accent="#16a34a"
      level={level}
      progressText={`مضاعفات ${maze.divisor.toLocaleString('ar-EG')}`}
      settings={settings}
      onBack={onBack}
      onHint={() => setHintsUsed((h) => h + 1)}
    >
      <div className="mg-board">
        <div
          className="mg-maze-grid"
          style={{ gridTemplateColumns: `repeat(${maze.cols}, 58px)` }}
          dir="ltr"
        >
          {maze.grid.map((row, r) =>
            row.map((val, c) => {
              const isPlayer = pos.r === r && pos.c === c
              const isGoal = maze.goal.r === r && maze.goal.c === c
              const isVis = visited.includes(`${r}-${c}`)
              const isWall = val === null
              return (
                <button
                  key={`${r}-${c}`}
                  type="button"
                  disabled={isWall}
                  className={`mg-maze-cell${isWall ? ' is-wall' : ''}${isVis ? ' is-visited' : ''}${isPlayer ? ' is-player' : ''}${isGoal ? ' is-goal' : ''}`}
                  onClick={() => stepTo(r, c)}
                  aria-label={isWall ? 'جدار' : `خانة ${val}`}
                >
                  {isWall ? '' : isPlayer ? `🧭 ${val.toLocaleString('ar-EG')}` : isGoal ? `⭐ ${val.toLocaleString('ar-EG')}` : val.toLocaleString('ar-EG')}
                </button>
              )
            }),
          )}
        </div>

        {feedback && <div className={`mg-feedback ${feedback.good ? 'is-good' : 'is-try'}`}>{feedback.text}</div>}
      </div>
    </MiniGameShell>
  )
}
