import type {CSSProperties} from 'react'
import {MathText} from './ActivityView'
import {lazy, Suspense} from 'react'
const Workshop = import.meta.env.MODE==='grades' ? lazy(()=>import('./Workshop')) : null
const TeachingLab = import.meta.env.MODE==='grades' ? lazy(()=>import('./TeachingLab')) : null
import {SchoolDesk,SchoolReport,SchoolEntry} from './SchoolDesk'
import {createLearningState} from './engine'
import {StageScene} from './StageScene'
import {Daily} from './Daily'
import {MathModel} from './MathModel'
import './journey.css'
import './living-experience.css'
import {PlayGuide} from './PlayGuide'
import {StoryComic} from './StoryComic'
import {AtlasSeal,Passport,stageStyle} from './Atlas'
import {stages,stageFor,stageCount} from './stages'
import type {Stage} from './stages'
import './atlas.css'
import {useEffect,useRef,useState} from 'react'
import {lessons} from './lessons'
import type {Lesson} from './schema'
import {Character,Landscape} from './Art'
import {ActivityView} from './ActivityView'
import type {ActivitySfxKind} from './ActivityView'
import {advanceSession,currentScene,dismissSession,dueReviews,nextReviewDay,lessonStatus,setSelection,startSession,submitAnswer,useHint} from './engine'
import type {LearningState,SessionMode} from './engine'
import {domainNames,opening,roles} from './copy'
import {commitSave,empty,importCopies,loadSave,localDay,newProfile,parseBackup,MAX_BACKUP_BYTES,SAVE_KEY} from './store'
import type {Save, Settings} from './store'
import {speak,stopVoice} from './voice'
import {consequenceVoiceId,isThemePlaying,musicLevel,playCrystalCount,playGirlVoice,playRandomCheer,playSfx,setMusicDucked,speakArabicPrompt,stopGirlVoice,stopMusic,stopEffects,storyVoiceId,subscribeSpeaking,subscribeTheme,syncMusic,toggleThemeSong} from './audio-director'
import {Icon} from './Icon'
import {Balance,Lanterns} from './ValleyGames'
import {ValleyPlayHub} from './ValleyModes'
import {SplashLoader} from './SplashLoader'
import {LoadoutBadges,TakkaShopModal,TakkaShopPanel} from './TakkaShop'
import {StageReviewGate,StoryCutscene} from './StoryCutscene'
import {loadEconomy,recordDayMetric,rewardLessonCompletion,saveEconomy,sparksPaletteFor} from './gems-store'
import type {EconomyState} from './gems-store'

type Screen='home'|'map'|'play'|'family'|'school'|'schoolPlay'
type HomeTab='journey'|'workshops'|'shop'
const num=(n:number)=>n.toLocaleString('ar-EG')
function download(content:string,name:string){const u=URL.createObjectURL(new Blob([content],{type:'application/json'}));const a=document.createElement('a');a.href=u;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(u),1500)}
const track = 'M100 0 C100 9 0 11 0 20 S100 31 100 40 S0 51 0 60 S100 71 100 80'
const heroNames={mowja:'موجة',nuqta:'نقطة',addoud:'عدّود'}
function read(schoolLessons:Lesson[]){try{return {save:loadSave(localStorage,lessons,schoolLessons),problem:''}}catch{return {save:empty(),problem:'تعذّرت قراءة ملف الحفظ. بقيت البيانات الأصلية في مكانها.'}}}

function weakestLessonInStage(stage:Stage,learning:LearningState):Lesson|undefined{
  let best=stage.levels[0]
  let worstScore=-1
  for(const lvl of stage.levels){
    const hist=learning.attempts.filter(x=>x.lessonId===lvl.id)
    const wrong=hist.filter(x=>!x.correct).length
    const hinted=hist.filter(x=>x.hinted).length
    const score=wrong*2+hinted
    if(score>worstScore){worstScore=score;best=lvl}
  }
  return best
}

