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
import {advanceSession,currentScene,dismissSession,dueReviews,nextReviewDay,lessonStatus,setSelection,startSession,submitAnswer,useHint} from './engine'
import type {LearningState,SessionMode} from './engine'
import {domainNames,opening,roles} from './copy'
import {commitSave,empty,importCopies,loadSave,localDay,newProfile,parseBackup,MAX_BACKUP_BYTES,SAVE_KEY} from './store'
import type {Save, Settings} from './store'
import {effect,speak,stopVoice} from './voice'
import {Icon} from './Icon'

type Screen='home'|'map'|'play'|'family'|'school'|'schoolPlay'
const num=(n:number)=>n.toLocaleString('ar-EG')
function download(content:string,name:string){const u=URL.createObjectURL(new Blob([content],{type:'application/json'}));const a=document.createElement('a');a.href=u;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(u),1500)}
const track = 'M100 0 C100 9 0 11 0 20 S100 31 100 40 S0 51 0 60 S100 71 100 80'
const heroNames={mowja:'موجة',nuqta:'نقطة',addoud:'عدّود'}
function read(schoolLessons:Lesson[]){try{return {save:loadSave(localStorage,lessons,schoolLessons),problem:''}}catch{return {save:empty(),problem:'تعذّرت قراءة ملف الحفظ. بقيت البيانات الأصلية في مكانها.'}}}
export function App({schoolLessons=[]}:{schoolLessons?:Lesson[]}){
 const [boot]=useState(()=>read(schoolLessons)), [save,setSave]=useState<Save>(boot.save),[problem,setProblem]=useState(boot.problem)
 const [screen,go]=useState<Screen>('home'),[stageIndex,setStageIndex]=useState(0),[message,msg]=useState(''),[pname,name]=useState(''),[help,setHelp]=useState(false),[offline,setOffline]=useState(false)
 const file=useRef<HTMLInputElement>(null), head=useRef<HTMLElement>(null)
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
 const setting=save.settings, stage=stages[stageIndex], completed=stageCount(stage,state.completed)
 function persist(nextSave:Save){if(problem)return false;try{setSave(commitSave(localStorage,save,nextSave));return true}catch{setProblem('تعذّر حفظ آخر خطوة. قد تكون الذاكرة ممتلئة أو تغيّر الملف في نافذة أخرى. يمكنك تنزيل نسختك الحالية.');return false}}
 function updateProfile(fields:Partial<typeof profile>){return persist({...save,profiles:save.profiles.map(p=>p.id===profile.id?{...p,...fields}:p)})}
 function change(s:LearningState){return updateProfile(isSchool?{school:s}:{learning:s})}
 function settings(s:Partial<Settings>){stopVoice();persist({...save,settings:{...setting,...s}})}
 function voice(...keys:string[]){void speak(keys,setting,()=>msg('تعذّر تشغيل الصوت. حاول الضغط على زر الاستماع.'))}
 function nav(s:Screen){stopVoice();go(s);setHelp(false);preview(null);msg('');window.scrollTo(0,0)}
 function selectStage(value:Stage){setStageIndex(value.index);chooseGrade(value.grade);preview(null);stopVoice()}
 function map(){
   if(isSchool){nav('school');return}
   const chosen=stages.filter(s=>s.grade===gradeChoice)
   const target=chosen.find(s=>s.levels.some(missing))??chosen[0]
   selectStage(l?stageFor(l):target??(next?stageFor(next):route))
   nav('map')
 }
 function begin(lesson:Lesson,mode:SessionMode='lesson'){if(a&&a.lessonId!==lesson.id){msg('أكمل المحطة المفتوحة أولًا. مكانك محفوظ.');return}
 if(!a){const s=startSession(state,lesson,day,mode);if(!s.active||!change(s))return}
 if(isSchool){nav('schoolPlay');return}
 setStageIndex(stageFor(lesson).index);chooseGrade(stageFor(lesson).grade);nav('play')}
 function step(){if(!l||!a)return;let s=advanceSession(state,l,day);if(s.active?.phase==='finished'){s=dismissSession(s);if(change(s)){if(isSchool)nav('school');else{setStageIndex(stageFor(l).index);nav('map')}}return}
 if(change(s)&&s.active?.phase==='consequence'&&s.active.applied)effect(setting)}
 useEffect(()=>{const listen=(e:StorageEvent)=>{if(e.key===SAVE_KEY){try{setSave(loadSave(localStorage,lessons,schoolLessons));go('home');stopVoice()}catch{setProblem('تغيّر ملف الحفظ وتعذّرت قراءته.')}}};window.addEventListener('storage',listen);return ()=>window.removeEventListener('storage',listen)},[])
 useEffect(()=>{if('serviceWorker' in navigator)navigator.serviceWorker.ready.then(()=>setOffline(true));},[])
 useEffect(()=>{head.current?.focus({preventScroll:true})},[screen])
 useEffect(()=>{if(storyPreview)recap.current?.focus()},[storyPreview])
 const consolation='أنهيت التدريب. يمكننا العودة إلى هذه المحطة وتجربة المهمة مرة أخرى.'
 const line=a?.phase==='story'?l?.story:a?.phase==='consequence'?(a.applied?l?.consequence:consolation):scene?.prompt
 useEffect(()=>{if((screen==='play'||screen==='schoolPlay')&&line&&!setting.quiet){void speak([line,...(a?.phase==='activity'&&scene?.audio?[scene.audio]:[])],setting)}return stopVoice},[screen,a?.id,a?.phase,a?.index,line,setting.quiet,setting.muted,setting.voice])
 useEffect(()=>{if((screen==='play'||screen==='schoolPlay')&&a?.feedback&&scene?.explanation&&!setting.quiet)voice(scene.explanation)},[a?.feedback,screen])
 useEffect(()=>{if(screen!=='map'||setting.quiet||matchMedia('(prefers-reduced-motion: reduce)').matches)return;const cur=document.querySelector('.trail .current'),old=cur?.previousElementSibling?.querySelector('.nodeSeal'),avatar=cur?.querySelector('.nodeSeal svg');if(!old||!avatar)return;const b=old.getBoundingClientRect(),c=avatar.getBoundingClientRect();const animation=avatar.animate([{transform:'translate('+(b.x-c.x)+'px,'+(b.y-c.y)+'px)'},{transform:'translate(0,0)'}],{duration:700,easing:'ease-out'});return ()=>animation.cancel()},[screen,stageIndex,done,setting.quiet])
 const listen=(...keys:string[])=>keys.some(k=>k.startsWith("en."))&&<button className="listen" aria-label="أعد الاستماع" onClick={()=>voice(...keys)}><Icon name="sound" size={19}/> استمع</button>
 function openChest(){
   if(day!==localDay()){setDay(localDay());return}
   if(profile.opened?.includes(day)) return
   if(persist({...save,profiles:save.profiles.map(p=>p.id===profile.id?{...p,opened:[...(p.opened??[]),day]}:p)})) effect(setting)
 }
 const daily=<Daily key={profile.id+day} learning={state} day={day} opened={profile.opened??[]} onOpen={openChest}/>
 const brand=<span className="brand"><img src="./compass.svg" alt=""/><b>تِكّة</b></span>
 return <div className={'app '+(setting.quiet?'quiet':'')} data-motion={setting.quiet?'reduced':undefined}><header className="top"><button className="brandBtn" onClick={()=>nav('home')} aria-label="الرئيسية">{brand}</button><span className="brandDivider"/><span className="region">وادي الفوانيس</span><button className="familyBtn" onClick={()=>nav(screen==='family'?'home':'family')}><Icon name={screen==='family'?'home':'person'} size={18}/>{screen==='family'?'الرئيسية':'للأسرة'}</button></header>
 <main tabIndex={-1} ref={head}>
 {problem&&<div className="alert" role="alert">{problem} <button onClick={()=>{try{download(localStorage.getItem(SAVE_KEY)??JSON.stringify(save),'takka-recovery.json')}catch{download(JSON.stringify(save),'takka-recovery.json')}}}>تنزيل نسخة للاستعادة</button><button onClick={()=>location.reload()}>إعادة فتح</button></div>}
 {screen==='home'&&<><section className="hero"><Landscape chapter={1}/><div className="heroShade"/><div className="heroText"><span className="eyebrow"><Icon name="star" size={16}/> حكايات وادي الفوانيس</span><h1>رحلة <em>الضوء</em></h1><p>رافق موجة من جسر البلّور إلى منارة الساحل. حلّ الألغاز واجمع أختام الرحلة.</p><div className="actions"><button className="primary" onClick={()=>{if(a&&l)begin(l);else map()}}>{a||done?'تابع الرحلة':'ابدأ الرحلة'} <Icon name="back"/></button>{listen(opening)}</div></div><div className="heroFriend"><Character hero="mowja" pose="idle"/></div><span className="sceneTag"><i/> الجسر عند الغروب</span></section>
 {schoolLessons.length>0&&<SchoolEntry grade={schoolGrade} state={school} lessons={schoolLessons} day={day} enter={()=>nav('school')}/>}
 <section className="panel homeBelow">
  <div className="sectionTitle"><h2>اختر صفّك</h2><span className="badge">{num(done)} من {num(lessons.length)} مستوى</span></div>
  <div className="gradeRail" role="group" aria-label="صفوف التأسيس">{grades.map((title,i)=>
   <button key={title} aria-pressed={grade===i+1} onClick={()=>chooseGrade(i+1)}>{title}</button>
  )}</div>
  <div className="chapterGrid homeStages">{stages.filter(value=>value.grade===grade).map(value=>(
   <button key={value.index} className="chapterCard" onClick={()=>{selectStage(value);nav('map')}}>
    <span className="thumbnail"><Landscape chapter={value.chapter}/><AtlasSeal stage={value}/></span>
    <span><small>{num(stageCount(value,state.completed))} من ٥ مستويات</small><strong>{value.title}</strong></span><Icon name="back" size={16}/>
   </button>
  ))}</div>
  {daily}
  <button className="textButton" aria-expanded={help} aria-controls={help?"play-guide":undefined} onClick={()=>setHelp(!help)}><Icon name="help"/> كيف نلعب؟</button>{help&&<PlayGuide/>}
 </section></>}
 {screen==='school'&&<SchoolDesk key={profile.id} profileId={profile.id} state={school} lessons={schoolLessons} grade={schoolGrade} day={day}
   changeGrade={value=>updateProfile({schoolGrade:value})} play={begin} home={()=>nav('home')}/>}
 {screen==='map'&&<>
  <StageScene key={stage.index} stage={stage} cleared={completed===5} quiet={setting.quiet}/>
  <section className="panel pathPanel">
   <nav className="tabs atlasTabs" aria-label="مراحل الوادي">{stages.map(value=>(
    <button key={value.index} style={stageStyle(value)} aria-label={value.title} aria-current={stageIndex===value.index?'page':undefined} onClick={()=>selectStage(value)}>
     <AtlasSeal stage={value}/><span>{value.short}</span>
    </button>
   ))}</nav>
   {due.length>0&&!a&&<button className="reviewCard" onClick={()=>begin(due[0],'review')}><Icon name="repeat"/> حان وقت التذكّر · {due[0].title} · {num(due.length)} متبقّية</button>}
   <Passport stage={stage} count={completed} onNext={stages[stage.index+1]?()=>selectStage(stages[stage.index+1]):undefined}/>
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
        <span className="nodeSeal">{current?<Character hero="mowja" pose="walk"/>:<Icon name={ok?'check':available?'lantern':'lock'}/>}</span>
        <span className="nodeLabel"><small>{num(i+1)} · {domainNames[station.domain]}</small><strong>{station.title}</strong><span>{current?'أنت هنا':ok?'اكتملت المحطة':available?'جاهزة':'بعد المحطة السابقة'}</span></span>
       </button>
       {ok&&<button className="storyLink" onClick={event=>{recapTrigger.current=event.currentTarget;preview(station);voice(station.story)}}>اعرض الحكاية</button>}
      </li>
     })}</ol>
    </div>
   </div>
   {daily}
   {storyPreview&&<aside className="storyRecap" ref={recap} tabIndex={-1} aria-labelledby="story-recap-title">
    <StoryComic lesson={storyPreview} outcome={false} applied={false}/>
    <h3 id="story-recap-title">{storyPreview.title}</h3><p>{storyPreview.story}</p>
    <button className="lightBtn" onClick={()=>{preview(null);stopVoice();recapTrigger.current?.focus()}}>إغلاق</button>
   </aside>}
   {a&&l&&<button className="primary" onClick={()=>begin(l)}>تابع المحطة المحفوظة <Icon name="back"/></button>}
  </section>
 </>}
 {(screen==='play'||screen==='schoolPlay')&&l&&a&&<section className="play panel"><div className="playTop"><button className="backBtn" onClick={map}><Icon name="map"/> {isSchool?'دروس صفّي':'الخريطة'}</button><span>{isSchool?'معاينة صفّية':stageFor(l).title} · {domainNames[l.domain]}</span></div>
 {a.phase==='activity'&&scene?<><div className="progress" role="progressbar" aria-label="تقدّم المحطة" aria-valuemin={0} aria-valuemax={a.queue.length} aria-valuenow={a.index+1}><i style={{width:(a.index+1)/a.queue.length*100+'%'}}/></div>
 <div className="teacher"><Character hero={l.hero} pose={a.feedback==='try-again'?'encouraging':a.feedback==='correct'?'celebrating':scene.role==='MODEL'?'pointing':scene.role==='INTRODUCE'?'explaining':'listening'}/><div><small>{heroNames[l.hero]} · {roles[scene.role]}</small><h1>{l.title}</h1></div>{listen(scene.prompt,...(scene.audio?[scene.audio]:[]))}</div>
 <p className="prompt"><MathText text={scene.prompt}/></p>{scene.role==='MODEL'&&(isSchool&&TeachingLab?<Suspense fallback={null}><TeachingLab lesson={l}/></Suspense>:<MathModel lessonId={l.id}/>)}<ActivityView key={a.id+'-'+a.index} scene={scene} selection={a.selection} disabled={!!a.feedback} onSelectionChange={v=>change(setSelection(state,l,v))} readChoiceText={false} onPlayAudio={id=>voice(id)}/>
 {scene.hint&&<aside className="hint"><MathText text={scene.hint}/> {listen(scene.hint)}</aside>}
 {a.feedback&&<aside role="status" className={'feedback '+(a.feedback==='correct'?'good':'teach')}><strong>{a.feedback==='correct'?'أحسنت!':'لنتعلّم معًا'}</strong><p><MathText text={scene.explanation}/></p>{scene.explanation&&listen(scene.explanation)}</aside>}
 <div className="controls">{a.feedback||!scene.hasAnswer?<button className="primary" onClick={step}>متابعة <Icon name="back"/></button>:<><button className="primary" disabled={!a.selection.length} onClick={()=>{const s=submitAnswer(state,l,day);if(change(s)&&s.active?.feedback==='correct')effect(setting)}}>تحقّق <Icon name="check"/></button>{scene.hasHint&&!scene.hint&&<button className="lightBtn" onClick={()=>{const s=useHint(state,l);if(change(s)){const h=currentScene(s,l)?.hint;if(h)voice(h)}}}>ساعدني <Icon name="help"/></button>}</>}</div></>:<><StoryComic lesson={l} outcome={a.phase==='consequence'} applied={a.applied}/><div className="storyBody"><span className="kicker">{a.phase==='story'?'من دفتر موجة':a.applied?'أثر مغامرتك':'استراحة تدريب'}</span><h1>{l.title}</h1><p>{line}</p><div className="actions"><button className="primary" onClick={step}>{a.phase==='story'?'انطلق':'العودة إلى الطريق'} <Icon name="back"/></button>{line&&listen(line)}{a.phase==='story'&&<button className="textButton" onClick={step}>تخطّ الحكاية</button>}</div></div></>}
 </section>}
 {screen==='family'&&<section className="panel family"><span className="kicker">دفتر الأسرة</span><h1>رحلة {profile.name}</h1><p>تبقى ملفات الأطفال على هذا الجهاز. لا نرسل أسماء أو نتائج إلى خادم.</p>
 <label>ملف الطفل <select value={profile.id} onChange={e=>{persist({...save,active:e.target.value});chooseGrade(null);msg('')}}>{save.profiles.map(p=><option key={p.id} value={p.id}>{p.name}</option>)}</select></label><form onSubmit={e=>{e.preventDefault();if(save.profiles.length>=64)return msg('امتلأت قائمة الملفات.');const p=newProfile(pname);if(persist({...save,active:p.id,profiles:[...save.profiles,p]})){chooseGrade(null);name('');msg('أُضيف ملف مستقل.')}}}><label>اسم مستعار <input maxLength={32} value={pname} onChange={e=>name(e.target.value)} required/></label><button className="lightBtn">إضافة طفل</button></form>
 {schoolLessons.length>0&&<SchoolReport grade={schoolGrade} profileId={profile.id} state={school} lessons={schoolLessons} day={day}/>}
 {Workshop&&<Suspense fallback={<p>نجهّز دفتر المراجعة…</p>}><Workshop key={profile.id} initialGrade={schoolGrade}/></Suspense>}
 <h2>ماذا تعلّم؟</h2><p>اكتمال المحطة يعني أن الطفل شارك في أنشطتها. يظهر الإتقان بعد أدلة مستقلة في أيام مختلفة، تتضمّن استخدامًا جديدًا للمهارة.</p><div className="records">{lessons.map(x=>{const s=lessonStatus(state,x);const started=s.completed||a?.lessonId===x.id;return <details key={x.id}><summary>{x.title}<span>{s.mastered?'أتقنها':s.completed?'أكمل المحطة':started?'يتعلّم':'لم يبدأ'}</span></summary><p>{x.objective}</p>{s.completed&&<p>موعد التذكّر القادم · {new Intl.DateTimeFormat("ar",{dateStyle:"medium",timeZone:"UTC"}).format(new Date(nextReviewDay(state,x)!+"T00:00:00Z"))}</p>}<p>أدلة مستقلة: {num(s.independent)} · تطبيق في سياق جديد: {num(s.transfer)} · محاولات بتلميح: {num(state.attempts.filter(e=>e.lessonId===x.id&&e.hinted).length)}</p></details>})}</div>
 <h2>الصوت والحركة</h2><label>نطق الكلمات الإنجليزية <input type="range" min="0" max="1" step=".05" value={setting.voice} onChange={e=>settings({voice:+e.target.value})}/></label><label>المؤثرات <input type="range" min="0" max="1" step=".05" value={setting.effects} onChange={e=>settings({effects:+e.target.value})}/></label><label><input type="checkbox" checked={setting.muted} onChange={e=>settings({muted:e.target.checked})}/> كتم الصوت</label><label><input type="checkbox" checked={setting.quiet} onChange={e=>settings({quiet:e.target.checked})}/> وضع هادئ · إيقاف الحركة والصوت التلقائي</label>
 <h2>النسخة الاحتياطية</h2><p>الاستعادة تضيف ملفات منفصلة وتُبقي الملفات الحالية. خزّن النسخة في مكان خاص.</p><div className="actions"><button className="lightBtn" onClick={()=>download(JSON.stringify(save),'takka-valley-backup.json')}>تنزيل نسخة</button><button className="lightBtn" onClick={()=>file.current?.click()}>استعادة نسخة</button><input type="file" ref={file} hidden accept=".json,application/json" onChange={async e=>{const input=e.currentTarget, f=input.files?.[0];if(!f)return;try{if(f.size>MAX_BACKUP_BYTES)throw Error();const data=parseBackup(await f.text(),lessons,schoolLessons);if(persist(importCopies(save,data))){chooseGrade(null);msg('أضيفت الملفات المستعادة.')}}catch{msg('تعذّرت الاستعادة. لم تتغيّر الملفات الحالية.')}input.value=''}}/></div><button className="primary" onClick={map}>إلى الرحلة <Icon name="back"/></button></section>}
 {message&&<div role="status" className="notice">{message}<button onClick={()=>msg('')} aria-label="إغلاق">×</button></div>}
 </main><footer><span>تِكّة · دفتر المغامرات</span><span><i className={offline?'ready':''}/>{offline?'جاهز دون إنترنت':'حفظ محلي'}</span></footer></div>
}
