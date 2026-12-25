import { useState } from 'react'
import { playGirlVoice, playSfx } from './audio-director'
import { ChestArt, GemIcon, ShopItemArt, StarBadgeIcon } from './ShopArt'
import type { Settings } from './store'

export type ChestRewardCard = {
  title: string
  amount: string
  kind: 'gems' | 'xp' | 'star' | 'heart'
}

export function ChestModal({
  title = 'صندوق الكنز اليومي',
  rarityLabel,
  variant = 'daily',
  rewards,
  settings,
  reducedMotion,
  onClose,
}: {
  title?: string
  rarityLabel?: string
  variant?: 'daily' | 'weekly'
  rewards: ChestRewardCard[]
  settings: Settings
  reducedMotion: boolean
  onClose: () => void
}) {
  // stage: 0 = sealed (tap to rumble), 1 = shaking/glowing (tap to burst open), 2 = opened revealing rewards
  const [stage, setStage] = useState(reducedMotion ? 2 : 0)
  const [revealed, setRevealed] = useState(reducedMotion ? rewards.length : 0)

  function handleTap() {
    if (stage === 0) {
      playSfx('chest-shake', settings)
      setStage(1)
      return
    }
    if (stage === 1) {
      playSfx('chest-burst', settings)
      if (!settings.quiet) void playGirlVoice('cheer-chest', settings)
      setStage(2)
      setRevealed(1)
      return
    }
    if (revealed < rewards.length) {
      playSfx('reward-pop', settings)
      setRevealed(revealed + 1)
      return
    }
    playSfx('modal-close', settings)
    onClose()
  }

  const allShown = stage >= 2 && revealed >= rewards.length
  const badgeText = rarityLabel ?? (variant === 'weekly' ? 'أسطوري' : 'نادر')

  return (
    <div
      className={'chestOverlay' + (reducedMotion ? ' reduced' : '') + (variant === 'weekly' ? ' is-weekly' : '')}
      role="dialog"
      aria-modal="true"
      aria-label={title}
    >
      <div className={'chestModal' + (stage >= 2 ? ' is-opened' : '')}>
        <div className={'chestRays' + (stage >= 2 ? ' is-open' : stage === 1 ? ' is-warming' : '')} aria-hidden="true" />

        <div className="chestFloatSparks" aria-hidden="true">
          <i className="cs cs--1" />
          <i className="cs cs--2" />
          <i className="cs cs--3" />
          <i className="cs cs--4" />
        </div>

        <span className={'chestRarityBadge' + (variant === 'weekly' ? ' chestRarityBadge--weekly' : '')}>
          {badgeText}
        </span>
        <small className="chestKicker">{title}</small>
        <h2>
          {stage === 0
            ? 'اضغط لهزّ الصندوق!'
            : stage === 1
              ? 'الضوء يلمع… اضغط مجددًا!'
              : allShown
                ? 'مبارك! حصلتَ على كنوزك'
                : 'اضغط لكشف الجائزة التالية!'}
        </h2>

        <button
          type="button"
          className={'chestVisual' + (stage === 1 ? ' is-shaking' : stage >= 2 ? ' is-opened' : '')}
          onClick={handleTap}
          aria-label="تفاعل مع الصندوق"
        >
          <span className="chestGroundShadow" aria-hidden="true" />
          <span className={'chestHalo' + (stage >= 1 ? ' is-on' : '') + (stage >= 2 ? ' is-burst' : '')} aria-hidden="true" />
          <ChestArt
            state={stage >= 2 ? 'open' : 'closed'}
            variant={variant}
            size={216}
            className="chestHeroImg"
          />
        </button>

        {/* Pin-3 signature 3-step tap-progress indicator */}
        {stage < 2 && (
          <div className="chestStepDots" aria-hidden="true">
            <span className={'chestStepDot' + (stage === 0 ? ' is-active' : ' is-done')}>
              {stage === 0 ? '↑' : ''}
            </span>
            <span className={'chestStepDot' + (stage === 1 ? ' is-active' : '')}>↑</span>
            <span className="chestStepDot">★</span>
          </div>
        )}

        {allShown && (
          <img className="chestTrophyArt" src="./world/reward-trophy.webp" alt="" width={150} height={182} />
        )}

        {stage >= 2 && (
          <div className="chestRewardsGrid">
            {rewards.slice(0, revealed).map((r, i) => (
              <div key={i} className="chestRewardCard">
                <span className="chestRewardIcon">
                  {r.kind === 'gems' ? (
                    <GemIcon size={40} />
                  ) : r.kind === 'heart' ? (
                    <ShopItemArt id="extra-heart" size={44} />
                  ) : r.kind === 'xp' ? (
                    <ShopItemArt id="xp-boost" size={44} />
                  ) : (
                    <StarBadgeIcon size={42} />
                  )}
                </span>
                <strong>{r.amount}</strong>
                <span>{r.title}</span>
              </div>
            ))}
          </div>
        )}

        <button type="button" className="chestActionBtn" onClick={handleTap}>
          {stage === 0
            ? 'اضغط! اهزّ الصندوق'
            : stage === 1
              ? 'افتح الكنز الآن!'
              : allShown
                ? 'جمع الكنوز ومتابعة ★'
                : `اكشف الجائزة (${(revealed + 1).toLocaleString('ar-EG')} / ${rewards.length.toLocaleString('ar-EG')})`}
        </button>
      </div>
    </div>
  )
}
