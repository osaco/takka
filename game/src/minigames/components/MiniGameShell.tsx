import { useState } from 'react'
import { Icon } from '../../Icon'
import { playSfx } from '../../audio-director'
import type { Settings } from '../../store'
import type { MiniGameLevel } from '../core/types'
import { WORLD_NAMES } from '../core/session'

export function MiniGameShell({
  title,
  accent,
  level,
  progressText,
  settings,
  onBack,
  onHint,
  children,
}: {
  title: string
  accent: string
  level: MiniGameLevel<unknown>
  progressText?: string
  settings: Settings
  onBack: () => void
  onHint?: () => void
  children: React.ReactNode
}) {
  const [showHint, setShowHint] = useState(false)
  const worldInfo = WORLD_NAMES[level.world]

  function handleHint() {
    playSfx('hint', settings)
    setShowHint(true)
    onHint?.()
  }

  return (
    <div className="mg-shell" style={{ '--mg-accent': accent } as React.CSSProperties} dir={level.dir ?? 'rtl'}>
      <div className="mg-shell__bar">
        <div className="mg-shell__left">
          <button type="button" className="mg-shell__btn" onClick={() => { playSfx('tap', settings); onBack() }}>
            <Icon name="back" size={18} />
            <span>المستويات</span>
          </button>
          <span className="mg-shell__badge">{title} · {worldInfo.title}</span>
        </div>
        <div className="mg-shell__left">
          {progressText && <span className="mg-shell__badge">{progressText}</span>}
          {level.hint && (
            <button type="button" className="mg-shell__btn is-hint" onClick={handleHint}>
              <Icon name="help" size={18} />
              <span>تلميح</span>
            </button>
          )}
        </div>
      </div>

      <div className="mg-instruction">
        <div className="mg-instruction__text">
          <strong>{level.title}</strong>
          <span>{level.instruction}</span>
        </div>
      </div>

      {showHint && level.hint && (
        <div className="mg-hint-box" role="note">
          💡 {level.hint}
        </div>
      )}

      {children}
    </div>
  )
}
