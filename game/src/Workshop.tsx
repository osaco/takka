import {useState} from 'react'
import type {Activity, Lesson, Item} from './schema'
import {checkAnswer} from './engine'
import {gradeNames} from './school'
import {ActivityView} from './ActivityView'
import {StoryComic} from './StoryComic'
import {roles} from './copy'
import {Icon} from './Icon'
import entries from './content/workshop.json'
import './workshop.css'

// Adult sandbox only. Keep pending lessons and trial answers outside the learner's catalog and save.
const rows = entries.map(entry=>({...entry,lesson:entry.lesson as Lesson}))
function visible({text,art,count}:Item){return {text,art,count}}
function Practice({activity:a}:{activity:Activity}){
  const [selection,select]=useState<number[]>([])
  const [checked,check]=useState(false)
  const [hint,assist]=useState(false)
  const correct=checked&&checkAnswer(a,selection)
  const scene={kind:a.kind,role:a.role,prompt:a.prompt,items:a.items.map(visible),
    display:(a.display??[]).map(visible),hasAnswer:!!a.answer.length,hasHint:!!a.hint,target:a.target}
  return <div className="trialExercise">
    <p className="prompt">{a.prompt}</p>
    <ActivityView scene={scene} selection={selection} disabled={checked} onSelectionChange={select} onPlayAudio={()=>{}}/>
    {hint&&!checked&&<p className="hint">{a.hint}</p>}
    {checked&&<div className={'feedback '+(correct?'good':'teach')} role="status"><b>{correct?'إجابة صحيحة':'لنراجع معًا'}</b><p>{a.explanation}</p></div>}
    {scene.hasAnswer&&<div className="actions">
      {checked?<button className="lightBtn" onClick={()=>{select([]);check(false);assist(false)}}>أعد المحاولة</button>:
      <><button className="primary" disabled={!selection.length} onClick={()=>check(true)}>تحقّق</button>
      {!hint&&<button className="lightBtn" onClick={()=>assist(true)}>تلميح</button>}</>}
    </div>}
  </div>
}

function ModelBoard({grade}:{grade:number}){
  const number=grade===3?'٦٣٠٨':'٤٢٠٠٦٨'
  const labels=['آحاد','عشرات','مئات','آلاف','عشرات الآلاف','مئات الآلاف']
  if(grade===2)return <div className="trialTens">{[2,7].map(d=><div key={d}>
    <b>{(40+d).toLocaleString('ar-EG')}</b>
    <span aria-hidden="true">{Array.from({length:4},(_,i)=><i key={i}/>)}{Array.from({length:d},(_,i)=><em key={i}/>)}</span>
  </div>)}</div>
  if(grade!==3&&grade!==4)return null
  return <div className="trialColumns" dir="ltr">{[...number].map((digit,i)=><div key={i} dir="rtl"><small>{labels[number.length-1-i]}</small><b>{digit}</b></div>)}</div>
}

export default function Workshop({initialGrade}:{initialGrade:number}){
  const [grade,choose]=useState(initialGrade)
  const [subject,domain]=useState('ar')
  const [index,step]=useState(0)
  const entry=rows.find(row=>row.grade===grade&&row.lesson.domain===subject)!
  const {lesson,reference:ref}=entry
  const a=lesson.activities[index]
  return <details className="workshop">
    <summary>مختبر المراجعة · ١٢ مسوّدة من Dot</summary>
    <p>للكبار فقط. التمارين قيد مراجعة الرسوم والمصادر والمعلّم. لن تُنشر الإجابات أو تُسجّل في تقدّم الطفل.</p>
    <div className="trialSelectors">
      <label>الصفّ <select value={grade} onChange={e=>{choose(+e.target.value);step(0)}}>{gradeNames.map((g,i)=><option value={i+1} key={g}>{g}</option>)}</select></label>
      <label>المادة <select value={subject} onChange={e=>{domain(e.target.value);step(0)}}><option value="ar">العربيّة</option><option value="math">الرياضيّات</option></select></label>
    </div>
    <h3>{lesson.title}</h3><p>{lesson.objective}</p>
    <details><summary>مصدر المسوّدة وملاحظات المراجعة</summary>
      <p>{ref.title} · {ref.edition}</p><p>{ref.lessonTitle} · صفحة الملف {ref.pdfPage} · الصفحة المطبوعة {ref.printedPage??'غير محددة'}</p>
      <p>{ref.evidence}</p><p dir="ltr">{ref.url}</p>
      <p>ملاحظات المؤلف عند التسليم، قبل تعديلات المعاينة</p>
      <ul>{entry.blockers.map(b=><li key={b}>{b}</li>)}</ul>
    </details>
    <details><summary>عرض القصة وأثر النجاح</summary>
      <StoryComic lesson={lesson} outcome={false} applied={false}/><p>{lesson.story}</p>
      <StoryComic lesson={lesson} outcome applied/><p>{lesson.consequence}</p>
    </details>
    <div className="trialPages" role="group" aria-label="أنشطة المسوّدة">{lesson.activities.map((item,i)=><button key={item.id} aria-label={(i+1)+' · '+roles[item.role]} aria-pressed={i===index} onClick={()=>step(i)}>{(i+1).toLocaleString('ar-EG')}</button>)}</div>
    <span className="kicker">{roles[a.role]} · {(index+1).toLocaleString('ar-EG')} من ١٠</span>
    {subject==='math'&&index===1&&<ModelBoard grade={grade}/>}
    <Practice key={a.id} activity={a}/>
    <div className="trialNav"><button className="lightBtn" disabled={!index} onClick={()=>step(index-1)}>السابق</button>
    <button className="lightBtn" onClick={()=>step((index+1)%10)}>{index===9?'البداية':'التالي'}<Icon name="back"/></button></div>
  </details>
}
