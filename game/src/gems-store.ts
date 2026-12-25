import type { LearningState } from './engine'
import { lessonStatus } from './engine'
import type { Lesson } from './schema'
import {
  defaultCareState,
  GOLD_RATES,
  normalizeCareState,
  normalizeFoodInventory,
  normalizeRoomDecor,
  pruneGoldSources,
} from './care-store'
import type { CareState, RoomDecorState } from './care-store'
import { FOOD_CATALOG, ROOM_DECOR_CATALOG } from './food-catalog'
import type { MiniGameProgressMap } from './minigames/core/types'

export const XP_MODEL_VERSION = 2

export const XP_RATES = {
  lessonComplete: 10,
  firstDailyCorrect: 2,
  reviewCorrect: 4,
  lessonBonusNormal: 6,
  lessonBonusReview: 10,
  lessonBonusPerfect: 5,
  stageStampBonus: 15,
  dailyChest: 10,
  weeklyChest: 25,
  stageReview: 25,
  riddle: 8,
  workshop: 4,
} as const

export const FIRST_TRY_DAILY_GEM_CAP = 10
export const PERFECT_LESSON_BONUS_GEMS = 5
export const WEEKLY_CHEST_DAYS_TARGET = 5
export const WEEKLY_CHEST_REWARD_GEMS = 35

export type ShopCategory = 'skin' | 'pet' | 'boost' | 'vfx' | 'theme' | 'palette' | 'decor' | 'drawing' | 'food' | 'roomDecor'
export type ItemRarity = 'common' | 'rare' | 'epic' | 'legendary'

export type ShopItem = {
  id: string
  category: ShopCategory
  rarity: ItemRarity
  name: string
  description: string
  price: number
  gemPrice?: number
  currency?: 'gem' | 'gold'
  accent: string
  consumable?: boolean
  colors?: string[]
}

export type EquippedLoadout = {
  skin: string | null
  pet: string | null
  vfx: string
  theme: string
  palette?: string
  decor?: string | null
}

export type QuestDifficulty = 'easy' | 'medium' | 'hard'
export type QuestCadence = 'daily' | 'weekly' | 'monthly'

export type QuestMetric =
  | 'lessons'
  | 'correct'
  | 'reviews'
  | 'chests'
  | 'workshops'
  | 'noHintStreak'
  | 'perfectLessons'
  | 'domainMath'
  | 'domainAr'
  | 'domainScience'
  | 'domainEn'
  | 'domainIslam'
  | 'masteredSkills'

export type QuestDef = {
  id: string
  title: string
  target: number
  reward: number
  xpReward: number
  metric: QuestMetric
  difficulty: QuestDifficulty
  cadence?: QuestCadence
}

export type AchievementTier = 'bronze' | 'silver' | 'gold'

export type AchievementKind =
  | 'completed'
  | 'correct'
  | 'reviews'
  | 'owned'
  | 'chests'
  | 'riddles'
  | 'stageReviews'
  | 'level'
  | 'streak'
  | 'perfectLessons'
  | 'comebacks'
  | 'weeklyChests'
  | 'mastered'
  | 'domainMath'
  | 'domainAr'
  | 'domainScience'
  | 'domainEn'
  | 'domainIslam'

export type AchievementDef = {
  id: string
  title: string
  description: string
  tier: AchievementTier
  target: number
  gemReward: number
  xpReward: number
  kind: AchievementKind
}

export type DayStatRow = {
  lessons: number
  correct: number
  reviews: number
  chests: number
  workshops?: number
  noHintStreak?: number
  perfectLessons?: number
  domainMath?: number
  domainAr?: number
  domainScience?: number
  domainEn?: number
  domainIslam?: number
  masteredSkills?: number
  firstTryGems?: number
}

export type StreakMilestone = {
  days: number
  gems: number
  xp: number
  title: string
}

export const STREAK_MILESTONES: StreakMilestone[] = [
  { days: 3, gems: 10, xp: 15, title: 'شعلة ٣ أيام' },
  { days: 7, gems: 25, xp: 35, title: 'أسبوع مثابر' },
  { days: 14, gems: 50, xp: 60, title: 'أسبوعان من النور' },
  { days: 30, gems: 100, xp: 120, title: 'بطل الشهر الكامل' },
]

export type RankBadgeTier = 'seedling' | 'lantern' | 'crystal' | 'orchard' | 'star' | 'legend'

export type EconomyState = {
  xpModelVersion?: number
  maxLevelReached?: number
  gems: number
  gold?: number
  bonusXp?: number
  care?: CareState
  food?: Record<string, number>
  decor?: RoomDecorState
  goldSources?: Record<string, string[]>
  owned: string[]
  inventory?: Record<string, number>
  activeBoosts?: { xpCharges: number; streakShield: boolean }
  equipped: EquippedLoadout
  claimedQuests: Record<string, string[]>
  claimedWeeklyQuests?: Record<string, string[]>
  claimedMonthlyQuests?: Record<string, string[]>
  claimedAchievements?: string[]
  claimedLevelRewards?: number[]
  claimedStreakRewards?: number[]
  claimedWeeklyChests?: string[]
  dayStats: Record<string, DayStatRow>
  rewardedLessons?: Record<string, string[]>
  firstTryRewarded?: Record<string, string[]>
  perfectLessonsTotal?: number
  comebacksTotal?: number
  solvedRiddles?: string[]
  stageReviewsDone?: number[]
  seenCutscenes: string[]
  dialogueTags?: string[]
  miniGames?: MiniGameProgressMap
}