export function App({schoolLessons=[]}:{schoolLessons?:Lesson[]}){
 const [boot]=useState(()=>read(schoolLessons)), [save,setSave]=useState<Save>(boot.save),[problem,setProblem]=useState(boot.problem)
 const saveRef=useRef(save)
 saveRef.current=save
 const [screen,go]=useState<Screen>('home'),[homeTab,setHomeTab]=useState<HomeTab>('journey'),[stageIndex,setStageIndex]=useState(0),[message,msg]=useState(''),[pname,name]=useState(''),[help,setHelp]=useState(false),[offline,setOffline]=useState(false)
 const [talking,setTalking]=useState(false),[themeOn,setThemeOn]=useState(false),[streak,setStreak]=useState(0),[hopping,setHopping]=useState(false)
 const [splashing,setSplashing]=useState(()=>{try{return sessionStorage.getItem('takka:splashed')!=='1'}catch{return true}})
 const [shopOpen,setShopOpen]=useState(false),[cutsceneStage,setCutsceneStage]=useState<Stage|null>(null)
 const file=useRef<HTMLInputElement>(null), head=useRef<HTMLElement>(null), hopTimer=useRef<number|null>(null), usedHintRef=useRef(false)
 const profile=save.profiles.find(p=>p.id===save.active)!
 const isSchool=screen==='schoolPlay'||screen==='school'
 const school=profile.school??createLearningState(), schoolGrade=profile.schoolGrade??1
 const state=isSchool?school:profile.learning,a=state.active, l=(isSchool?schoolLessons:lessons).find(x=>x.id===a?.lessonId),scene=l?currentScene(state,l):null
 const [day,setDay]=useState(()=>localDay())
 useEffect(()=>{
   const check=()=>setDay(localDay())
   const timer=window.setInterval(check,30000)
   window.addEventListener('focus',check)
   return ()=>{window.clearInterval(timer);window.removeEventListener('focus',check)}
 },[])
 useEffect(()=>subscribeSpeaking(setTalking),[])
 useEffect(()=>subscribeTheme(setThemeOn),[])
 useEffect(()=>()=>{stopMusic();stopEffects();stopVoice();stopGirlVoice()},[])
 const due=screen==='map'||screen==='home'?dueReviews(state,lessons,day):[]
 const done=Object.keys(state.completed).length
 const lastId=state.attempts.filter(item=>item.mode==='lesson').at(-1)?.lessonId
 const recent=lessons.find(item=>item.id===lastId)
 const route=recent?stageFor(recent):stages[0]
 const missing=(level:Lesson)=>!Object.hasOwn(state.completed,level.id)
 const next=route.levels.find(missing)??stages.slice(route.index+1).flatMap(s=>s.levels).find(missing)??lessons.find(missing)
 const grades=['الأول','الثاني','الثالث','الرابع','الخامس','السادس']
 const [gradeChoice,chooseGrade]=useState<number|null>(null)
 const grade=gradeChoice??(l&&!isSchool?stageFor(l).grade:next?stageFor(next).grade:route.grade)
 const [storyPreview,preview]=useState<Lesson|null>(null)
 const recap=useRef<HTMLElement>(null), recapTrigger=useRef<HTMLButtonElement>(null)
 const [reduced,setReduced]=useState(()=>matchMedia('(prefers-reduced-motion: reduce)').matches)
 useEffect(()=>{
   const media=matchMedia('(prefers-reduced-motion: reduce)')
   const update=()=>setReduced(media.matches)
   media.addEventListener('change',update)
   return ()=>media.removeEventListener('change',update)
 },[])
 const setting=save.settings, reducedMotion=reduced||setting.quiet, stage=stages[stageIndex], completed=stageCount(stage,state.completed)
 const economy=loadEconomy(profile.id,profile.economy)
 const activeSparks=sparksPaletteFor(economy.equipped.vfx)
 const weakestStageLesson=completed>=stage.levels.length?weakestLessonInStage(stage,state):undefined
 useEffect(()=>{
   if(setting.quiet||setting.muted){stopVoice();stopGirlVoice();stopEffects();stopMusic()}
 },[setting.quiet,setting.muted])
 function persist(nextSave:Save){
   if(problem)return false
   try{
     const committed=commitSave(localStorage,saveRef.current,nextSave)
     saveRef.current=committed
     setSave(committed)
     return true
   }catch{
     setProblem('تعذّر حفظ آخر خطوة. قد تكون الذاكرة ممتلئة أو تغيّر الملف في نافذة أخرى. يمكنك تنزيل نسختك الحالية.')
     return false
   }
 }
 function updateProfile(fields:Partial<typeof profile>){
   const cur=saveRef.current
   return persist({...cur,profiles:cur.profiles.map(p=>p.id===cur.active?{...p,...fields}:p)})
 }
 function updateEconomy(next:EconomyState){
   const saved=saveEconomy(profile.id,next)
   updateProfile({economy:saved})
 }
 function change(s:LearningState){return updateProfile(isSchool?{school:s}:{learning:s})}
 function stopAllSpeech(){stopVoice();stopGirlVoice(setting)}
 function settings(s:Partial<Settings>){
   const cur=saveRef.current
   const merged={...cur.settings,...s}
   stopVoice();stopGirlVoice(merged);stopEffects()
   if(merged.muted||merged.quiet||(merged.music??0.35)<=0){stopMusic();setThemeOn(false)}
   persist({...cur,settings:merged})
 }
 function voice(...keys:string[]){
   if(setting.quiet||!keys.some(k=>k.startsWith("en.")))return
   stopGirlVoice(setting)
   setMusicDucked(true,setting)
   void speak(keys,setting,()=>msg('تعذّر تشغيل الصوت. حاول الضغط على زر الاستماع.')).finally(()=>setMusicDucked(false,setting))
 }
 function nav(s:Screen){stopAllSpeech();go(s);setHelp(false);preview(null);msg('');window.scrollTo(0,0)}
 function selectStage(value:Stage){playSfx('tap',setting);setStageIndex(value.index);chooseGrade(value.grade);preview(null);stopAllSpeech()}
 function map(){
   playSfx('hero-hop',setting)
   if(isSchool){nav('school');return}
   const chosen=stages.filter(s=>s.grade===gradeChoice)
   const target=chosen.find(s=>s.levels.some(missing))??chosen[0]
   selectStage(l?stageFor(l):target??(next?stageFor(next):route))
   nav('map')
 }
 function begin(lesson:Lesson,mode:SessionMode='lesson'){if(a&&a.lessonId!==lesson.id){msg('أكمل المحطة المفتوحة أولًا. مكانك محفوظ.');return}
 playSfx('tap',setting)
 setStreak(0)
 usedHintRef.current=false
 if(!a){const s=startSession(state,lesson,day,mode);if(!s.active||!change(s))return}
 if(isSchool){nav('schoolPlay');return}
 setStageIndex(stageFor(lesson).index);chooseGrade(stageFor(lesson).grade);nav('play')}
 const hopFrame=useRef<number>(0)
 useEffect(()=>{
   setHopping(false)
   return ()=>{
     if(hopTimer.current)window.clearTimeout(hopTimer.current)
     if(hopFrame.current)window.cancelAnimationFrame(hopFrame.current)
   }
 },[screen,setting.quiet])
 function triggerHop(){
   playSfx('hero-hop',setting)
   if(setting.quiet)return
   setHopping(false)
   if(hopTimer.current)window.clearTimeout(hopTimer.current)
   if(hopFrame.current)window.cancelAnimationFrame(hopFrame.current)
   hopFrame.current=window.requestAnimationFrame(()=>{
     setHopping(true)
     hopTimer.current=window.setTimeout(()=>setHopping(false),540)
   })
 }
 function step(){
   if(!l||!a)return
   playSfx(a.phase==='consequence'&&a.applied&&a.mode==='lesson'?'unlock':'tap',setting)
   let s=advanceSession(state,l,day)
   if(s.active?.phase==='finished'){
     s=dismissSession(s)
     if(change(s)){
       if(isSchool)nav('school');else{setStageIndex(stageFor(l).index);nav('map')}
     }
     return
   }
   if(change(s)&&s.active?.phase==='consequence'&&s.active.applied){
     const route=isSchool?schoolLessons.filter(x=>x.id.slice(0,-1)===l.id.slice(0,-1)):stageFor(l).levels
     const stamped=!state.completed[l.id]&&route.length===5&&route.every(x=>s.completed[x.id])
     playSfx(stamped?'stage-stamp':'lesson-complete',setting)
     const {next:nextEco}=rewardLessonCompletion(economy,day,l.id,{
       isReview:a.mode==='review',
       stamped,
       noHint:!usedHintRef.current,
     })
     updateEconomy(nextEco)
     if(stamped&&!isSchool)setCutsceneStage(stageFor(l))
   }
 }
 useEffect(()=>{const listen=(e:StorageEvent)=>{if(e.key===SAVE_KEY){try{const loaded=loadSave(localStorage,lessons,schoolLessons);saveRef.current=loaded;setSave(loaded);go('home');stopAllSpeech()}catch{setProblem('تغيّر ملف الحفظ وتعذّرت قراءته.')}}};window.addEventListener('storage',listen);return ()=>window.removeEventListener('storage',listen)},[])
 useEffect(()=>{if('serviceWorker' in navigator)navigator.serviceWorker.ready.then(()=>setOffline(true));},[])
 useEffect(()=>{head.current?.focus({preventScroll:true})},[screen])
 useEffect(()=>{if(storyPreview)recap.current?.focus()},[storyPreview])
 // Structured background music routing per screen & activity
 useEffect(()=>{
   if(setting.muted||setting.quiet||musicLevel(setting)<=0){stopMusic();setThemeOn(false);return}
   if(screen==='family'){stopMusic();setThemeOn(false);return}
   if(screen==='home'){
     if(!isThemePlaying()){stopMusic();setThemeOn(false)}
     return
   }
   const isEnglishListening=(screen==='play'||screen==='schoolPlay')&&a?.phase==='activity'&&Boolean(scene?.audio?.startsWith('en.'))
   if(isEnglishListening){stopMusic();setThemeOn(false);return}
   setThemeOn(false)
   syncMusic('valley',setting)
 },[screen,a?.phase,a?.index,scene?.audio,setting.muted,setting.quiet,setting.music])

 const consolation='أنهيت التدريب. يمكننا العودة إلى هذه المحطة وتجربة المهمة مرة أخرى.'
 const line=a?.phase==='story'?l?.story:a?.phase==='consequence'?(a.applied?l?.consequence:consolation):scene?.prompt
 useEffect(()=>{
   if((screen==='play'||screen==='schoolPlay')&&line&&!setting.quiet){
     if(a?.phase==='story'&&l){
       playSfx('panel-reveal',setting)
       const sv=storyVoiceId(l.id)
       if(sv){void playGirlVoice(sv,setting);return ()=>stopAllSpeech()}
     }
     if(a?.phase==='consequence'&&a.applied&&l){
       const cv=consequenceVoiceId(l.id)
       if(cv){void playGirlVoice(cv,setting);return ()=>stopAllSpeech()}
     }
     if(a?.phase==='activity'&&(scene?.role==='INTRODUCE'||scene?.role==='MODEL')&&!scene.audio){
       void playGirlVoice('coach-model',setting)
       return ()=>stopAllSpeech()
     }
     if(a?.phase==='activity'&&scene?.audio)voice(scene.audio)
   }
   return stopAllSpeech
 },[screen,a?.id,a?.phase,a?.index,line,setting.quiet,setting.muted,setting.voice])
 useEffect(()=>{if(screen!=='map'||setting.quiet||matchMedia('(prefers-reduced-motion: reduce)').matches)return;const cur=document.querySelector('.trail .current'),old=cur?.previousElementSibling?.querySelector('.nodeSeal'),avatar=cur?.querySelector('.nodeSeal svg');if(!old||!avatar)return;const b=old.getBoundingClientRect(),c=avatar.getBoundingClientRect();const animation=avatar.animate([{transform:'translate('+(b.x-c.x)+'px,'+(b.y-c.y)+'px)'},{transform:'translate(0,0)'}],{duration:700,easing:'ease-out'});return ()=>animation.cancel()},[screen,stageIndex,done,setting.quiet])
 const listen=(...keys:string[])=>keys.some(k=>k.startsWith("en."))&&<button className="listen" aria-label="أعد الاستماع" onClick={()=>voice(...keys)}><Icon name="sound" size={19}/> استمع</button>
 const readAloud=(text:string,label='اقرأ لي')=>!setting.muted&&setting.voice>0&&<button type="button" className="readAloudBtn" aria-label={label} onClick={()=>speakArabicPrompt(text,setting)}><Icon name="sound" size={16}/> {label}</button>
 function openChest(){
   if(day!==localDay()){setDay(localDay());return}
   if(profile.opened?.includes(day)) return
   const nextEco=recordDayMetric(economy,day,'chests',1,10)
   if(updateProfile({opened:[...(profile.opened??[]),day],economy:saveEconomy(profile.id,nextEco)})){
     playSfx('chest-open',setting)
     if(!setting.quiet)void playGirlVoice('cheer-chest',setting)
   }
 }
 function handleSolveRiddle(riddleDay:string){
   const cur=economy.solvedRiddles??[]
   if(cur.includes(riddleDay))return
   updateEconomy({...economy,gems:economy.gems+5,solvedRiddles:[...cur,riddleDay]})
 }
 function handleActivitySfx(kind:ActivitySfxKind,stepNum?:number){
   if(kind==='count')playCrystalCount(stepNum??1,setting)
   else playSfx(kind,setting)
 }
 function handleToggleTheme(){
   stopAllSpeech()
   const playingNow=toggleThemeSong(setting)
   setThemeOn(playingNow)
 }
 const daily=<Daily key={profile.id+day} learning={state} day={day} opened={profile.opened??[]} onOpen={openChest}/>
 const brand=<span className="brand"><img src="./compass.svg" alt=""/><b>تِكّة</b></span>
 return <div className={'app '+(setting.quiet?'quiet':'')} data-motion={reducedMotion?'reduced':undefined} data-theme={economy.equipped.theme}>{splashing&&<SplashLoader reducedMotion={reducedMotion} onDone={()=>{try{sessionStorage.setItem('takka:splashed','1')}catch{/* ignore */}setSplashing(false)}}/>}<header className="top"><button className="brandBtn" onClick={()=>{playSfx('tap',setting);nav('home')}} aria-label="الرئيسية">{brand}</button><span className="brandDivider"/><span className="region">وادي الفوانيس</span><button type="button" className="gemBtn" aria-label={`المتجر والمهام، رصيدك ${num(economy.gems)} جوهرة`} onClick={()=>{playSfx('tap',setting);setShopOpen(true)}}>◆ {num(economy.gems)}</button><button className="familyBtn" onClick={()=>{playSfx('tap',setting);nav(screen==='family'?'home':'family')}}><Icon name={screen==='family'?'home':'person'} size={18}/>{screen==='family'?'الرئيسية':'للأسرة'}</button></header>
 <main tabIndex={-1} ref={head}>
 {problem&&<div className="alert" role="alert">{problem} <button onClick={()=>{try{download(localStorage.getItem(SAVE_KEY)??JSON.stringify(save),'takka-recovery.json')}catch{download(JSON.stringify(save),'takka-recovery.json')}}}>تنزيل نسخة للاستعادة</button><button onClick={()=>location.reload()}>إعادة فتح</button></div>}
 {screen==='home'&&<><section className="hero"><Landscape chapter={1}/><div className="heroShade"/><div className="heroText"><span className="eyebrow"><Icon name="star" size={16}/> حكايات وادي الفوانيس</span><h1>رحلة <em>الضوء</em></h1><p>رافق موجة من جسر البلّور إلى منارة الساحل. حلّ الألغاز واجمع أختام الرحلة.</p><div className="actions"><button className="primary" onClick={()=>{if(a&&l)begin(l);else map()}}>{a||done?'تابع الرحلة':'ابدأ الرحلة'} <Icon name="back"/></button>{listen(opening)}</div><div className="themeAudioRow"><button type="button" className="audioPill" aria-pressed={themeOn} disabled={setting.muted||setting.quiet||!musicLevel(setting)} onClick={handleToggleTheme}><Icon name="sound" size={16}/> {themeOn?'إيقاف أغنية تكة':'أغنية تكة'}</button><button type="button" className="audioPill" onClick={()=>{triggerHop();void playGirlVoice('welcome',setting)}}><Icon name="star" size={16}/> ترحيب موجة</button></div></div><div className="heroFriend"><button type="button" className={'takka-hoppable'+(!reducedMotion&&hopping?' is-hopping':'')} aria-label="سلّم على موجة" onClick={triggerHop}><Character hero="mowja" pose={talking?'dialogue':'idle'} talking={talking} skin={economy.equipped.skin} pet={economy.equipped.pet}/></button><LoadoutBadges equipped={economy.equipped}/></div><span className="sceneTag"><i/> الجسر عند الغروب</span></section>
 {schoolLessons.length>0&&<SchoolEntry grade={schoolGrade} state={school} lessons={schoolLessons} day={day} enter={()=>{playSfx('hero-hop',setting);nav('school')}}/>}
 <section className="panel homeBelow">
  <nav className="homeNavTabs" role="tablist" aria-label="أقسام الرئيسية">
   <button type="button" role="tab" aria-selected={homeTab==='journey'} onClick={()=>{playSfx('tap',setting);setHomeTab('journey')}}>🗺️ رحلتي</button>
   <button type="button" role="tab" aria-selected={homeTab==='workshops'} onClick={()=>{playSfx('tap',setting);setHomeTab('workshops')}}>🎮 الورش والألعاب</button>
   <button type="button" role="tab" aria-selected={homeTab==='shop'} onClick={()=>{playSfx('tap',setting);setHomeTab('shop')}}>◆ المتجر والمهام</button>
  </nav>
  {homeTab==='journey'&&<>
   <div className="sectionTitle"><h2>اختر صفّك</h2><span className="badge">{num(done)} من {num(lessons.length)} مستوى</span></div>
   <div className="gradeRail" role="group" aria-label="صفوف التأسيس">{grades.map((title,i)=>
    <button key={title} aria-pressed={grade===i+1} onClick={()=>{playSfx('tap',setting);chooseGrade(i+1)}}>{title}</button>
   )}</div>
   <div className="chapterGrid homeStages">{stages.filter(value=>value.grade===grade).map(value=>(
    <button key={value.index} className="chapterCard" onClick={()=>{selectStage(value);nav('map')}}>
     <span className="thumbnail"><Landscape chapter={value.chapter}/><AtlasSeal stage={value}/></span>
     <span><small>{num(stageCount(value,state.completed))} من ٥ مستويات</small><strong>{value.title}</strong></span><Icon name="back" size={16}/>
    </button>
   ))}</div>
   {daily}
   <button className="textButton" aria-expanded={help} aria-controls={help?"play-guide":undefined} onClick={()=>{playSfx('tap',setting);setHelp(!help)}}><Icon name="help"/> كيف نلعب؟</button>{help&&<PlayGuide/>}
  </>}
  {homeTab==='workshops'&&<>
   <Balance key={profile.id} settings={setting}/>
   <ValleyPlayHub key={profile.id+'-hub'} profileId={profile.id} day={day} openedCount={(profile.opened??[]).length} doneCount={done} settings={setting} solvedRiddles={economy.solvedRiddles} onSolveRiddle={handleSolveRiddle}/>
  </>}
  {homeTab==='shop'&&<TakkaShopPanel profileId={profile.id} day={day} economy={economy} settings={setting} onUpdate={updateEconomy}/>}
 </section></>}
 {screen==='school'&&<SchoolDesk key={profile.id} profileId={profile.id} state={school} lessons={schoolLessons} grade={schoolGrade} day={day}
   changeGrade={value=>updateProfile({schoolGrade:value})} play={begin} home={()=>nav('home')} onSfx={kind=>playSfx(kind,setting)} onStageTwo={()=>{if(!setting.quiet)void playGirlVoice('stage-two-welcome',setting)}}/>}
 {screen==='map'&&<>
  <StageScene key={stage.index} stage={stage} cleared={completed===5} quiet={setting.quiet}/>
  <section className="panel pathPanel">
   <nav className="tabs atlasTabs" aria-label="مراحل الوادي">{stages.map(value=>(
    <button key={value.index} style={stageStyle(value)} aria-label={value.title} aria-current={stageIndex===value.index?'page':undefined} onClick={()=>selectStage(value)}>
     <AtlasSeal stage={value}/><span>{value.short}</span>
    </button>
   ))}</nav>
   <Lanterns state={state} day={day} due={due.length} settings={setting}/>
   {due.length>0&&!a&&<button className="reviewCard" onClick={()=>begin(due[0],'review')}><Icon name="repeat"/> أضئ فانوسًا · {due[0].title} · {num(due.length)} متبقّية</button>}
   <Passport stage={stage} count={completed} onNext={stages[stage.index+1]?()=>selectStage(stages[stage.index+1]):undefined}/>
   <StageReviewGate stage={stage} completed={completed} focusTitle={weakestStageLesson?.title} onStartReview={()=>{if(weakestStageLesson)begin(weakestStageLesson,'review')}} onReplayCutscene={()=>setCutsceneStage(stage)}/>
   <div className="atlasRoute" style={stageStyle(stage)}>
    <div className="sectionTitle"><div><span className="kicker">خريطة المغامرة</span><h2>مستويات المرحلة</h2></div><span className="badge">{num(completed)} / {num(stage.levels.length)}</span></div>
    <div className="atlasBoard">
     <svg className="atlasThread" aria-hidden="true" viewBox="0 0 100 85" preserveAspectRatio="none">
      <path className="atlasThreadBed" d={track}/><path className="atlasThreadEdge" d={track}/><path className="atlasThreadLight" d={track}/>
     </svg>
     <ol className="trail">{stage.levels.map((station,i)=>{
      const ok=Object.hasOwn(state.completed,station.id)
      const available=station.prerequisite.every(id=>Object.hasOwn(state.completed,id))
      const current=available&&station.id===(a?.lessonId??stage.levels.find(missing)?.id)
      return <li className={(current?'current ':'')+(ok?'done ':'')+(!available?'locked':'')} key={station.id}>
       <button className="node" disabled={!available||!!a&&!current} onClick={()=>begin(station,ok?'replay':'lesson')}>
        <span className="nodeSeal">{current?<Character hero="mowja" pose="walk" skin={economy.equipped.skin}/>:<Icon name={ok?'check':available?'lantern':'lock'}/>}</span>
        <span className="nodeLabel"><small>{num(i+1)} · {domainNames[station.domain]}</small><strong>{station.title}</strong><span>{current?'أنت هنا':ok?'اكتملت المحطة':available?'جاهزة':'بعد المحطة السابقة'}</span></span>
       </button>
       {ok&&<button className="storyLink" onClick={event=>{recapTrigger.current=event.currentTarget;playSfx('panel-reveal',setting);preview(station);const sv=storyVoiceId(station.id);if(sv)void playGirlVoice(sv,setting);else voice(station.story)}}>اعرض الحكاية</button>}
      </li>
     })}</ol>
    </div>
   </div>
   {daily}
   {storyPreview&&<aside className="storyRecap" ref={recap} tabIndex={-1} aria-labelledby="story-recap-title">
    <StoryComic lesson={storyPreview} outcome={false} applied={false} quiet={setting.quiet} talking={talking}/>
    <h3 id="story-recap-title">{storyPreview.title}</h3><p>{storyPreview.story}</p>
    <button className="lightBtn" onClick={()=>{preview(null);stopAllSpeech();recapTrigger.current?.focus()}}>إغلاق</button>
   </aside>}
   {a&&l&&<button className="primary" onClick={()=>begin(l)}>تابع المحطة المحفوظة <Icon name="back"/></button>}
  </section>
 </>}
 {(screen==='play'||screen==='schoolPlay')&&l&&a&&<section className="play panel"><div className="playTop"><button className="backBtn" onClick={map}><Icon name="map"/> {isSchool?'دروس صفّي':'الخريطة'}</button><span>{isSchool?'معاينة صفّية':stageFor(l).title} · {domainNames[l.domain]}</span></div>
 {a.phase==='activity'&&scene?<><div className="progress" role="progressbar" aria-label="تقدّم المحطة" aria-valuemin={0} aria-valuemax={a.queue.length} aria-valuenow={a.index+1}><i style={{width:(a.index+1)/a.queue.length*100+'%'}}/></div>
 <div className="storySparks" role="group" aria-label="أضواء المغامرة"><div className="storySparks__dots" aria-hidden="true">{a.queue.map((id,idx)=><span key={id+'-'+idx} className={'storySparks__dot'+(idx<a.index||(idx===a.index&&a.feedback==='correct')?' lit':'')}/>)}</div>{streak>=2&&<span className="storySparks__streak">★ سلسلة {num(streak)}</span>}</div>
 <div className="teacher"><button type="button" className={'takka-hoppable'+(!reducedMotion&&hopping?' is-hopping':'')} aria-label={`شجّع ${heroNames[l.hero]}`} onClick={triggerHop}><Character hero={l.hero} pose={a.feedback==='try-again'?'encouraging':a.feedback==='correct'?'celebrating':scene.role==='MODEL'?'pointing':scene.role==='INTRODUCE'?'explaining':'listening'} talking={talking} skin={economy.equipped.skin} pet={economy.equipped.pet}/></button><div><small>{heroNames[l.hero]} · {roles[scene.role]}<LoadoutBadges equipped={economy.equipped}/></small><h1>{l.title}</h1></div>{listen(scene.prompt,...(scene.audio?[scene.audio]:[]))}</div>
 {(scene.role==='INTRODUCE'||scene.role==='MODEL')&&<div className="coachBanner"><div><strong>شرح خطوة بخطوة مع {heroNames[l.hero]}</strong><span>شاهد المثال أولاً ثم اضغط متابعة لتجرّب بنفسك.</span></div><button type="button" className="coachBtn" onClick={()=>{triggerHop();void playGirlVoice('coach-model',setting)}}><Icon name="sound" size={16}/> اشرح لي</button></div>}
 <p className="prompt"><MathText text={scene.prompt}/>{!scene.audio?.startsWith('en.')&&readAloud(scene.prompt,'اقرأ لي')}</p>{scene.role==='MODEL'&&(isSchool&&TeachingLab?<Suspense fallback={null}><TeachingLab lesson={l} onSfx={kind=>playSfx(kind,setting)}/></Suspense>:<MathModel lessonId={l.id}/>)}<ActivityView key={a.id+'-'+a.index} scene={scene} selection={a.selection} disabled={!!a.feedback} onSelectionChange={v=>change(setSelection(state,l,v))} readChoiceText={false} onPlayAudio={id=>voice(id)} onSfx={handleActivitySfx}/>
 {scene.hint&&<aside className="hint"><MathText text={scene.hint}/> {listen(scene.hint)}{readAloud(scene.hint,'اقرأ التلميح')}</aside>}
 {a.feedback&&<aside role="status" className={'feedback '+(a.feedback==='correct'?'good':'teach')}>{a.feedback==='correct'&&!setting.quiet&&<span className="feedback__burst" aria-hidden="true">{activeSparks.map((sp,idx)=><i key={idx} className="feedback__spark" style={{'--sl':sp.sl,'--sx':sp.sx,'--sy':sp.sy,'--sc':sp.sc,'--sd':sp.sd} as CSSProperties}/>)}</span>}<strong>{a.feedback==='correct'?'أحسنت!':'لنتعلّم معًا'}</strong><p><MathText text={scene.explanation}/></p>{scene.explanation&&listen(scene.explanation)}</aside>}
 <div className="controls">{a.feedback||!scene.hasAnswer?<button className="primary" onClick={step}>متابعة <Icon name="back"/></button>:<><button className="primary" disabled={!a.selection.length} onClick={()=>{let s=submitAnswer(state,l,day);const fb=s.active?.feedback;if(fb==='try-again'){const sc=currentScene(s,l);if(sc?.hasHint&&!sc.hint){s=useHint(s,l);usedHintRef.current=true}}if(change(s)){if(fb==='correct'){const nextStreak=streak+1;setStreak(nextStreak);playSfx(a.mode==='review'?'lantern-glow':nextStreak>=3?'streak-up':'correct',setting);let eco=recordDayMetric(economy,day,'correct',1,nextStreak>=3?2:0);if(a.mode==='review')eco=recordDayMetric(eco,day,'reviews',1,3);updateEconomy(eco);playRandomCheer(setting)}else if(fb==='try-again'){setStreak(0);playSfx('try-again',setting);if(!setting.quiet)void playGirlVoice('coach-try-again',setting)}}}}>تحقّق <Icon name="check"/></button>{scene.hasHint&&!scene.hint&&<button className="lightBtn" onClick={()=>{usedHintRef.current=true;const s=useHint(state,l);if(change(s)){playSfx('hint',setting);const h=currentScene(s,l)?.hint;if(h)voice(h)}}}>ساعدني <Icon name="help"/></button>}</>}</div></>:<><StoryComic lesson={l} outcome={a.phase==='consequence'} applied={a.applied} quiet={setting.quiet} talking={talking}/><div className="storyBody"><span className="kicker">{a.phase==='story'?'من دفتر موجة':a.applied?'أثر مغامرتك':'استراحة تدريب'}</span><h1>{l.title}</h1><p>{line}</p><div className="actions"><button className="primary" onClick={step}>{a.phase==='story'?'انطلق':'العودة إلى الطريق'} <Icon name="back"/></button>{a.phase==='story'&&storyVoiceId(l.id)&&<button type="button" className="listen" onClick={()=>void playGirlVoice(storyVoiceId(l.id)!,setting)}><Icon name="sound" size={19}/> اسمع الحكاية</button>}{a.phase==='consequence'&&a.applied&&consequenceVoiceId(l.id)&&<button type="button" className="listen" onClick={()=>void playGirlVoice(consequenceVoiceId(l.id)!,setting)}><Icon name="sound" size={19}/> اسمع النتيجة</button>}{line&&listen(line)}{a.phase==='story'&&<button className="textButton" onClick={step}>تخطّ الحكاية</button>}</div></div></>}
 </section>}
 {screen==='family'&&<section className="panel family"><span className="kicker">دفتر الأسرة</span><h1>رحلة {profile.name}</h1><p>تبقى ملفات الأطفال على هذا الجهاز. لا نرسل أسماء أو نتائج إلى خادم.</p>
 <label>ملف الطفل <select value={profile.id} onChange={e=>{persist({...save,active:e.target.value});chooseGrade(null);msg('')}}>{save.profiles.map(p=><option key={p.id} value={p.id}>{p.name}</option>)}</select></label><form onSubmit={e=>{e.preventDefault();if(save.profiles.length>=64)return msg('امتلأت قائمة الملفات.');const p=newProfile(pname);if(persist({...save,active:p.id,profiles:[...save.profiles,p]})){chooseGrade(null);name('');msg('أُضيف ملف مستقل.')}}}><label>اسم مستعار <input maxLength={32} value={pname} onChange={e=>name(e.target.value)} required/></label><button className="lightBtn">إضافة طفل</button></form>
 {schoolLessons.length>0&&<SchoolReport grade={schoolGrade} profileId={profile.id} state={school} lessons={schoolLessons} day={day}/>}
 {Workshop&&<Suspense fallback={<p>نجهّز دفتر المراجعة…</p>}><Workshop key={profile.id} initialGrade={schoolGrade}/></Suspense>}
 <h2>ماذا تعلّم؟</h2><p>اكتمال المحطة يعني أن الطفل شارك في أنشطتها. يظهر الإتقان بعد أدلة مستقلة في أيام مختلفة، تتضمّن استخدامًا جديدًا للمهارة.</p><div className="records">{lessons.map(x=>{const s=lessonStatus(state,x);const started=s.completed||a?.lessonId===x.id;return <details key={x.id}><summary>{x.title}<span>{s.mastered?'أتقنها':s.completed?'أكمل المحطة':started?'يتعلّم':'لم يبدأ'}</span></summary><p>{x.objective}</p>{s.completed&&<p>موعد التذكّر القادم · {new Intl.DateTimeFormat("ar",{dateStyle:"medium",timeZone:"UTC"}).format(new Date(nextReviewDay(state,x)!+"T00:00:00Z"))}</p>}<p>أدلة مستقلة: {num(s.independent)} · تطبيق في سياق جديد: {num(s.transfer)} · محاولات بتلميح: {num(state.attempts.filter(e=>e.lessonId===x.id&&e.hinted).length)}</p></details>})}</div>
 <h2>الصوت والحركة</h2><label>صوت الراوية والكلمات <input type="range" min="0" max="1" step=".05" value={setting.voice} onChange={e=>settings({voice:+e.target.value})}/></label><label>الموسيقى الخلفية <input type="range" min="0" max="1" step=".05" value={musicLevel(setting)} onChange={e=>settings({music:+e.target.value})}/></label><label>المؤثرات <input type="range" min="0" max="1" step=".05" value={setting.effects} onChange={e=>settings({effects:+e.target.value})}/></label><label><input type="checkbox" checked={setting.muted} onChange={e=>settings({muted:e.target.checked})}/> كتم الصوت</label><label><input type="checkbox" checked={setting.quiet} onChange={e=>settings({quiet:e.target.checked})}/> وضع هادئ · إيقاف الحركة والصوت التلقائي</label>
 <div className="actions"><button type="button" className="lightBtn" disabled={setting.muted||setting.quiet||!musicLevel(setting)} onClick={handleToggleTheme}><Icon name="sound" size={18}/> {themeOn?'إيقاف أغنية تكة':'تشغيل أغنية تكة'}</button></div>
 <h2>النسخة الاحتياطية</h2><p>الاستعادة تضيف ملفات منفصلة وتُبقي الملفات الحالية، وتشمل الآن الجواهر والمقتنيات والمهام. خزّن النسخة في مكان خاص.</p><div className="actions"><button className="lightBtn" onClick={()=>download(JSON.stringify(save),'takka-valley-backup.json')}>تنزيل نسخة</button><button className="lightBtn" onClick={()=>file.current?.click()}>استعادة نسخة</button><input type="file" ref={file} hidden accept=".json,application/json" onChange={async e=>{const input=e.currentTarget, f=input.files?.[0];if(!f)return;try{if(f.size>MAX_BACKUP_BYTES)throw Error();const data=parseBackup(await f.text(),lessons,schoolLessons);if(persist(importCopies(save,data))){chooseGrade(null);msg('أضيفت الملفات المستعادة مع الجواهر والمقتنيات.')}}catch{msg('تعذّرت الاستعادة. لم تتغيّر الملفات الحالية.')}input.value=''}}/></div><button className="primary" onClick={map}>إلى الرحلة <Icon name="back"/></button></section>}
 {message&&<div role="status" className="notice">{message}<button onClick={()=>msg('')} aria-label="إغلاق">×</button></div>}
 </main>{shopOpen&&<TakkaShopModal profileId={profile.id} day={day} economy={economy} settings={setting} onUpdate={updateEconomy} onClose={()=>setShopOpen(false)}/>}{cutsceneStage&&<StoryCutscene stage={cutsceneStage} settings={setting} reducedMotion={reducedMotion} onClose={()=>setCutsceneStage(null)}/>}<footer><span>تِكّة · دفتر المغامرات</span><span><i className={offline?'ready':''}/>{offline?'جاهز دون إنترنت':'حفظ محلي'}</span></footer></div>
}
