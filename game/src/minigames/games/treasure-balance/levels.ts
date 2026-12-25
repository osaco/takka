import type { MiniGameLevel } from '../../core/types'
import type { TreasureWeight } from './logic'

export interface TreasureBalanceContent {
  targetWeight: number
  weights: readonly TreasureWeight[]
}

export const TREASURE_BALANCE_LEVELS: readonly MiniGameLevel<TreasureBalanceContent>[] = [
  {
    id: 'tb-w1',
    gameId: 'treasure-balance',
    world: 1,
    stage: 1,
    difficulty: 'intro',
    subject: 'math',
    skillId: 'math-balance-5',
    title: 'ميزان الكنز البسيط (٥)',
    objective: 'تكوين العدد ٥ بالجمع',
    instruction: 'ضع كنوزاً في الكفّة اليمنى ليصبح وزنها مساوياً للوزن المطلوب.',
    hint: '٢ + ٣ = ٥.',
    successSummary: 'موازنة الكفة عند الوزن ٥',
    content: {
      targetWeight: 5,
      weights: [
        { id: 'w1', label: 'عملة (٢)', weight: 2, icon: 'icons/gold-coin.png' },
        { id: 'w2', label: 'جوهرة (٣)', weight: 3, icon: 'icons/gem.png' },
        { id: 'w3', label: 'نجمة (١)', weight: 1, icon: 'icons/star.png' },
        { id: 'w4', label: 'تاج (٤)', weight: 4, icon: 'icons/crown.png' },
      ],
    },
  },
  {
    id: 'tb-w2',
    gameId: 'treasure-balance',
    world: 2,
    stage: 1,
    difficulty: 'basic',
    subject: 'math',
    skillId: 'math-balance-10',
    title: 'مكملات العشرة (١٠)',
    objective: 'إيجاد أزواج أو ثلاثيات مجموعها ١٠',
    instruction: 'وازِن الميزان عند الوزن ١٠ ليُفتح صندوق الكنز.',
    hint: '٦ + ٤ = ١٠ أو ٥ + ٣ + ٢ = ١٠.',
    successSummary: 'موازنة الكفة عند الوزن ١٠',
    content: {
      targetWeight: 10,
      weights: [
        { id: 'w1', label: 'تاج (٦)', weight: 6, icon: 'icons/crown.png' },
        { id: 'w2', label: 'جوهرة (٤)', weight: 4, icon: 'icons/gem.png' },
        { id: 'w3', label: 'كأس (٥)', weight: 5, icon: 'icons/trophy.png' },
        { id: 'w4', label: 'عملة (٣)', weight: 3, icon: 'icons/gold-coin.png' },
        { id: 'w5', label: 'نجمة (٢)', weight: 2, icon: 'icons/star.png' },
      ],
    },
  },
  {
    id: 'tb-w3',
    gameId: 'treasure-balance',
    world: 3,
    stage: 1,
    difficulty: 'intermediate',
    subject: 'math',
    skillId: 'math-balance-15',
    title: 'خزنة الوزن ١٥',
    objective: 'الجمع الذهني لثلاثة أعداد حتى ١٥',
    instruction: 'اختر التوليفة الدقيقة التي تساوي ١٥.',
    hint: 'جرّب ٧ + ٥ + ٣ = ١٥.',
    successSummary: 'موازنة الكفة عند الوزن ١٥',
    content: {
      targetWeight: 15,
      weights: [
        { id: 'w1', label: 'كأس (٧)', weight: 7, icon: 'icons/trophy.png' },
        { id: 'w2', label: 'تاج (٥)', weight: 5, icon: 'icons/crown.png' },
        { id: 'w3', label: 'جوهرة (٣)', weight: 3, icon: 'icons/gem.png' },
        { id: 'w4', label: 'عملة (٤)', weight: 4, icon: 'icons/gold-coin.png' },
        { id: 'w5', label: 'فانوس (٦)', weight: 6, icon: 'icons/lantern.png' },
      ],
    },
  },
  {
    id: 'tb-w4',
    gameId: 'treasure-balance',
    world: 4,
    stage: 1,
    difficulty: 'advanced',
    subject: 'math',
    skillId: 'math-balance-24',
    title: 'ميزان القبطان (٢٤)',
    objective: 'حل معادلات جمع متعددة الأوزان',
    instruction: 'وازن الميزان عند ٢٤ بالضبط!',
    hint: '١١ + ٨ + ٥ = ٢٤.',
    successSummary: 'موازنة الكفة عند الوزن ٢٤',
    content: {
      targetWeight: 24,
      weights: [
        { id: 'w1', label: 'صندوق (١١)', weight: 11, icon: 'icons/chest-mini.png' },
        { id: 'w2', label: 'تاج (٨)', weight: 8, icon: 'icons/crown.png' },
        { id: 'w3', label: 'بوصلة (٥)', weight: 5, icon: 'icons/compass.png' },
        { id: 'w4', label: 'جوهرة (٦)', weight: 6, icon: 'icons/gem.png' },
        { id: 'w5', label: 'نجمة (٤)', weight: 4, icon: 'icons/star.png' },
      ],
    },
  },
  {
    id: 'tb-w5',
    gameId: 'treasure-balance',
    world: 5,
    stage: 1,
    difficulty: 'master',
    subject: 'math',
    skillId: 'math-balance-35',
    title: 'كنز الإتقان الكبير (٣٥)',
    objective: 'الجمع المتقدم والتفكير المنطقي بالأوزان',
    instruction: 'حقق التوازن المثالي عند ٣٥ لفتح الصندوق الملكي!',
    hint: '١٥ + ١٢ + ٨ = ٣٥.',
    successSummary: 'موازنة الكفة عند الوزن ٣٥',
    content: {
      targetWeight: 35,
      weights: [
        { id: 'w1', label: 'صندوق ملكي (١٥)', weight: 15, icon: 'icons/chest-mini.png' },
        { id: 'w2', label: 'تاج (١٢)', weight: 12, icon: 'icons/crown.png' },
        { id: 'w3', label: 'كأس (٨)', weight: 8, icon: 'icons/trophy.png' },
        { id: 'w4', label: 'جوهرة (٩)', weight: 9, icon: 'icons/gem.png' },
        { id: 'w5', label: 'عملة (٧)', weight: 7, icon: 'icons/gold-coin.png' },
      ],
    },
  },
]