export const SHOP_ITEMS: ShopItem[] = [
  // Skins / Hero Accessories
  { id: 'explorer-hat', category: 'skin', rarity: 'common', name: 'قبعة المستكشف', description: 'قبعة مغامرة ذهبية تلمع فوق بطل الدرس.', price: 70, accent: '#f5b452' },
  { id: 'golden-scarf', category: 'skin', rarity: 'rare', name: 'وشاح الفانوس', description: 'وشاح دافئ منسوج بخيوط النور.', price: 180, accent: '#ffcf70' },
  { id: 'star-crown', category: 'skin', rarity: 'epic', name: 'تاج النجوم', description: 'تاج الإتقان الملكي لأبطال وادي الفوانيس.', price: 380, accent: '#ffe066' },
  { id: 'lighthouse-cape', category: 'skin', rarity: 'legendary', name: 'عباءة المنارة', description: 'عباءة الساحل الأسطورية لفرسان المعرفة.', price: 570, accent: '#72b5f7' },

  // Companion Pets
  { id: 'light-bird', category: 'pet', rarity: 'common', name: 'عصفور النور', description: 'عصفور مضيء يقفز فرحًا مع كل حل صحيح.', price: 90, accent: '#7bead6' },
  { id: 'crystal-butterfly', category: 'pet', rarity: 'rare', name: 'فراشة البلّور', description: 'فراشة ترفرف بأجنحة بلورية بجانبك.', price: 210, accent: '#8ecae6' },
  { id: 'valley-cat', category: 'pet', rarity: 'epic', name: 'قطة الوادي', description: 'صديقة لطيفة تشجّعك في كل تحدٍ.', price: 400, accent: '#ffb703' },
  { id: 'wisdom-owl', category: 'pet', rarity: 'legendary', name: 'بومة الحكمة', description: 'حارسة مكتبة الفوانيس ورفيقة المتفوّقين.', price: 540, accent: '#c77dff' },

  // Power-ups & Gameplay Boosts
  { id: 'extra-heart', category: 'boost', rarity: 'common', name: 'قلب تشجيع احتياطي', description: 'يعيد إضاءة قلوب التشجيع الثلاثة فورًا داخل المحطة ليحفظ سطوع تقدمك بلا إعادة.', price: 18, accent: '#ff5d73', consumable: true },
  { id: 'xp-boost', category: 'boost', rarity: 'rare', name: 'مضاعف الخبرة ×٢', description: 'يضاعف نقاط الخبرة (XP) في المحطات الثلاث القادمة.', price: 35, accent: '#7bead6', consumable: true },
  { id: 'streak-shield', category: 'boost', rarity: 'epic', name: 'درع السلسلة', description: 'يحمي سلسلة أيام تدريبك إذا فاتك يوم واحد.', price: 50, accent: '#ffca5e', consumable: true },

  // Celebration VFX
  { id: 'sparks-gold', category: 'vfx', rarity: 'common', name: 'نجوم ذهبية', description: 'شرارات ذهبية متألقة عند الفوز.', price: 0, accent: '#f5b452' },
  { id: 'sparks-olive', category: 'vfx', rarity: 'common', name: 'أوراق الزيتون', description: 'أوراق خضراء دافئة من بستان الوادي.', price: 95, accent: '#52b788' },
  { id: 'sparks-bubbles', category: 'vfx', rarity: 'rare', name: 'فقاعات قوس قزح', description: 'فقاعات ملونة مرحة عند الإجابة الصح.', price: 220, accent: '#72b5f7' },
  { id: 'sparks-aurora', category: 'vfx', rarity: 'epic', name: 'شلال الشفق', description: 'أضواء شفق سحرية تملأ الشاشة عند الفوز.', price: 420, accent: '#c77dff' },

  // Valley Themes
  { id: 'theme-sunset', category: 'theme', rarity: 'common', name: 'غروب الجسر', description: 'الألوان الدافئة الأصلية لوادي الفوانيس.', price: 0, accent: '#e99050' },
  { id: 'theme-starlight', category: 'theme', rarity: 'rare', name: 'ليلة النجوم', description: 'سماء ليلية هادئة بنجوم متلألئة.', price: 200, accent: '#6c8cff' },
  { id: 'theme-orchard', category: 'theme', rarity: 'rare', name: 'بستان الزيتون', description: 'أجواء خضراء مشرقة ومريحة للعين.', price: 240, accent: '#48b795' },
  { id: 'theme-royal', category: 'theme', rarity: 'legendary', name: 'قصر السحاب', description: 'سمة ملكية ذهبية وأرجوانية لأبطال الوادي.', price: 530, accent: '#b07cff' },

  // Valley Coloring Palettes (ألوان الوادي — ready for Drawing Notebook!)
  { id: 'palette-classic', category: 'palette', rarity: 'common', name: 'ألوان الفجر', description: 'علبة الألوان الأساسية للوادي في دفتر الرسوم.', price: 0, accent: '#f59e0b', colors: ['#f59e0b', '#10b981', '#3b82f6', '#ef4444', '#8b5cf6'] },
  { id: 'palette-olive-grove', category: 'palette', rarity: 'rare', name: 'ألوان الزيتون والتين', description: 'درجات البستان الفلسطيني الدافئة لتلوين المشاهد.', price: 210, accent: '#52b788', colors: ['#2d6a4f', '#52b788', '#95d5b2', '#d4a373', '#bc6c25'] },
  { id: 'palette-sea-breeze', category: 'palette', rarity: 'epic', name: 'ألوان شاطئ المنارة', description: 'تدرّجات البحر الساحلي والمرجان الذهبي.', price: 390, accent: '#06b6d4', colors: ['#0284c7', '#38bdf8', '#2dd4bf', '#fb7185', '#fde047'] },
  { id: 'palette-aurora-gold', category: 'palette', rarity: 'legendary', name: 'ألوان الشفق الملكي', description: 'لوحة ألوان أسطورية متلألئة للفنانين المبدعين.', price: 550, accent: '#c084fc', colors: ['#7c3aed', '#c084fc', '#f472b6', '#fbbf24', '#34d399'] },

  // Decorations (زينة)
  { id: 'decor-lantern-garland', category: 'decor', rarity: 'common', name: 'سلسلة فوانيس', description: 'زينة فوانيس مضيئة تزيّن ركنك في الوادي.', price: 100, accent: '#fbbf24' },
  { id: 'decor-olive-wreath', category: 'decor', rarity: 'rare', name: 'إكليل الزيتون', description: 'إكليل سلام أخضر يحيط ببطاقتك.', price: 230, accent: '#4ade80' },
  { id: 'decor-crystal-chime', category: 'decor', rarity: 'epic', name: 'أجراس البلّور', description: 'بلّورات معلّقة تعكس أضواء الجسر.', price: 410, accent: '#60a5fa' },
  { id: 'decor-golden-arch', category: 'decor', rarity: 'legendary', name: 'قوس المنارة الذهبي', description: 'أفخر زينة معمارية لأبطال وادي الفوانيس.', price: 600, accent: '#facc15' },

  // Drawing Pages (صفحات رسم — unlockable coloring pages!)
  { id: 'draw-mowja-bridge', category: 'drawing', rarity: 'common', name: 'لوحة جسر البلّور', description: 'صفحة تلوين لموجة فوق جسر البلّور المضيء.', price: 85, accent: '#38bdf8' },
  { id: 'draw-nuqta-library', category: 'drawing', rarity: 'rare', name: 'لوحة مكتبة الفوانيس', description: 'صفحة تلوين لنقطة بين الكتب والفوانيس الطائرة.', price: 220, accent: '#a78bfa' },
  { id: 'draw-addoud-garden', category: 'drawing', rarity: 'epic', name: 'لوحة بستان السحاب', description: 'صفحة تلوين لعدّود في بستان الزيتون والسحاب.', price: 400, accent: '#34d399' },
  { id: 'draw-coastal-lighthouse', category: 'drawing', rarity: 'legendary', name: 'لوحة منارة الساحل', description: 'لوحة بانورامية نادرة للثلاثي أمام منارة الساحل.', price: 590, accent: '#fbbf24' },

  // Mowja's Room Food (Gold currency — consumable)
  ...FOOD_CATALOG.map<ShopItem>(f => ({
    id: f.id,
    category: 'food',
    rarity: f.isTreat ? 'rare' : 'common',
    name: f.name,
    description: f.description,
    price: f.price,
    currency: 'gold',
    accent: f.accent,
    consumable: true,
  })),

  // Mowja's Room Decor (Gold currency — permanent room furniture)
  ...ROOM_DECOR_CATALOG.map<ShopItem>(d => ({
    id: d.id,
    category: 'roomDecor',
    rarity: d.gemPrice ? 'legendary' : d.price >= 1000 ? 'epic' : d.price >= 700 ? 'rare' : 'common',
    name: d.name,
    description: d.description,
    price: d.price,
    gemPrice: d.gemPrice,
    currency: 'gold',
    accent: d.accent,
  })),
]

/**
 * 32 Daily Quests across 3 difficulty tiers (11 easy, 11 medium, 10 hard).
 * Deterministic daily selector picks 2 easy + 2 medium + 1 hard = 5 quests/day.
 */
