import type { Lesson } from './schema'
import './art.css'

export { Character, characterPoses } from './Character'
export type { Hero, Pose } from './Character'
export { ObjectArt, objectArtKeys, objectLabel } from './ObjectArt'

type Chapter = Lesson['chapter']

export const chapterArt = {
  1: { title: 'جسر البلور', file: 'crystal-bridge', alt: 'جسر من البلور الوردي يعبر جدولًا فيروزيًا بين تلال خضراء زجاجية.' },
  2: { title: 'مكتبة الفوانيس', file: 'lantern-library', alt: 'مكتبة ساحرة برفوف مستديرة وفوانيس ذهبية متوهجة.' },
  3: { title: 'بستان السحاب', file: 'sky-garden', alt: 'جزر خضراء عائمة فوق السحاب مع طريق أصفر وأزهار لامعة.' },
} satisfies Record<Chapter, { title: string; file: string; alt: string }>

export const stageArt: readonly { title: string; file: string; alt: string }[] = [
  chapterArt[1],
  chapterArt[2],
  chapterArt[3],
  { title: 'ورشة جسر البلّور', file: 'bridge-workshop', alt: 'ورشة حجرية دافئة بجانب دولاب الجسر الذهبي تطل على جسر البلّور عند الغروب.' },
  { title: 'مرصد مكتبة الفوانيس', file: 'lantern-observatory', alt: 'قبّة مرصد حجري فوق المكتبة بتلسكوب نحاسي وفوانيس مضيئة تحت سماء مليئة بالنجوم.' },
  { title: 'موسم الزيتون', file: 'olive-season', alt: 'كروم زيتون فلسطينية مدرّجة مع الشِّباك وجرار الفخار والفوانيس الدافئة.' },
  { title: 'بيّارة البرتقال', file: 'orange-grove', alt: 'بيّارة برتقال ساحلية تتوسّطها نافورة حجرية مضيئة وسلال البرتقال الطازج.' },
  { title: 'سوق البلد', file: 'old-market', alt: 'أقواس سوق فلسطيني عريق مزدانة بالفوانيس الذهبية وبسطات التوابل والفخار والأقمشة.' },
  { title: 'عين الماء', file: 'water-spring', alt: 'نبع ماء صافي يتدفق من قوس حجري عبر قنوات مدرّجة تروي الغراس وأشجار الزيتون.' },
  { title: 'منارة الساحل', file: 'coastal-lighthouse', alt: 'منارة حجرية مضيئة تطل على بحر فلسطين وبيوت ساحلية دافئة تحت النجوم.' },
]

export function ChapterSeal({ chapter, className = '' }: { chapter: Chapter; className?: string }) {
  return (
    <svg className={'takka-seal ' + className} data-chapter={chapter} viewBox="0 0 80 80" aria-hidden="true" focusable="false" width="80" height="80">
      <circle cx="40" cy="40" r="36" fill="var(--seal-bg)" stroke="var(--seal-stroke)" strokeWidth="2" />
      <circle cx="40" cy="40" r="30.5" fill="none" stroke="var(--seal-stroke)" strokeOpacity=".55" />
      <g fill="none" stroke="var(--seal-ink)" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round">
        {chapter === 1 && <>
          <path d="M22 53h36m-33-1q15-29 30 0m-31-9q16-20 32 0m-27-5v8m11-14v6m11 0v8" />
          <path d="M36 21l4-5 4 5-4 5Z" fill="var(--seal-ink)" strokeWidth="1.1" />
        </>}
        {chapter === 2 && <>
          <path d="M35 24v-3a5 5 0 0 1 10 0v3m-13 0h16l6 9-4 19H30l-4-19ZM27 33h26m-18 1 2 18m8-18-2 18m-16 4h26" />
          <path d="M18 40h3m38 0h3M40 39l2 4-2 4-2-4Z" />
        </>}
        {chapter === 3 && <>
          <path d="M40 55V33m0 13q-15 0-17-11 12 0 17 11Zm0-7q2-13 15-16 1 13-15 16Z" />
          <path d="M22 56q17-7 36 0m-31-34 2-3m25 28 3 1m3-22 3-2" />
        </>}
      </g>
    </svg>
  )
}

export function Landscape({ chapter, stageIndex, complete = false, className = '', variant = 'scene' }: { chapter: Chapter; stageIndex?: number; complete?: boolean; className?: string; variant?: 'scene' | 'hero' }) {
  const scene = (stageIndex !== undefined && stageArt[stageIndex]) ? stageArt[stageIndex] : chapterArt[chapter]
  const src = variant === 'hero'
    ? import.meta.env.BASE_URL + 'world/hero-keyart.webp'
    : import.meta.env.BASE_URL + 'art/' + scene.file + '.webp'
  return (
    <div className={'takka-landscape ' + className} data-chapter={chapter} data-complete={complete} data-variant={variant} aria-hidden="true">
      <img className="takka-landscape__picture" src={src} alt="" width={variant === 'hero' ? 1280 : 1184} height={variant === 'hero' ? 691 : 880} decoding="async" />
      {complete && (
        <div className="takka-landscape__glow">
          <svg className="takka-landscape__lights" viewBox="0 0 360 210" preserveAspectRatio="xMidYMid slice" focusable="false">
            <path d="M113 87l2.5 7 7.5 2.5-7.5 2.5-2.5 7-2.5-7-7.5-2.5 7.5-2.5zm111-18 2 5 5 2-5 2-2 5-2-5-5-2 5-2zm23 51 2 7 7 2-7 2-2 7-2-7-7-2 7-2zM154 60l2-5 2 5 5 2-5 2-2 5-2-5-5-2z" />
            <circle cx="152" cy="123" r="2.2" /><circle cx="213" cy="105" r="2.2" />
            <circle cx="184" cy="64" r="1.6" /><circle cx="181" cy="147" r="2.4" />
          </svg>
        </div>
      )}
    </div>
  )
}

export function RouteTrail({ className = '' }: { className?: string }) {
  return (
    <svg className={'takka-trail ' + className} viewBox="0 0 360 640" preserveAspectRatio="none" aria-hidden="true" focusable="false">
      <path className="takka-trail__bank" d="M268-20C267 49 281 63 258 106C218 180 98 140 89 215C80 300 250 264 260 338C269 411 114 393 99 461C84 550 231 538 244 603L249 660" />
      <path className="takka-trail__way" d="M268-20C267 49 281 63 258 106C218 180 98 140 89 215C80 300 250 264 260 338C269 411 114 393 99 461C84 550 231 538 244 603L249 660" />
    </svg>
  )
}
