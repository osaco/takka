import {useState} from 'react'
import {ObjectArt} from './ObjectArt'
import './grade-arabic-lab.css'

const examples = [
  {title:'نَتْبَعُ الرَّاءَ', labels:['فِي الْكَلِمَةِ','وَحْدَهَا']},
  {title:'نَقْرَأُ بِالصُّوَرِ', labels:['أَيْنَ حَطَّ؟','مَاذَا فَعَلَ؟']},
  {title:'نغيّر ترتيب البطاقات', labels:['ترتيب السرد','ترتيب الأحداث']},
  {title:'تدفئة الصغار', labels:['دليل جدّتي','دليل أمّي']},
  {title:'نكبّر علامة الضبط', labels:['الْقَمَرُ','النَّجْمُ']},
  {title:'نراجع سجلّ الناسخ', labels:['أَرْسَلَ','أَرْسِلْ','اِفْتَحْ']},
]

function Winter({coat}: {coat: boolean}) {
  return <svg width="80" height="76" viewBox="0 0 94 90" aria-hidden="true" fill="#ea9154" stroke="#493753" strokeWidth="3" strokeLinejoin="round">
    {coat ? <>
      <path d="M33 13 15 23 4 57l15 6 8-19-3 35h46l-3-35 8 19 15-6-11-34-18-10Z"/>
      <path d="M47 26v53M7 50l15 6m50 0 15-6" fill="none"/>
      <path fill="#fff1c3" d="M33 13q14 12 28 0l5 11-9 11-10-8-10 8-9-11Z"/>
      {[42,54,66].map(y=><circle key={y} cx="54" cy={y} r="2" fill="#493753"/>)}
    </> : <>
      <rect x="12" y="14" width="70" height="60" rx="9" fill="#69b69c"/>
      <path d="M14 34h67M14 53h67M34 14v60m26-60v60" fill="none"/>
      <path d="M34 34h26v19H34zM12 34h22v19H12zm48 0h22v19H60" fill="#ffe495"/>
      {[19,30,41,52,63,74].map(x=><path key={x} d={`M${x} 74v7`}/>)}
    </>}
  </svg>
}

function Illustration({grade, step}: {grade:number; step:number}) {
  const first = step === 0
  switch (grade) {
    case 1: return <>
      <ObjectArt art="rain"/>
      <div><strong>{first ? <>مَطَ<em>ر</em></> : <em>ر</em>}</strong>
        <p>{first ? 'الرَّاءُ مُتَّصِلَةٌ بِالطَّاءِ.' : 'هِيَ الرَّاءُ نَفْسُهَا.'}</p></div>
    </>
    case 2: return <>
      <div className="ar-lab-tree" aria-hidden="true">
        <ObjectArt art="tree"/><ObjectArt art="bird"/>
        {!first && <i/>}
      </div>
      <div>{first ? <>حَطَّ طَائِرٌ <mark>عَلَى الشَّجَرَةِ</mark>.</> : <><mark>غَرَّدَ</mark> بِفَرَحٍ.</>}</div>
    </>
    case 3: return <div>
      <div className="ar-lab-order">{(first ? ['قرأ','اختار'] : ['اختار','قرأ']).map((verb,i)=>
        <span key={verb}><ObjectArt art={verb==='اختار'?'hand':'book'}/>{i===0?'١':'٢'} • {verb}</span>
      )}</div>
      <p>{first ? <>قرأ عدّود الكتاب <mark>بعد</mark> أن اختاره.</> : 'اختار عدّود الكتاب أولًا، ثم قرأه.'}</p>
    </div>
    case 4: return <>
      <Winter coat={first}/>
      <div>{first ? <>خاطت جدّتي <mark>معاطف</mark> للصغار.</> : <>جمعت أمّي <mark>أغطية</mark> لهم.</>}
        <p>{first ? 'المعاطف تدفئهم عند الخروج.' : 'الأغطية تدفئهم عند النوم.'}</p></div>
    </>
    case 5: return <>
      <div className="ar-lab-lens">{first ? 'لْ' : 'نَّ'}</div>
      <div><strong>{first ? <>ا<em>لْ</em>قَمَرُ</> : <>ال<em>نَّ</em>جْمُ</>}</strong>
        <p>{first ? 'سكون على اللام. ننطقها فتكون قمرية.' : 'شدّة على النون. لا ننطق اللام الشمسية.'}</p></div>
    </>
    case 6: return <>
      <ObjectArt art="feather"/>
      <div><strong><em>{['أَ','أَ','اِ'][step]}</em>{['رْسَلَ','رْسِلْ','فْتَحْ'][step]}</strong>
        <p>{['ماضٍ رباعيّ يبدأ بهمزة قطع.','أمر من أَرْسَلَ يبدأ بهمزة قطع.','أمر من فَتَحَ يبدأ بهمزة وصل.'][step]}</p></div>
    </>
  }
}

function Lab({grade}: {grade:number}) {
  const [step,setStep] = useState(0)
  const example = examples[grade-1]
  if (!example) return null
  return <section className="ar-lab" dir="rtl" aria-label={example.title}>
    <b>{example.title}</b>
    <div aria-live="polite" aria-atomic="true">
      <div className="ar-lab-scene" key={step}><Illustration grade={grade} step={step}/></div>
    </div>
    <div role="group" aria-label="تبديل عرض المثال">
      {example.labels.map((label,i)=><button type="button" key={label} aria-pressed={step===i}
        aria-label={label + '، عرض المثال'} onClick={()=>setStep(i)}>{label}</button>)}
    </div>
  </section>
}

export function GradeArabicLab({grade}: {grade:number}) {
  return <Lab key={grade} grade={grade}/>
}