export const QUEST_POOL: QuestDef[] = [
  // Easy (11) — ~quarter of Hard (2–3 ◆, 4–6 XP)
  { id: 'q-e-lesson-1', title: 'أكمل محطة واحدة اليوم', target: 1, reward: 2, xpReward: 5, metric: 'lessons', difficulty: 'easy' },
  { id: 'q-e-correct-5', title: 'أجب ٦ إجابات صحيحة اليوم', target: 6, reward: 3, xpReward: 5, metric: 'correct', difficulty: 'easy' },
  { id: 'q-e-review-1', title: 'أضئ فانوس مراجعة واحد', target: 1, reward: 3, xpReward: 6, metric: 'reviews', difficulty: 'easy' },
  { id: 'q-e-chest-1', title: 'افتح صندوق الكنز اليومي', target: 1, reward: 2, xpReward: 4, metric: 'chests', difficulty: 'easy' },
  { id: 'q-e-workshop-1', title: 'أنجز تحدّيًا في الورش التفاعلية', target: 1, reward: 2, xpReward: 5, metric: 'workshops', difficulty: 'easy' },
  { id: 'q-e-nohint-3', title: 'أجب ٣ إجابات متتالية بلا تلميح', target: 3, reward: 3, xpReward: 6, metric: 'noHintStreak', difficulty: 'easy' },
  { id: 'q-e-math-3', title: 'حلّ ٣ أسئلة في الرياضيات', target: 3, reward: 3, xpReward: 5, metric: 'domainMath', difficulty: 'easy' },
  { id: 'q-e-ar-3', title: 'حلّ ٣ أسئلة في اللغة العربية', target: 3, reward: 3, xpReward: 5, metric: 'domainAr', difficulty: 'easy' },
  { id: 'q-e-sci-3', title: 'حلّ ٣ أسئلة في العلوم', target: 3, reward: 3, xpReward: 5, metric: 'domainScience', difficulty: 'easy' },
  { id: 'q-e-en-2', title: 'حلّ ٣ أسئلة في اللغة الإنجليزية', target: 3, reward: 3, xpReward: 5, metric: 'domainEn', difficulty: 'easy' },
  { id: 'q-e-islam-2', title: 'حلّ ٣ أسئلة في التربية الإسلامية', target: 3, reward: 3, xpReward: 5, metric: 'domainIslam', difficulty: 'easy' },

  // Medium (11) — ~half of Hard (5–6 ◆, 8–11 XP)
  { id: 'q-m-lesson-2', title: 'أكمل محطّتين في رحلتك اليوم', target: 2, reward: 5, xpReward: 9, metric: 'lessons', difficulty: 'medium' },
  { id: 'q-m-correct-12', title: 'اجمع ١٢ إجابة صحيحة اليوم', target: 12, reward: 5, xpReward: 9, metric: 'correct', difficulty: 'medium' },
  { id: 'q-m-correct-15', title: 'اجمع ١٥ إجابة صحيحة اليوم', target: 15, reward: 6, xpReward: 10, metric: 'correct', difficulty: 'medium' },
  { id: 'q-m-review-2', title: 'أتمّ مراجعتين متباعدتين اليوم', target: 2, reward: 6, xpReward: 10, metric: 'reviews', difficulty: 'medium' },
  { id: 'q-m-workshop-2', title: 'أنجز تحدّيين في الورش والألعاب', target: 2, reward: 5, xpReward: 9, metric: 'workshops', difficulty: 'medium' },
  { id: 'q-m-nohint-5', title: 'أجب ٥ إجابات متتالية بلا تلميح', target: 5, reward: 6, xpReward: 10, metric: 'noHintStreak', difficulty: 'medium' },
  { id: 'q-m-perfect-1', title: 'أنهِ درسًا كاملًا بلا أخطاء ولا تلميحات', target: 1, reward: 6, xpReward: 11, metric: 'perfectLessons', difficulty: 'medium' },
  { id: 'q-m-math-6', title: 'أجب ٦ أسئلة صحيحة في الرياضيات', target: 6, reward: 5, xpReward: 9, metric: 'domainMath', difficulty: 'medium' },
  { id: 'q-m-ar-6', title: 'أجب ٦ أسئلة صحيحة في اللغة العربية', target: 6, reward: 5, xpReward: 9, metric: 'domainAr', difficulty: 'medium' },
  { id: 'q-m-sci-5', title: 'أجب ٦ أسئلة صحيحة في العلوم', target: 6, reward: 5, xpReward: 9, metric: 'domainScience', difficulty: 'medium' },
  { id: 'q-m-master-1', title: 'أتقن مهارة واحدة بشكل كامل', target: 1, reward: 6, xpReward: 11, metric: 'masteredSkills', difficulty: 'medium' },

  // Hard (10) — genuinely challenging (9–12 ◆, 14–18 XP)
  { id: 'q-h-lesson-3', title: 'أكمل ٣ محطات كاملة اليوم', target: 3, reward: 10, xpReward: 15, metric: 'lessons', difficulty: 'hard' },
  { id: 'q-h-correct-20', title: 'اجمع ٢٥ إجابة صحيحة في يوم واحد', target: 25, reward: 10, xpReward: 16, metric: 'correct', difficulty: 'hard' },
  { id: 'q-h-correct-25', title: 'اجمع ٣٠ إجابة صحيحة في يوم واحد', target: 30, reward: 12, xpReward: 18, metric: 'correct', difficulty: 'hard' },
  { id: 'q-h-review-3', title: 'أنجز ٣ مراجعات متباعدة اليوم', target: 3, reward: 10, xpReward: 15, metric: 'reviews', difficulty: 'hard' },
  { id: 'q-h-workshop-3', title: 'أنجز ٤ تحديات في الورش التفاعلية', target: 4, reward: 9, xpReward: 14, metric: 'workshops', difficulty: 'hard' },
  { id: 'q-h-nohint-8', title: 'أجب ٨ إجابات متتالية بلا تلميح', target: 8, reward: 11, xpReward: 16, metric: 'noHintStreak', difficulty: 'hard' },
  { id: 'q-h-perfect-2', title: 'احصل على ختمَين ذهبيّين (درسان بلا أخطاء)', target: 2, reward: 12, xpReward: 18, metric: 'perfectLessons', difficulty: 'hard' },
  { id: 'q-h-math-10', title: 'أجب ١٢ سؤالًا صحيحًا في الرياضيات', target: 12, reward: 10, xpReward: 15, metric: 'domainMath', difficulty: 'hard' },
  { id: 'q-h-ar-10', title: 'أجب ١٢ سؤالًا صحيحًا في اللغة العربية', target: 12, reward: 10, xpReward: 15, metric: 'domainAr', difficulty: 'hard' },
  { id: 'q-h-master-2', title: 'أتقن مهارتين جديدتين اليوم', target: 2, reward: 12, xpReward: 18, metric: 'masteredSkills', difficulty: 'hard' },
]

export const WEEKLY_QUESTS: QuestDef[] = [
  { id: 'wq-lessons-8', title: 'أكمل ١٠ محطات خلال هذا الأسبوع', target: 10, reward: 14, xpReward: 22, metric: 'lessons', difficulty: 'medium', cadence: 'weekly' },
  { id: 'wq-correct-60', title: 'اجمع ٨٠ إجابة صحيحة هذا الأسبوع', target: 80, reward: 15, xpReward: 25, metric: 'correct', difficulty: 'medium', cadence: 'weekly' },
  { id: 'wq-reviews-6', title: 'أتمّ ٨ مراجعات متباعدة هذا الأسبوع', target: 8, reward: 16, xpReward: 25, metric: 'reviews', difficulty: 'hard', cadence: 'weekly' },
  { id: 'wq-perfect-3', title: 'حقق ٤ دروس مثالية بلا أخطاء هذا الأسبوع', target: 4, reward: 18, xpReward: 28, metric: 'perfectLessons', difficulty: 'hard', cadence: 'weekly' },
]

export const MONTHLY_CHALLENGES: QuestDef[] = [
  { id: 'mq-lessons-25', title: 'تحدّي الشهر: أكمل ٣٠ محطة خلال الشهر', target: 30, reward: 28, xpReward: 50, metric: 'lessons', difficulty: 'hard', cadence: 'monthly' },
  { id: 'mq-correct-200', title: 'تحدّي الشهر: اجمع ٢٥٠ إجابة صحيحة خلال الشهر', target: 250, reward: 32, xpReward: 60, metric: 'correct', difficulty: 'hard', cadence: 'monthly' },
]

