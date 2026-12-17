export type ShopCategory = 'skin' | 'pet' | 'vfx' | 'theme'

export type ShopItem = {
  id: string
  category: ShopCategory
  name: string
  description: string
  price: number
  icon: string
  accent: string
}

export type EquippedLoadout = {
  skin: string | null
  pet: string | null
  vfx: string
  theme: string
}

export type QuestDef = {
  id: string
  title: string
  target: number
  reward: number
  metric: 'lessons' | 'correct' | 'reviews' | 'chests'
}

export type EconomyState = {
  gems: number
  owned: string[]
  equipped: EquippedLoadout
  claimedQuests: Record<string, string[]>
  dayStats: Record<string, { lessons: number; correct: number; reviews: number; chests: number }>
  rewardedLessons?: Record<string, string[]> // day -> lessonIds rewarded once per day
  solvedRiddles?: string[] // YYYY-MM-DD days where daily riddle was solved
  seenCutscenes: string[]
}

export const SHOP_ITEMS: ShopItem[] = [
  // Skins / accessories (drawn directly as SVG layers on Character.tsx)
  { id: 'explorer-hat', category: 'skin', name: 'قبعة المستكشف', description: 'قبعة مغامرة تلمع فوق بطل الدرس.', price: 15, icon: '🧢', accent: '#f5b452' },
  { id: 'golden-scarf', category: 'skin', name: 'وشاح الفانوس', description: 'وشاح ذهبي دافئ يضيء عند الفوز.', price: 25, icon: '🧣', accent: '#ffcf70' },
  { id: 'star-crown', category: 'skin', name: 'تاج النجوم', description: 'تاج الإتقان لأبطال وادي الفوانيس.', price: 40, icon: '👑', accent: '#ffe066' },
  // Companion pets (drawn directly as animated SVG companions beside Character.tsx)
  { id: 'light-bird', category: 'pet', name: 'عصفور النور', description: 'عصفور مضيء يقفز فرحًا مع كل حل.', price: 20, icon: '🐦', accent: '#7bead6' },
  { id: 'crystal-butterfly', category: 'pet', name: 'فراشة البلّور', description: 'فراشة ترفرف بجانبك في المراحل.', price: 30, icon: '🦋', accent: '#8ecae6' },
  { id: 'valley-cat', category: 'pet', name: 'قطة الوادي', description: 'صديقة لطيفة تشجّعك في كل تحدٍ.', price: 45, icon: '🐱', accent: '#ffb703' },
  // Celebration VFX
  { id: 'sparks-gold', category: 'vfx', name: 'نجوم ذهبية', description: 'شرارات ذهبية متألقة عند الفوز.', price: 0, icon: '✨', accent: '#f5b452' },
  { id: 'sparks-olive', category: 'vfx', name: 'أوراق الزيتون', description: 'أوراق خضراء دافئة من بستان الوادي.', price: 15, icon: '🌿', accent: '#52b788' },
  { id: 'sparks-bubbles', category: 'vfx', name: 'فقاعات قوس قزح', description: 'فقاعات ملونة مرحة عند الإجابة الصح.', price: 25, icon: '🫧', accent: '#72b5f7' },
  // Valley Themes
  { id: 'theme-sunset', category: 'theme', name: 'غروب الجسر', description: 'الألوان الدافئة الأصلية لوادي الفوانيس.', price: 0, icon: '🌅', accent: '#e99050' },
  { id: 'theme-starlight', category: 'theme', name: 'ليلة النجوم', description: 'سماء ليلية هادئة بنجوم متلألئة.', price: 20, icon: '🌌', accent: '#6c8cff' },
  { id: 'theme-orchard', category: 'theme', name: 'بستان الزيتون', description: 'أجواء خضراء مشرقة ومريحة للعين.', price: 30, icon: '🌳', accent: '#48b795' },
]

