import {useEffect,useState} from 'react'
import {Character,Landscape} from './Art'
import {playGirlVoice,playSfx,stageCutsceneVoiceId,stopGirlVoice,subscribeSpeaking} from './audio-director'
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
    {kicker:`مشهد ١ · ${stage.landmark}`,text:`أكملتَ كل محطات «${stage.title}» وأضأتَ ${stage.landmark} بنور تعلّمك!`},
    {kicker:'مشهد ٢ · أبطال الوادي يحتفلون',text:`موجة وعدّود ونقطة يرفعون ختم المرحلة عاليًا — لقد أتقنتَ مغامرة رائعة!`},
    {kicker:'مشهد ٣ · ختم المرحلة الذهبي',text:`حصلتَ على مكافأة +٢٥ جوهرة ضوء و+٦٠ XP خبرة، وجولة المراجعة الشاملة مفتوحة لك الآن!`},
  ]

  useEffect(()=>{
    playSfx('stage-stamp',settings)
    if(!settings.quiet)void playGirlVoice(stageCutsceneVoiceId(stage.index),settings)
    return ()=>stopGirlVoice(settings)
  },[stage.index,settings])

  return <div className={'cutsceneOverlay'+(reducedMotion?' reduced':'')} role="dialog" aria-modal="true" aria-label={`لقطة إتمام ${stage.title}`}>
    <div className="cutsceneFrame" data-beat={beat}>
      <div className="cutsceneStage">
        <div className="cutsceneBg"><Landscape chapter={stage.chapter} stageIndex={stage.index} complete/></div>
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

export function StageReviewGate({stage,completed,includesPrevious,onStartReview,onReplayCutscene}:{
  stage:Stage
  completed:number
  includesPrevious?:boolean
  onStartReview:()=>void
  onReplayCutscene:()=>void
}){
  if(completed<stage.levels.length)return null
  return <section className="stageReviewGate" aria-label="بوابة المراجعة الشاملة للمرحلة">
    <div>
      <small>{includesPrevious?'جولة شاملة · ٥ مستويات + تثبيت من المرحلة السابقة':'جولة شاملة · تغطّي مستويات المرحلة الخمسة'}</small>
      <h3>أكملتَ «{stage.title}» بالكامل!</h3>
      <p>{includesPrevious
        ?'اختبر إتقانك في جولة تجمع المستويات الخمسة مع أسئلة من المرحلة السابقة لكسب +٢٥ جوهرة و+٨٠ XP!'
        :'اختبر إتقانك في جولة تغطّي المستويات الخمسة كاملة لكسب +٢٥ جوهرة و+٨٠ XP في أي وقت.'}</p>
    </div>
    <div className="stageReviewGate__actions">
      <button type="button" className="primary" onClick={onStartReview}>ابدأ المراجعة الشاملة</button>
      <button type="button" className="lightBtn" onClick={onReplayCutscene}>شاهد لقطة الختم</button>
    </div>
  </section>
}
