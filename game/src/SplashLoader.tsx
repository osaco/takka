import {useEffect,useState} from 'react'
import {Character,Landscape} from './Art'
import './splash.css'

const tips=[
  'نصيحة موجة: اضغط على الفانوس أو الشخصيات لتتفاعل وتقفز معك!',
  'هل تعلم؟ كل ٥ فوانيس مراجعة تبني جسر ضوء جديدًا في الوادي!',
  'اجمع جواهر الضوء ونقاط الخبرة XP لترتقي بمستواك وتفتح مقتنيات المتجر!',
  'احفظ قلوبك الثلاثة في كل محطة — ويمكنك تجهيز قلب احتياطي من المتجر!',
  'تِكّة يعمل بدون إنترنت — مكانك ودفترك محفوظان دائمًا على جهازك.',
]

function stageCaption(pct:number){
  if(pct<35)return 'نوقظ فوانيس الوادي…'
  if(pct<65)return 'نستدعي موجة وعدّود ونقطة…'
  if(pct<95)return 'نجهّز الكنوز والمهام والورش…'
  return 'أهلًا بك في وادي الفوانيس!'
}

export function SplashLoader({onDone,reducedMotion=false}:{onDone:()=>void;reducedMotion?:boolean}){
  const [pct,setPct]=useState(reducedMotion?100:10)
  const [tipIndex]=useState(()=>Math.floor(Math.random()*tips.length))

  useEffect(()=>{
    if(reducedMotion){
      const t=window.setTimeout(onDone,450)
      return ()=>window.clearTimeout(t)
    }
    const steps=[28,54,78,94,100]
    const timers:number[]=[]
    steps.forEach((v,i)=>{
      timers.push(window.setTimeout(()=>setPct(v),290*(i+1)))
    })
    timers.push(window.setTimeout(onDone,2050))
    return ()=>timers.forEach(id=>window.clearTimeout(id))
  },[onDone,reducedMotion])

  return <div className={'takkaSplash'+(reducedMotion?' reduced':'')} role="dialog" aria-label="جاري تحميل تِكّة">
    <div className="takkaSplash__bg" aria-hidden="true"><Landscape chapter={1} complete/></div>
    <div className="takkaSplash__rays" aria-hidden="true"/>
    <div className="takkaSplash__shade" aria-hidden="true"/>
    <div className="takkaSplash__card">
      <span className="takkaSplash__ribbon">وادي الفوانيس · الإصدار الذهبي</span>
      <div className="takkaSplash__emblem">
        <span className="takkaSplash__crest">
          <img src="./compass.svg" alt="" width={54} height={54}/>
        </span>
        <div>
          <h1>تِكّة</h1>
          <small>رحلة التعلّم واللعب الذكي</small>
        </div>
      </div>

      <div className="takkaSplash__heroes" aria-hidden="true">
        <span className="takkaSplash__hero takkaSplash__hero--side"><Character hero="nuqta" pose="pointing"/></span>
        <span className="takkaSplash__hero takkaSplash__hero--main"><Character hero="mowja" pose="celebrating" skin="star-crown" pet="light-bird"/></span>
        <span className="takkaSplash__hero takkaSplash__hero--side"><Character hero="addoud" pose="explaining"/></span>
      </div>

      <div className="takkaSplash__progressBlock">
        <div className="takkaSplash__statusRow">
          <span>{stageCaption(pct)}</span>
          <strong>{pct.toLocaleString('ar-EG')}٪</strong>
        </div>
        <div className="takkaSplash__barWrap" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={pct} aria-label="تقدّم التحميل">
          <div className="takkaSplash__barFill" style={{width:`${pct}%`}}>
            <span className="takkaSplash__shimmer"/>
          </div>
        </div>
      </div>

      <p className="takkaSplash__tip">{tips[tipIndex]}</p>
      <button type="button" className="takkaSplash__skip" onClick={onDone}>ادخل الوادي الآن</button>
    </div>
  </div>
}