export const ACHIEVEMENTS: AchievementDef[] = [
  // Original 10 (IDs preserved for backward compatibility)
  { id: 'ach-first-step', title: 'الخطوة الأولى', description: 'أكمل أول محطة في وادي الفوانيس.', tier: 'bronze', target: 1, gemReward: 12, xpReward: 20, kind: 'completed' },
  { id: 'ach-stage-hero', title: 'فاتح المرحلة', description: 'أكمل ٥ محطات كاملة (مرحلة كاملة).', tier: 'silver', target: 5, gemReward: 25, xpReward: 40, kind: 'completed' },
  { id: 'ach-valley-explorer', title: 'مستكشف الوادي', description: 'أكمل ١٥ محطة عبر مراحل التعلّم.', tier: 'gold', target: 15, gemReward: 50, xpReward: 80, kind: 'completed' },
  { id: 'ach-sharp-mind', title: 'عقل متّقد', description: 'اجمع ٢٥ إجابة صحيحة في رحلتك.', tier: 'bronze', target: 25, gemReward: 16, xpReward: 25, kind: 'correct' },
  { id: 'ach-master-scholar', title: 'نجم الإجابات', description: 'اجمع ١٠٠ إجابة صحيحة في رحلتك.', tier: 'gold', target: 100, gemReward: 45, xpReward: 75, kind: 'correct' },
  { id: 'ach-lantern-keeper', title: 'حارس الفوانيس', description: 'أنجز ٥ أنشطة مراجعة متباعدة.', tier: 'silver', target: 5, gemReward: 20, xpReward: 35, kind: 'reviews' },
  { id: 'ach-stage-reviewer', title: 'بطل المراجعة الشاملة', description: 'أتمّ جولة مراجعة شاملة لمرحلة كاملة.', tier: 'silver', target: 1, gemReward: 28, xpReward: 45, kind: 'stageReviews' },
  { id: 'ach-riddle-solver', title: 'فارس الألغاز', description: 'حلّ لغز الفانوس اليومي ٣ مرات.', tier: 'bronze', target: 3, gemReward: 16, xpReward: 25, kind: 'riddles' },
  { id: 'ach-collector', title: 'جامع الكنوز', description: 'امتلك ٥ مقتنيات مميّزة من متجر تِكّة.', tier: 'silver', target: 5, gemReward: 24, xpReward: 35, kind: 'owned' },
  { id: 'ach-level-5', title: 'نجم المنارة', description: 'بلُغ المستوى ٥ بنقاط الخبرة (XP).', tier: 'silver', target: 5, gemReward: 35, xpReward: 55, kind: 'level' },

  // 26 New Achievements (Phase 1 Expansion)
  // Completion & Correct Milestones
  { id: 'ach-grand-voyager', title: 'رحّالة الوادي الأعظم', description: 'أكمل ٣٥ محطة في وادي الفوانيس.', tier: 'gold', target: 35, gemReward: 80, xpReward: 120, kind: 'completed' },
  { id: 'ach-answer-legend', title: 'موسوعة الإجابات', description: 'اجمع ٣٠٠ إجابة صحيحة في رحلتك.', tier: 'gold', target: 300, gemReward: 75, xpReward: 110, kind: 'correct' },

  // Streaks
  { id: 'ach-streak-3', title: 'مواظبة ٣ أيام', description: 'تدرّب ٣ أيام متتالية دون انقطاع.', tier: 'bronze', target: 3, gemReward: 15, xpReward: 25, kind: 'streak' },
  { id: 'ach-streak-7', title: 'شعلة الأسبوع', description: 'حافظ على سلسلة تعلّم ٧ أيام متتالية.', tier: 'silver', target: 7, gemReward: 30, xpReward: 50, kind: 'streak' },
  { id: 'ach-streak-14', title: 'إصرار أسبوعين', description: 'حافظ على سلسلة تعلّم ١٤ يومًا متتاليًا.', tier: 'gold', target: 14, gemReward: 55, xpReward: 90, kind: 'streak' },
  { id: 'ach-streak-30', title: 'بطل الشهر الذهبي', description: 'حافظ على سلسلة تعلّم ٣٠ يومًا متتاليًا.', tier: 'gold', target: 30, gemReward: 100, xpReward: 160, kind: 'streak' },

  // Perfect Lessons (Golden Seal)
  { id: 'ach-perfect-1', title: 'الختم الذهبي الأول', description: 'أنهِ درسًا كاملًا بلا أخطاء ولا تلميحات.', tier: 'bronze', target: 1, gemReward: 15, xpReward: 25, kind: 'perfectLessons' },
  { id: 'ach-perfect-5', title: 'إتقان نقيّ', description: 'احصل على ٥ أختام ذهبية لدروس بلا أخطاء.', tier: 'silver', target: 5, gemReward: 35, xpReward: 55, kind: 'perfectLessons' },
  { id: 'ach-perfect-15', title: 'تاج الدقّة', description: 'احصل على ١٥ ختمًا ذهبيًا لدروس مثالية.', tier: 'gold', target: 15, gemReward: 75, xpReward: 115, kind: 'perfectLessons' },

  // Perseverance after mistakes (growth mindset!)
  { id: 'ach-comeback-3', title: 'لا أستسلم أبدًا', description: 'أجب صحيحًا بعد محاولة خاطئة ٣ مرات.', tier: 'bronze', target: 3, gemReward: 15, xpReward: 25, kind: 'comebacks' },
  { id: 'ach-comeback-15', title: 'قوّة المحاولة', description: 'تعلّم من الخطأ وأجب صحيحًا ١٥ مرة.', tier: 'silver', target: 15, gemReward: 32, xpReward: 50, kind: 'comebacks' },

  // Spaced Reviews & Stage Reviews
  { id: 'ach-review-15', title: 'ذاكرة البلّور', description: 'أنجز ١٥ نشاط مراجعة متباعدة بنجاح.', tier: 'silver', target: 15, gemReward: 35, xpReward: 55, kind: 'reviews' },
  { id: 'ach-review-40', title: 'حافظ المعرفة', description: 'أنجز ٤٠ نشاط مراجعة متباعدة بنجاح.', tier: 'gold', target: 40, gemReward: 70, xpReward: 105, kind: 'reviews' },
  { id: 'ach-stage-rev-3', title: 'حارس المراحل', description: 'أتمّ ٣ جولات مراجعة شاملة لمراحل الوادي.', tier: 'gold', target: 3, gemReward: 55, xpReward: 85, kind: 'stageReviews' },

  // Skill Mastery
  { id: 'ach-mastered-3', title: 'جذور راسخة', description: 'أتقن ٣ مهارات بشكل مستقل عبر أيام مختلفة.', tier: 'bronze', target: 3, gemReward: 20, xpReward: 35, kind: 'mastered' },
  { id: 'ach-mastered-10', title: 'عالم صغير', description: 'أتقن ١٠ مهارات بشكل كامل في وادي الفوانيس.', tier: 'silver', target: 10, gemReward: 45, xpReward: 75, kind: 'mastered' },
  { id: 'ach-mastered-25', title: 'حكيم الوادي', description: 'أتقن ٢٥ مهارة عبر جميع مجالات التعلّم.', tier: 'gold', target: 25, gemReward: 90, xpReward: 140, kind: 'mastered' },

  // Subject Mastery (5 Domains)
  { id: 'ach-math-hero', title: 'فارس الرياضيات', description: 'اجمع ٣٠ إجابة صحيحة في الرياضيات.', tier: 'silver', target: 30, gemReward: 30, xpReward: 45, kind: 'domainMath' },
  { id: 'ach-ar-hero', title: 'أديب الحروف', description: 'اجمع ٣٠ إجابة صحيحة في اللغة العربية.', tier: 'silver', target: 30, gemReward: 30, xpReward: 45, kind: 'domainAr' },
  { id: 'ach-sci-hero', title: 'مكتشف العلوم', description: 'اجمع ٢٠ إجابة صحيحة في العلوم.', tier: 'silver', target: 20, gemReward: 28, xpReward: 45, kind: 'domainScience' },
  { id: 'ach-en-hero', title: 'رحّالة الكلمات', description: 'اجمع ١٥ إجابة صحيحة في اللغة الإنجليزية.', tier: 'bronze', target: 15, gemReward: 22, xpReward: 35, kind: 'domainEn' },
  { id: 'ach-islam-hero', title: 'نور القيم', description: 'اجمع ١٥ إجابة صحيحة في التربية الإسلامية.', tier: 'bronze', target: 15, gemReward: 22, xpReward: 35, kind: 'domainIslam' },

  // Collecting, Weekly Chests & High Levels
  { id: 'ach-collector-12', title: 'خزانة الكنوز', description: 'امتلك ١٢ مقتنًى من متجر وادي الفوانيس.', tier: 'gold', target: 12, gemReward: 55, xpReward: 80, kind: 'owned' },
  { id: 'ach-weekly-chest-2', title: 'صندوق الأسبوع الذهبي', description: 'افتح صندوق الأسبوع (٥ من ٧ أيام) مرتين.', tier: 'silver', target: 2, gemReward: 35, xpReward: 55, kind: 'weeklyChests' },
  { id: 'ach-level-15', title: 'قائد الفوانيس', description: 'بلُغ المستوى ١٥ بنقاط الخبرة (XP).', tier: 'gold', target: 15, gemReward: 70, xpReward: 110, kind: 'level' },
  { id: 'ach-level-30', title: 'أسطورة تِكّة الخالدة', description: 'بلُغ المستوى ٣٠ — أعلى رتبة في وادي الفوانيس.', tier: 'gold', target: 30, gemReward: 120, xpReward: 200, kind: 'level' },
]

export const RANK_TITLES: readonly string[] = [
  // Tier 1: Seedling (1–5)
  'برعم الوادي',
  'مستكشف مبتدئ',
  'صديق موجة',
  'حامل البوصلة',
  'عابر الجسر',
  // Tier 2: Lantern (6–10)
  'صديق الفوانيس',
  'مضيء الدرب',
  'رفيق نقطة',
  'جامع الشرارات',
  'حارس الفانوس',
  // Tier 3: Crystal (11–15)
  'باحث البلّور',
  'مهندس الأرقام',
  'رفيق عدّود',
  'نجم المكتبة',
  'فارس البلّور',
  // Tier 4: Orchard (16–20)
  'راعي البستان',
  'فارس الزيتون',
  'مكتشف السحاب',
  'حكيم الحكايات',
  'حامي البستان',
  // Tier 5: Star (21–25)
  'رحّالة النجوم',
  'نجم الساحل',
  'مرشد الأبطال',
  'سفير المعرفة',
  'قائد السحاب',
  // Tier 6: Legend (26–30)
  'حارس المنارة',
  'حكيم الوادي',
  'بطل الفجر',
  'شعلة الإتقان',
  'أسطورة تِكّة',
]

export const RANK_TIER_LABELS: Record<RankBadgeTier, string> = {
  seedling: 'وسام البراعم',
  lantern: 'وسام الفوانيس',
  crystal: 'وسام البلّور',
  orchard: 'وسام البستان',
  star: 'وسام النجوم',
  legend: 'وسام الأسطورة',
}

export function badgeTierForLevel(level: number): RankBadgeTier {
  if (level <= 5) return 'seedling'
  if (level <= 10) return 'lantern'
  if (level <= 15) return 'crystal'
  if (level <= 20) return 'orchard'
  if (level <= 25) return 'star'
  return 'legend'
}

