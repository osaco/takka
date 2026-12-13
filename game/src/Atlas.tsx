import type {Stage} from './stages'
import {Icon} from './Icon'
import type {CSSProperties} from 'react'
export const stageStyle=(s:Stage)=>({'--stage-ink':['#394579','#784622','#236453','#7c3d38','#4b3a75','#42592c','#8a3c1c','#733654','#17546b','#343975'][s.index],'--stage-light':['#cdcffa','#ffe0a0','#b8ecd2','#ffd0b2','#ead0ff','#deefa1','#ffe2ac','#ffd5de','#adedea','#ffedaa'][s.index]} as CSSProperties)
const shapes=[
 'M11 39h42M14 35q18-27 36 0M15 30q17-20 34 0M20 26v7m12-13v6m12 0v7M27 14l5-7 5 7-5 6z',
 'M22 22h20l3 7-5 17H24l-5-17zM19 29h26M27 21v-3a5 5 0 0 1 10 0v3M32 31l3 6-3 4-3-4zM21 50h22',
 'M32 49V26m0 12Q16 38 15 24q15 0 17 14zm0-6q0-14 15-18-1 15-15 18zM17 48q15-6 30 0',
 'M28 13h8l1 5 5 2 5-2 4 7-4 3v6l4 3-4 7-5-2-5 3-1 5h-8l-1-5-5-3-5 2-4-7 4-3v-6l-4-3 4-7 5 2 5-2z M39 32a7 7 0 1 1-14 0 7 7 0 0 1 14 0z',
 'M18 34l20-12 6 10-20 12zM38 22l4-3 8 13-5 3M30 41l-7 11m8-12 7 11M18 16l2-5 2 5 5 2-5 2-2 4-2-4-4-2z',
 'M18 49Q31 40 44 14Q29 14 29 34M36 30Q54 29 51 17Q41 18 36 30M26 36a6 8 24 1 1-9-9 6 8 24 0 1 9 9M42 45a6 8 24 1 1-9-9 6 8 24 0 1 9 9',
 'M32 21A15 15 0 1 0 33 21M32 21Q32 10 46 13Q43 21 32 21M23 31l2-3',
 'M15 49V29Q16 18 32 12Q48 18 49 29V49H40V31Q40 25 32 22Q24 25 24 31V49ZM16 33H24M40 33H49',
 'M32 12Q16 32 19 40A14 14 0 0 0 45 40Q48 32 32 12ZM25 37Q24 42 30 44',
 'M19 49H45M23 49L27 29H37L41 49M24 29H40V20L32 13L24 20ZM13 19L19 22M45 22L51 19M27 37H37'
]
export function AtlasSeal({stage}:{stage:Stage}){
 return <svg className="atlasSeal" aria-hidden="true" viewBox="0 0 64 64" style={stageStyle(stage)}>
  <path fill="var(--stage-ink)" stroke="var(--stage-light)" strokeWidth="2" d="M32 2 46 6 58 16 62 32 56 48 46 58 32 62 17 58 7 48 2 32 7 16 18 6Z"/>
  <circle cx="32" cy="32" r="25" fill="none" stroke="var(--stage-light)" opacity=".5" strokeDasharray="2 3"/>
  <path d={shapes[stage.index]} fill="none" stroke="var(--stage-light)" strokeWidth="2.6" strokeLinejoin="round" strokeLinecap="round"/>
 </svg>
}
export function Passport({stage,count,onNext}:{stage:Stage;count:number;onNext?:()=>void}){
 const sealed=count===5
 return <section className={'passport '+(sealed?'stageStamp':'')} style={stageStyle(stage)} aria-label={'ختم '+stage.seal}>
 <AtlasSeal stage={stage}/><div className="passportText"><small>دفتر الأختام</small><strong>{sealed?'حصلت على ختم '+stage.seal:'ختم '+stage.seal}</strong><span>{sealed?'أكملت المستويات الخمسة': 'أكمل المستويات الخمسة لتحصل على الختم'}</span>
 <div className="sealTrack" aria-hidden="true">{stage.levels.map((l,i)=><i key={l.id} className={i<count?'filled':''}/>)}</div></div>
 {sealed&&onNext&&<button className="lightBtn" onClick={onNext}>المرحلة التالية <Icon name="back" size={16}/></button>}</section>
}
