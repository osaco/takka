import {useState} from 'react'
import {playGirlVoice,playSfx} from './audio-director'
import {dailyQuestsFor,SHOP_ITEMS} from './gems-store'
import type {EconomyState,ShopCategory,ShopItem} from './gems-store'
import type {Settings} from './store'
import './takka-shop.css'

const n=(i:number)=>i.toLocaleString('ar-EG')

const categoryLabels:Record<ShopCategory,string>={
  skin:'أزياء الأبطال',
  pet:'مرافق صغير',
  vfx:'مؤثرات الفوز',
  theme:'ألوان الوادي',
}

export function LoadoutBadges({equipped}:{equipped:EconomyState['equipped']}){
  const skin=SHOP_ITEMS.find(x=>x.id===equipped.skin)
  const pet=SHOP_ITEMS.find(x=>x.id===equipped.pet)
  if(!skin&&!pet)return null
  return <span className="loadoutBadges" aria-label="المقتنيات المجهّزة">
    {skin&&<span className="loadoutChip" title={skin.name}>{skin.icon}</span>}
    {pet&&<span className="loadoutChip loadoutChip--pet" title={pet.name}>{pet.icon}</span>}
  </span>
}

export function TakkaShopPanel({profileId,day,economy,settings,onUpdate,onClose}:{
  profileId:string
  day:string
  economy:EconomyState
  settings:Settings
  onUpdate:(next:EconomyState)=>void
  onClose?:()=>void
}){
  const [tab,setTab]=useState<'quests'|'shop'>('quests')
  const [cat,setCat]=useState<ShopCategory>('skin')
  const quests=dailyQuestsFor(profileId,day)
  const stats=economy.dayStats[day]??{lessons:0,correct:0,reviews:0,chests:0}
  const claimed=economy.claimedQuests[day]??[]

  function claimQuest(qId:string,reward:number){
    if(claimed.includes(qId))return
    const next:EconomyState={
      ...economy,
      gems:economy.gems+reward,
      claimedQuests:{...economy.claimedQuests,[day]:[...claimed,qId]},
    }
    onUpdate(next)
    playSfx('chest-open',settings)
    if(!settings.quiet)void playGirlVoice('quest-claim',settings)
  }

  function buyOrEquip(item:ShopItem){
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
    const isEquipped=economy.equipped[item.category]===item.id
    const nextVal=isEquipped&&(item.category==='skin'||item.category==='pet')?null:item.id
    onUpdate({...economy,equipped:{...economy.equipped,[item.category]:nextVal}})
    playSfx('tap',settings)
  }

  return <div className={onClose?'shopSheet':'shopSheet shopSheet--inline'}>
    <header className="shopHeader">
      <div>
        <small>جواهر الضوء بلا مال حقيقي</small>
        <h2>متجر تِكّة والمهام</h2>
      </div>
      <span className="gemCounter" aria-label={`رصيدك ${n(economy.gems)} جوهرة`}>◆ {n(economy.gems)}</span>
      {onClose&&<button type="button" className="shopClose" aria-label="إغلاق" onClick={()=>{playSfx('tap',settings);onClose()}}>×</button>}
    </header>

    <div className="shopTabs" role="tablist">
      <button type="button" role="tab" aria-selected={tab==='quests'} onClick={()=>{playSfx('tap',settings);setTab('quests')}}>مهام اليوم المتجددة</button>
      <button type="button" role="tab" aria-selected={tab==='shop'} onClick={()=>{playSfx('tap',settings);setTab('shop')}}>متجر الجواهر</button>
    </div>

    {tab==='quests'?<div className="questList">
      {quests.map(q=>{
        const progress=Math.min(q.target,stats[q.metric])
        const ready=progress>=q.target
        const done=claimed.includes(q.id)
        return <article key={q.id} className={'questCard'+(done?' done':ready?' ready':'')}>
          <div className="questInfo">
            <strong>{q.title}</strong>
            <div className="questBar"><i style={{width:`${Math.round(progress/q.target*100)}%`}}/></div>
            <small>{n(progress)} / {n(q.target)} · المكافأة +{n(q.reward)} ◆</small>
          </div>
          <button type="button" className="questClaimBtn" disabled={!ready||done} onClick={()=>claimQuest(q.id,q.reward)}>
            {done?'تم الاستلام ✓':ready?`استلم +${n(q.reward)} ◆`:'قيد التقدّم'}
          </button>
        </article>
      })}
    </div>:<div>
      <div className="shopCats" role="group" aria-label="أقسام المتجر">
        {(Object.keys(categoryLabels) as ShopCategory[]).map(k=>(
          <button key={k} type="button" aria-pressed={cat===k} onClick={()=>{playSfx('tap',settings);setCat(k)}}>{categoryLabels[k]}</button>
        ))}
      </div>
      <div className="shopGrid">
        {SHOP_ITEMS.filter(x=>x.category===cat).map(item=>{
          const owned=economy.owned.includes(item.id)
          const equipped=economy.equipped[item.category]===item.id
          const canBuy=economy.gems>=item.price
          return <article key={item.id} className={'shopItem'+(equipped?' equipped':'')}>
            <span className="shopIcon" style={{background:item.accent}} aria-hidden="true">{item.icon}</span>
            <strong>{item.name}</strong>
            <p>{item.description}</p>
            <button type="button" disabled={!owned&&!canBuy} onClick={()=>buyOrEquip(item)}>
              {equipped?'مُجهّز ✓':owned?'تجهيز':`شراء · ${n(item.price)} ◆`}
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
  economy:EconomyState
  settings:Settings
  onUpdate:(next:EconomyState)=>void
  onClose:()=>void
}){
  return <div className="shopOverlay" role="dialog" aria-modal="true" aria-label="متجر تِكّة والمهام اليومية">
    <TakkaShopPanel {...props}/>
  </div>
}
