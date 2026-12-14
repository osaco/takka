import { useState } from 'react'
import type { ReactNode } from 'react'
import { ObjectArt } from './ObjectArt'
import './grade-math-lab.css'

const number = (n: number) => n.toLocaleString('ar-EG', { useGrouping: false })
const slots = (count: number) => Array.from({ length: count }, (_, i) => i)

function Lab({ title, picture, detail, children }: {
  title: string; picture: ReactNode; detail: string; children: ReactNode
}) {
  return <div className="gradeLab" role="group" aria-label={title} dir="rtl">
    <div className="gradeLab-scene" aria-hidden="true">{picture}</div>
    <div className="gradeLab-detail" role="status" aria-atomic="true">{detail}</div>
    <div className="gradeLab-actions">{children}</div>
  </div>
}

function Action({ label, run }: { label: string; run: () => void }) {
  return <button type="button" aria-label={label} onClick={run}>{label}</button>
}

function OneTree() {
  const [grown, toggle] = useState(false)
  return <Lab title="كيف تبقى الكمية واحدة؟"
    picture={<div className="gradeLab-orchard">
      <div className="gradeLab-hill" />
      <ObjectArt key={String(grown)} art={grown ? 'tree' : 'seed'} className={grown ? 'grown' : 'seed'}/>
      <b>١</b>
    </div>}
    detail={grown ? 'شجرة واحدة. كبُر الحجم وبقي العدد ١.' : 'بذرة واحدة صغيرة. عددها ١.'}>
    <button type="button" aria-label={grown ? 'أعد البذرة' : 'اسقِ البذرة'} onClick={() => toggle(!grown)}>
      <ObjectArt art={grown ? 'seed' : 'drop'}/>{grown ? 'أعد البذرة' : 'اسقِ البذرة'}
    </button>
  </Lab>
}

function CompareOnes() {
  const [ones, toggle] = useState(false)
  return <Lab title="نقارن ٢٥ و٢٧ بالعشرات ثمّ الآحاد"
    picture={<div className={'gradeLab-counts' + (ones ? ' ones' : '')} dir="ltr">
      {[5, 7].map(count => <div className="gradeLab-row" key={count}>
        <b>{number(20 + count)}</b>
        {[0, 1].map(n => <span className="gradeLab-ten" key={n}>{slots(10).map(i => <i key={i}/>)}</span>)}
        <span className="gradeLab-units">{slots(count).map(i => <i key={i}/>)}</span>
      </div>)}
    </div>}
    detail={ones ? 'آحاد ٢٧ أكثر باثنين من آحاد ٢٥. إذن ٢٧ أكبر.' : 'كلّ علبة فيها عشرة. للعددين علبتان لكلّ منهما.'}>
    <Action label={ones ? 'أظهر العشرات' : 'قارن الآحاد'} run={() => toggle(!ones)}/>
  </Lab>
}

function PlaceValue({ six }: { six: boolean }) {
  const [changed, toggle] = useState(false)
  const labels = ['آحاد', 'عشرات', 'مئات', 'آلاف', 'عشرات الآلاف', 'مئات الآلاف']
  const digits = six ? '٦٠٤٠٣٠' : changed ? '٤٢٠٦' : '٤٠٢٦'
  const detail = six
    ? changed ? 'وضعنا صفرًا في كلّ منزلة خالية. العدد ٦٠٤٠٣٠.' : 'ستّ مئات آلاف وأربعة آلاف وثلاث عشرات. بقيت ثلاث خانات فارغة.'
    : changed ? 'في ٤٢٠٦ انتقل الرقم ٢ إلى المئات. صار يساوي ٢٠٠.' : 'في ٤٠٢٦ يقع الرقم ٢ في العشرات. قيمته ٢٠.'
  return <Lab title={six ? 'ملء المنازل الخالية' : 'انتقال الرقم ٢ من العشرات إلى المئات'}
    picture={<div className="gradeLab-places" dir="ltr">
      {Array.from(digits, (digit, i) => {
        const special = digit === (six ? '٠' : '٢')
        const blank = six && special && !changed
        return <div key={i} className={blank ? 'blank' : special ? 'special' : ''}>
          <span dir="rtl">{labels[digits.length - i - 1]}</span>
          <b key={digit + String(blank)}>{blank ? '﹍' : digit}</b>
        </div>
      })}
    </div>} detail={detail}>
    <Action label={six ? changed ? 'أخفِ الأصفار' : 'املأ الفراغات بالأصفار' : changed ? 'أعِد ٢ إلى العشرات' : 'انقل ٢ إلى المئات'}
      run={() => toggle(!changed)}/>
  </Lab>
}

function Divisors() {
  const [size, setSize] = useState(2)
  const remainder = 5 % size
  const groups = Math.floor(5 / size)
  const crystals = (n: number) => slots(n).map(i => <ObjectArt key={i} art="crystal"/>)
  const detail = remainder
    ? 'عند القسمة على ' + number(size) + ' يبقى ' + number(remainder) + '، فلا يكون قاسمًا للعدد ٥.'
    : 'لا يتبقّى شيء. ' + number(size) + ' قاسم للعدد ٥. القاسمان الوحيدان هما ١ و٥.'
  return <Lab title="تجربة قواسم ٥" detail={detail}
    picture={<div className="gradeLab-groups" key={size}>
      {slots(groups).map(i => <span key={i}>{crystals(size)}</span>)}
      {remainder > 0 && <span className="leftover">{crystals(remainder)}</span>}
    </div>}>
    <span className="gradeLab-caption">كم بلّورة في كلّ مجموعة؟</span>
    {slots(5).map(i => <button type="button" key={i} aria-pressed={size === i + 1}
      aria-label={'قسّم ٥ على ' + number(i + 1)} onClick={() => setSize(i + 1)}>{number(i + 1)}</button>)}
  </Lab>
}

function Parentheses() {
  const [step, setStep] = useState(0)
  const details = [
    'لدينا مجموعتان، في كلّ واحدة أربع نقاط وثلاث نقاط. نحسب ما بين القوسين أولًا.',
    'أربع وثلاث تساوي سبعًا في كلّ مجموعة. نضرب سبعة في اثنين.',
    'سبع نقاط في كلّ من المجموعتين. المجموع أربع عشرة نقطة.',
  ]
  return <Lab title="أولوية الأقواس في حساب الطاقة" detail={details[step]}
    picture={<div className="gradeLab-sum" dir="ltr" key={step}>
      <b>{[<span><strong>(٤ + ٣)</strong> × ٢</span>, '٧ × ٢', '٧ × ٢ = ١٤'][step]}</b>
      <div className={'gradeLab-pairs step' + step}>
        {[0, 1].map(group => <span key={group}>{slots(7).map(i => <i key={i}/>)}</span>)}
      </div>
    </div>}>
    <Action label={['احسب ما بين القوسين', 'اضرب في ٢', 'أعد التجربة'][step]} run={() => setStep((step + 1) % 3)}/>
  </Lab>
}

export function GradeMathLab({ grade }: { grade: number }) {
  switch (grade) {
    case 1: return <OneTree/>
    case 2: return <CompareOnes/>
    case 3: return <PlaceValue key={grade} six={false}/>
    case 4: return <PlaceValue key={grade} six/>
    case 5: return <Divisors/>
    case 6: return <Parentheses/>
    default: return null
  }
}
