import type { MiniGameLevel } from '../../core/types'
import type { FractionOrder } from './logic'

export interface FractionRestaurantContent {
  orders: readonly FractionOrder[]
  allowedCuts: readonly number[]
}

export const FRACTION_RESTAURANT_LEVELS: readonly MiniGameLevel<FractionRestaurantContent>[] = [
  {
    id: 'fr-w1',
    gameId: 'fraction-restaurant',
    world: 1,
    stage: 1,
    difficulty: 'intro',
    subject: 'math',
    skillId: 'math-halves',
    title: 'مطعم النصف (١/٢)',
    objective: 'تقسيم الفطيرة إلى نصفين متساويين',
    instruction: 'قسّم الطعام إلى قطعتين ثم اختر نصفاً واحداً وقدّمه للزبون.',
    hint: 'اختر التقطيع إلى ٢، ثم اضغط على قطعة واحدة.',
    successSummary: 'تقديم طلبين بنصف فطيرة',
    content: {
      allowedCuts: [2, 4],
      orders: [
        { id: 'o1', customer: 'mowja', food: 'pizza', num: 1, den: 2, label: 'أريد نصف بيتزا (١/٢)' },
        { id: 'o2', customer: 'nuqta', food: 'cake', num: 1, den: 2, label: 'أريد نصف كعكة (١/٢)' },
      ],
    },
  },
  {
    id: 'fr-w2',
    gameId: 'fraction-restaurant',
    world: 2,
    stage: 1,
    difficulty: 'basic',
    subject: 'math',
    skillId: 'math-quarters',
    title: 'أرباع البيتزا (١/٤ و ٣/٤)',
    objective: 'تمثيل الربع وثلاثة الأرباع',
    instruction: 'قسّم إلى ٤ قطع متساوية وقدّم الكسر المطلوب.',
    hint: 'المقام (العدد السفلي) هو عدد القطع الكلي.',
    successSummary: 'تقديم طلبات بالأرباع',
    content: {
      allowedCuts: [2, 4],
      orders: [
        { id: 'o1', customer: 'addoud', food: 'pizza', num: 1, den: 4, label: 'أريد ربع بيتزا (١/٤)' },
        { id: 'o2', customer: 'mowja', food: 'pie', num: 3, den: 4, label: 'أريد ثلاثة أرباع فطيرة (٣/٤)' },
      ],
    },
  },
  {
    id: 'fr-w3',
    gameId: 'fraction-restaurant',
    world: 3,
    stage: 1,
    difficulty: 'intermediate',
    subject: 'math',
    skillId: 'math-thirds',
    title: 'الأثلاث اللذيذة (١/٣ و ٢/٣)',
    objective: 'التمييز بين الثلث والثلثين',
    instruction: 'اختر عدد القطع المناسب وقدّم الأثلاث للزبائن.',
    hint: 'الثلث يعني تقسيم الدائرة إلى ٣ قطع متساوية.',
    successSummary: 'تقديم طلبات بالأثلاث',
    content: {
      allowedCuts: [3, 4, 6],
      orders: [
        { id: 'o1', customer: 'nuqta', food: 'cake', num: 1, den: 3, label: 'أريد ثلث كعكة (١/٣)' },
        { id: 'o2', customer: 'addoud', food: 'pizza', num: 2, den: 3, label: 'أريد ثلثي بيتزا (٢/٣)' },
      ],
    },
  },
  {
    id: 'fr-w4',
    gameId: 'fraction-restaurant',
    world: 4,
    stage: 1,
    difficulty: 'advanced',
    subject: 'math',
    skillId: 'math-eighths',
    title: 'الأثمان والأسداس (٥/٦ و ٣/٨)',
    objective: 'تقسيم الأشكال إلى ٦ و ٨ أجزاء متساوية',
    instruction: 'اقرأ البسط والمقام بدقة وقدّم الطلب الصحيح.',
    hint: 'اختر ٦ قطع أو ٨ قطع حسب المقام المطلوب.',
    successSummary: 'تقديم طلبات بالأسداس والأثمان',
    content: {
      allowedCuts: [4, 6, 8],
      orders: [
        { id: 'o1', customer: 'mowja', food: 'pie', num: 5, den: 6, label: 'أريد خمسة أسداس (٥/٦)' },
        { id: 'o2', customer: 'nuqta', food: 'pizza', num: 3, den: 8, label: 'أريد ثلاثة أثمان (٣/٨)' },
      ],
    },
  },
  {
    id: 'fr-w5',
    gameId: 'fraction-restaurant',
    world: 5,
    stage: 1,
    difficulty: 'master',
    subject: 'math',
    skillId: 'math-equivalent-fractions',
    title: 'الكسور المتكافئة',
    objective: 'إدراك تكافؤ الكسور مثل ٢/٤ = ١/٢ و ٢/٦ = ١/٣',
    instruction: 'قدّم كمية مكافئة تماماً لطلب الزبون باستخدام التقطيع المتاح!',
    hint: 'نصف البيتزا يساوي ٢/٤ أو ٣/٦ أو ٤/٨!',
    successSummary: 'إتقان الكسور المتكافئة في ٣ طلبات',
    content: {
      allowedCuts: [4, 6, 8],
      orders: [
        { id: 'o1', customer: 'addoud', food: 'pizza', num: 1, den: 2, allowEquivalent: true, label: 'أريد نصف بيتزا (١/٢) باستخدام تقطيع آخر!' },
        { id: 'o2', customer: 'mowja', food: 'cake', num: 1, den: 3, allowEquivalent: true, label: 'أريد ثلث كعكة (١/٣) — كم قطعة من ٦؟' },
        { id: 'o3', customer: 'nuqta', food: 'pie', num: 3, den: 4, allowEquivalent: true, label: 'أريد ثلاثة أرباع (٣/٤) من ٨ قطع!' },
      ],
    },
  },
]
