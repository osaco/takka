import {useState} from 'react'
import {Character, Landscape} from './Art'
import {Icon} from './Icon'
import {domainNames} from './copy'
import {dueReviews, lessonStatus, nextReviewDay} from './engine'
import type {LearningState, SessionMode} from './engine'
import type {Lesson} from './schema'
import {homePractice, gradeNames, samplesFor} from './school'
import './school.css'

type Progress = {grade:number; state:LearningState; lessons:Lesson[]; day:string}
type Child = Progress & {profileId:string}
const number=(n:number)=>n.toLocaleString('ar-EG')
const date=(day:string)=>new Intl.DateTimeFormat('ar-PS',{day:'numeric',month:'long',timeZone:'UTC'}).format(new Date(day+'T00:00:00Z'))

export function SchoolEntry({state,lessons,day,grade,enter}:Progress & {enter:()=>void}){
  const count=dueReviews(state,lessons.filter(l=>l.id.startsWith('ps-g0'+grade+'-')),day).length
  const active=lessons.find(l=>l.id===state.active?.lessonId)
  return <button className="schoolEntry" aria-label="دروس صفّي" onClick={enter}>
    <span className="schoolBadge"><Icon name="book" size={30}/></span>
    <span><strong>دروس صفّي</strong><small>{active?'تابع '+active.title:count?'حان وقت التذكّر · '+number(count):'الصف '+gradeNames[grade-1]+' · العربيّة والرياضيّات'}</small></span>
    <span className="schoolTag">معاينة</span><Icon name="back"/>
  </button>
}

export function SchoolDesk({state,grade,lessons,day,profileId,changeGrade,play,home,onSfx,onStageTwo}:Child & {
  changeGrade:(grade:number)=>void; play:(lesson:Lesson,mode?:SessionMode)=>void; home:()=>void; onSfx?:(kind:'tap'|'hero-hop')=>void; onStageTwo?:()=>void
}){
  const [term,setTerm]=useState(1)
  const samples=samplesFor(lessons,profileId,grade,term)
  const active=lessons.find(l=>l.id===state.active?.lessonId)
  const [selected,setSelected]=useState<number>()
  const recent=[...state.attempts].reverse().find(a=>samples.some(l=>l.id===a.lessonId))
  const currentId=active&&samples.includes(active)?active.id:recent?.lessonId
  const stage=selected??(currentId?.includes('-s02-')?2:1)
  const visible=samples.filter(l=>l.id.includes('-s0'+stage+'-'))
  const due=dueReviews(state,samples,day)
  const pausedElsewhere=active&&!samples.includes(active)
  const activeGrade=active?gradeNames.findIndex((_,i)=>samplesFor(lessons,profileId,i+1,1).includes(active)):-1
  const done=samples.filter(l=>state.completed[l.id]).length
  const completed=samples.length>0 && done===samples.length
  return <section className="schoolDesk panel">
    <div className="schoolTop"><button className="backBtn" onClick={()=>{onSfx?.('tap');home()}}><Icon name="home"/> التأسيس المجاني</button><span>معاينة تعليمية · مع الأسرة</span></div>
    <div className="schoolVista" key={grade}>
      <Landscape chapter={completed?3:2} complete={completed}/>
      <div><small>وادي الفوانيس</small><h1>الصفّ {gradeNames[grade-1]}</h1>
      <p>{completed?'أضأتَ الجسر والمكتبة. نلتقي في موعد التذكّر!':'اختر بابًا وساعد أصدقاءك في جمع الضوء.'}</p></div>
      <Character hero="mowja" pose={completed?'celebrating':'idle'}/>
    </div>
    <div className="schoolGrades" role="group" aria-label="اختيار الصف">
      {gradeNames.map((name,i)=><button key={name} aria-pressed={grade===i+1} onClick={()=>{onSfx?.('tap');changeGrade(i+1);setTerm(1);setSelected(undefined)}}>{name}</button>)}
    </div>
    {active?<button className="schoolReview" onClick={()=>{onSfx?.('hero-hop');if(pausedElsewhere&&activeGrade>=0)changeGrade(activeGrade+1);play(active)}}><Icon name="flag"/> {pausedElsewhere?'تابع درس الصف '+gradeNames[activeGrade]:'تابع المحطة المحفوظة'} · {active.title}</button>
      :due.length>0&&<button className="schoolReview" onClick={()=>{onSfx?.('hero-hop');play(due[0],'review')}}><Icon name="repeat"/> حان وقت التذكّر · {due[0].title} · {number(due.length)} متبقّية</button>}
    <div className="schoolTerms" role="group" aria-label="الفصل الدراسي">
      {[1,2].map(t=><button key={t} aria-pressed={term===t} onClick={()=>{onSfx?.('tap');setTerm(t)}}>الفصل {gradeNames[t-1]}</button>)}
    </div>
    {samples.length>0&&<div className="schoolTerms schoolStages" role="group" aria-label="المرحلة">
      {[1,2].map(n=><button key={n} aria-pressed={stage===n} onClick={()=>{onSfx?.('tap');if(n===2&&stage!==2)onStageTwo?.();setSelected(n)}}>المرحلة {n===1?'الأولى':'الثانية'}</button>)}
    </div>}
    {samples.length>0?<div className="schoolDoors">{(['math','ar'] as const).map(subject=>{
      const route=visible.filter(l=>l.domain===subject)
      const finished=route.filter(l=>state.completed[l.id]).length
      return <section className="subjectRoute" key={subject}>
        <h2>{domainNames[subject]} <small>أنجزت {number(finished)} من {number(route.length)}</small></h2>
        {finished===5&&<strong className="stageStamp stageStamp--glow"><Icon name="star"/> ختم المرحلة {stage===1?'الأولى':'الثانية'} · {domainNames[subject]}</strong>}
        {route.map((l,i)=>{
      const locked=l.prerequisite.some(id=>!state.completed[id])
      const result=lessonStatus(state,l)
      const open=l===active
      const next=nextReviewDay(state,l)
      return <button key={l.id} className="schoolSubject" data-domain={l.domain} data-level={i+1} disabled={locked||!!active&&!open}
        onClick={()=>{onSfx?.('hero-hop');play(l,result.completed?'replay':'lesson')}}>
        <span className="schoolPicture">
          <Landscape chapter={l.chapter} complete={result.completed}/>
          <Character hero={l.hero} pose={result.completed?'celebrating':'pointing'}/>
          <span><Icon name={locked?'lock':result.completed?'check':l.domain==='ar'?'book':'star'} size={18}/>المستوى {number(i+1)}</span>
        </span>
        <strong>{l.title}</strong>
        <small>{locked?(i===0?'أكمل المرحلة الأولى':'بعد المستوى السابق'):open?'أكمل الدرس':result.mastered?'أتقنتها · العب مجددًا':next?'اكتمل الدرس · مراجعة '+date(next):'جرّب الدرس'} <Icon name="back" size={18}/></small>
      </button>
        })}</section>
    })}</div>:<div className="schoolEmpty"><Icon name="book" size={32}/><p>دروس الفصل الثاني قيد الإعداد.</p><button className="lightBtn" onClick={()=>{onSfx?.('tap');setTerm(1)}}>العودة إلى الفصل الأول</button></div>}
    <p className="schoolNote">هذه عيّنة من كل مادة قيد المراجعة. للطفل الذي لا يقرأ، يُرجى أن يقرأ أحد الكبار التعليمات معه.</p>
  </section>
}