export function defaultEconomy(): EconomyState {
  return {
    xpModelVersion: XP_MODEL_VERSION,
    maxLevelReached: 1,
    gems: 20,
    gold: 30,
    bonusXp: 0,
    care: defaultCareState(),
    food: { 'food-taboon': 1, 'food-lettuce': 1 },
    decor: { owned: [], placed: [] },
    goldSources: {},
    owned: ['sparks-gold', 'theme-sunset', 'palette-classic'],
    inventory: { 'extra-heart': 1 },
    activeBoosts: { xpCharges: 0, streakShield: false },
    equipped: {
      skin: null,
      pet: null,
      vfx: 'sparks-gold',
      theme: 'theme-sunset',
      palette: 'palette-classic',
      decor: null,
    },
    claimedQuests: {},
    claimedWeeklyQuests: {},
    claimedMonthlyQuests: {},
    claimedAchievements: [],
    claimedLevelRewards: [],
    claimedStreakRewards: [],
    claimedWeeklyChests: [],
    dayStats: {},
    rewardedLessons: {},
    firstTryRewarded: {},
    perfectLessonsTotal: 0,
    comebacksTotal: 0,
    solvedRiddles: [],
    stageReviewsDone: [],
    seenCutscenes: [],
    dialogueTags: [],
  }
}

export function isEconomyState(x: unknown): x is EconomyState {
  if (!x || typeof x !== 'object' || Array.isArray(x)) return false
  const e = x as Record<string, unknown>
  if (typeof e.gems !== 'number' || !Number.isFinite(e.gems) || e.gems < 0 || e.gems > 1_000_000) return false
  if (e.gold !== undefined && (typeof e.gold !== 'number' || !Number.isFinite(e.gold) || e.gold < 0 || e.gold > 10_000_000)) return false
  if (!Array.isArray(e.owned) || e.owned.some(v => typeof v !== 'string')) return false
  if (!e.equipped || typeof e.equipped !== 'object' || Array.isArray(e.equipped)) return false
  return true
}

function keyFor(profileId: string) {
  return `takka:economy:v1:${profileId}`
}

function numArray(v: unknown): number[] {
  return Array.isArray(v) ? Array.from(new Set(v.filter((x): x is number => typeof x === 'number' && Number.isFinite(x)))) : []
}

function strArray(v: unknown): string[] {
  return Array.isArray(v) ? Array.from(new Set(v.filter((x): x is string => typeof x === 'string'))) : []
}

function recordOfStrArrays(v: unknown, maxDays?: number): Record<string, string[]> {
  if (!v || typeof v !== 'object' || Array.isArray(v)) return {}
  let entries = Object.entries(v as Record<string, unknown>).filter(([, val]) => Array.isArray(val))
  if (maxDays && entries.length > maxDays) {
    entries = entries.sort(([a], [b]) => b.localeCompare(a)).slice(0, maxDays)
  }
  const out: Record<string, string[]> = {}
  for (const [k, val] of entries) {
    out[k] = strArray(val)
  }
  return out
}

function pruneDayStats(raw: unknown, maxDays = 95): Record<string, DayStatRow> {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return {}
  let entries = Object.entries(raw as Record<string, DayStatRow>)
  if (entries.length > maxDays) {
    entries = entries.sort(([a], [b]) => b.localeCompare(a)).slice(0, maxDays)
  }
  return Object.fromEntries(entries)
}

export function normalizeEconomy(raw?: Partial<EconomyState> | null): EconomyState {
  const base = defaultEconomy()
  if (!raw) return base
  const xpModelVersion =
    typeof raw.xpModelVersion === 'number' && Number.isFinite(raw.xpModelVersion) && raw.xpModelVersion >= 1
      ? Math.floor(raw.xpModelVersion)
      : 1 // Legacy saves without xpModelVersion are explicitly v1 so migrateEconomy upgrades them safely
  return {
    xpModelVersion,
    maxLevelReached:
      typeof raw.maxLevelReached === 'number' && Number.isFinite(raw.maxLevelReached) && raw.maxLevelReached >= 1
        ? Math.floor(raw.maxLevelReached)
        : 1,
    gems: typeof raw.gems === 'number' && Number.isFinite(raw.gems) && raw.gems >= 0 ? raw.gems : base.gems,
    gold: typeof raw.gold === 'number' && Number.isFinite(raw.gold) && raw.gold >= 0 ? Math.floor(raw.gold) : (base.gold ?? 30),
    bonusXp: typeof raw.bonusXp === 'number' && Number.isFinite(raw.bonusXp) && raw.bonusXp >= 0 ? raw.bonusXp : 0,
    care: normalizeCareState(raw.care),
    food: normalizeFoodInventory(raw.food),
    decor: normalizeRoomDecor(raw.decor),
    goldSources: pruneGoldSources(raw.goldSources),
    owned: Array.isArray(raw.owned) ? Array.from(new Set([...base.owned, ...raw.owned])) : base.owned,
    inventory: raw.inventory && typeof raw.inventory === 'object' ? { ...raw.inventory } : { 'extra-heart': 1 },
    activeBoosts: {
      xpCharges: raw.activeBoosts?.xpCharges ?? 0,
      streakShield: Boolean(raw.activeBoosts?.streakShield),
    },
    equipped: { ...base.equipped, ...(raw.equipped ?? {}) },
    claimedQuests: recordOfStrArrays(raw.claimedQuests, 14),
    claimedWeeklyQuests: recordOfStrArrays(raw.claimedWeeklyQuests),
    claimedMonthlyQuests: recordOfStrArrays(raw.claimedMonthlyQuests),
    claimedAchievements: strArray(raw.claimedAchievements),
    claimedLevelRewards: numArray(raw.claimedLevelRewards),
    claimedStreakRewards: numArray(raw.claimedStreakRewards),
    claimedWeeklyChests: strArray(raw.claimedWeeklyChests),
    dayStats: pruneDayStats(raw.dayStats, 95),
    rewardedLessons: recordOfStrArrays(raw.rewardedLessons, 14),
    firstTryRewarded: recordOfStrArrays(raw.firstTryRewarded, 14),
    perfectLessonsTotal:
      typeof raw.perfectLessonsTotal === 'number' && Number.isFinite(raw.perfectLessonsTotal) && raw.perfectLessonsTotal >= 0
        ? Math.floor(raw.perfectLessonsTotal)
        : 0,
    comebacksTotal:
      typeof raw.comebacksTotal === 'number' && Number.isFinite(raw.comebacksTotal) && raw.comebacksTotal >= 0
        ? Math.floor(raw.comebacksTotal)
        : 0,
    solvedRiddles: strArray(raw.solvedRiddles),
    stageReviewsDone: numArray(raw.stageReviewsDone),
    seenCutscenes: strArray(raw.seenCutscenes),
    dialogueTags: strArray(raw.dialogueTags).slice(0, 48),
    miniGames: raw.miniGames && typeof raw.miniGames === 'object' && !Array.isArray(raw.miniGames) ? raw.miniGames : undefined,
  }
}

/** Legacy v1 XP curve (used only once during v1 -> v2 migration so children never lose a level). */
export function computeLegacyV1Xp(learning: LearningState, economy: EconomyState): number {
  const completedXp = Object.keys(learning.completed).length * 40
  const seenDailyQuestion = new Set<string>()
  let attemptXp = 0
  for (const att of learning.attempts) {
    if (!att.correct) continue
    const uniq = `${att.day}:${att.lessonId}:${att.activityId}`
    if (seenDailyQuestion.has(uniq)) continue
    seenDailyQuestion.add(uniq)
    attemptXp += att.mode === 'review' ? 15 : 10
  }
  return completedXp + attemptXp + (economy.bonusXp ?? 0)
}

export function legacyV1LevelFromXp(xp: number): number {
  let level = 1
  let threshold = 100
  let consumed = 0
  while (xp >= consumed + threshold) {
    consumed += threshold
    level++
    threshold = 100 + (level - 1) * 50
  }
  return level
}

/**
 * Slower Phase-1 XP curve: roundTo5(150 * level^1.35)
 * Targets ~5–8 levels in the first month for a consistent child.
 */
export function xpThresholdForLevel(level: number): number {
  const safeLevel = Math.max(1, Math.floor(level))
  return Math.round((150 * Math.pow(safeLevel, 1.35)) / 5) * 5
}

export function cumulativeXpForLevel(targetLevel: number): number {
  let sum = 0
  for (let l = 1; l < Math.max(1, Math.floor(targetLevel)); l++) {
    sum += xpThresholdForLevel(l)
  }
  return sum
}

/**
 * Phase-1 XP calculation:
 * - Completed lessons: +18 XP each
 * - Unique (day + lessonId + activityId) correct answers: +3 XP (+5 XP if review)
 *   so repeating the exact same question on the same day NEVER farms XP.
 * - Plus economy.bonusXp from quests, achievements, chests, reviews, workshops.
 * - Mistakes and spending gems NEVER decrease XP.
 */
