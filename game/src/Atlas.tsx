import type {Stage} from './stages'
import {Icon} from './Icon'
import type {CSSProperties} from 'react'

export const stageStyle=(s:Stage)=>({'--stage-ink':['#24632a','#8A5200','#086E57','#A93620','#B85A12','#3E6B12','#964100','#A82C62','#3F8A2E','#A85A14'][s.index],'--stage-light':['#DCEFC0','#FFE8AE','#C6F5E6','#FFD6CB','#FFE2C2','#DDF2B0','#FFDEB0','#FFD4E4','#D9F0C2','#FFE2BA'][s.index]} as CSSProperties)

const STAGE_ICON_FILES = [
  'stage-bridge',
  'stage-library',
  'stage-garden',
  'stage-workshop',
  'stage-observatory',
  'stage-olive',
  'stage-orange',
  'stage-market',
  'stage-spring',
  'stage-lighthouse',
] as const

export function stageIconUrl(stage:Stage){
  const name = STAGE_ICON_FILES[stage.index] ?? 'stage-bridge'
  return `${import.meta.env.BASE_URL}icons/stages/${name}.png`
}

export function AtlasSeal({stage}:{stage:Stage}){
  return (
    <span className="atlasSeal atlasSeal--badge" aria-hidden="true" style={stageStyle(stage)}>
      <img
        src={stageIconUrl(stage)}
        alt=""
        draggable={false}
        decoding="async"
        className="atlasSeal__img"
      />
    </span>
  )
}

export function Passport({stage,count,onNext}:{stage:Stage;count:number;onNext?:()=>void}){
  const sealed=count===5
  return (
    <section className={'passport '+(sealed?'stageStamp':'')} style={stageStyle(stage)} aria-label={'ختم '+stage.seal}>
      <AtlasSeal stage={stage}/>
      <div className="passportText">
        <small>دفتر الأختام</small>
        <strong>{sealed?'حصلت على ختم '+stage.seal:'ختم '+stage.seal}</strong>
        <span>{sealed?'أكملت المستويات الخمسة':'أكمل المستويات الخمسة لتحصل على الختم'}</span>
        <div className="sealTrack" aria-hidden="true">{stage.levels.map((l,i)=><i key={l.id} className={i<count?'filled':''}/>)}</div>
      </div>
      {sealed&&onNext&&<button className="lightBtn" onClick={onNext}>المرحلة التالية <Icon name="back" size={16}/></button>}
    </section>
  )
}
