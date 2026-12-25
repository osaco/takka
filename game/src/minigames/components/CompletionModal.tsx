import { Character } from '../../Art'
import { Icon } from '../../Icon'
import { playSfx } from '../../audio-director'
import type { Settings } from '../../store'

const iconUrl = (path: string) => `${import.meta.env.BASE_URL}${path}`

export function CompletionModal({
  stars,
  objective,
  awardedGems,
  awardedXp,
  hasNext,
  settings,
  onNext,
  onReplay,
  onBack,
}: {
  stars: 1 | 2 | 3
  objective: string
  awardedGems: number
  awardedXp: number
  hasNext: boolean
  settings: Settings
  onNext: () => void
  onReplay: () => void
  onBack: () => void
}) {
  return (
    <div className="mg-complete" role="status">
      <Character hero="mowja" pose="celebrating" />
      <div className="mg-stars">
        {[1, 2, 3].map((s) => (
          <img
            key={s}
            src={iconUrl('icons/star.png')}
            alt=""
            width={34}
            height={34}
            style={{ opacity: stars >= s ? 1 : 0.25 }}
          />
        ))}
      </div>
      <h3>أحسنتَ! أنجزتَ التحدي</h3>
      <p style={{ margin: 0, color: '#475569' }}>الهدف التعليمي: {objective}</p>

      {(awardedGems > 0 || awardedXp > 0) && (
        <div className="mg-complete__rewards">
          {awardedGems > 0 && (
            <span className="mg-reward-pill">
              <img src={iconUrl('icons/gem.png')} alt="" width={20} height={20} />
              +{awardedGems.toLocaleString('ar-EG')} جواهر
            </span>
          )}
          {awardedXp > 0 && (
            <span className="mg-reward-pill">
              <img src={iconUrl('icons/xp-boost.png')} alt="" width={20} height={20} />
              +{awardedXp.toLocaleString('ar-EG')} XP
            </span>
          )}
        </div>
      )}

      <div className="mg-complete__actions">
        {hasNext && (
          <button type="button" className="primary" onClick={() => { playSfx('tap', settings); onNext() }}>
            <span>المستوى التالي</span>
            <Icon name="back" size={18} />
          </button>
        )}
        <button type="button" className="mg-shell__btn" onClick={() => { playSfx('tap', settings); onReplay() }}>
          <Icon name="repeat" size={18} />
          <span>إعادة اللعب</span>
        </button>
        <button type="button" className="mg-shell__btn" onClick={() => { playSfx('tap', settings); onBack() }}>
          <span>قائمة المستويات</span>
        </button>
      </div>
    </div>
  )
}