export const QUEST_POOL: QuestDef[] = [
  { id: 'q-lesson-1', title: 'أكمل محطة واحدة اليوم', target: 1, reward: 10, metric: 'lessons' },
  { id: 'q-lesson-2', title: 'أكمل محطّتين اليوم', target: 2, reward: 18, metric: 'lessons' },
  { id: 'q-correct-3', title: 'أجب ٣ إجابات صحيحة', target: 3, reward: 8, metric: 'correct' },
  { id: 'q-correct-6', title: 'أجب ٦ إجابات صحيحة', target: 6, reward: 14, metric: 'correct' },
  { id: 'q-correct-10', title: 'أجب ١٠ إجابات صحيحة', target: 10, reward: 20, metric: 'correct' },
  { id: 'q-review-1', title: 'أضئ فانوس مراجعة واحد', target: 1, reward: 12, metric: 'reviews' },
  { id: 'q-review-2', title: 'أضئ فانوسَي مراجعة', target: 2, reward: 20, metric: 'reviews' },
  { id: 'q-chest-1', title: 'افتح صندوق المفاجأة اليومي', target: 1, reward: 10, metric: 'chests' },
]

export function defaultEconomy(): EconomyState {
  return {
    gems: 15,
    owned: ['sparks-gold', 'theme-sunset'],
    equipped: { skin: null, pet: null, vfx: 'sparks-gold', theme: 'theme-sunset' },
    claimedQuests: {},
    dayStats: {},
    rewardedLessons: {},
    solvedRiddles: [],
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
    owned: Array.isArray(raw.owned) ? Array.from(new Set([...base.owned, ...raw.owned])) : base.owned,
    equipped: { ...base.equipped, ...(raw.equipped ?? {}) },
    claimedQuests: raw.claimedQuests ?? {},
    dayStats: raw.dayStats ?? {},
    rewardedLessons: raw.rewardedLessons ?? {},
    solvedRiddles: Array.isArray(raw.solvedRiddles) ? raw.solvedRiddles : [],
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

export function recordDayMetric(
  state: EconomyState,
  day: string,
  metric: 'lessons' | 'correct' | 'reviews' | 'chests',
  delta: number,
  gemBonus = 0,
): EconomyState {
  const cur = state.dayStats[day] ?? { lessons: 0, correct: 0, reviews: 0, chests: 0 }
  return {
    ...state,
    gems: state.gems + gemBonus,
    dayStats: {
      ...state.dayStats,
      [day]: { ...cur, [metric]: cur[metric] + delta },
    },
  }
}

/**
 * Pedagogical anti-farming gem reward:
 * - Same lesson awards completion gems at most ONCE per day (prevents grinding easy lessons).
 * - Spaced review (+8) and no-hint mastery (+3) earn extra gems!
 */
export function rewardLessonCompletion(
  state: EconomyState,
  day: string,
  lessonId: string,
  opts: { isReview: boolean; stamped: boolean; noHint: boolean },
): { next: EconomyState; awarded: number } {
  const rewardedToday = state.rewardedLessons?.[day] ?? []
  const alreadyRewarded = rewardedToday.includes(lessonId)
  let awarded = 0
  if (!alreadyRewarded) {
    awarded += opts.isReview ? 8 : 5
    if (opts.noHint) awarded += 3
  }
  if (opts.stamped) awarded += 25
  const withMetric = recordDayMetric(state, day, 'lessons', 1, awarded)
  const next: EconomyState = {
    ...withMetric,
    rewardedLessons: {
      ...(withMetric.rewardedLessons ?? {}),
      [day]: alreadyRewarded ? rewardedToday : [...rewardedToday, lessonId],
    },
  }
  return { next, awarded }
}

export function dailyQuestsFor(profileId: string, day: string): QuestDef[] {
  let h = 0
  const seed = profileId + ':' + day
  for (let i = 0; i < seed.length; i++) h = (h * 33 + seed.charCodeAt(i)) >>> 0
  const pool = [...QUEST_POOL]
  const picked: QuestDef[] = []
  let cursor = h
  while (picked.length < 3 && pool.length > 0) {
    const idx = cursor % pool.length
    const [q] = pool.splice(idx, 1)
    if (!picked.some(p => p.metric === q.metric) || pool.length < 3 - picked.length) {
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
  return [
    { sl: '14%', sx: '-24px', sy: '-38px', sc: '#f5b452', sd: '0s' },
    { sl: '28%', sx: '-12px', sy: '-46px', sc: '#52c4a0', sd: '0.06s' },
    { sl: '46%', sx: '6px', sy: '-50px', sc: '#ffcf70', sd: '0.04s' },
    { sl: '64%', sx: '16px', sy: '-42px', sc: '#f58552', sd: '0.08s' },
    { sl: '80%', sx: '26px', sy: '-36px', sc: '#72b5f7', sd: '0.05s' },
    { sl: '90%', sx: '18px', sy: '-28px', sc: '#f5b452', sd: '0.1s' },
  ]
}
