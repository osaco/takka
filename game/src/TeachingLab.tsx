import type {Lesson} from './schema'
import {GradeArabicLab} from './GradeArabicLab'
import {GradeMathLab} from './GradeMathLab'
import {useState} from 'react'
import {ObjectArt} from './ObjectArt'

const comparisons={
  ar:[
    [['ر','جسمٌ منحَنٍ بلا نقطة.'],['ز','نفس الجسم وفوقه نقطة.']],
    [['حملتْ نورٌ دفترًا.','نور هي التي حملت الدفتر.'],['حملَ سامي قلمًا.','سامي هو الذي حمل القلم.']],
    [['قبل أن ينامَ، قرأَ.','ذُكر النوم في البداية.'],['قرأَ ثم نامَ.','حدثت القراءة أولًا.']],
    [['أحضرَتْ ليلى دلوًا.','تفصيل واحد من العمل.'],['تعاون الأصدقاء في تنظيف الساحة.','فكرة تجمع إحضار الدلو والكنس والغسل.']],
    [['الطَّرِيقُ','شدّة بعد اللام مباشرةً، فاللام شمسيّة.'],['الْقِطَّةُ','الشدّة بعيدة عن اللام. اللام هنا قمرية.']],
    [['أَخَذَ','الفتحة فوق الهمزة. نكتبها فوق الألف.'],['إِلَى','الكسرة تحت الهمزة. نكتبها تحت الألف.']],
  ],
  math:[
    [['١','تفّاحة واحدة.'],['١','إجّاصة واحدة. تغيّر النوع وبقي العدد.']],
    [['٤٢ < ٤٧','العشرات متساوية، و٢ أصغر من ٧.'],['٤٧ > ٤٢','بدّلنا الطرفين، وبقيت الفتحة نحو الأكبر.'],['٤٢ = ٤٢','تطابق العددان.']],
    [['٣٠٥٦','منزلة ٥ هي العشرات.'],['٥ × ١٠ = ٥٠','قيمة ٥ خمس عشرات.']],
    [['٢٠٤٠١٦','الصفر يحفظ مكان عشرات الآلاف والمئات.'],['٢٠٠٠٠٠ + ٤٠٠٠ + ١٠ + ٦','نجمع قيم المنازل غير الصفرية.']],
    [['١ × ٦','صف واحد من ست بلورات.'],['٢ × ٣','صفّان في كلّ منهما ثلاث بلورات. العدد ٦ مركّب.']],
    [['٢ + ٤ × ٣ = ١٤','نبدأ بالضرب. الناتج ١٢ ثم نضيف ٢.'],['(٢ + ٤) × ٣ = ١٨','نبدأ بالجمع داخل القوسين ثم نضرب ٦ في ٣.']],
  ],
}
function CompareLab({grade,arabic}:{grade:number;arabic:boolean}){
  const [step,set]=useState(0)
  const examples=comparisons[arabic?'ar':'math'][grade-1]
  const [example,why]=examples[step]
  return <section className="gradeLab" aria-label="مثال إضافي">
    <div aria-live="polite" className="contrastExample">
      {!arabic&&grade===1&&<ObjectArt art={step?'pear':'apple'}/>}
      {!arabic&&grade===5&&<div dir="ltr" style={{display:'grid',gridTemplateColumns:'repeat('+(step?3:6)+', 34px)'}}>
        {Array.from({length:6},(_,i)=><ObjectArt key={i} art="crystal"/>)}
      </div>}
      <b dir={arabic?'rtl':'ltr'}>{example}</b><span>{why}</span>
    </div>
    <div className="gradeLab-actions"><button onClick={()=>set((step+1)%examples.length)}>{step===examples.length-1?'أعد المقارنة':'شاهد الفرق'}</button></div>
  </section>
}

export default function TeachingLab({lesson}:{lesson:Lesson}){
  const grade=Number(/^ps-g0([1-6])-/.exec(lesson.id)?.[1])
  if(lesson.id.endsWith('l02'))return <CompareLab grade={grade} arabic={lesson.domain==='ar'}/>
  return lesson.domain==='ar'?<GradeArabicLab grade={grade}/>:<GradeMathLab grade={grade}/>
}
