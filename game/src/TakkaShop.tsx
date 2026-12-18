import {useState} from 'react'
import {Character} from './Art'
import {playGirlVoice,playSfx} from './audio-director'
import type {LearningState} from './engine'
import {
  ACHIEVEMENTS,
  achievementValue,
  computeTotalXp,
  dailyQuestsFor,
  levelFromXp,
  SHOP_ITEMS,
} from './gems-store'
import type {EconomyState,ItemRarity,ShopCategory,ShopItem} from './gems-store'
import {AchievementArt,GemIcon,ShopItemArt,XpShieldIcon} from './ShopArt'
import type {Settings} from './store'
import './takka-shop.css'

const n=(i:number)=>i.toLocaleString('ar-EG')

const categoryLabels:Record<ShopCategory,string>={
  skin:'أزياء الأبطال',
  pet:'المرافقون',
  boost:'أدوات مساعدة',
  vfx:'مؤثرات الفوز',
  theme:'ألوان الوادي',
}

const rarityLabels:Record<ItemRarity,string>={
  common:'عادي',
  rare:'نادر',
  epic:'أسطوري',
}

export function LoadoutBadges({equipped}:{equipped:EconomyState['equipped']}){
  const skin=SHOP_ITEMS.find(x=>x.id===equipped.skin)
  const pet=SHOP_ITEMS.find(x=>x.id===equipped.pet)
  if(!skin&&!pet)return null
  return <span className="loadoutBadges" aria-label="المقتنيات المجهّزة">
    {skin&&<span className="loadoutChip" title={skin.name}><ShopItemArt id={skin.id} size={22}/></span>}
    {pet&&<span className="loadoutChip loadoutChip--pet" title={pet.name}><ShopItemArt id={pet.id} size={22}/></span>}
  </span>
}

export function SideShopDock({gems,readyCount,onOpen}:{gems:number;readyCount:number;onOpen:()=>void}){
  return <button type="button" className="sideShopDock" aria-label={`فتح المتجر والمهام، رصيدك ${n(gems)} جوهرة`} onClick={onOpen}>
    <span className="sideShopDock__art"><ShopItemArt id="star-crown" size={32}/></span>
    <span className="sideShopDock__label">المتجر</span>
    <span className="sideShopDock__gems"><GemIcon size={14}/> {n(gems)}</span>
    {readyCount>0&&<span className="sideShopDock__badge" aria-label={`${n(readyCount)} مكافآت جاهزة`}>{n(readyCount)}</span>}
  </button>
}

