import type { MiniGameLevel } from '../../core/types'
import type { ShadowObjectShape } from './logic'

export interface ShadowLabContent {
  mode: 'align-light' | 'match-shape'
  objectShape: ShadowObjectShape
  targetAngle: number
  targetDistance: number
  choices?: readonly { id: string; label: string; shape: ShadowObjectShape }[]
}

export const SHADOW_LABORATORY_LEVELS: readonly MiniGameLevel<ShadowLabContent>[] = [
  {
    id: 'sl-w1',
    gameId: 'shadow-laboratory',
    world: 1,
    stage: 1,
    difficulty: 'intro',
    subject: 'science',
    skillId: 'sci-shadow-direction',
    title: 'اتجاه الظل (يمين ويسار)',
    objective: 'اكتشاف أن الظل يتكون في الجهة المقابلة للضوء',
    instruction: 'حرّك المصباح إلى اليسار (-٤٥°) ليظهر الظل نحو اليمين!',
    hint: 'عندما يكون الضوء يساراً، يمتد الظل إلى اليمين.',
    successSummary: 'ضبط زاوية المصباح لتوجيه الظل يميناً',
    content: {
      mode: 'align-light',
      objectShape: 'cube',
      targetAngle: -45,
      targetDistance: 2,
    },
  },
  {
    id: 'sl-w2',
    gameId: 'shadow-laboratory',
    world: 2,
    stage: 1,
    difficulty: 'basic',
    subject: 'science',
    skillId: 'sci-shadow-overhead',
    title: 'الظل وقت الظهيرة',
    objective: 'ملاحظة قِصر الظل عندما يكون الضوء عمودياً',
    instruction: 'ضع المصباح فوق المجسم تماماً (٠°) عند المسافة المتوسطة.',
    hint: 'الزاوية ٠° تعني أن الضوء عمودي فوق الجسم مباشرة.',
    successSummary: 'تجربة الضوء العمودي والظل القصير',
    content: {
      mode: 'align-light',
      objectShape: 'cone',
      targetAngle: 0,
      targetDistance: 2,
    },
  },
  {
    id: 'sl-w3',
    gameId: 'shadow-laboratory',
    world: 3,
    stage: 1,
    difficulty: 'intermediate',
    subject: 'science',
    skillId: 'sci-shadow-distance',
    title: 'تأثير المسافة على حجم الظل',
    objective: 'فهم أن الاقتراب من الضوء يكبّر الظل',
    instruction: 'قرّب المصباح (المسافة ١) عند الزاوية +٤٥° لتحصل على ظل كبير يساراً.',
    hint: 'كلما اقترب الجسم من مصدر الضوء كَبُرَ ظله.',
    successSummary: 'ضبط المسافة القريبة لتكبير الظل',
    content: {
      mode: 'align-light',
      objectShape: 'tree',
      targetAngle: 45,
      targetDistance: 1,
    },
  },
  {
    id: 'sl-w4',
    gameId: 'shadow-laboratory',
    world: 4,
    stage: 1,
    difficulty: 'advanced',
    subject: 'science',
    skillId: 'sci-shadow-shape',
    title: 'تطابق شكل الظل',
    objective: 'استنتاج شكل الجسم من ظله',
    instruction: 'راقب الظل الناتج على المنصة، ثم اختر المجسم الذي يكوّن هذا الظل!',
    hint: 'المخروط يعطي ظلاً مثلثاً، والكرة تعطي ظلاً دائرياً.',
    successSummary: 'تحديد المجسم المطابق للظل',
    content: {
      mode: 'match-shape',
      objectShape: 'cone',
      targetAngle: -30,
      targetDistance: 2,
      choices: [
        { id: 'c1', label: 'كرة', shape: 'sphere' },
        { id: 'c2', label: 'مخروط', shape: 'cone' },
        { id: 'c3', label: 'مكعب', shape: 'cube' },
      ],
    },
  },
  {
    id: 'sl-w5',
    gameId: 'shadow-laboratory',
    world: 5,
    stage: 1,
    difficulty: 'master',
    subject: 'science',
    skillId: 'sci-shadow-master',
    title: 'تجربة المختبر المتقدمة',
    objective: 'التحكم الكامل بزاوية الضوء وبعده',
    instruction: 'اضبط المصباح على الزاوية +٦٠° والمسافة البعيدة (٣) لإنتاج ظل طويل وصغير.',
    hint: 'اختر زاوية +٦٠° ثم اختر المسافة ٣ (بعيد).',
    successSummary: 'إتقان تجربة الظل المتقدمة',
    content: {
      mode: 'align-light',
      objectShape: 'star',
      targetAngle: 60,
      targetDistance: 3,
    },
  },
]
