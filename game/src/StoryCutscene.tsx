import {useEffect,useState} from 'react'
import {Character,Landscape} from './Art'
import {playGirlVoice,playSfx,stopGirlVoice,subscribeSpeaking} from './audio-director'
import type {Stage} from './stages'
import type {Settings} from './store'
import './cutscene.css'

export function StoryCutscene({stage,settings,reducedMotion,onClose}:{
  stage:Stage
  settings:Settings
  reducedMotion:boolean
  onClose:()=>void
}){
  const [beat,setBeat]=useState(0)
  const [talking,setTalking]=useState(false)
  useEffect(()=>subscribeSpeaking(setTalking),[])

  const beats=[
    {kicker:'مشهد ١ · نور يتّسع',text:`أكملتَ كل محطات «${stage.title}»! انظر كيف بدأ الوادي يضيء بنور تعلّمك.`},
    {kicker:'مشهد ٢ · أبطال الوادي يحتفلون',text:`موجة وعدّود ونقطة يرفعون ختم المرحلة عاليًا — لقد أتقنتَ مغامرة رائعة!`},
    {kicker:'مشهد ٣ · ختم المرحلة الذهبي',text:`حصلتَ على مكافأة +٢٥ ◆ جوهرة ضوء، وبوابة المراجعة الشاملة جاهزة لك متى شئت.`},
  ]

  useEffect(()=>{
    playSfx('stage-stamp',settings)
    if(!settings.quiet)void playGirlVoice('cutscene-stage-clear',settings)
    return ()=>stopGirlVoice(settings)
  },[stage.index,settings])

  return <div className={'cutsceneOverlay'+(reducedMotion?' reduced':'')} role="dialog" aria-modal="true" aria-label={`لقطة إتمام ${stage.title}`}>
    <div className="cutsceneFrame" data-beat={beat}>
      <div className="cutsceneStage">
        <div className="cutsceneBg"><Landscape chapter={stage.chapter} complete/></div>
        <div className="cutsceneRays" aria-hidden="true"/>
        <div className="cutsceneCast">
          <span className="castHero castHero--side"><Character hero="nuqta" pose="celebrating"/></span>
          <span className="castHero castHero--main"><Character hero="mowja" pose="celebrating" talking={talking}/></span>
          <span className="castHero castHero--side"><Character hero="addoud" pose="celebrating"/></span>
        </div>
      </div>

      <div className="cutsceneCaption">
        <small>{beats[beat].kicker}</small>
        <h3>{stage.title}</h3>
        <p>{beats[beat].text}</p>
        <div className="cutsceneControls">
          {beat<beats.length-1
            ?<button type="button" className="primary" onClick={()=>{playSfx('panel-reveal',settings);setBeat(beat+1)}}>اللقطة التالية</button>
            :<button type="button" className="primary" onClick={()=>{playSfx('unlock',settings);onClose()}}>متابعة الرحلة ★</button>}
          <button type="button" className="lightBtn" onClick={()=>{playSfx('tap',settings);onClose()}}>إغلاق</button>
        </div>
      </div>
    </div>
  </div>
}

export function StageReviewGate({stage,completed,focusTitle,onStartReview,onReplayCutscene}:{
  stage:Stage
  completed:number
  focusTitle?:string
  onStartReview:()=>void
  onReplayCutscene:()=>void
}){
  if(completed<stage.levels.length)return null
  return <section className="stageReviewGate" aria-label="بوابة مراجعة المرحلة">
    <div>
      <small>بوابة إتقان المرحلة · مراجعة ذكية</small>
      <h3>أكملتَ «{stage.title}» بالكامل!</h3>
      <p>{focusTitle
        ?`اخترنا لك محطة «${focusTitle}» لتقوية المهارة وكسب جواهر مراجعة إضافية.`
        :'اختبر مهاراتك في جولة مراجعة شاملة لتثبيت الإتقان وكسب جواهر إضافية.'}</p>
    </div>
    <div className="stageReviewGate__actions">
      <button type="button" className="primary" onClick={onStartReview}>ابدأ مراجعة المرحلة</button>
      <button type="button" className="lightBtn" onClick={onReplayCutscene}>شاهد لقطة الختم</button>
    </div>
  </section>
}
