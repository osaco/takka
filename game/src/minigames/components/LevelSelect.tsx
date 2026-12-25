import { Icon } from '../../Icon'
import { playSfx } from '../../audio-director'
import type { Settings } from '../../store'
import type { MiniGameLevel, MiniGameProgressMap } from '../core/types'
import { isLevelUnlocked, WORLD_NAMES } from '../core/session'

const iconUrl = (path: string) => `${import.meta.env.BASE_URL}${path}`

export function LevelSelect({
  title,
  subtitle,
  iconPath,
  accent,
  levels,
  progress,
  gameId,
  settings,
  onSelectLevel,
  onBack,
}: {
  title: string
  subtitle: string
  iconPath: string
  accent: string
  levels: readonly MiniGameLevel<unknown>[]
  progress?: MiniGameProgressMap
  gameId: MiniGameLevel<unknown>['gameId']
  settings: Settings
  onSelectLevel: (index: number) => void
  onBack: () => void
}) {
  const gameProgress = progress?.[gameId]

  return (
    <div className="mg-shell" style={{ '--mg-accent': accent } as React.CSSProperties}>
      <div className="mg-shell__bar">
        <div className="mg-shell__left">
          <button type="button" className="mg-shell__btn" onClick={() => { playSfx('tap', settings); onBack() }}>
            <Icon name="back" size={18} />
            <span>كل المغامرات</span>
          </button>
          <img src={iconUrl(iconPath)} alt="" width={36} height={36} style={{ objectFit: 'contain' }} />
          <div>
            <strong style={{ display: 'block', color: '#1f2e45' }}>{title}</strong>
            <small style={{ color: '#56657c' }}>{subtitle}</small>
          </div>
        </div>
      </div>

      <div className="mg-levels">
        {levels.map((lvl, i) => {
          const rec = gameProgress?.[lvl.id]
          const unlocked = isLevelUnlocked(levels, i, gameProgress)
          const world = WORLD_NAMES[lvl.world]
          return (
            <button
              key={lvl.id}
              type="button"
              disabled={!unlocked}
              className={`mg-level-btn${rec ? ' is-done' : ''}`}
              onClick={() => { playSfx('panel-reveal', settings); onSelectLevel(i) }}
            >
              <span className="mg-shell__badge" style={{ justifySelf: 'start', fontSize: '0.75rem' }}>
                {world.badge} · {lvl.stage}
              </span>
              <strong style={{ color: '#1f2e45' }}>{lvl.title}</strong>
              <small style={{ color: '#56657c' }}>{lvl.objective}</small>
              <div className="mg-stars">
                {unlocked ? (
                  [1, 2, 3].map((s) => (
                    <img
                      key={s}
                      src={iconUrl('icons/star.png')}
                      alt=""
                      width={18}
                      height={18}
                      style={{ opacity: rec && rec.bestStars >= s ? 1 : 0.25 }}
                    />
                  ))
                ) : (
                  <Icon name="lock" size={18} />
                )}
              </div>
            </button>
          )
        })}
      </div>
    </div>
  )
}
