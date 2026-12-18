import type { LearningState } from './engine'

export type ShopCategory = 'skin' | 'pet' | 'vfx' | 'theme' | 'boost'
export type ItemRarity = 'common' | 'rare' | 'epic'

export type ShopItem = {
  id: string
  category: ShopCategory
  rarity: ItemRarity
  name: string
  description: string
  price: number
  accent: string
  consumable?: boolean
}

export type EquippedLoadout = {
  skin: string | null
  pet: string | null
  vfx: string
  theme: string
}

export type QuestMetric = 'lessons' | 'correct' | 'reviews' | 'chests' | 'workshops'

export type QuestDef = {
  id: string
  title: string
  target: number
  reward: number
  xpReward: number
  metric: QuestMetric
}

export type AchievementTier = 'bronze' | 'silver' | 'gold'

export type AchievementDef = {
  id: string
  title: string
  description: string
  tier: AchievementTier
  target: number
  gemReward: number
  xpReward: number
  kind: 'completed' | 'correct' | 'reviews' | 'owned' | 'chests' | 'riddles' | 'stageReviews' | 'level'
}

export type DayStatRow = {
  lessons: number
  correct: number
  reviews: number
  chests: number
  workshops?: number
}

export type EconomyState = {
  gems: number
  bonusXp?: number
  owned: string[]
  inventory?: Record<string, number>
  activeBoosts?: { xpCharges: number; streakShield: boolean }
  equipped: EquippedLoadout
  claimedQuests: Record<string, string[]>
  claimedAchievements?: string[]
  dayStats: Record<string, DayStatRow>
  rewardedLessons?: Record<string, string[]>
  solvedRiddles?: string[]
  stageReviewsDone?: number[]
  seenCutscenes: string[]
}

export const SHOP_ITEMS: ShopItem[] = [
  // Skins / Hero Accessories (real SVG layers on Character.tsx)
  { id: 'explorer-hat', category: 'skin', rarity: 'common', name: 'قبعة المستكشف', description: 'قبعة مغامرة ذهبية تلمع فوق بطل الدرس.', price: 15, accent: '#f5b452' },
  { id: 'golden-scarf', category: 'skin', rarity: 'rare', name: 'وشاح الفانوس', description: 'وشاح دافئ منسوج بخيوط النور.', price: 25, accent: '#ffcf70' },
  { id: 'star-crown', category: 'skin', rarity: 'epic', name: 'تاج النجوم', description: 'تاج الإتقان الملكي لأبطال وادي الفوانيس.', price: 45, accent: '#ffe066' },
  { id: 'lighthouse-cape', category: 'skin', rarity: 'epic', name: 'عباءة المنارة', description: 'عباءة الساحل المتألقة لفرسان المعرفة.', price: 55, accent: '#72b5f7' },

  // Companion Pets (animated SVG companions beside Character.tsx)
  { id: 'light-bird', category: 'pet', rarity: 'common', name: 'عصفور النور', description: 'عصفور مضيء يقفز فرحًا مع كل حل صحيح.', price: 20, accent: '#7bead6' },
  { id: 'crystal-butterfly', category: 'pet', rarity: 'rare', name: 'فراشة البلّور', description: 'فراشة ترفرف بأجنحة بلورية بجانبك.', price: 32, accent: '#8ecae6' },
  { id: 'valley-cat', category: 'pet', rarity: 'rare', name: 'قطة الوادي', description: 'صديقة لطيفة تشجّعك في كل تحدٍ.', price: 42, accent: '#ffb703' },
  { id: 'wisdom-owl', category: 'pet', rarity: 'epic', name: 'بومة الحكمة', description: 'حارسة مكتبة الفوانيس ورفيقة المتفوّقين.', price: 60, accent: '#c77dff' },

  // Power-ups & Gameplay Boosts (real in-game value!)
  { id: 'extra-heart', category: 'boost', rarity: 'common', name: 'قلب احتياطي', description: 'ينقذك داخل المحطة إذا نفدت القلوب الثلاثة دون إعادة.', price: 15, accent: '#ff5d73', consumable: true },
  { id: 'xp-boost', category: 'boost', rarity: 'rare', name: 'مضاعف الخبرة ×٢', description: 'يضاعف نقاط الخبرة (XP) في المحطات الثلاث القادمة.', price: 28, accent: '#7bead6', consumable: true },
  { id: 'streak-shield', category: 'boost', rarity: 'epic', name: 'درع السلسلة', description: 'يحمي سلسلة أيام تدريبك إذا فاتك يوم واحد.', price: 35, accent: '#ffca5e', consumable: true },

  // Celebration VFX
  { id: 'sparks-gold', category: 'vfx', rarity: 'common', name: 'نجوم ذهبية', description: 'شرارات ذهبية متألقة عند الفوز.', price: 0, accent: '#f5b452' },
  { id: 'sparks-olive', category: 'vfx', rarity: 'common', name: 'أوراق الزيتون', description: 'أوراق خضراء دافئة من بستان الوادي.', price: 18, accent: '#52b788' },
  { id: 'sparks-bubbles', category: 'vfx', rarity: 'rare', name: 'فقاعات قوس قزح', description: 'فقاعات ملونة مرحة عند الإجابة الصح.', price: 26, accent: '#72b5f7' },
  { id: 'sparks-aurora', category: 'vfx', rarity: 'epic', name: 'شلال الشفق', description: 'أضواء شفق سحرية تملأ الشاشة عند الفوز.', price: 45, accent: '#c77dff' },

  // Valley Themes
  { id: 'theme-sunset', category: 'theme', rarity: 'common', name: 'غروب الجسر', description: 'الألوان الدافئة الأصلية لوادي الفوانيس.', price: 0, accent: '#e99050' },
  { id: 'theme-starlight', category: 'theme', rarity: 'rare', name: 'ليلة النجوم', description: 'سماء ليلية هادئة بنجوم متلألئة.', price: 22, accent: '#6c8cff' },
  { id: 'theme-orchard', category: 'theme', rarity: 'rare', name: 'بستان الزيتون', description: 'أجواء خضراء مشرقة ومريحة للعين.', price: 30, accent: '#48b795' },
  { id: 'theme-royal', category: 'theme', rarity: 'epic', name: 'قصر السحاب', description: 'سمة ملكية ذهبية وأرجوانية لأبطال الوادي.', price: 50, accent: '#b07cff' },
]

