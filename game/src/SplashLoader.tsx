import {useEffect,useState} from 'react'
import {Character,Landscape} from './Art'
import './splash.css'

const tips=[
  'نصيحة موجة: اضغط على الفانوس أو الشخصيات لتتفاعل وتقفز معك!',
  'هل تعلم؟ كل ٥ فوانيس مراجعة تبني جسر ضوء جديدًا في الوادي!',
  'اجمع جواهر الضوء ◆ من الدروس والمهام لتفتح أزياء ومرافقين في المتجر!',
  'تِكّة يعمل بدون إنترنت — مكانك ودفترك محفوظان دائمًا على جهازك.',
]

export function SplashLoader({onDone,reducedMotion=false}:{onDone:()=>void;reducedMotion?:boolean}){
  const [pct,setPct]=useState(reducedMotion?100:8)
  const [tipIndex]=useState(()=>Math.floor(Math.random()*tips.length))

  useEffect(()=>{
    if(reducedMotion){
      const t=window.setTimeout(onDone,450)
      return ()=>window.clearTimeout(t)
    }
    const steps=[24,48,72,91,100]
    const timers:number[]=[]
    steps.forEach((v,i)=>{
      timers.push(window.setTimeout(()=>setPct(v),280*(i+1)))
    })
    timers.push(window.setTimeout(onDone,1950))
    return ()=>timers.forEach(id=>window.clearTimeout(id))
  },[onDone,reducedMotion])

  return <div className={'takkaSplash'+(reducedMotion?' reduced':'')} role="dialog" aria-label="جاري تحميل تِكّة">
    <div className="takkaSplash__bg" aria-hidden="true"><Landscape chapter={1} complete/></div>
    <div className="takkaSplash__shade" aria-hidden="true"/>
    <div className="takkaSplash__card">
      <div className="takkaSplash__emblem">
        <img src="./compass.svg" alt="" width={46} height={46}/>
        <div>
          <small>وادي الفوانيس</small>
          <h1>تِكّة</h1>
        </div>
      </div>

      <div className="takkaSplash__heroes" aria-hidden="true">
        <span className="takkaSplash__hero takkaSplash__hero--side"><Character hero="nuqta" pose="pointing"/></span>
        <span className="takkaSplash__hero takkaSplash__hero--main"><Character hero="mowja" pose="celebrating"/></span>
        <span className="takkaSplash__hero takkaSplash__hero--side"><Character hero="addoud" pose="explaining"/></span>
      </div>

      <div className="takkaSplash__barWrap" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={pct} aria-label="تقدّم التحميل">
        <div className="takkaSplash__barFill" style={{width:`${pct}%`}}>
          <span className="takkaSplash__shimmer"/>
        </div>
        <span className="takkaSplash__pct">{pct.toLocaleString('ar-EG')}٪</span>
      </div>

      <p className="takkaSplash__tip">{tips[tipIndex]}</p>
      <button type="button" className="takkaSplash__skip" onClick={onDone}>ادخل الآن</button>
    </div>
  </div>
}