export function computeTotalXp(learning: LearningState, economy: EconomyState): number {
  const completedXp = Object.keys(learning.completed).length * XP_RATES.lessonComplete
  const seenDailyQuestion = new Set<string>()
  let attemptXp = 0
  for (const att of learning.attempts) {
    if (!att.correct) continue
    const uniq = `${att.day}:${att.lessonId}:${att.activityId}`
    if (seenDailyQuestion.has(uniq)) continue
    seenDailyQuestion.add(uniq)
    attemptXp += att.mode === 'review' ? XP_RATES.reviewCorrect : XP_RATES.firstDailyCorrect
  }
  return completedXp + attemptXp + Math.max(0, economy.bonusXp ?? 0)
}

export function levelFromXp(xp: number, minLevelFloor = 1) {
  const safeXp = Math.max(0, Math.floor(xp))
  let level = 1
  let threshold = xpThresholdForLevel(1)
  let consumed = 0
  while (safeXp >= consumed + threshold) {
    consumed += threshold
    level++
    threshold = xpThresholdForLevel(level)
  }
  const effectiveLevel = Math.max(level, Math.max(1, Math.floor(minLevelFloor)))
  const effectiveConsumed = effectiveLevel === level ? consumed : cumulativeXpForLevel(effectiveLevel)
  const effectiveThreshold = xpThresholdForLevel(effectiveLevel)
  const currentXp = Math.max(0, safeXp - effectiveConsumed)
  const progressPct = Math.min(100, Math.round((currentXp / effectiveThreshold) * 100))
  const title = RANK_TITLES[Math.min(RANK_TITLES.length - 1, effectiveLevel - 1)]
  const badgeTier = badgeTierForLevel(effectiveLevel)
  return {
    level: effectiveLevel,
    title,
    badgeTier,
    badgeTierLabel: RANK_TIER_LABELS[badgeTier],
    totalXp: safeXp,
    currentXp,
    nextLevelXp: effectiveThreshold,
    progressPct,
  }
}

/**
 * Idempotent v1 -> v2 migration:
 * Guarantees an existing child NEVER drops a level when upgrading to the slower v2 curve,
 * and bridges bonusXp so their progress bar continues moving forward smoothly on their next answer.
 */
export function migrateEconomy(raw: EconomyState, learning?: LearningState): EconomyState {
  const normalized = normalizeEconomy(raw)
  const version = normalized.xpModelVersion ?? 1
  if (version >= XP_MODEL_VERSION) {
    if (!learning) return normalized
    const curLevel = levelFromXp(computeTotalXp(learning, normalized), normalized.maxLevelReached ?? 1).level
    if (curLevel > (normalized.maxLevelReached ?? 1)) {
      return { ...normalized, maxLevelReached: curLevel }
    }
    return normalized
  }

  let preservedLevel = normalized.maxLevelReached ?? 1
  let nextBonusXp = normalized.bonusXp ?? 0

  if (learning) {
    const oldXp = computeLegacyV1Xp(learning, normalized)
    const oldLevel = legacyV1LevelFromXp(oldXp)
    const newXp = computeTotalXp(learning, normalized)
    const newLevel = levelFromXp(newXp, preservedLevel).level
    preservedLevel = Math.max(preservedLevel, oldLevel, newLevel)
    const minXpForPreserved = cumulativeXpForLevel(preservedLevel)
    if (newXp < minXpForPreserved) {
      nextBonusXp += minXpForPreserved - newXp
    }
  }

  return {
    ...normalized,
    xpModelVersion: XP_MODEL_VERSION,
    maxLevelReached: preservedLevel,
    bonusXp: nextBonusXp,
  }
}

export function loadEconomy(profileId: string, embedded?: EconomyState, learning?: LearningState): EconomyState {
  let state: EconomyState
  if (embedded) {
    state = normalizeEconomy(embedded)
  } else {
    try {
      const raw = localStorage.getItem(keyFor(profileId))
      state = raw ? normalizeEconomy(JSON.parse(raw) as Partial<EconomyState>) : defaultEconomy()
    } catch {
      state = defaultEconomy()
    }
  }
  return migrateEconomy(state, learning)
}

export function saveEconomy(profileId: string, state: EconomyState): EconomyState {
  try {
    localStorage.setItem(keyFor(profileId), JSON.stringify(state))
  } catch {
    // ignore storage quota errors gracefully
  }
  return state
}

/** ISO week key (YYYY-Www) for deterministic weekly quests & weekly chest tracking. */
export function isoWeekKey(day: string): string {
  const d = new Date(`${day}T00:00:00Z`)
  if (Number.isNaN(d.getTime())) return day.slice(0, 7)
  const dayNum = d.getUTCDay() || 7
  d.setUTCDate(d.getUTCDate() + 4 - dayNum)
  const yearStart = new Date(Date.UTC(d.getUTCFullYear(), 0, 1))
  const weekNo = Math.ceil((((d.getTime() - yearStart.getTime()) / 86400000) + 1) / 7)
  return `${d.getUTCFullYear()}-W${String(weekNo).padStart(2, '0')}`
}

export function monthKey(day: string): string {
  return day.slice(0, 7)
}

function addDaysUtc(day: string, delta: number): string {
  const d = new Date(`${day}T00:00:00Z`)
  d.setUTCDate(d.getUTCDate() + delta)
  return d.toISOString().slice(0, 10)
}

/**
 * Computes consecutive active practice days ending today (or yesterday).
 * When `hasStreakShield` is true, allows bridging at most 1 missed day cleanly.
 */
export function computeStreakDays(learning: LearningState, today: string, hasStreakShield = false): number {
  const days = new Set(learning.attempts.map(a => a.day))
  let shieldLeft = hasStreakShield ? 1 : 0
  let cursor = days.has(today) ? today : addDaysUtc(today, -1)
  if (!days.has(cursor) && shieldLeft > 0) {
    const prev = addDaysUtc(cursor, -1)
    if (days.has(prev)) {
      shieldLeft--
      cursor = prev
    }
  }
  let count = 0
  while (true) {
    if (days.has(cursor)) {
      count++
      cursor = addDaysUtc(cursor, -1)
      continue
    }
    if (shieldLeft > 0 && count > 0) {
      const prev = addDaysUtc(cursor, -1)
      if (days.has(prev)) {
        shieldLeft--
        cursor = prev
        continue
      }
    }
    break
  }
  return count
}

/** Consumes an active streakShield when a child returns after skipping exactly 1 day. */
export function consumeStreakShieldIfNeeded(economy: EconomyState, learning: LearningState, today: string): EconomyState {
  if (!economy.activeBoosts?.streakShield) return economy
  const days = new Set(learning.attempts.map(a => a.day))
  const yesterday = addDaysUtc(today, -1)
  const twoDaysAgo = addDaysUtc(today, -2)
  if (!days.has(yesterday) && days.has(twoDaysAgo)) {
    return {
      ...economy,
      activeBoosts: {
        xpCharges: economy.activeBoosts.xpCharges ?? 0,
        streakShield: false,
      },
    }
  }
  return economy
}

/** Counts distinct active days in the same ISO week as `day`. */
export function activeDaysInWeek(learning: LearningState, day: string): number {
  const wk = isoWeekKey(day)
  const days = new Set<string>()
  for (const att of learning.attempts) {
    if (isoWeekKey(att.day) === wk) days.add(att.day)
  }
  return days.size
}

/** Sums a DayStatRow metric across all days matching a period predicate (week or month). */
export function aggregateMetricForPeriod(
  economy: EconomyState,
  metric: QuestMetric,
  predicate: (dayKey: string) => boolean,
): number {
  let sum = 0
  for (const [d, row] of Object.entries(economy.dayStats)) {
    if (!predicate(d)) continue
    sum += row[metric] ?? 0
  }
  return sum
}

/** Returns levels (>= 2) whose one-time level-up gem reward (level * 5) has not yet been claimed. */
export function claimableLevels(currentLevel: number, economy: EconomyState): number[] {
  const claimed = new Set(economy.claimedLevelRewards ?? [])
  const out: number[] = []
  for (let l = 2; l <= currentLevel; l++) {
    if (!claimed.has(l)) out.push(l)
  }
  return out
}

export function levelRewardGems(level: number): number {
  return Math.max(0, Math.floor(level) * 5)
}

function parallelGoldForGems(gems: number): number {
  return Math.max(0, Math.round(gems * GOLD_RATES.gemRewardMultiplier))
}

export function claimLevelReward(economy: EconomyState, level: number, currentLevel: number): { next: EconomyState; gems: number; gold: number } {
  const claimed = economy.claimedLevelRewards ?? []
  if (level < 2 || level > currentLevel || claimed.includes(level)) {
    return { next: economy, gems: 0, gold: 0 }
  }
  const gems = levelRewardGems(level)
  const gold = parallelGoldForGems(gems)
  return {
    gems,
    gold,
    next: {
      ...economy,
      gems: economy.gems + gems,
      gold: Math.max(0, economy.gold ?? 0) + gold,
      claimedLevelRewards: [...claimed, level],
    },
  }
}

