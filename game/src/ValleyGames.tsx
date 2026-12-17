import {useEffect,useRef,useState} from 'react'
import {Character} from './Art'
import {playGirlVoice,playSfx,stopGirlVoice,subscribeSpeaking} from './audio-director'
import type {Settings} from './store'
import type {LearningState} from './engine'
import './valley-games.css'

const n=(i:number)=>i.toLocaleString('ar-EG')
const rounds=[[3,1],[5,6],[4,2],[8,5],[6,9],[10,7],[7,10]]

function Pan({value,x,y}:{value:number;x:number;y:number}){
  return <g transform={'translate('+x+' '+y+')'}>
    <path d="M-48 55 0 0 48 55" stroke="#ffe7a2" fill="none" strokeWidth="2"/>
    <path d="M-52 54H52Q42 76 0 76T-52 54" fill="#ffbc53" stroke="#693e33" strokeWidth="3"/>
    {Array.from({length:value},(_,i)=><g key={i} transform={'translate('+((i%5-Math.min(value-1,4)/2)*15)+' '+(46-Math.floor(i/5)*15)+')'}>
      <path d="M0 -8 7 -2 4 6 -4 6 -7 -2Z" fill="#7bead6" stroke="#124958" strokeWidth="1.6"/>
      <path d="M-4 -2 0 -5 3 -2" fill="none" stroke="white" strokeWidth="2"/>
    </g>)}
    <text y="70" textAnchor="middle" fontWeight="bold" fontSize="17" fill="#392330">{n(value)}</text>
  </g>
}

export function Balance({settings}:{settings:Settings}){
  const [index,choose]=useState(0)
  const [target,guess]=rounds[index]
  const [value,setValue]=useState(guess)
  const [practice,setPractice]=useState(true)
  const [left,setLeft]=useState(target)
  const [talking,setTalking]=useState(false)
  useEffect(()=>subscribeSpeaking(setTalking),[])
  const fixed=practice?left:target
  const tilt=Math.max(-19,Math.min(19,(value-fixed)*6))
  const equal=value===fixed
  function adjust(side:'left'|'right',delta:number){
    const next=(side==='left'?fixed:value)+delta
    if(next<0||next>10)return
    if(side==='left')setLeft(next)
    else setValue(next)
    const nowEqual=next===(side==='left'?value:fixed)
    if(nowEqual){
      playSfx('scale-balance',settings)
      if(!settings.quiet)void playGirlVoice('balance-equal',settings)
    }else{
      playSfx('scale-tilt',settings)
    }
  }
  function start(next:number,free:boolean){
    choose(next);setPractice(free);setValue(rounds[next][1]);setLeft(rounds[next][0])
    playSfx('tap',settings)
    if(!settings.quiet)void playGirlVoice(free?'balance-free':'balance-fix',settings)
  }
  const controls=(side:'left'|'right',amount:number)=><div>
    {side==='left'&&!practice?<strong>المطلوب {n(fixed)}</strong>:[-1,1].map(d=><button type="button" key={d}
      aria-label={(d>0?'أضف بلورة':'أزل بلورة')+(side==='left'?' من اليسار':' من اليمين')}
      disabled={amount+d<0||amount+d>10} onClick={()=>adjust(side,d)}>{d>0?'+١':'−١'}</button>)}
  </div>
  return <details className="balanceLab" onToggle={e=>{
    if(e.currentTarget.open){
      playSfx('panel-reveal',settings)
      if(!settings.quiet)void playGirlVoice(practice?'balance-free':'balance-fix',settings)
    }else{
      stopGirlVoice(settings)
    }
  }}>
    <summary>ورشة موجة · ميزان البلّورات</summary>
    <div className="labModes"><button aria-pressed={practice} onClick={()=>start(index,true)}>جرّب بحرّية</button>
    <button aria-pressed={!practice} onClick={()=>start(index,false)}>صحّح لموجة</button></div>
    <div className="labCoach"><Character hero="mowja" pose={equal?'celebrating':'explaining'} talking={talking}/>
      <p>{practice?'الكفّة الأثقل تهبط. أضف بلّورات أو أزلها لتتساوى الكفّتان.':equal?'أحسنت! صار في كل كفّة '+n(target)+' من البلّورات.':'قالت موجة إنّ '+n(guess)+' تساوي '+n(target)+'. صحّح الكفّة اليمنى حتى يتوازن الميزان.'}</p>
    </div>
    <svg viewBox="0 0 300 148" aria-hidden="true">
      <path d="M111 138H189L169 129 153 43H147L131 129Z" fill="#48b795" stroke="#123c48" strokeWidth="4"/>
      <path d={'M62 '+(43-tilt)+' L238 '+(43+tilt)} stroke="#e99050" strokeWidth="10" strokeLinecap="round"/>
      <circle cx="150" cy="43" r="10" fill="#ffdd7f" stroke="#80502e" strokeWidth="3"/>
      <Pan value={fixed} x={62} y={43-tilt}/><Pan value={value} x={238} y={43+tilt}/>
    </svg>
    <div className="panControls" dir="ltr">{controls('left',fixed)}{controls('right',value)}</div>
    <p role="status">اليسرى {n(fixed)} · اليمنى {n(value)} · {equal?'توازن الميزان!':value>fixed?'اليمنى أثقل':'اليسرى أثقل'}</p>
    {!practice&&equal&&<button className="primary" onClick={()=>start((index+1)%rounds.length,false)}>جرّب مسألة أخرى</button>}
  </details>
}

export function Lanterns({state,day,due,settings}:{state:LearningState;day:string;due:number;settings?:Settings}){
  const lit=new Set(state.attempts.filter(a=>a.day===day&&a.mode==='review'&&a.correct&&(a.role==='REVIEW'||a.role==='TRANSFER')).map(a=>a.lessonId)).size
  const prevLit=useRef(lit)
  useEffect(()=>{
    if(settings&&lit>prevLit.current){
      playSfx('lantern-glow',settings)
      if(!settings.quiet)void playGirlVoice(lit%5===0?'lantern-bridge':'lantern-lit',settings)
    }
    prevLit.current=lit
  },[lit,settings])
  if(!lit&&!due)return null
  const count=lit%5||(!due&&lit?5:0)
  const size=Math.min(5,count+due)
  return <div className="reviewLights" role="status">
    <div aria-hidden="true">{Array.from({length:size},(_,i)=><svg key={i} viewBox="0 0 42 58">
      <path d="M17 10V7a4 4 0 0 1 8 0v3M21 49v7" stroke="#ffd481" strokeWidth="3" fill="none"/>
      <path d="M10 13H32L38 25 32 44H10L4 25Z" fill={i<count?'#ffca5e':'#344568'} stroke="#ffe6a3" strokeWidth="2"/>
      <path d="M8 14H34M9 45H33" stroke="#dc9250" strokeWidth="6" strokeLinecap="round"/>
      {i<count&&<path d="M21 18 24 26 31 28 24 31 21 39 18 31 11 28 18 26Z" fill="#fffce4"/>}
    </svg>)}</div>
    أضأت {n(lit)} من فوانيس اليوم{lit>=5?' · جسور مكتملة '+n(Math.floor(lit/5)):''}
  </div>
}
