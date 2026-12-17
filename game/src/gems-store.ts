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
  claimedQuests: Record<string, string[]> // day -> questIds
  dayStats: Record<string, { lessons: number; correct: number; reviews: number; chests: number }>
  seenCutscenes: string[]
}

export const SHOP_ITEMS: ShopItem[] = [
  // Skins / accessories
  { id: 'explorer-hat', category: 'skin', name: 'قبعة المستكشف', description: 'قبعة مغامرة تلمع فوق بطل الدرس.', price: 15, icon: '🧢', accent: '#f5b452' },
  { id: 'golden-scarf', category: 'skin', name: 'وشاح الفانوس', description: 'وشاح ذهبي دافئ يضيء عند الفوز.', price: 25, icon: '🧣', accent: '#ffcf70' },
  { id: 'star-crown', category: 'skin', name: 'تاج النجوم', description: 'تاج الإتقان لأبطال وادي الفوانيس.', price: 40, icon: '👑', accent: '#ffe066' },
  // Companion pets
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

const DEFAULT_STATE: EconomyState = {
  gems: 15, // welcome starter gems so the child can explore the shop immediately
  owned: ['sparks-gold', 'theme-sunset'],
  equipped: { skin: null, pet: null, vfx: 'sparks-gold', theme: 'theme-sunset' },
  claimedQuests: {},
  dayStats: {},
  seenCutscenes: [],
}

function keyFor(profileId: string) {
  return `takka:economy:v1:${profileId}`
}

export function loadEconomy(profileId: string): EconomyState {
  try {
    const raw = localStorage.getItem(keyFor(profileId))
    if (!raw) return { ...DEFAULT_STATE, owned: [...DEFAULT_STATE.owned], equipped: { ...DEFAULT_STATE.equipped } }
    const parsed = JSON.parse(raw) as Partial<EconomyState>
    return {
      gems: typeof parsed.gems === 'number' && parsed.gems >= 0 ? parsed.gems : DEFAULT_STATE.gems,
      owned: Array.isArray(parsed.owned) ? Array.from(new Set([...DEFAULT_STATE.owned, ...parsed.owned])) : [...DEFAULT_STATE.owned],
      equipped: { ...DEFAULT_STATE.equipped, ...(parsed.equipped ?? {}) },
      claimedQuests: parsed.claimedQuests ?? {},
      dayStats: parsed.dayStats ?? {},
      seenCutscenes: Array.isArray(parsed.seenCutscenes) ? parsed.seenCutscenes : [],
    }
  } catch {
    return { ...DEFAULT_STATE, owned: [...DEFAULT_STATE.owned], equipped: { ...DEFAULT_STATE.equipped } }
  }
}

export function saveEconomy(profileId: string, state: EconomyState): EconomyState {
  try {
    localStorage.setItem(keyFor(profileId), JSON.stringify(state))
  } catch {
    // ignore quota errors gracefully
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

export function dailyQuestsFor(profileId: string, day: string): QuestDef[] {
  let h = 0
  const seed = profileId + ':' + day
  for (let i = 0; i < seed.length; i++) h = (h * 33 + seed.charCodeAt(i)) >>> 0
  // Pick 3 distinct quests with varied metrics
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