export function claimStreakReward(economy: EconomyState, milestoneDays: number, currentStreak: number): { next: EconomyState; gems: number; xp: number; gold: number } {
  const milestone = STREAK_MILESTONES.find(m => m.days === milestoneDays)
  const claimed = economy.claimedStreakRewards ?? []
  if (!milestone || currentStreak < milestone.days || claimed.includes(milestone.days)) {
    return { next: economy, gems: 0, xp: 0, gold: 0 }
  }
  const gold = parallelGoldForGems(milestone.gems)
  return {
    gems: milestone.gems,
    xp: milestone.xp,
    gold,
    next: {
      ...economy,
      gems: economy.gems + milestone.gems,
      gold: Math.max(0, economy.gold ?? 0) + gold,
      bonusXp: (economy.bonusXp ?? 0) + milestone.xp,
      claimedStreakRewards: [...claimed, milestone.days],
    },
  }
}

export function claimWeeklyChest(
  economy: EconomyState,
  learning: LearningState,
  day: string,
): { next: EconomyState; gems: number; xp: number; gold: number; week: string } {
  const week = isoWeekKey(day)
  const claimed = economy.claimedWeeklyChests ?? []
  const daysActive = activeDaysInWeek(learning, day)
  if (daysActive < WEEKLY_CHEST_DAYS_TARGET || claimed.includes(week)) {
    return { next: economy, gems: 0, xp: 0, gold: 0, week }
  }
  const gold = parallelGoldForGems(WEEKLY_CHEST_REWARD_GEMS)
  return {
    week,
    gems: WEEKLY_CHEST_REWARD_GEMS,
    xp: XP_RATES.weeklyChest,
    gold,
    next: {
      ...economy,
      gems: economy.gems + WEEKLY_CHEST_REWARD_GEMS,
      gold: Math.max(0, economy.gold ?? 0) + gold,
      bonusXp: (economy.bonusXp ?? 0) + XP_RATES.weeklyChest,
      claimedWeeklyChests: [...claimed, week],
    },
  }
}

/**
 * Awards +1 gem for a first-try correct answer, capped at 10 gems/day,
 * with per-(day + lessonId + activityId) anti-repeat protection.
 */
export function rewardFirstTryCorrect(
  state: EconomyState,
  day: string,
  activityKey: string,
): { next: EconomyState; awarded: number } {
  const curRow = state.dayStats[day] ?? { lessons: 0, correct: 0, reviews: 0, chests: 0, workshops: 0 }
  const earnedToday = curRow.firstTryGems ?? 0
  const rewardedKeys = state.firstTryRewarded?.[day] ?? []
  if (earnedToday >= FIRST_TRY_DAILY_GEM_CAP || rewardedKeys.includes(activityKey)) {
    return { next: state, awarded: 0 }
  }
  return {
    awarded: 1,
    next: {
      ...state,
      gems: state.gems + 1,
      dayStats: {
        ...state.dayStats,
        [day]: { ...curRow, firstTryGems: earnedToday + 1 },
      },
      firstTryRewarded: {
        ...(state.firstTryRewarded ?? {}),
        [day]: [...rewardedKeys, activityKey],
      },
    },
  }
}

export function domainToQuestMetric(domain: Lesson['domain']): QuestMetric {
  switch (domain) {
    case 'math': return 'domainMath'
    case 'ar': return 'domainAr'
    case 'science': return 'domainScience'
    case 'en': return 'domainEn'
    case 'islam': return 'domainIslam'
  }
}

export function achievementValue(
  kind: AchievementKind,
  learning: LearningState,
  economy: EconomyState,
  openedChestsCount: number,
  level: number,
  opts?: { today?: string; lessonsList?: Lesson[] },
): number {
  const domainById = opts?.lessonsList
    ? new Map(opts.lessonsList.map(l => [l.id, l.domain]))
    : null

  const countDomainCorrect = (domain: Lesson['domain']) => {
    if (!domainById) {
      const m = domainToQuestMetric(domain)
      return aggregateMetricForPeriod(economy, m, () => true)
    }
    return learning.attempts.filter(a => a.correct && domainById.get(a.lessonId) === domain).length
  }

  switch (kind) {
    case 'completed':
      return Object.keys(learning.completed).length
    case 'correct':
      return learning.attempts.filter(a => a.correct).length
    case 'reviews':
      return learning.attempts.filter(a => a.correct && a.mode === 'review').length
    case 'owned':
      return economy.owned.length
    case 'chests':
      return openedChestsCount
    case 'riddles':
      return (economy.solvedRiddles ?? []).length
    case 'stageReviews':
      return (economy.stageReviewsDone ?? []).length
    case 'level':
      return level
    case 'streak':
      return opts?.today ? computeStreakDays(learning, opts.today) : 0
    case 'perfectLessons':
      return economy.perfectLessonsTotal ?? 0
    case 'comebacks':
      return economy.comebacksTotal ?? 0
    case 'weeklyChests':
      return (economy.claimedWeeklyChests ?? []).length
    case 'mastered':
      if (!opts?.lessonsList) return aggregateMetricForPeriod(economy, 'masteredSkills', () => true)
      return opts.lessonsList.filter(l => lessonStatus(learning, l).mastered).length
    case 'domainMath':
      return countDomainCorrect('math')
    case 'domainAr':
      return countDomainCorrect('ar')
    case 'domainScience':
      return countDomainCorrect('science')
    case 'domainEn':
      return countDomainCorrect('en')
    case 'domainIslam':
      return countDomainCorrect('islam')
  }
}

export function recordDayMetric(
  state: EconomyState,
  day: string,
  metric: QuestMetric,
  delta: number,
  gemBonus = 0,
  xpBonus = 0,
  goldBonus = 0,
): EconomyState {
  const cur = state.dayStats[day] ?? { lessons: 0, correct: 0, reviews: 0, chests: 0, workshops: 0 }
  const nextVal = metric === 'noHintStreak'
    ? Math.max(cur.noHintStreak ?? 0, delta)
    : (cur[metric] ?? 0) + delta
  return {
    ...state,
    gems: state.gems + Math.max(0, gemBonus),
    gold: Math.max(0, state.gold ?? 0) + Math.max(0, goldBonus),
    bonusXp: (state.bonusXp ?? 0) + Math.max(0, xpBonus),
    dayStats: {
      ...state.dayStats,
      [day]: { ...cur, [metric]: nextVal },
    },
  }
}

/**
 * Pedagogical anti-farming gem & XP reward:
 * - Same lesson awards completion gems/bonus XP at most ONCE per day.
 * - Spaced review (+8 ◆) and Golden Seal perfect lesson (0 hints, 0 mistakes -> +5 ◆) earn extra gems.
 * - Active XP Boost doubles bonus XP and consumes 1 charge.
 * - Never subtracts gems or XP.
 */
export function rewardLessonCompletion(
  state: EconomyState,
  day: string,
  lessonId: string,
  opts: { isReview: boolean; stamped: boolean; noHint: boolean; perfect?: boolean; newlyMastered?: boolean },
): { next: EconomyState; awarded: number; awardedXp: number; goldenSeal: boolean } {
  const rewardedToday = state.rewardedLessons?.[day] ?? []
  const alreadyRewarded = rewardedToday.includes(lessonId)
  const goldenSeal = Boolean(opts.perfect) && !alreadyRewarded
  let awarded = 0
  let baseXp = 0
  if (!alreadyRewarded) {
    awarded += opts.isReview ? 8 : 5
    baseXp += opts.isReview ? XP_RATES.lessonBonusReview : XP_RATES.lessonBonusNormal
    if (goldenSeal) {
      awarded += PERFECT_LESSON_BONUS_GEMS
      baseXp += XP_RATES.lessonBonusPerfect
    } else if (opts.noHint) {
      awarded += 3
      baseXp += 4
    }
  }
  if (opts.stamped) {
    awarded += 20
    baseXp += XP_RATES.stageStampBonus
  }
  const charges = state.activeBoosts?.xpCharges ?? 0
  const boosted = charges > 0 && baseXp > 0
  const awardedXp = boosted ? baseXp * 2 : baseXp
  let withMetric = recordDayMetric(state, day, 'lessons', 1, awarded, awardedXp)
  if (goldenSeal) {
    withMetric = recordDayMetric(withMetric, day, 'perfectLessons', 1, 0, 0)
  }
  if (opts.newlyMastered) {
    withMetric = recordDayMetric(withMetric, day, 'masteredSkills', 1, 0, 0)
  }
  const next: EconomyState = {
    ...withMetric,
    perfectLessonsTotal: (withMetric.perfectLessonsTotal ?? 0) + (goldenSeal ? 1 : 0),
    activeBoosts: {
      xpCharges: boosted ? charges - 1 : charges,
      streakShield: Boolean(state.activeBoosts?.streakShield),
    },
    rewardedLessons: {
      ...(withMetric.rewardedLessons ?? {}),
      [day]: alreadyRewarded ? rewardedToday : [...rewardedToday, lessonId],
    },
  }
  return { next, awarded, awardedXp, goldenSeal }
}

