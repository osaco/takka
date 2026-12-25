import type { MiniGameLevel } from '../../core/types'
import type { WordPuzzle } from './logic'

export interface WordFactoryContent {
  puzzles: readonly WordPuzzle[]
}

export const WORD_FACTORY_LEVELS: readonly MiniGameLevel<WordFactoryContent>[] = [
  {
    id: 'wf-w1',
    gameId: 'word-factory',
    world: 1,
    stage: 1,
    difficulty: 'intro',
    subject: 'ar',
    skillId: 'ar-three-letter-words',
    title: 'مصنع الكلمات الثلاثية',
    objective: 'تركيب كلمات عربية من ٣ حروف',
    instruction: 'التقط الحروف من خط الإنتاج لتركيب الكلمة المطلوبة.',
    hint: 'ابدأ بالحرف الأول من اليمين.',
    successSummary: 'تركيب كلمتين عربيتين ثلاثيتين',
    content: {
      puzzles: [
        { id: 'p1', word: 'قمر', clue: 'ينير السماء ليلاً', distractors: ['س', 'ل'] },
        { id: 'p2', word: 'بحر', clue: 'مياه مالحة واسعة', distractors: ['ت', 'ن'] },
      ],
    },
  },
  {
    id: 'wf-w2',
    gameId: 'word-factory',
    world: 2,
    stage: 1,
    difficulty: 'basic',
    subject: 'en',
    skillId: 'en-cvc-words',
    title: 'English Word Belt (CVC)',
    objective: 'تهجئة كلمات إنجليزية من ٣ أحرف',
    instruction: 'Pick the letters on the conveyor belt to build the English word.',
    hint: 'S - U - N, C - A - T.',
    dir: 'ltr',
    successSummary: 'Spell 2 three-letter English words',
    content: {
      puzzles: [
        { id: 'e1', word: 'SUN', clue: 'Bright star in the sky (شمس)', distractors: ['M', 'B'] },
        { id: 'e2', word: 'CAT', clue: 'Friendly pet (قطة)', icon: 'icons/valley-cat.png', distractors: ['P', 'R'] },
      ],
    },
  },
  {
    id: 'wf-w3',
    gameId: 'word-factory',
    world: 3,
    stage: 1,
    difficulty: 'intermediate',
    subject: 'ar',
    skillId: 'ar-four-letter-words',
    title: 'كلمات الوادي (٤ أحرف)',
    objective: 'تركيب كلمات عربية من ٤ أحرف',
    instruction: 'ركّب الكلمات التي تصف صور وادي الفوانيس.',
    hint: 'انتبه لترتيب الحروف في وسط الكلمة.',
    successSummary: 'تركيب كلمتين من ٤ أحرف',
    content: {
      puzzles: [
        { id: 'a1', word: 'كتاب', clue: 'نقرأ فيه القصص', icon: 'icons/ui/book.png', distractors: ['م', 'ل'] },
        { id: 'a2', word: 'نجمة', clue: 'تلمع في الليل', icon: 'icons/star.png', distractors: ['ف', 'ع'] },
      ],
    },
  },
  {
    id: 'wf-w4',
    gameId: 'word-factory',
    world: 4,
    stage: 1,
    difficulty: 'advanced',
    subject: 'en',
    skillId: 'en-four-letter-words',
    title: 'English Factory (4 Letters)',
    objective: 'تركيب كلمات إنجليزية من ٤ أحرف',
    instruction: 'Assemble the 4-letter English words from the moving belt.',
    hint: 'B-O-O-K and S-T-A-R.',
    dir: 'ltr',
    successSummary: 'Spell 2 four-letter English words',
    content: {
      puzzles: [
        { id: 'e3', word: 'BOOK', clue: 'We read stories in it (كتاب)', icon: 'icons/ui/book.png', distractors: ['L', 'T'] },
        { id: 'e4', word: 'STAR', clue: 'Shines in the night sky (نجمة)', icon: 'icons/star.png', distractors: ['P', 'N'] },
      ],
    },
  },
  {
    id: 'wf-w5',
    gameId: 'word-factory',
    world: 5,
    stage: 1,
    difficulty: 'master',
    subject: 'ar',
    skillId: 'ar-five-letter-words',
    title: 'آلة الإتقان الكبرى',
    objective: 'تركيب كلمات عربية أطول بدقة إملائية',
    instruction: 'شغّل آلة المصنع بتركيب هذه الكلمات المتقنة!',
    hint: 'فانوس، بستان، منارة.',
    successSummary: 'تركيب ٣ كلمات عربية من ٥ أحرف',
    content: {
      puzzles: [
        { id: 'm1', word: 'فانوس', clue: 'ينير طريقنا في الوادي', icon: 'icons/lantern.png', distractors: ['م', 'ل'] },
        { id: 'm2', word: 'بستان', clue: 'مليء بالأشجار والزهور', icon: 'icons/stages/stage-garden.png', distractors: ['ر', 'ق'] },
        { id: 'm3', word: 'منارة', clue: 'تهدي السفن على الساحل', icon: 'icons/stages/stage-lighthouse.png', distractors: ['ك', 'س'] },
      ],
    },
  },
]