export function SchoolReport({state,grade,lessons,day,profileId}:Child){
  const practiced=lessons.filter(l=>state.completed[l.id]||l.id===state.active?.lessonId||state.attempts.some(a=>a.lessonId===l.id))
  return <section className="schoolReport"><h2>دروس صفّي · الصف {gradeNames[grade-1]}</h2>
    <p>مرحلتان لكل مادة في الفصل الأول، وخمسة مستويات في كل مرحلة. نراجع الطبعات والأنشطة قبل نشر الباقات. لا يوجد اشتراك فعلي الآن.</p>
    {!practiced.length&&<p>لم يبدأ الطفل دروس الصف بعد.</p>}
    {practiced.map(l=>{
      const owner=gradeNames.findIndex((_,i)=>samplesFor(lessons,profileId,i+1,1).includes(l))
      const {mastered,independent}=lessonStatus(state,l)
      const next=nextReviewDay(state,l)
      const attempts=state.attempts.filter(a=>a.lessonId===l.id)
      const support=attempts.filter(a=>a.role!=='GUIDED'&&a.role!=='REMEDIATE'&&(a.hinted||!a.correct)).length
      return <details key={l.id}><summary>{gradeNames[owner]} · {l.title} · {mastered?'أتقنها':next?'اكتملت':'يتعلّم'}</summary>
        <p>{l.objective}</p><p>نجاحات مستقلة {number(independent)} · محاولات احتاجت دعمًا {number(support)}</p>
        {next&&<p>{next<=day?'حان وقت المراجعة':'المراجعة القادمة يوم '+date(next)}</p>}
        <p>جرّبوا في البيت — {homePractice(l,owner)}</p>
      </details>
    })}
  </section>
}
