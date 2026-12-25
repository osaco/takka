import type { MiniGameLevel } from '../../core/types'
import type { VocabDoor, VocabKey } from './logic'

export interface VocabDoorsContent {
  doors: readonly VocabDoor[]
  keys: readonly VocabKey[]
}

export const VOCABULARY_DOORS_LEVELS: readonly MiniGameLevel<VocabDoorsContent>[] = [
  {
    id: 'vd-w1',
    gameId: 'vocabulary-doors',
    world: 1,
    stage: 1,
    difficulty: 'intro',
    subject: 'ar',
    skillId: 'ar-synonyms-basic',
    title: 'أبواب المرادفات (١)',
    objective: 'معرفة معاني الكلمات المترادفة',
    instruction: 'اختر المفتاح الذهبي ثم اضغط على الباب الذي يحمل معناه.',
    hint: 'سعيد = فَرِح، وكبير = ضخم.',
    successSummary: 'فتح بابين بمفاتيح المرادفات',
    content: {
      doors: [
        { id: 'd1', clue: 'فَرِح', correctKeyId: 'k1', color: '#3b82f6' },
        { id: 'd2', clue: 'ضَخم', correctKeyId: 'k2', color: '#8b5cf6' },
      ],
      keys: [
        { id: 'k1', label: 'سعيد' },
        { id: 'k2', label: 'كبير' },
        { id: 'k3', label: 'صغير' },
      ],
    },
  },
  {
    id: 'vd-w2',
    gameId: 'vocabulary-doors',
    world: 2,
    stage: 1,
    difficulty: 'basic',
    subject: 'ar',
    skillId: 'ar-antonyms',
    title: 'أبواب الأضداد',
    objective: 'الربط بين الكلمة وضدها',
    instruction: 'افتح كل باب بمفتاح الكلمة المضادة له.',
    hint: 'ضد الليل النهار، وضد الحار البارد.',
    successSummary: 'فتح ٣ أبواب بمفاتيح الأضداد',
    content: {
      doors: [
        { id: 'd1', clue: 'ضد: اللّيل', correctKeyId: 'k1', color: '#f59e0b' },
        { id: 'd2', clue: 'ضد: حارّ', correctKeyId: 'k2', color: '#0284c7' },
        { id: 'd3', clue: 'ضد: سَريع', correctKeyId: 'k3', color: '#3f9e3c' },
      ],
      keys: [
        { id: 'k2', label: 'بارد' },
        { id: 'k1', label: 'النّهار' },
        { id: 'k3', label: 'بطيء' },
      ],
    },
  },
  {
    id: 'vd-w3',
    gameId: 'vocabulary-doors',
    world: 3,
    stage: 1,
    difficulty: 'intermediate',
    subject: 'en',
    skillId: 'en-meaning-doors',
    title: 'مفاتيح الإنجليزية',
    objective: 'ربط الكلمة الإنجليزية بمعناها العربي',
    instruction: 'استخدم المفتاح العربي الصحيح لفتح كل باب إنجليزي.',
    hint: 'Light = ضوء، Water = ماء، Moon = قمر.',
    successSummary: 'فتح ٣ أبواب إنجليزية',
    content: {
      doors: [
        { id: 'd1', clue: 'Light', correctKeyId: 'k1', color: '#eab308' },
        { id: 'd2', clue: 'Water', correctKeyId: 'k2', color: '#06b6d4' },
        { id: 'd3', clue: 'Moon', correctKeyId: 'k3', color: '#6366f1' },
      ],
      keys: [
        { id: 'k3', label: 'قمر' },
        { id: 'k1', label: 'ضوء' },
        { id: 'k2', label: 'ماء' },
      ],
    },
  },
  {
    id: 'vd-w4',
    gameId: 'vocabulary-doors',
    world: 4,
    stage: 1,
    difficulty: 'advanced',
    subject: 'ar',
    skillId: 'ar-context-meaning',
    title: 'أبواب السياق',
    objective: 'اختيار الكلمة المناسبة لإكمال الجملة',
    instruction: 'اختر المفتاح الذي يكمل معنى الجملة في كل باب.',
    hint: 'اقرأ الجملة كاملة قبل اختيار المفتاح.',
    successSummary: 'إكمال ٣ جمل سياقية',
    content: {
      doors: [
        { id: 'd1', clue: 'يقرأ الطالب في ___', correctKeyId: 'k1', color: '#2563eb' },
        { id: 'd2', clue: 'تشرق ___ صباحاً', correctKeyId: 'k2', color: '#f97316' },
        { id: 'd3', clue: 'نحافظ على ___ الأشجار', correctKeyId: 'k3', color: '#16a34a' },
      ],
      keys: [
        { id: 'k2', label: 'الشمس' },
        { id: 'k3', label: 'خضرة' },
        { id: 'k1', label: 'المكتبة' },
        { id: 'k4', label: 'المطر' },
      ],
    },
  },
  {
    id: 'vd-w5',
    gameId: 'vocabulary-doors',
    world: 5,
    stage: 1,
    difficulty: 'master',
    subject: 'general',
    skillId: 'gen-master-doors',
    title: 'قاعة الكنوز السحرية',
    objective: 'دمج المفردات العلمية واللغوية',
    instruction: 'افتح الأبواب الأربعة بمفاتيح المعرفة الدقيقة!',
    hint: 'أحد المفاتيح إضافي للتمويه، ركّز في كل باب.',
    successSummary: 'فتح ٤ أبواب في قاعة الإتقان',
    content: {
      doors: [
        { id: 'd1', clue: 'أداة تحديد الشمال', correctKeyId: 'k1', color: '#0284c7' },
        { id: 'd2', clue: 'ضد: شجاع', correctKeyId: 'k2', color: '#dc2626' },
        { id: 'd3', clue: 'معنى: Bridge', correctKeyId: 'k3', color: '#0d9488' },
        { id: 'd4', clue: 'جمع: فانوس', correctKeyId: 'k4', color: '#d97706' },
      ],
      keys: [
        { id: 'k3', label: 'جسر' },
        { id: 'k1', label: 'البوصلة' },
        { id: 'k4', label: 'فوانيس' },
        { id: 'k2', label: 'جبان' },
        { id: 'k5', label: 'مصباح' },
      ],
    },
  },
]