export const QUEST_POOL: QuestDef[] = [
  { id: 'q-lesson-1', title: 'أكمل محطة واحدة اليوم', target: 1, reward: 10, xpReward: 25, metric: 'lessons' },
  { id: 'q-lesson-2', title: 'أكمل محطّتين اليوم', target: 2, reward: 18, xpReward: 45, metric: 'lessons' },
  { id: 'q-correct-3', title: 'أجب ٣ إجابات صحيحة', target: 3, reward: 8, xpReward: 20, metric: 'correct' },
  { id: 'q-correct-6', title: 'أجب ٦ إجابات صحيحة', target: 6, reward: 14, xpReward: 35, metric: 'correct' },
  { id: 'q-correct-10', title: 'أجب ١٠ إجابات صحيحة', target: 10, reward: 22, xpReward: 55, metric: 'correct' },
  { id: 'q-review-1', title: 'أضئ فانوس مراجعة واحد', target: 1, reward: 12, xpReward: 30, metric: 'reviews' },
  { id: 'q-review-2', title: 'أضئ فانوسَي مراجعة', target: 2, reward: 20, xpReward: 50, metric: 'reviews' },
  { id: 'q-chest-1', title: 'افتح صندوق الكنز اليومي', target: 1, reward: 10, xpReward: 25, metric: 'chests' },
  { id: 'q-workshop-1', title: 'أنجز تحدّيًا في الورش التفاعلية', target: 1, reward: 12, xpReward: 30, metric: 'workshops' },
  { id: 'q-workshop-2', title: 'أنجز تحدّيين في الورش والألعاب', target: 2, reward: 20, xpReward: 50, metric: 'workshops' },
]

export const ACHIEVEMENTS: AchievementDef[] = [
  { id: 'ach-first-step', title: 'الخطوة الأولى', description: 'أكمل أول محطة في وادي الفوانيس.', tier: 'bronze', target: 1, gemReward: 15, xpReward: 40, kind: 'completed' },
  { id: 'ach-stage-hero', title: 'فاتح المرحلة', description: 'أكمل ٥ محطات كاملة (مرحلة كاملة).', tier: 'silver', target: 5, gemReward: 30, xpReward: 90, kind: 'completed' },
  { id: 'ach-valley-explorer', title: 'مستكشف الوادي', description: 'أكمل ١٥ محطة عبر مراحل التعلّم.', tier: 'gold', target: 15, gemReward: 60, xpReward: 180, kind: 'completed' },
  { id: 'ach-sharp-mind', title: 'عقل متّقد', description: 'اجمع ٢٥ إجابة صحيحة في رحلتك.', tier: 'bronze', target: 25, gemReward: 20, xpReward: 60, kind: 'correct' },
  { id: 'ach-master-scholar', title: 'نجم الإجابات', description: 'اجمع ١٠٠ إجابة صحيحة في رحلتك.', tier: 'gold', target: 100, gemReward: 55, xpReward: 160, kind: 'correct' },
  { id: 'ach-lantern-keeper', title: 'حارس الفوانيس', description: 'أنجز ٥ أنشطة مراجعة متباعدة.', tier: 'silver', target: 5, gemReward: 25, xpReward: 75, kind: 'reviews' },
  { id: 'ach-stage-reviewer', title: 'بطل المراجعة الشاملة', description: 'أتمّ جولة مراجعة شاملة لمرحلة كاملة.', tier: 'silver', target: 1, gemReward: 35, xpReward: 100, kind: 'stageReviews' },
  { id: 'ach-riddle-solver', title: 'فارس الألغاز', description: 'حلّ لغز الفانوس اليومي ٣ مرات.', tier: 'bronze', target: 3, gemReward: 20, xpReward: 50, kind: 'riddles' },
  { id: 'ach-collector', title: 'جامع الكنوز', description: 'امتلك ٥ مقتنيات مميّزة من متجر تِكّة.', tier: 'silver', target: 5, gemReward: 30, xpReward: 80, kind: 'owned' },
  { id: 'ach-level-5', title: 'أسطورة المنارة', description: 'بلُغ المستوى ٥ بنقاط الخبرة (XP).', tier: 'gold', target: 5, gemReward: 70, xpReward: 200, kind: 'level' },
]

