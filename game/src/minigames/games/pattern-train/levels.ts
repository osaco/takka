import type { MiniGameLevel } from '../../core/types'
import { generateArithmeticPattern } from './logic'
import type { PatternItem, PatternRound } from './logic'

export interface PatternTrainContent {
  rounds: readonly PatternRound[]
}

const RED: PatternItem = { id: 'red', label: 'أحمر', color: '#ef4444', shape: 'circle' }
const BLUE: PatternItem = { id: 'blue', label: 'أزرق', color: '#0284c7', shape: 'square' }
const GOLD: PatternItem = { id: 'gold', label: 'ذهبي', color: '#f59e0b', shape: 'star' }
const GREEN: PatternItem = { id: 'green', label: 'أخضر', color: '#3f9e3c', shape: 'triangle' }

export const PATTERN_TRAIN_LEVELS: readonly MiniGameLevel<PatternTrainContent>[] = [
  {
    id: 'pt-w1',
    gameId: 'pattern-train',
    world: 1,
    stage: 1,
    difficulty: 'intro',
    subject: 'math',
    skillId: 'math-pattern-abab',
    title: 'قطار النمط المتناوب (ABAB)',
    objective: 'إكمال النمط الثنائي المتكرر',
    instruction: 'اختر العربة الناقصة لينطلق القطار نحو المحطة!',
    hint: 'لاحظ كيف يتناوب الأحمر والأزرق واحدة تلو الأخرى.',
    successSummary: 'إكمال نمط ABAB في جولتين',
    content: {
      rounds: [
        { id: 'r1', sequence: [RED, BLUE, RED, BLUE, null], missingIndex: 4, answerId: 'red', choices: [BLUE, RED, GOLD] },
        { id: 'r2', sequence: [GOLD, GREEN, GOLD, null, GOLD], missingIndex: 3, answerId: 'green', choices: [RED, GREEN, GOLD] },
      ],
    },
  },
  {
    id: 'pt-w2',
    gameId: 'pattern-train',
    world: 2,
    stage: 1,
    difficulty: 'basic',
    subject: 'math',
    skillId: 'math-pattern-aabb',
    title: 'عربات التوأم (AABB)',
    objective: 'اكتشاف نمط التكرار المزدوج',
    instruction: 'كل لون يتكرر مرتين! أكمل العربة المفقودة.',
    hint: 'أحمر، أحمر، ثم أزرق، أزرق...',
    successSummary: 'إكمال نمط AABB في جولتين',
    content: {
      rounds: [
        { id: 'r1', sequence: [RED, RED, BLUE, BLUE, RED, null], missingIndex: 5, answerId: 'red', choices: [RED, BLUE, GREEN] },
        { id: 'r2', sequence: [GREEN, GREEN, GOLD, null, GREEN, GREEN], missingIndex: 3, answerId: 'gold', choices: [GREEN, GOLD, BLUE] },
      ],
    },
  },
  {
    id: 'pt-w3',
    gameId: 'pattern-train',
    world: 3,
    stage: 1,
    difficulty: 'intermediate',
    subject: 'math',
    skillId: 'math-pattern-abc',
    title: 'قطار الألوان الثلاثة (ABC)',
    objective: 'توقع العنصر المفقود في نمط ثلاثي',
    instruction: 'النمط يتكرر كل ثلاث عربات. أي عربة تنقص القطار؟',
    hint: 'أحمر ← أزرق ← ذهبي، ثم يعود من جديد.',
    successSummary: 'إكمال نمط ABC في جولتين',
    content: {
      rounds: [
        { id: 'r1', sequence: [RED, BLUE, GOLD, RED, null, GOLD], missingIndex: 4, answerId: 'blue', choices: [RED, BLUE, GOLD] },
        { id: 'r2', sequence: [GREEN, GOLD, BLUE, GREEN, GOLD, null], missingIndex: 5, answerId: 'blue', choices: [GREEN, GOLD, BLUE] },
      ],
    },
  },
  {
    id: 'pt-w4',
    gameId: 'pattern-train',
    world: 4,
    stage: 1,
    difficulty: 'advanced',
    subject: 'math',
    skillId: 'math-number-sequences',
    title: 'قطار الأعداد المتزايدة',
    objective: 'استنتاج قاعدة الزيادة العددية',
    instruction: 'اكتشف مقدار الزيادة في كل عربة وأكمل العدد الناقص.',
    hint: 'اطرح كل عدد من العدد الذي يليه لتعرف مقدار القفزة.',
    successSummary: 'إكمال متتاليتين عدديتين',
    content: {
      rounds: [
        generateArithmeticPattern(2, 2, 5, 3),
        generateArithmeticPattern(5, 5, 5, 4),
      ],
    },
  },
  {
    id: 'pt-w5',
    gameId: 'pattern-train',
    world: 5,
    stage: 1,
    difficulty: 'master',
    subject: 'math',
    skillId: 'math-pattern-master',
    title: 'رحلة المحطة الكبرى',
    objective: 'حل متتاليات عددية متقدمة',
    instruction: 'أكمل هذه السلاسل الذكية لتصل إلى محطة الإتقان!',
    hint: 'انتبه لقاعدة الجمع الثابتة (+٣ أو +٤).',
    successSummary: 'إكمال ٣ متتاليات عددية متقدمة',
    content: {
      rounds: [
        generateArithmeticPattern(3, 3, 6, 4),
        generateArithmeticPattern(4, 4, 6, 3),
        generateArithmeticPattern(10, 6, 6, 5),
      ],
    },
  },
]
