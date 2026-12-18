import {useState} from 'react'
import {playGirlVoice,playSfx} from './audio-director'
import {GemIcon,ShopItemArt} from './ShopArt'
import type {Settings} from './store'

export type ChestRewardCard = {
  title: string
  amount: string
  kind: 'gems' | 'xp' | 'star' | 'heart'
}

export function ChestModal({
  title = 'صندوق الكنز اليومي',
  rewards,
  settings,
  reducedMotion,
  onClose,
}:{
  title?: string
  rewards: ChestRewardCard[]
  settings: Settings
  reducedMotion: boolean
  onClose: () => void
}){
  // stage: 0 = sealed (tap to rumble), 1 = shaking (tap to burst open), 2.. = revealing rewards
  const [stage, setStage] = useState(reducedMotion ? 2 : 0)
  const [revealed, setRevealed] = useState(reducedMotion ? rewards.length : 0)

  function handleTap(){
    if(stage === 0){
      playSfx('scale-tilt', settings)
      setStage(1)
      return
    }
    if(stage === 1){
      playSfx('chest-open', settings)
      if(!settings.quiet) void playGirlVoice('cheer-chest', settings)
      setStage(2)
      setRevealed(1)
      return
    }
    if(revealed < rewards.length){
      playSfx('unlock', settings)
      setRevealed(revealed + 1)
      return
    }
    playSfx('tap', settings)
    onClose()
  }

  const allShown = stage >= 2 && revealed >= rewards.length

  return <div className={'chestOverlay' + (reducedMotion ? ' reduced' : '')} role="dialog" aria-modal="true" aria-label={title}>
    <div className="chestModal">
      <div className={'chestRays' + (stage >= 2 ? ' is-open' : '')} aria-hidden="true"/>
      <small className="chestKicker">{title}</small>
      <h2>{stage === 0 ? 'اضغط لفتح الصندوق!' : stage === 1 ? 'النور يشتدّ… اضغط مجددًا!' : allShown ? 'مبارك! حصلتَ على كنوزك' : 'اضغط لكشف الجائزة التالية!'}</h2>

      <button type="button" className={'chestVisual' + (stage === 1 ? ' is-shaking' : stage >= 2 ? ' is-opened' : '')} onClick={handleTap} aria-label="تفاعل مع الصندوق">
        <svg viewBox="0 0 180 140" width="170" height="132" aria-hidden="true" focusable="false">
          <defs>
            <linearGradient id="cm-body" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#9c4b5a"/><stop offset="100%" stopColor="#522647"/>
            </linearGradient>
            <linearGradient id="cm-gold" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#fff3b0"/><stop offset="100%" stopColor="#d98c2b"/>
            </linearGradient>
          </defs>
          <ellipse cx="90" cy="124" rx="64" ry="11" fill="rgba(0,0,0,0.45)"/>
          {stage >= 1 && <ellipse cx="90" cy="68" rx="70" ry="52" fill="#ffe27a" opacity={stage >= 2 ? 0.42 : 0.24}/>}
          <rect x="34" y="66" width="112" height="52" rx="12" fill="url(#cm-body)" stroke="#ffd670" strokeWidth="3.5"/>
          <rect x="46" y="66" width="14" height="52" fill="url(#cm-gold)"/>
          <rect x="120" y="66" width="14" height="52" fill="url(#cm-gold)"/>
          <g className="chestLidGroup">
            <path d="M30 68 Q34 34 90 34 Q146 34 150 68 Z" fill="#c96559" stroke="#ffd670" strokeWidth="3.5"/>
            <rect x="82" y="54" width="16" height="22" rx="5" fill="url(#cm-gold)" stroke="#5c2d1c" strokeWidth="2"/>
          </g>
        </svg>
      </button>

      {stage >= 2 && <div className="chestRewardsGrid">
        {rewards.slice(0, revealed).map((r, i) => (
          <div key={i} className="chestRewardCard">
            <span className="chestRewardIcon">
              {r.kind === 'gems' ? <GemIcon size={38}/> : r.kind === 'heart' ? <ShopItemArt id="extra-heart" size={42}/> : r.kind === 'xp' ? <ShopItemArt id="xp-boost" size={42}/> : <ShopItemArt id="sparks-gold" size={42}/>}
            </span>
            <strong>{r.amount}</strong>
            <span>{r.title}</span>
          </div>
        ))}
      </div>}

      <button type="button" className="chestActionBtn" onClick={handleTap}>
        {stage === 0 ? 'اهزّ الصندوق' : stage === 1 ? 'افتح الكنز الآن!' : allShown ? 'جمع الكنوز ومتابعة ★' : `اكشف الجائزة (${(revealed + 1).toLocaleString('ar-EG')} / ${rewards.length.toLocaleString('ar-EG')})`}
      </button>
    </div>
  </div>
}
