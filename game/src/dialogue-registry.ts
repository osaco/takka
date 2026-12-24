export type TagCategory = 'world' | 'session' | 'companion' | 'stage' | 'care' | 'choice'

export type TagDefinition = {
  id: string
  category: TagCategory
  description: string
}

/**
 * Central documented registry of dialogue condition tags.
 * Writers and automated validators query this single source of truth so
 * dialogue conditions remain readable, persistent, and typo-safe.
 */
export const TAG_REGISTRY: readonly TagDefinition[] = [
  // World & connected chapters (Crystal Bridge -> Lantern Library -> Sky Garden)
  { id: 'chapter:bridge_started', category: 'world', description: 'بدأ الطفل خطواته الأولى على جسر البلّور.' },
  { id: 'chapter:bridge_lit', category: 'world', description: 'أتمّ الطفل محطات جسر البلّور الخمس وأضاء الجسر.' },
  { id: 'chapter:library_lit', category: 'world', description: 'أتمّ الطفل محطات مكتبة الفوانيس وأضاء قاعاتها.' },
  { id: 'chapter:garden_lit', category: 'world', description: 'أتمّ الطفل محطات بستان السحاب واستعاد حياته.' },
  { id: 'valley:all_lit', category: 'world', description: 'أتمّ الطفل جميع المراحل المتاحة في وادي الفوانيس.' },

  // Session & learning state
  { id: 'state:first_visit', category: 'session', description: 'أول دخول للمستكشف قبل إكمال أي محطة.' },
  { id: 'state:returning_player', category: 'session', description: 'عائد إلى الرحلة بعد إكمال محطة واحدة على الأقل.' },
  { id: 'state:has_active_lesson', category: 'session', description: 'يوجد درس مفتوح ومحفوظ قيد التقدّم.' },
  { id: 'state:due_reviews', category: 'session', description: 'توجد فوانيس مراجعة متباعدة مستحقة اليوم.' },
  { id: 'state:streak_hot', category: 'session', description: 'حقق المتعلّم ٣ إجابات صحيحة متتالية أو أكثر.' },
  { id: 'state:comeback', category: 'session', description: 'تجاوز المتعلّم خطأً سابقًا وعاد للإجابة الصحيحة.' },
  { id: 'state:needs_hint', category: 'session', description: 'التلميح ظاهر الآن لدعم المحاولة الحالية.' },
  { id: 'state:lesson_mastered', category: 'session', description: 'المهارة الحالية متقنة عبر أيام متباعدة.' },
  { id: 'state:perfect_run', category: 'session', description: 'يسير المتعلّم في المحطة بلا أخطاء ولا تلميح.' },

  // Active companion & pedagogy role
  { id: 'hero:mowja', category: 'companion', description: 'موجة تقود المحطة الحالية.' },
  { id: 'hero:nuqta', category: 'companion', description: 'نقطة تقود المحطة الحالية.' },
  { id: 'hero:addoud', category: 'companion', description: 'عدّود يقود المحطة الحالية.' },
  { id: 'role:introduce', category: 'companion', description: 'مرحلة التعريف بالفكرة.' },
  { id: 'role:model', category: 'companion', description: 'مرحلة المثال المشروح.' },
  { id: 'role:guided', category: 'companion', description: 'مرحلة التجربة الموجّهة.' },
  { id: 'role:independent', category: 'companion', description: 'مرحلة المحاولة المستقلة.' },
  { id: 'role:apply', category: 'companion', description: 'مرحلة تطبيق المهارة في قصة المحطة.' },
  { id: 'role:remediate', category: 'companion', description: 'مرحلة التصحيح الهادئ بمثال بديل.' },
  { id: 'role:review', category: 'companion', description: 'مرحلة المراجعة المتباعدة.' },
  { id: 'role:transfer', category: 'companion', description: 'مرحلة نقل المهارة لسياق جديد.' },

  // Stage map state
  { id: 'stage:cleared', category: 'stage', description: 'المرحلة المختارة على الخريطة مكتملة بالكامل.' },
  { id: 'stage:in_progress', category: 'stage', description: 'بدأ الطفل هذه المرحلة ولم يُتمّها بعد.' },
  { id: 'stage:locked', category: 'stage', description: 'المرحلة ما زالت مغلقة بانتظار إكمال ما قبلها.' },
  { id: 'stage:chapter_1', category: 'stage', description: 'المرحلة تنتمي لمسار الجسر / البدايات.' },
  { id: 'stage:chapter_2', category: 'stage', description: 'المرحلة تنتمي لمسار المكتبة / الاستكشاف.' },
  { id: 'stage:chapter_3', category: 'stage', description: 'المرحلة تنتمي لمسار البستان / الامتداد.' },

  // Mowja's house & care state
  { id: 'room:living', category: 'care', description: 'الطفل داخل الصالون في بيت موجة.' },
  { id: 'room:kitchen', category: 'care', description: 'الطفل داخل المطبخ في بيت موجة.' },
  { id: 'room:bath', category: 'care', description: 'الطفل داخل الحمّام في بيت موجة.' },
  { id: 'room:bedroom', category: 'care', description: 'الطفل داخل غرفة النوم في بيت موجة.' },
  { id: 'care:happy', category: 'care', description: 'موجة شبعانة ومبتهجة في بيتها.' },
  { id: 'care:hungry', category: 'care', description: 'موجة تشتهي وجبة لذيذة.' },
  { id: 'care:sleepy', category: 'care', description: 'موجة هادئة وتستريح قليلًا.' },
  { id: 'care:fed_full', category: 'care', description: 'أتمّت موجة وجباتها الثلاث لليوم.' },
  { id: 'care:goals_done', category: 'care', description: 'أكمل الطفل هدفي العناية اليوميين.' },

  // Player preference tags (persisted across sessions; diamond-converging)
  { id: 'choice:focus_stories', category: 'choice', description: 'فضّل الطفل سماع الحكايات ومرافقة الرفاق.' },
  { id: 'choice:focus_puzzles', category: 'choice', description: 'فضّل الطفل التحدّيات والألغاز المباشرة.' },
] as const

export const KNOWN_TAG_IDS: ReadonlySet<string> = new Set(TAG_REGISTRY.map(tag => tag.id))

export function getTagDefinition(tagId: string): TagDefinition | undefined {
  return TAG_REGISTRY.find(tag => tag.id === tagId)
}
