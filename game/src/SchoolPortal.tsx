import {useState} from 'react'
import {playSfx} from './audio-director'
import {Icon} from './Icon'
import type {Settings} from './store'
import './school-portal.css'

const curriculumGrades = [
  {
    grade: 1,
    name: 'الصف الأول',
    subjects: ['الحروف والحركات والتقطيع الصوتي', 'الأعداد والجمع والطرح حتى ٢٠', 'العلوم والبيئة القريبة', 'ملازم التأسيس الصفي'],
  },
  {
    grade: 2,
    name: 'الصف الثاني',
    subjects: ['القراءة المعبّرة والإملاء المنظور', 'الجمع والطرح ضمن ٩٩ والأنماط', 'استكشاف الطبيعة والنبات', 'أوراق عمل وملازم الفصلين'],
  },
  {
    grade: 3,
    name: 'الصف الثالث',
    subjects: ['الفهم القرائي وبناء الجملة', 'جداول الضرب والقسمة البسيطة', 'القياس والزمن والكسور الأولى', 'نماذج اختبارات وملازم فلسطينية'],
  },
  {
    grade: 4,
    name: 'الصف الرابع',
    subjects: ['القواعد النحوية والتعبير الكتابي', 'القسمة المطوّلة والكسور والمحيط', 'الطاقة والمادة والظواهر', 'بنك أسئلة الملازم الشهرية'],
  },
  {
    grade: 5,
    name: 'الصف الخامس',
    subjects: ['تحليل النصوص والإعراب المبسّط', 'الكسور العشرية والهندسة والمساحة', 'علوم الأرض والفضاء والكائنات', 'مراجعات قبل الامتحانات النصفية'],
  },
  {
    grade: 6,
    name: 'الصف السادس',
    subjects: ['مهارات اللغة المتقدّمة والاستيعاب', 'النسبة والتناسب والنسبة المئوية', 'العلوم التطبيقية والتجارب', 'ملازم الإعداد الشامل للمرحلة الإعدادية'],
  },
]

const plannedBundles = [
  {
    title: 'باقة الطالب الشهرية',
    badge: 'قريبًا',
    note: 'فتح كامل لمنهج صف واحد مع ملازم وتدريبات متجدّدة.',
    features: ['دروس المنهج الفلسطيني كاملة', 'أنماط أسئلة متنوعة وملازم صفّية', 'تقارير تقدّم أسبوعية لولي الأمر'],
  },
  {
    title: 'باقة العام الدراسي',
    badge: 'الأكثر توفيراً · قريبًا',
    note: 'مرافقة كاملة للفصلين الأول والثاني مع مراجعات الاختبارات.',
    features: ['الفصلان الأول والثاني + مراجعات نهائية', 'تحليل نقاط القوة والدروس التي تحتاج تقوية', 'أولوية الوصول لميزات ربط المعلم والمدرسة'],
  },
  {
    title: 'باقة المدرسة والمعلم',
    badge: 'للمدارس · قريبًا',
    note: 'ربط صفوف المدرسة بمتابعة المعلم وواجبات رقمية فورية.',
    features: ['لوحة متابعة للمعلم لكل شعبة', 'إرسال واجبات وملازم مخصّصة للطلاب', 'تقارير أداء فردية وجماعية جاهزة للطباعة'],
  },
]

export function SchoolPortal({settings}:{settings:Settings}){
  const [selectedGrade,setSelectedGrade]=useState(1)
  const current=curriculumGrades.find(g=>g.grade===selectedGrade)??curriculumGrades[0]

  return <section className="schoolPortal" aria-label="بوابة المدرسة — المناهج الفلسطينية">
    <header className="schoolPortal__hero">
      <div className="schoolPortal__lockBadge">
        <Icon name="lock" size={18}/>
        <span>مغلقة حاليًا · قريبًا عند الإطلاق</span>
      </div>
      <h2>بوابة «المدرسة» — المناهج الفلسطينية (١–٦)</h2>
      <p>
        مسار تعليمي مخصّص لمناهج الصفوف من الأول حتى السادس الأساسي، يجمع بين أسئلة الكتب والملازم
        الصفّية بأنماط تفاعلية أوسع، مع خطة مستقبلية للربط المباشر بالمدرسة والمعلم.
      </p>
    </header>

    <div className="schoolPortal__section">
      <h3>استعرض صفوف المنهج القادمة</h3>
      <div className="schoolPortal__grades" role="group" aria-label="اختر الصف للمعاينة">
        {curriculumGrades.map(g=>(
          <button key={g.grade} type="button" aria-pressed={selectedGrade===g.grade}
            onClick={()=>{playSfx('tap',settings);setSelectedGrade(g.grade)}}>
            <Icon name="lock" size={14}/> {g.name}
          </button>
        ))}
      </div>

      <article className="schoolPortal__gradePreview">
        <div className="schoolPortal__gradeHead">
          <strong>منهج {current.name} الأساسي</strong>
          <span className="schoolPortal__soonTag">مقفل حتى تفعيل الباقات</span>
        </div>
        <ul className="schoolPortal__list">
          {current.subjects.map(item=><li key={item}><Icon name="star" size={15}/> {item}</li>)}
        </ul>
      </article>
    </div>

    <div className="schoolPortal__section">
      <h3>فكرة الباقات المستقبلية (عرض توضيحي بدون تفعيل دفع)</h3>
      <div className="schoolPortal__plans">
        {plannedBundles.map(plan=>(
          <article key={plan.title} className="schoolPortal__planCard">
            <span className="schoolPortal__planBadge">{plan.badge}</span>
            <h4>{plan.title}</h4>
            <p>{plan.note}</p>
            <ul>
              {plan.features.map(f=><li key={f}>✓ {f}</li>)}
            </ul>
            <button type="button" className="schoolPortal__lockedBtn" disabled>
              <Icon name="lock" size={15}/> قريبًا — غير متاح للاشتراك بعد
            </button>
          </article>
        ))}
      </div>
    </div>
  </section>
}
