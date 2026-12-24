export type SpeakerGender = 'f' | 'm' | 'n'

export type DialogueLocEntry = {
  key: string
  ar: string
  context: string
  maxChars: number
  speakerGender: SpeakerGender
}

/**
 * Localization-first dialogue string table.
 * Structural chains reference these keys instead of embedding raw prose so
 * translators and automated checks have context notes, speaker gender, and length limits.
 */
export const DIALOGUE_LOC: Readonly<Record<string, DialogueLocEntry>> = {
  // Home greetings
  DLG_HOME_ALL_LIT: {
    key: 'DLG_HOME_ALL_LIT',
    ar: 'أضاء وادي الفوانيس كلّه! جسر البلّور والمكتبة والبستان تتلألأ بفضلك يا بطل.',
    context: 'Celebratory home greeting when every playable stage is complete. Warm, proud.',
    maxChars: 110,
    speakerGender: 'f',
  },
  DLG_HOME_GARDEN_LIT: {
    key: 'DLG_HOME_GARDEN_LIT',
    ar: 'بستان السحاب عاد أخضر ومضيئًا! نتابع الآن نحو الورشة والمرصد لاكتشاف أسرار جديدة.',
    context: 'Greeting after Sky Garden (chapter 3) is complete.',
    maxChars: 110,
    speakerGender: 'f',
  },
  DLG_HOME_LIBRARY_LIT: {
    key: 'DLG_HOME_LIBRARY_LIT',
    ar: 'فوانيس المكتبة أنارت الطريق إلى بستان السحاب! تنتظرنا البراعم والعصافير هناك.',
    context: 'Greeting after Lantern Library (chapter 2) is complete.',
    maxChars: 110,
    speakerGender: 'f',
  },
  DLG_HOME_BRIDGE_LIT: {
    key: 'DLG_HOME_BRIDGE_LIT',
    ar: 'عبرنا جسر البلّور معًا! مكتبة الفوانيس تفتح أبوابها الآن لقراءة الرسالة الناقصة.',
    context: 'Greeting after Crystal Bridge (chapter 1) is complete.',
    maxChars: 110,
    speakerGender: 'f',
  },
  DLG_HOME_DUE_REVIEWS: {
    key: 'DLG_HOME_DUE_REVIEWS',
    ar: 'لديك اليوم {count} فوانيس مراجعة بانتظار لمستك لتتذكّر مهاراتك وتنير الوادي!',
    context: 'Home greeting when spaced reviews are due today.',
    maxChars: 110,
    speakerGender: 'f',
  },
  DLG_HOME_ACTIVE_LESSON: {
    key: 'DLG_HOME_ACTIVE_LESSON',
    ar: 'مكانك محفوظ في محطة «{lesson}» — نواصل من النقطة التي توقّفت عندها فورًا.',
    context: 'Home greeting when a lesson checkpoint is in progress.',
    maxChars: 105,
    speakerGender: 'f',
  },
  DLG_HOME_FOCUS_STORIES: {
    key: 'DLG_HOME_FOCUS_STORIES',
    ar: 'أحبّ شغفك بالحكايات! عدّود ونقطة أعدّا لك حكاية لطيفة في محطتك التالية.',
    context: 'Personalized greeting when the player picked story focus.',
    maxChars: 105,
    speakerGender: 'f',
  },
  DLG_HOME_FOCUS_PUZZLES: {
    key: 'DLG_HOME_FOCUS_PUZZLES',
    ar: 'عقل مستكشف يحب التحدّي! ألغاز الجسر والمكتبة جاهزة لاختبار ذكائك الآن.',
    context: 'Personalized greeting when the player picked puzzle focus.',
    maxChars: 105,
    speakerGender: 'f',
  },
  DLG_HOME_RETURNING: {
    key: 'DLG_HOME_RETURNING',
    ar: 'أهلًا بعودتك إلى وادي الفوانيس! أنرتَ حتى الآن {count} محطات في رحلتك.',
    context: 'Returning player greeting after at least 1 completed lesson.',
    maxChars: 100,
    speakerGender: 'f',
  },
  DLG_HOME_FIRST_VISIT: {
    key: 'DLG_HOME_FIRST_VISIT',
    ar: 'مرحبًا بك! أنا موجة. لنبدأ بإضاءة أول بلّورة على جسر البلّور خطوة بخطوة.',
    context: 'First-visit greeting before any lesson is completed.',
    maxChars: 100,
    speakerGender: 'f',
  },
  DLG_HOME_DEFAULT: {
    key: 'DLG_HOME_DEFAULT',
    ar: 'رفاق الوادي جاهزون لرحلتك الجديدة اليوم — اختر محطتك المضيئة وانطلق!',
    context: 'Unconditional fallback home greeting.',
    maxChars: 95,
    speakerGender: 'f',
  },

  // Diamond-converging home companion prompt choices
  DLG_CHOICE_STORIES: {
    key: 'DLG_CHOICE_STORIES',
    ar: 'أحبّ حكايات الوادي',
    context: 'Quick reply option expressing interest in stories.',
    maxChars: 35,
    speakerGender: 'n',
  },
  DLG_CHOICE_PUZZLES: {
    key: 'DLG_CHOICE_PUZZLES',
    ar: 'أحبّ تحدّيات الألغاز',
    context: 'Quick reply option expressing interest in puzzles.',
    maxChars: 35,
    speakerGender: 'n',
  },

  // Map arrival barks
  DLG_MAP_STAGE_CLEARED: {
    key: 'DLG_MAP_STAGE_CLEARED',
    ar: 'تتلألأ «{stage}» كاملة الآن! يمكنك المراجعة الشاملة أو متابعة المعلم التالي.',
    context: 'Map banner when the currently viewed stage has all 5 stations completed.',
    maxChars: 105,
    speakerGender: 'f',
  },
  DLG_MAP_STAGE_LOCKED: {
    key: 'DLG_MAP_STAGE_LOCKED',
    ar: 'الوصول إلى «{landmark}» يبدأ بإضاءة المرحلة السابقة خطوة بخطوة.',
    context: 'Map banner when viewing a locked stage.',
    maxChars: 95,
    speakerGender: 'm',
  },
  DLG_MAP_CHAPTER_1: {
    key: 'DLG_MAP_CHAPTER_1',
    ar: 'أمامك {landmark}: كل محطة تضيء قطعة جديدة من المسار حتى يكتمل الختم.',
    context: 'Map guidance for chapter 1 style stages.',
    maxChars: 100,
    speakerGender: 'm',
  },
  DLG_MAP_CHAPTER_2: {
    key: 'DLG_MAP_CHAPTER_2',
    ar: 'تتّجه أنظارنا نحو {landmark}: اجمع الأدلة في كل محطة لنفتح البوابة.',
    context: 'Map guidance for chapter 2 style stages.',
    maxChars: 100,
    speakerGender: 'f',
  },
  DLG_MAP_CHAPTER_3: {
    key: 'DLG_MAP_CHAPTER_3',
    ar: 'مع كل محطة تتجدد الحياة حول {landmark} — اختر المحطة المتوهّجة وتقدّم.',
    context: 'Map guidance for chapter 3 style stages.',
    maxChars: 100,
    speakerGender: 'f',
  },
  DLG_MAP_DEFAULT: {
    key: 'DLG_MAP_DEFAULT',
    ar: 'تتبّع أضواء المسار نحو ختم «{stage}» — كل خطوة تقرّبك من الهدف.',
    context: 'Unconditional fallback map guidance.',
    maxChars: 95,
    speakerGender: 'f',
  },

  // In-lesson dynamic companion barks
  DLG_PLAY_COMEBACK: {
    key: 'DLG_PLAY_COMEBACK',
    ar: 'أحسنتَ العودة! التعلّم من المحاولة هو سرّ الأبطال الحقيقي.',
    context: 'Celebratory bark when player succeeds right after a mistake.',
    maxChars: 85,
    speakerGender: 'f',
  },
  DLG_PLAY_STREAK_HOT: {
    key: 'DLG_PLAY_STREAK_HOT',
    ar: 'سلسلة رائعة! تركيزك يضيء المسار بقوّة الآن.',
    context: 'Encouraging bark during a 3+ correct answer streak.',
    maxChars: 75,
    speakerGender: 'm',
  },
  DLG_PLAY_REMEDIATE: {
    key: 'DLG_PLAY_REMEDIATE',
    ar: 'لا بأس — لنجرّب معًا مثالًا هادئًا يوضّح الفكرة خطوة بخطوة.',
    context: 'Non-punitive encouragement on a remediation activity.',
    maxChars: 90,
    speakerGender: 'f',
  },
  DLG_PLAY_APPLY: {
    key: 'DLG_PLAY_APPLY',
    ar: 'هذه لحظة المساعدة الحقيقية! استعمل ما تعلّمته لإتمام مهمّة الحكاية.',
    context: 'Prompt framing during APPLY story climax activity.',
    maxChars: 95,
    speakerGender: 'f',
  },
  DLG_PLAY_MODEL: {
    key: 'DLG_PLAY_MODEL',
    ar: 'تأمّل هذا المثال المشروح بهدوء قبل أن تجرّب بنفسك.',
    context: 'Companion cue during MODEL worked example.',
    maxChars: 80,
    speakerGender: 'm',
  },
  DLG_PLAY_GUIDED: {
    key: 'DLG_PLAY_GUIDED',
    ar: 'نجرّب معًا هذه المرّة — والتلميح مفتوح بجانبك متى احتجت.',
    context: 'Companion cue during GUIDED activity.',
    maxChars: 85,
    speakerGender: 'f',
  },
  DLG_PLAY_TRANSFER: {
    key: 'DLG_PLAY_TRANSFER',
    ar: 'تحدٍّ في مكان جديد! جرّب الفكرة نفسها هنا وثق بملاحظتك.',
    context: 'Companion cue during TRANSFER activity.',
    maxChars: 85,
    speakerGender: 'f',
  },
  DLG_PLAY_REVIEW: {
    key: 'DLG_PLAY_REVIEW',
    ar: 'تذكّر سريع يضيء فانوس اليوم ويثبّت إتقانك!',
    context: 'Companion cue during spaced REVIEW activity.',
    maxChars: 80,
    speakerGender: 'm',
  },
  DLG_PLAY_MASTERED: {
    key: 'DLG_PLAY_MASTERED',
    ar: 'أتقنتَ هذه المهارة مسبقًا — استمتع بالمراجعة الهادئة!',
    context: 'Companion cue when replaying a mastered skill.',
    maxChars: 80,
    speakerGender: 'f',
  },
  DLG_PLAY_DEFAULT: {
    key: 'DLG_PLAY_DEFAULT',
    ar: 'خذ وقتك في الملاحظة؛ كل محاولة تقرّبك من الحلّ.',
    context: 'Unconditional fallback in-lesson companion cue.',
    maxChars: 80,
    speakerGender: 'f',
  },

  // In-lesson non-punitive consequence consolation
  DLG_CONSOLATION_COMEBACK: {
    key: 'DLG_CONSOLATION_COMEBACK',
    ar: 'بذلتَ جهدًا جميلًا وتدرّبتَ بشجاعة! يمكنك إعادة المحطة في أي وقت لإضاءة أثرها.',
    context: 'Encouraging ending when student completed training with missed application.',
    maxChars: 105,
    speakerGender: 'f',
  },
  DLG_CONSOLATION_DEFAULT: {
    key: 'DLG_CONSOLATION_DEFAULT',
    ar: 'أنهيت التدريب بنجاح! تبقى هذه المحطة مفتوحة إن أحببت تجربة مهمّتها مرة أخرى.',
    context: 'Default non-punitive training completion line.',
    maxChars: 105,
    speakerGender: 'f',
  },

  // Mowja's Room contextual dialogue
  DLG_ROOM_GOALS_DONE: {
    key: 'DLG_ROOM_GOALS_DONE',
    ar: 'أنجزتَ هدفي العناية لليوم! بيت موجة يلمع بالبهجة والذهب.',
    context: 'Room greeting when daily care goals are completed.',
    maxChars: 90,
    speakerGender: 'f',
  },
  DLG_ROOM_KITCHEN_HUNGRY: {
    key: 'DLG_ROOM_KITCHEN_HUNGRY',
    ar: 'رائحة المطبخ طيّبة! ما رأيك بوجبة خفيفة تمنحنا طاقة للمرحلة القادمة؟',
    context: 'Kitchen greeting when Mowja appreciates a meal.',
    maxChars: 95,
    speakerGender: 'f',
  },
  DLG_ROOM_KITCHEN_FULL: {
    key: 'DLG_ROOM_KITCHEN_FULL',
    ar: 'موجة شبعانة ومرتاحة اليوم! بقيت وصفات كثيرة نفتحها مع تقدّمك في الدروس.',
    context: 'Kitchen greeting when Mowja has eaten all 3 daily meals.',
    maxChars: 95,
    speakerGender: 'f',
  },
  DLG_ROOM_BATH: {
    key: 'DLG_ROOM_BATH',
    ar: 'فقاعات الساحل منعشة! اضغط على حمّام الفقاعات لتبتسم موجة.',
    context: 'Bathroom greeting in Mowja House.',
    maxChars: 85,
    speakerGender: 'f',
  },
  DLG_ROOM_BEDROOM_SLEEPY: {
    key: 'DLG_ROOM_BEDROOM_SLEEPY',
    ar: 'نجوم الوادي هادئة جدًا… قيلولة صغيرة ستجدّد نشاطنا!',
    context: 'Bedroom greeting when Mowja is sleepy.',
    maxChars: 85,
    speakerGender: 'f',
  },
  DLG_ROOM_BEDROOM: {
    key: 'DLG_ROOM_BEDROOM',
    ar: 'غرفة النوم مريحة تحت ضوء الفوانيس — متى شئت نأخذ استراحة هادئة.',
    context: 'Default bedroom greeting.',
    maxChars: 90,
    speakerGender: 'f',
  },
  DLG_ROOM_BRIDGE_LIT: {
    key: 'DLG_ROOM_BRIDGE_LIT',
    ar: 'صار في البيت ذكرى جميلة من إضاءة جسر البلّور! العب معي أو رتّب الأثاث.',
    context: 'Living room greeting referencing Crystal Bridge completion.',
    maxChars: 95,
    speakerGender: 'f',
  },
  DLG_ROOM_HAPPY: {
    key: 'DLG_ROOM_HAPPY',
    ar: 'موجة سعيدة وشبعانة ومستعدّة لسؤال سريع أو مغامرة جديدة!',
    context: 'Happy living room greeting.',
    maxChars: 85,
    speakerGender: 'f',
  },
  DLG_ROOM_DEFAULT: {
    key: 'DLG_ROOM_DEFAULT',
    ar: 'أهلًا بك في بيت موجة الدافئ! المسني لنلعب أو نطعم موجة معًا.',
    context: 'Unconditional fallback room greeting.',
    maxChars: 90,
    speakerGender: 'f',
  },
}

export function formatDialogueText(
  key: string,
  params: Readonly<Record<string, string | number>> = {},
): string {
  const entry = DIALOGUE_LOC[key]
  if (!entry) return key
  return entry.ar.replace(/\{([a-zA-Z0-9_]+)\}/g, (_, token: string) => {
    const val = params[token]
    if (val === undefined) return ''
    return typeof val === 'number' ? val.toLocaleString('ar-EG') : String(val)
  })
}