export function TakkaShopPanel({profileId,day,learning,openedChestsCount,economy,settings,onUpdate,onClose}:{
  profileId:string
  day:string
  learning:LearningState
  openedChestsCount:number
  economy:EconomyState
  settings:Settings
  onUpdate:(next:EconomyState)=>void
  onClose?:()=>void
}){
  const [tab,setTab]=useState<'quests'|'achievements'|'shop'>('shop')
  const [cat,setCat]=useState<ShopCategory>('skin')
  const quests=dailyQuestsFor(profileId,day)
  const stats=economy.dayStats[day]??{lessons:0,correct:0,reviews:0,chests:0,workshops:0}
  const claimedQuests=economy.claimedQuests[day]??[]
  const claimedAch=economy.claimedAchievements??[]
  const totalXp=computeTotalXp(learning,economy)
  const lvl=levelFromXp(totalXp)

  function claimQuest(qId:string,reward:number,xpReward:number){
    if(claimedQuests.includes(qId))return
    const next:EconomyState={
      ...economy,
      gems:economy.gems+reward,
      bonusXp:(economy.bonusXp??0)+xpReward,
      claimedQuests:{...economy.claimedQuests,[day]:[...claimedQuests,qId]},
    }
    onUpdate(next)
    playSfx('chest-open',settings)
    if(!settings.quiet)void playGirlVoice('quest-claim',settings)
  }

  function claimAchievement(aId:string,gemReward:number,xpReward:number){
    if(claimedAch.includes(aId))return
    const next:EconomyState={
      ...economy,
      gems:economy.gems+gemReward,
      bonusXp:(economy.bonusXp??0)+xpReward,
      claimedAchievements:[...claimedAch,aId],
    }
    onUpdate(next)
    playSfx('stage-stamp',settings)
    if(!settings.quiet)void playGirlVoice('quest-claim',settings)
  }

  function buyOrEquip(item:ShopItem){
    if(item.consumable){
      if(economy.gems<item.price){
        playSfx('try-again',settings)
        return
      }
      const inv={...(economy.inventory??{})}
      const boosts={xpCharges:economy.activeBoosts?.xpCharges??0,streakShield:Boolean(economy.activeBoosts?.streakShield)}
      if(item.id==='extra-heart') inv['extra-heart']=(inv['extra-heart']??0)+1
      if(item.id==='xp-boost') boosts.xpCharges+=3
      if(item.id==='streak-shield') boosts.streakShield=true
      onUpdate({
        ...economy,
        gems:economy.gems-item.price,
        inventory:inv,
        activeBoosts:boosts,
      })
      playSfx('unlock',settings)
      if(!settings.quiet)void playGirlVoice('shop-buy',settings)
      return
    }
    const owned=economy.owned.includes(item.id)
    if(!owned){
      if(economy.gems<item.price){
        playSfx('try-again',settings)
        return
      }
      const next:EconomyState={
        ...economy,
        gems:economy.gems-item.price,
        owned:[...economy.owned,item.id],
        equipped:{...economy.equipped,[item.category]:item.id},
      }
      onUpdate(next)
      playSfx('unlock',settings)
      if(!settings.quiet)void playGirlVoice('shop-buy',settings)
      return
    }
    if(item.category==='boost')return
    const slot=item.category
    const isEquipped=economy.equipped[slot]===item.id
    const nextVal=isEquipped&&(slot==='skin'||slot==='pet')?null:item.id
    onUpdate({...economy,equipped:{...economy.equipped,[slot]:nextVal}})
    playSfx('tap',settings)
  }

  return <div className={onClose?'shopSheet shopSheet--drawer':'shopSheet shopSheet--inline'}>
    <header className="shopHeader">
      <div>
        <small>متجر تِكّة وسجل الإنجازات · بلا مال حقيقي</small>
        <h2>كنوز الوادي والمهام</h2>
      </div>
      <div className="shopHeaderStats">
        <span className="gemCounter" aria-label={`رصيدك ${n(economy.gems)} جوهرة`}><GemIcon size={17}/> {n(economy.gems)}</span>
        {onClose&&<button type="button" className="shopClose" aria-label="إغلاق" onClick={()=>{playSfx('tap',settings);onClose()}}>×</button>}
      </div>
    </header>

    <div className="shopHeroPreview">
      <div className="shopHeroPreview__stage">
        <Character hero="mowja" pose="celebrating" skin={economy.equipped.skin} pet={economy.equipped.pet}/>
      </div>
      <div className="shopHeroPreview__meta">
        <div className="shopHeroPreview__lvl">
          <XpShieldIcon level={lvl.level} size={36}/>
          <div>
            <strong>المستوى {n(lvl.level)} · {lvl.title}</strong>
            <small>{n(lvl.currentXp)} / {n(lvl.nextLevelXp)} XP (الإجمالي {n(lvl.totalXp)} XP)</small>
          </div>
        </div>
        <div className="questBar"><i style={{width:`${lvl.progressPct}%`}}/></div>
        <div className="shopBoostPills">
          <span>قلوب احتياطية: <b>{n(economy.inventory?.['extra-heart']??0)}</b></span>
          {(economy.activeBoosts?.xpCharges??0)>0&&<span className="boostActive">مضاعف XP ×٢ ({n(economy.activeBoosts!.xpCharges)})</span>}
          {economy.activeBoosts?.streakShield&&<span className="boostActive">درع السلسلة مفعّل</span>}
        </div>
      </div>
    </div>

    <div className="shopTabs" role="tablist">
      <button type="button" role="tab" aria-selected={tab==='shop'} onClick={()=>{playSfx('tap',settings);setTab('shop')}}>المتجر الذهبي</button>
      <button type="button" role="tab" aria-selected={tab==='quests'} onClick={()=>{playSfx('tap',settings);setTab('quests')}}>مهام اليوم ({n(quests.length)})</button>
      <button type="button" role="tab" aria-selected={tab==='achievements'} onClick={()=>{playSfx('tap',settings);setTab('achievements')}}>سجل الإنجازات ({n(claimedAch.length)}/{n(ACHIEVEMENTS.length)})</button>
    </div>

    {tab==='quests'&&<div className="questList">
      {quests.map(q=>{
        const progress=Math.min(q.target,stats[q.metric]??0)
        const ready=progress>=q.target
        const done=claimedQuests.includes(q.id)
        return <article key={q.id} className={'questCard'+(done?' done':ready?' ready':'')}>
          <div className="questInfo">
            <strong>{q.title}</strong>
            <div className="questBar"><i style={{width:`${Math.round(progress/q.target*100)}%`}}/></div>
            <small>{n(progress)} / {n(q.target)} · المكافأة +{n(q.reward)} جوهرة · +{n(q.xpReward)} XP</small>
          </div>
          <button type="button" className="questClaimBtn" disabled={!ready||done} onClick={()=>claimQuest(q.id,q.reward,q.xpReward)}>
            {done?'تم الاستلام ✓':ready?`استلم +${n(q.reward)}`:'قيد التقدّم'}
          </button>
        </article>
      })}
    </div>}

    {tab==='achievements'&&<div className="questList">
      {ACHIEVEMENTS.map(ach=>{
        const val=achievementValue(ach.kind,learning,economy,openedChestsCount,lvl.level)
        const progress=Math.min(ach.target,val)
        const ready=progress>=ach.target
        const done=claimedAch.includes(ach.id)
        return <article key={ach.id} className={'questCard achCard'+(done?' done':ready?' ready':'')}>
          <span className="achArt"><AchievementArt tier={ach.tier} done={ready||done} size={44}/></span>
          <div className="questInfo">
            <strong>{ach.title}</strong>
            <span className="achDesc">{ach.description}</span>
            <div className="questBar"><i style={{width:`${Math.round(progress/ach.target*100)}%`}}/></div>
            <small>{n(progress)} / {n(ach.target)} · +{n(ach.gemReward)} جوهرة · +{n(ach.xpReward)} XP</small>
          </div>
          <button type="button" className="questClaimBtn" disabled={!ready||done} onClick={()=>claimAchievement(ach.id,ach.gemReward,ach.xpReward)}>
            {done?'مُنجز ✓':ready?'استلم ★':'مقفل'}
          </button>
        </article>
      })}
    </div>}

    {tab==='shop'&&<div>
      <div className="shopCats" role="group" aria-label="أقسام المتجر">
        {(Object.keys(categoryLabels) as ShopCategory[]).map(k=>(
          <button key={k} type="button" aria-pressed={cat===k} onClick={()=>{playSfx('tap',settings);setCat(k)}}>{categoryLabels[k]}</button>
        ))}
      </div>
      <div className="shopGrid">
        {SHOP_ITEMS.filter(x=>x.category===cat).map(item=>{
          const owned=!item.consumable&&economy.owned.includes(item.id)
          const equipped=item.category!=='boost'&&economy.equipped[item.category]===item.id
          const canBuy=economy.gems>=item.price
          const qty=item.id==='extra-heart'?(economy.inventory?.['extra-heart']??0):item.id==='xp-boost'?(economy.activeBoosts?.xpCharges??0):0
          return <article key={item.id} className={'shopItem rarity--'+item.rarity+(equipped?' equipped':'')}>
            <span className={'rarityTag rarityTag--'+item.rarity}>{rarityLabels[item.rarity]}</span>
            <span className="shopIcon" style={{background:`radial-gradient(circle, ${item.accent}44, rgba(16,25,46,0.65))`}}>
              <ShopItemArt id={item.id} size={56}/>
            </span>
            <strong>{item.name}</strong>
            <p>{item.description}</p>
            {item.consumable&&qty>0&&<small className="itemQty">لديك الآن: {n(qty)}</small>}
            <button type="button" disabled={!owned&&!canBuy} onClick={()=>buyOrEquip(item)}>
              {equipped?'مُجهّز ✓':owned?'تجهيز':<span className="priceBtnInner"><GemIcon size={14}/> {n(item.price)}</span>}
            </button>
          </article>
        })}
      </div>
    </div>}
  </div>
}

export function TakkaShopModal(props:{
  profileId:string
  day:string
  learning:LearningState
  openedChestsCount:number
  economy:EconomyState
  settings:Settings
  onUpdate:(next:EconomyState)=>void
  onClose:()=>void
}){
  return <div className="shopOverlay shopOverlay--drawer" role="dialog" aria-modal="true" aria-label="متجر تِكّة وسجل المهام والإنجازات">
    <TakkaShopPanel {...props}/>
  </div>
}
