import type { MiniGameDefinition, MiniGameId } from './types'
import { MEMORY_MATCH_LEVELS } from '../games/memory-match/levels'
import { SORTING_BASKETS_LEVELS } from '../games/sorting-baskets/levels'
import { LITTLE_DETECTIVE_LEVELS } from '../games/little-detective/levels'
import { FRACTION_RESTAURANT_LEVELS } from '../games/fraction-restaurant/levels'
import { PATTERN_TRAIN_LEVELS } from '../games/pattern-train/levels'
import { WORD_FACTORY_LEVELS } from '../games/word-factory/levels'
import { VOCABULARY_DOORS_LEVELS } from '../games/vocabulary-doors/levels'
import { TREASURE_BALANCE_LEVELS } from '../games/treasure-balance/levels'
import { MULTIPLICATION_MAZE_LEVELS } from '../games/multiplication-maze/levels'
import { SHADOW_LABORATORY_LEVELS } from '../games/shadow-laboratory/levels'

export const MINI_GAMES: readonly MiniGameDefinition<any>[] = [
  {
    id: 'memory-match',
    title: 'ذاكرة الوادي',
    subtitle: 'طابق الكلمات والأرقام والصور والمواطن',
    iconPath: 'icons/star.png',
    accent: '#f5b452',
    subjects: ['ar', 'math', 'en', 'science', 'general'],
    skills: [
      { id: 'ar-word-picture', subject: 'ar', titleAr: 'ربط الكلمة بالصورة', relatedLessons: ['find-ba', 'hear-home'] },
      { id: 'math-addition-facts', subject: 'math', titleAr: 'حقائق الجمع والطرح', relatedLessons: ['assemble-five', 'olive-sum'] },
    ],
    levels: MEMORY_MATCH_LEVELS,
  },
  {
    id: 'sorting-baskets',
    title: 'سلال التصنيف',
    subtitle: 'اسحب العناصر إلى السلة العلمية أو اللغوية الصحيحة',
    iconPath: 'icons/shop-booth.png',
    accent: '#3f9e3c',
    subjects: ['science', 'ar', 'math'],
    skills: [
      { id: 'sci-fruits-vegetables', subject: 'science', titleAr: 'تصنيف الفواكه والخضروات', relatedLessons: ['plants-need-water'] },
      { id: 'ar-nouns-verbs', subject: 'ar', titleAr: 'الاسم والفعل والحرف', relatedLessons: ['read-ba-family-words'] },
    ],
    levels: SORTING_BASKETS_LEVELS,
  },
  {
    id: 'little-detective',
    title: 'المحقق الصغير',
    subtitle: 'استكشف المشاهد وابحث عن الأهداف المخفية',
    iconPath: 'icons/compass.png',
    accent: '#0284c7',
    subjects: ['general', 'science', 'ar', 'en'],
    skills: [
      { id: 'gen-observation', subject: 'general', titleAr: 'الملاحظة والانتباه البصري', relatedLessons: ['hear-door-window'] },
      { id: 'en-detective-clues', subject: 'en', titleAr: 'فهم أوصاف إنجليزية', relatedLessons: ['hear-plant-words'] },
    ],
    levels: LITTLE_DETECTIVE_LEVELS,
  },
  {
    id: 'fraction-restaurant',
    title: 'مطعم الكسور',
    subtitle: 'قطّع البيتزا والكعك وقدّم الكسور للزبائن',
    iconPath: 'icons/food-zaatar.png',
    accent: '#ef4444',
    subjects: ['math'],
    skills: [
      { id: 'math-halves', subject: 'math', titleAr: 'الكسور البسيطة والمتكافئة', relatedLessons: ['share-equally'] },
    ],
    levels: FRACTION_RESTAURANT_LEVELS,
  },
  {
    id: 'pattern-train',
    title: 'قطار الأنماط',
    subtitle: 'أكمل العربة الناقصة لينطلق القطار',
    iconPath: 'icons/stages/stage-bridge.png',
    accent: '#e9893c',
    subjects: ['math'],
    skills: [
      { id: 'math-pattern-abab', subject: 'math', titleAr: 'الأنماط والمتتاليات العددية', relatedLessons: ['repeat-pattern', 'g2-olive-patterns'] },
    ],
    levels: PATTERN_TRAIN_LEVELS,
  },
  {
    id: 'word-factory',
    title: 'مصنع الكلمات',
    subtitle: 'التقط الحروف من خط الإنتاج وركّب الكلمة',
    iconPath: 'icons/stages/stage-workshop.png',
    accent: '#7c3aed',
    subjects: ['ar', 'en'],
    skills: [
      { id: 'ar-three-letter-words', subject: 'ar', titleAr: 'التهجئة وبناء الكلمات', relatedLessons: ['ba-through-word', 'read-words-with-al'] },
    ],
    levels: WORD_FACTORY_LEVELS,
  },
  {
    id: 'vocabulary-doors',
    title: 'أبواب المفردات',
    subtitle: 'افتح الأبواب السحرية بمفاتيح المعاني والأضداد',
    iconPath: 'icons/ui/lock.png',
    accent: '#6366f1',
    subjects: ['ar', 'en', 'general'],
    skills: [
      { id: 'ar-synonyms-basic', subject: 'ar', titleAr: 'المرادفات والأضداد والسياق', relatedLessons: ['understand-short-note'] },
    ],
    levels: VOCABULARY_DOORS_LEVELS,
  },
  {
    id: 'treasure-balance',
    title: 'ميزان الكنز',
    subtitle: 'وازِن الكفّتين بالأوزان الصحيحة لفتح الصندوق',
    iconPath: 'icons/gold-coin.png',
    accent: '#d97706',
    subjects: ['math'],
    skills: [
      { id: 'math-balance-5', subject: 'math', titleAr: 'الجمع الذهني وموازنة المعادلات', relatedLessons: ['assemble-five', 'group-ten'] },
    ],
    levels: TREASURE_BALANCE_LEVELS,
  },
  {
    id: 'multiplication-maze',
    title: 'متاهة الضرب',
    subtitle: 'اعبر المتاهة عبر مضاعفات الأعداد فقط',
    iconPath: 'icons/ui/map.png',
    accent: '#16a34a',
    subjects: ['math'],
    skills: [
      { id: 'math-multiples-2', subject: 'math', titleAr: 'جداول الضرب والمضاعفات', relatedLessons: ['orange-rows'] },
    ],
    levels: MULTIPLICATION_MAZE_LEVELS,
  },
  {
    id: 'shadow-laboratory',
    title: 'مختبر الظلال',
    subtitle: 'حرّك الضوء واكتشف كيف تتكوّن الظلال',
    iconPath: 'icons/lantern.png',
    accent: '#0284c7',
    subjects: ['science'],
    skills: [
      { id: 'sci-shadow-direction', subject: 'science', titleAr: 'الضوء والظل والمسافات', relatedLessons: ['light-and-shadow'] },
    ],
    levels: SHADOW_LABORATORY_LEVELS,
  },
]

export function getMiniGameById(id: MiniGameId): MiniGameDefinition<any> | undefined {
  return MINI_GAMES.find((g) => g.id === id)
}