export function defaultEconomy(): EconomyState {
  return {
    gems: 20,
    bonusXp: 0,
    owned: ['sparks-gold', 'theme-sunset'],
    inventory: { 'extra-heart': 1 },
    activeBoosts: { xpCharges: 0, streakShield: false },
    equipped: { skin: null, pet: null, vfx: 'sparks-gold', theme: 'theme-sunset' },
    claimedQuests: {},
    claimedAchievements: [],
    dayStats: {},
    rewardedLessons: {},
    solvedRiddles: [],
    stageReviewsDone: [],
    seenCutscenes: [],
  }
}

export function isEconomyState(x: unknown): x is EconomyState {
  if (!x || typeof x !== 'object' || Array.isArray(x)) return false
  const e = x as Record<string, unknown>
  if (typeof e.gems !== 'number' || !Number.isFinite(e.gems) || e.gems < 0 || e.gems > 1_000_000) return false
  if (!Array.isArray(e.owned) || e.owned.some(v => typeof v !== 'string')) return false
  if (!e.equipped || typeof e.equipped !== 'object' || Array.isArray(e.equipped)) return false
  return true
}

function keyFor(profileId: string) {
  return `takka:economy:v1:${profileId}`
}

export function normalizeEconomy(raw?: Partial<EconomyState> | null): EconomyState {
  const base = defaultEconomy()
  if (!raw) return base
  return {
    gems: typeof raw.gems === 'number' && Number.isFinite(raw.gems) && raw.gems >= 0 ? raw.gems : base.gems,
    bonusXp: typeof raw.bonusXp === 'number' && Number.isFinite(raw.bonusXp) && raw.bonusXp >= 0 ? raw.bonusXp : 0,
    owned: Array.isArray(raw.owned) ? Array.from(new Set([...base.owned, ...raw.owned])) : base.owned,
    inventory: raw.inventory && typeof raw.inventory === 'object' ? { ...raw.inventory } : { 'extra-heart': 1 },
    activeBoosts: {
      xpCharges: raw.activeBoosts?.xpCharges ?? 0,
      streakShield: Boolean(raw.activeBoosts?.streakShield),
    },
    equipped: { ...base.equipped, ...(raw.equipped ?? {}) },
    claimedQuests: raw.claimedQuests ?? {},
    claimedAchievements: Array.isArray(raw.claimedAchievements) ? raw.claimedAchievements : [],
    dayStats: raw.dayStats ?? {},
    rewardedLessons: raw.rewardedLessons ?? {},
    solvedRiddles: Array.isArray(raw.solvedRiddles) ? raw.solvedRiddles : [],
    stageReviewsDone: Array.isArray(raw.stageReviewsDone) ? raw.stageReviewsDone : [],
    seenCutscenes: Array.isArray(raw.seenCutscenes) ? raw.seenCutscenes : [],
  }
}

export function loadEconomy(profileId: string, embedded?: EconomyState): EconomyState {
  if (embedded) return normalizeEconomy(embedded)
  try {
    const raw = localStorage.getItem(keyFor(profileId))
    if (!raw) return defaultEconomy()
    return normalizeEconomy(JSON.parse(raw) as Partial<EconomyState>)
  } catch {
    return defaultEconomy()
  }
}

export function saveEconomy(profileId: string, state: EconomyState): EconomyState {
  try {
    localStorage.setItem(keyFor(profileId), JSON.stringify(state))
  } catch {
    // ignore storage quota errors gracefully
  }
  return state
}