function hashSeed(seed: string): number {
  let h = 5381
  for (let i = 0; i < seed.length; i++) {
    h = ((h << 5) + h + seed.charCodeAt(i)) >>> 0
  }
  return h
}

function pickFromBucket(bucket: QuestDef[], count: number, seed: number, usedMetrics: Set<QuestMetric>): QuestDef[] {
  const pool = [...bucket]
  const picked: QuestDef[] = []
  let cursor = seed
  while (picked.length < count && pool.length > 0) {
    const idx = cursor % pool.length
    const [q] = pool.splice(idx, 1)
    if (!usedMetrics.has(q.metric) || pool.length < count - picked.length) {
      picked.push(q)
      usedMetrics.add(q.metric)
    }
    cursor = (cursor * 1664525 + 1013904223) >>> 0
  }
  return picked
}

/**
 * Deterministic daily quest selection from profileId + day:
 * Always returns exactly 5 quests: 2 easy + 2 medium + 1 hard.
 */
export function dailyQuestsFor(profileId: string, day: string): QuestDef[] {
  const h = hashSeed(`${profileId}:${day}`)
  const usedMetrics = new Set<QuestMetric>()
  const easy = pickFromBucket(QUEST_POOL.filter(q => q.difficulty === 'easy'), 2, h, usedMetrics)
  const medium = pickFromBucket(QUEST_POOL.filter(q => q.difficulty === 'medium'), 2, (h ^ 0x9e3779b9) >>> 0, usedMetrics)
  const hard = pickFromBucket(QUEST_POOL.filter(q => q.difficulty === 'hard'), 1, (h ^ 0x85ebca6b) >>> 0, usedMetrics)
  return [...easy, ...medium, ...hard]
}

export function claimDailyQuest(economy: EconomyState, day: string, quest: QuestDef): { next: EconomyState; claimed: boolean } {
  const claimedToday = economy.claimedQuests[day] ?? []
  if (claimedToday.includes(quest.id)) return { next: economy, claimed: false }
  const stats = economy.dayStats[day]
  if ((stats?.[quest.metric] ?? 0) < quest.target) return { next: economy, claimed: false }
  return {
    claimed: true,
    next: {
      ...economy,
      gems: economy.gems + quest.reward,
      gold: Math.max(0, economy.gold ?? 0) + parallelGoldForGems(quest.reward),
      bonusXp: (economy.bonusXp ?? 0) + quest.xpReward,
      claimedQuests: { ...economy.claimedQuests, [day]: [...claimedToday, quest.id] },
    },
  }
}

export function claimWeeklyQuest(economy: EconomyState, day: string, quest: QuestDef): { next: EconomyState; claimed: boolean } {
  const wk = isoWeekKey(day)
  const claimedWk = economy.claimedWeeklyQuests?.[wk] ?? []
  if (claimedWk.includes(quest.id)) return { next: economy, claimed: false }
  const val = aggregateMetricForPeriod(economy, quest.metric, d => isoWeekKey(d) === wk)
  if (val < quest.target) return { next: economy, claimed: false }
  return {
    claimed: true,
    next: {
      ...economy,
      gems: economy.gems + quest.reward,
      gold: Math.max(0, economy.gold ?? 0) + parallelGoldForGems(quest.reward),
      bonusXp: (economy.bonusXp ?? 0) + quest.xpReward,
      claimedWeeklyQuests: { ...(economy.claimedWeeklyQuests ?? {}), [wk]: [...claimedWk, quest.id] },
    },
  }
}

export function claimMonthlyChallenge(economy: EconomyState, day: string, quest: QuestDef): { next: EconomyState; claimed: boolean } {
  const mk = monthKey(day)
  const claimedMk = economy.claimedMonthlyQuests?.[mk] ?? []
  if (claimedMk.includes(quest.id)) return { next: economy, claimed: false }
  const val = aggregateMetricForPeriod(economy, quest.metric, d => monthKey(d) === mk)
  if (val < quest.target) return { next: economy, claimed: false }
  return {
    claimed: true,
    next: {
      ...economy,
      gems: economy.gems + quest.reward,
      gold: Math.max(0, economy.gold ?? 0) + parallelGoldForGems(quest.reward),
      bonusXp: (economy.bonusXp ?? 0) + quest.xpReward,
      claimedMonthlyQuests: { ...(economy.claimedMonthlyQuests ?? {}), [mk]: [...claimedMk, quest.id] },
    },
  }
}

export function claimAchievementReward(
  economy: EconomyState,
  ach: AchievementDef,
  currentValue: number,
): { next: EconomyState; claimed: boolean } {
  const claimed = economy.claimedAchievements ?? []
  if (claimed.includes(ach.id) || currentValue < ach.target) {
    return { next: economy, claimed: false }
  }
  return {
    claimed: true,
    next: {
      ...economy,
      gems: economy.gems + ach.gemReward,
      gold: Math.max(0, economy.gold ?? 0) + parallelGoldForGems(ach.gemReward),
      bonusXp: (economy.bonusXp ?? 0) + ach.xpReward,
      claimedAchievements: [...claimed, ach.id],
    },
  }
}

export function sparksPaletteFor(vfxId: string) {
  if (vfxId === 'sparks-olive') {
    return [
      { sl: '14%', sx: '-24px', sy: '-38px', sc: '#52b788', sd: '0s' },
      { sl: '28%', sx: '-12px', sy: '-46px', sc: '#95d5b2', sd: '0.06s' },
      { sl: '46%', sx: '6px', sy: '-50px', sc: '#40916c', sd: '0.04s' },
      { sl: '64%', sx: '16px', sy: '-42px', sc: '#b7e4c7', sd: '0.08s' },
      { sl: '80%', sx: '26px', sy: '-36px', sc: '#74c69d', sd: '0.05s' },
      { sl: '90%', sx: '18px', sy: '-28px', sc: '#2d6a4f', sd: '0.1s' },
    ]
  }
  if (vfxId === 'sparks-bubbles') {
    return [
      { sl: '14%', sx: '-24px', sy: '-38px', sc: '#72b5f7', sd: '0s' },
      { sl: '28%', sx: '-12px', sy: '-46px', sc: '#ff8fab', sd: '0.06s' },
      { sl: '46%', sx: '6px', sy: '-50px', sc: '#c77dff', sd: '0.04s' },
      { sl: '64%', sx: '16px', sy: '-42px', sc: '#64dfdf', sd: '0.08s' },
      { sl: '80%', sx: '26px', sy: '-36px', sc: '#ffd166', sd: '0.05s' },
      { sl: '90%', sx: '18px', sy: '-28px', sc: '#80ed99', sd: '0.1s' },
    ]
  }
  if (vfxId === 'sparks-aurora') {
    return [
      { sl: '12%', sx: '-28px', sy: '-44px', sc: '#7bead6', sd: '0s' },
      { sl: '28%', sx: '-14px', sy: '-52px', sc: '#c77dff', sd: '0.05s' },
      { sl: '48%', sx: '4px', sy: '-56px', sc: '#ffe066', sd: '0.03s' },
      { sl: '66%', sx: '18px', sy: '-48px', sc: '#64dfdf', sd: '0.07s' },
      { sl: '82%', sx: '28px', sy: '-40px', sc: '#ff8fab', sd: '0.04s' },
      { sl: '92%', sx: '20px', sy: '-32px', sc: '#a78bfa', sd: '0.09s' },
    ]
  }
  return [
    { sl: '14%', sx: '-24px', sy: '-38px', sc: '#f5b452', sd: '0s' },
    { sl: '28%', sx: '-12px', sy: '-46px', sc: '#52c4a0', sd: '0.06s' },
    { sl: '46%', sx: '6px', sy: '-50px', sc: '#ffcf70', sd: '0.04s' },
    { sl: '64%', sx: '16px', sy: '-42px', sc: '#f58552', sd: '0.08s' },
    { sl: '80%', sx: '26px', sy: '-36px', sc: '#72b5f7', sd: '0.05s' },
    { sl: '90%', sx: '18px', sy: '-28px', sc: '#f5b452', sd: '0.1s' },
  ]
}