/**
 * Retroactive + live XP calculation from child's LearningState + EconomyState:
 * - Counts historical completed lessons (+40 XP each)
 * - Counts unique (day + lessonId + activityId) correct answers (+10 XP, +15 XP if review)
 *   so repeating the exact same question on the same day NEVER farms XP!
 * - Adds economy.bonusXp from quests, achievements, chests, stage reviews, and workshops.
 * - Spending gems NEVER decreases XP.
 */
export function computeTotalXp(learning: LearningState, economy: EconomyState): number {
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

const RANK_TITLES = [
  'مستكشف مبتدئ',
  'صديق الفوانيس',
  'باحث البلّور',
  'فارس الوادي',
  'حكيم المكتبة',
  'نجم الساحل',
  'حارس المنارة',
  'أسطورة تِكّة',
]

export function levelFromXp(xp: number) {
  let level = 1
  let threshold = 100
  let consumed = 0
  while (xp >= consumed + threshold) {
    consumed += threshold
    level++
    threshold = 100 + (level - 1) * 50
  }
  const currentXp = xp - consumed
  const progressPct = Math.min(100, Math.round((currentXp / threshold) * 100))
  const title = RANK_TITLES[Math.min(RANK_TITLES.length - 1, level - 1)]
  return { level, title, totalXp: xp, currentXp, nextLevelXp: threshold, progressPct }
}

export function achievementValue(
  kind: AchievementDef['kind'],
  learning: LearningState,
  economy: EconomyState,
  openedChestsCount: number,
  level: number,
): number {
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
  }
}

export function recordDayMetric(
  state: EconomyState,
  day: string,
  metric: QuestMetric,
  delta: number,
  gemBonus = 0,
  xpBonus = 0,
): EconomyState {
  const cur = state.dayStats[day] ?? { lessons: 0, correct: 0, reviews: 0, chests: 0, workshops: 0 }
  const nextVal = (cur[metric] ?? 0) + delta
  return {
    ...state,
    gems: state.gems + gemBonus,
    bonusXp: (state.bonusXp ?? 0) + xpBonus,
    dayStats: {
      ...state.dayStats,
      [day]: { ...cur, [metric]: nextVal },
    },
  }
}

/**
 * Pedagogical anti-farming gem & XP reward:
 * - Same lesson awards completion gems/bonus XP at most ONCE per day.
 * - Spaced review (+8 ◆) and no-hint mastery (+3 ◆) earn extra gems.
 * - Active XP Boost doubles bonus XP and consumes 1 charge.
 */
export function rewardLessonCompletion(
  state: EconomyState,
  day: string,
  lessonId: string,
  opts: { isReview: boolean; stamped: boolean; noHint: boolean },
): { next: EconomyState; awarded: number; awardedXp: number } {
  const rewardedToday = state.rewardedLessons?.[day] ?? []
  const alreadyRewarded = rewardedToday.includes(lessonId)
  let awarded = 0
  let baseXp = 0
  if (!alreadyRewarded) {
    awarded += opts.isReview ? 8 : 5
    baseXp += opts.isReview ? 25 : 15
    if (opts.noHint) {
      awarded += 3
      baseXp += 10
    }
  }
  if (opts.stamped) {
    awarded += 25
    baseXp += 60
  }
  const charges = state.activeBoosts?.xpCharges ?? 0
  const boosted = charges > 0 && baseXp > 0
  const awardedXp = boosted ? baseXp * 2 : baseXp
  const withMetric = recordDayMetric(state, day, 'lessons', 1, awarded, awardedXp)
  const next: EconomyState = {
    ...withMetric,
    activeBoosts: {
      xpCharges: boosted ? charges - 1 : charges,
      streakShield: Boolean(state.activeBoosts?.streakShield),
    },
    rewardedLessons: {
      ...(withMetric.rewardedLessons ?? {}),
      [day]: alreadyRewarded ? rewardedToday : [...rewardedToday, lessonId],
    },
  }
  return { next, awarded, awardedXp }
}

export function dailyQuestsFor(profileId: string, day: string): QuestDef[] {
  let h = 0
  const seed = profileId + ':' + day
  for (let i = 0; i < seed.length; i++) h = (h * 33 + seed.charCodeAt(i)) >>> 0
  const pool = [...QUEST_POOL]
  const picked: QuestDef[] = []
  let cursor = h
  while (picked.length < 5 && pool.length > 0) {
    const idx = cursor % pool.length
    const [q] = pool.splice(idx, 1)
    if (!picked.some(p => p.metric === q.metric) || pool.length < 5 - picked.length) {
      picked.push(q)
    }
    cursor = (cursor * 17 + 7) >>> 0
  }
  return picked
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
