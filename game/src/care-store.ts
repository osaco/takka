import type { LearningState } from './engine'
import { findFood, findRoomDecor, isFoodUnlocked } from './food-catalog'
import type { FoodReactionPose } from './food-catalog'
import type { EconomyState, ShopItem } from './gems-store'
import type { Activity, Lesson } from './schema'

export const CARE_FLOOR = 30
export const CARE_MAX = 100
export const MAX_CARE_ABSENCE_DAYS = 14
export const DAILY_FULLNESS_DECAY = 12
export const DAILY_JOY_DECAY = 8

export const MAX_FEEDS_PER_DAY = 3
export const MAX_TREATS_PER_DAY = 1
export const FEED_XP_BONUS = 1

export const MAX_TAPS_PER_DAY = 10
export const TAPS_PER_JOY_REWARD = 5
export const TAP_JOY_BONUS = 6

export const MAX_QUICK_QUESTIONS_PER_DAY = 3
export const FOOD_INVENTORY_CAP = 20
export const MAX_PLACED_DECOR = 12
export const MAX_BATHS_PER_DAY = 2
export const MAX_NAPS_PER_DAY = 1
export const GOLD_SOURCES_KEEP_DAYS = 7

export const GOLD_RATES = {
  correct: 3,
  reviewCorrect: 4,
  lessonComplete: 10,
  stageStamp: 25,
  quickQuestion: 10,
  careGoal: 15,
  careGoalsAllBonus: 5,
  gemRewardMultiplier: 1.0,
} as const

export type CareState = {
  fullness: number
  joy: number
  lastCareDay: string
  fedDay: string
  fedToday: number
  treatDay?: string
  treatToday?: number
  tapDay: string
  tapsToday: number
  quickDay: string
  quickToday: number
  goalsDay: string
  goalsDone: string[]
  goalsBonusClaimed?: boolean
  bathDay?: string
  bathsToday?: number
  napDay?: string
  napsToday?: number
}

export type RoomDecorState = {
  owned: string[]
  placed: string[]
}

export type CareGoalId = 'care-feed' | 'care-play' | 'care-quick' | 'care-decor'

export type CareGoalDef = {
  id: CareGoalId
  title: string
  goldReward: number
}

export const CARE_GOALS_POOL: CareGoalDef[] = [
  { id: 'care-feed', title: 'أطعم موجة وجبة طيّبة', goldReward: GOLD_RATES.careGoal },
  { id: 'care-play', title: 'العب مع موجة ٥ لمسات', goldReward: GOLD_RATES.careGoal },
  { id: 'care-quick', title: 'أجب عن سؤال موجة السريع', goldReward: GOLD_RATES.careGoal },
  { id: 'care-decor', title: 'زيّن الغرفة بقطعة ديكور', goldReward: GOLD_RATES.careGoal },
]

export function defaultCareState(day = '2026-01-01'): CareState {
  return {
    fullness: 72,
    joy: 76,
    lastCareDay: day,
    fedDay: day,
    fedToday: 0,
    treatDay: day,
    treatToday: 0,
    tapDay: day,
    tapsToday: 0,
    quickDay: day,
    quickToday: 0,
    goalsDay: day,
    goalsDone: [],
    goalsBonusClaimed: false,
    bathDay: day,
    bathsToday: 0,
    napDay: day,
    napsToday: 0,
  }
}

function safeDay(v: unknown, fallback: string): string {
  return typeof v === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(v) ? v : fallback
}

function safeClampInt(v: unknown, min: number, max: number, fallback: number): number {
  if (typeof v !== 'number' || !Number.isFinite(v)) return fallback
  return Math.max(min, Math.min(max, Math.floor(v)))
}

export function normalizeCareState(raw?: Partial<CareState> | null, fallbackDay = '2026-01-01'): CareState {
  const base = defaultCareState(fallbackDay)
  if (!raw || typeof raw !== 'object') return base
  const lastCareDay = safeDay(raw.lastCareDay, base.lastCareDay)
  return {
    fullness: safeClampInt(raw.fullness, CARE_FLOOR, CARE_MAX, base.fullness),
    joy: safeClampInt(raw.joy, CARE_FLOOR, CARE_MAX, base.joy),
    lastCareDay,
    fedDay: safeDay(raw.fedDay, lastCareDay),
    fedToday: safeClampInt(raw.fedToday, 0, MAX_FEEDS_PER_DAY, 0),
    treatDay: safeDay(raw.treatDay, lastCareDay),
    treatToday: safeClampInt(raw.treatToday, 0, MAX_TREATS_PER_DAY, 0),
    tapDay: safeDay(raw.tapDay, lastCareDay),
    tapsToday: safeClampInt(raw.tapsToday, 0, MAX_TAPS_PER_DAY, 0),
    quickDay: safeDay(raw.quickDay, lastCareDay),
    quickToday: safeClampInt(raw.quickToday, 0, MAX_QUICK_QUESTIONS_PER_DAY, 0),
    goalsDay: safeDay(raw.goalsDay, lastCareDay),
    goalsDone: Array.isArray(raw.goalsDone)
      ? Array.from(new Set(raw.goalsDone.filter((x): x is string => typeof x === 'string')))
      : [],
    goalsBonusClaimed: Boolean(raw.goalsBonusClaimed),
    bathDay: safeDay(raw.bathDay, lastCareDay),
    bathsToday: safeClampInt(raw.bathsToday, 0, MAX_BATHS_PER_DAY, 0),
    napDay: safeDay(raw.napDay, lastCareDay),
    napsToday: safeClampInt(raw.napsToday, 0, MAX_NAPS_PER_DAY, 0),
  }
}

export function normalizeFoodInventory(raw?: unknown): Record<string, number> {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    return { 'food-taboon': 1, 'food-lettuce': 1 }
  }
  const out: Record<string, number> = {}
  for (const [k, v] of Object.entries(raw as Record<string, unknown>)) {
    if (typeof v === 'number' && Number.isFinite(v) && v > 0) {
      out[k] = Math.min(FOOD_INVENTORY_CAP, Math.floor(v))
    }
  }
  return out
}

export function normalizeRoomDecor(raw?: unknown): RoomDecorState {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    return { owned: [], placed: [] }
  }
  const obj = raw as Record<string, unknown>
  const owned = Array.isArray(obj.owned)
    ? Array.from(new Set(obj.owned.filter((x): x is string => typeof x === 'string')))
    : []
  const ownedSet = new Set(owned)
  const placed = Array.isArray(obj.placed)
    ? Array.from(new Set(obj.placed.filter((x): x is string => typeof x === 'string' && ownedSet.has(x)))).slice(0, MAX_PLACED_DECOR)
    : []
  return { owned, placed }
}

export function pruneGoldSources(raw?: unknown, today?: string): Record<string, string[]> {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return {}
  const entries = Object.entries(raw as Record<string, unknown>)
    .filter(([k, v]) => /^\d{4}-\d{2}-\d{2}$/.test(k) && Array.isArray(v))
    .sort(([a], [b]) => b.localeCompare(a))
  const kept = today
    ? entries.filter(([k]) => daysBetween(k, today) <= GOLD_SOURCES_KEEP_DAYS).slice(0, GOLD_SOURCES_KEEP_DAYS)
    : entries.slice(0, GOLD_SOURCES_KEEP_DAYS)
  const out: Record<string, string[]> = {}
  for (const [k, v] of kept) {
    out[k] = Array.from(new Set((v as unknown[]).filter((x): x is string => typeof x === 'string'))).slice(-150)
  }
  return out
}

export function daysBetween(fromDay: string, toDay: string): number {
  const a = Date.parse(`${fromDay}T00:00:00Z`)
  const b = Date.parse(`${toDay}T00:00:00Z`)
  if (!Number.isFinite(a) || !Number.isFinite(b)) return 0
  return Math.max(0, Math.floor((b - a) / 86_400_000))
}

/**
 * Pure day-based care transition:
 * - Zero minute timers, zero punishment, hard floor of 30 for both fullness and joy.
 * - Resets daily counters cleanly when day advances.
 */
export function syncCareForDay(care: CareState | undefined, day: string): CareState {
  const cur = normalizeCareState(care, day)
  const gap = Math.min(MAX_CARE_ABSENCE_DAYS, daysBetween(cur.lastCareDay, day))
  const fullness = gap > 0 ? Math.max(CARE_FLOOR, cur.fullness - gap * DAILY_FULLNESS_DECAY) : Math.max(CARE_FLOOR, cur.fullness)
  const joy = gap > 0 ? Math.max(CARE_FLOOR, cur.joy - gap * DAILY_JOY_DECAY) : Math.max(CARE_FLOOR, cur.joy)
  return {
    fullness,
    joy,
    lastCareDay: gap > 0 ? day : cur.lastCareDay,
    fedDay: day,
    fedToday: cur.fedDay === day ? cur.fedToday : 0,
    treatDay: day,
    treatToday: cur.treatDay === day ? (cur.treatToday ?? 0) : 0,
    tapDay: day,
    tapsToday: cur.tapDay === day ? cur.tapsToday : 0,
    quickDay: day,
    quickToday: cur.quickDay === day ? cur.quickToday : 0,
    goalsDay: day,
    goalsDone: cur.goalsDay === day ? cur.goalsDone : [],
    goalsBonusClaimed: cur.goalsDay === day ? Boolean(cur.goalsBonusClaimed) : false,
    bathDay: day,
    bathsToday: cur.bathDay === day ? (cur.bathsToday ?? 0) : 0,
    napDay: day,
    napsToday: cur.napDay === day ? (cur.napsToday ?? 0) : 0,
  }
}

export function careStatusInfo(care: CareState): {
  mood: 'happy' | 'curious' | 'sleepy'
  label: string
  subtitle: string
  needsAttention: boolean
} {
  if (care.fullness >= 70 && care.joy >= 70) {
    return {
      mood: 'happy',
      label: 'سعيدة وشبعانة',
      subtitle: 'موجة مرتاحة ومستعدّة لمغامرة جديدة في الوادي!',
      needsAttention: false,
    }
  }
  if (care.fullness >= 45) {
    return {
      mood: 'curious',
      label: 'بخير وتشتهي وجبة',
      subtitle: 'ودّها وجبة طيّبة أو لعبة خفيفة معك!',
      needsAttention: care.fedToday < MAX_FEEDS_PER_DAY,
    }
  }
  return {
    mood: 'sleepy',
    label: 'هادئة وتشتهي وجبة',
    subtitle: 'موجة تستريح بهدوء وتنتظر وجبة لذيذة حين تتفرّغ.',
    needsAttention: care.fedToday < MAX_FEEDS_PER_DAY,
  }
}

function hashSeed(seed: string): number {
  let h = 5381
  for (let i = 0; i < seed.length; i++) {
    h = ((h << 5) + h + seed.charCodeAt(i)) >>> 0
  }
  return h
}

/**
 * Deterministic 2 mini care goals per day — completely separate from QUEST_POOL.
 */
export function dailyCareGoalsFor(profileId: string, day: string): CareGoalDef[] {
  const h = hashSeed(`${profileId}:care:${day}`)
  const pool = [...CARE_GOALS_POOL]
  const firstIdx = h % pool.length
  const [first] = pool.splice(firstIdx, 1)
  const secondIdx = ((h * 1664525 + 1013904223) >>> 0) % pool.length
  const [second] = pool.splice(secondIdx, 1)
  return [first, second]
}

export function hasPendingRoomAttention(economy: EconomyState, profileId: string, day: string): boolean {
  const care = syncCareForDay(economy.care, day)
  const status = careStatusInfo(care)
  if (status.needsAttention) return true
  const goals = dailyCareGoalsFor(profileId, day)
  return goals.some(g => !care.goalsDone.includes(g.id))
}

function completeCareGoalIfActive(
  economy: EconomyState,
  care: CareState,
  profileId: string,
  day: string,
  goalId: CareGoalId,
): { nextCare: CareState; goldEarned: number } {
  const activeGoals = dailyCareGoalsFor(profileId, day)
  if (!activeGoals.some(g => g.id === goalId) || care.goalsDone.includes(goalId)) {
    return { nextCare: care, goldEarned: 0 }
  }
  const nextDone = [...care.goalsDone, goalId]
  let goldEarned = GOLD_RATES.careGoal
  let bonusClaimed = Boolean(care.goalsBonusClaimed)
  if (!bonusClaimed && activeGoals.every(g => nextDone.includes(g.id))) {
    goldEarned += GOLD_RATES.careGoalsAllBonus
    bonusClaimed = true
  }
  return {
    goldEarned,
    nextCare: { ...care, goalsDay: day, goalsDone: nextDone, goalsBonusClaimed: bonusClaimed },
  }
}

/**
 * Anti-repeat gold award:
 * Same (day + key) NEVER awards gold twice; gold never decreases; prunes old days for MAX_BACKUP_BYTES safety.
 */
export function awardGoldWithKey(
  economy: EconomyState,
  day: string,
  key: string,
  amount: number,
): { next: EconomyState; awarded: number } {
  const safeAmt = Math.max(0, Math.floor(amount))
  if (safeAmt <= 0) return { next: economy, awarded: 0 }
  const pruned = pruneGoldSources(economy.goldSources, day)
  const todayKeys = pruned[day] ?? []
  if (todayKeys.includes(key)) return { next: economy, awarded: 0 }
  return {
    awarded: safeAmt,
    next: {
      ...economy,
      gold: Math.max(0, economy.gold ?? 0) + safeAmt,
      goldSources: {
        ...pruned,
        [day]: [...todayKeys, key].slice(-150),
      },
    },
  }
}

export type FeedResult = {
  next: EconomyState
  ok: boolean
  reason?: 'full-for-today' | 'treat-limit' | 'locked' | 'out-of-stock' | 'unknown-food'
  pose: FoodReactionPose | 'happy'
  reactionLine: string
  bonusXp: number
  goalGold: number
}

export function feedMowja(
  economy: EconomyState,
  foodId: string,
  day: string,
  profileId: string,
  learning: LearningState,
  lessonsList: Lesson[],
): FeedResult {
  const food = findFood(foodId)
  if (!food) {
    return { next: economy, ok: false, reason: 'unknown-food', pose: 'happy', reactionLine: 'اختر وجبة من السلة!', bonusXp: 0, goalGold: 0 }
  }
  const care = syncCareForDay(economy.care, day)
  if (care.fedToday >= MAX_FEEDS_PER_DAY) {
    return {
      next: { ...economy, care },
      ok: false,
      reason: 'full-for-today',
      pose: 'happy',
      reactionLine: 'شبعانة ومرتاحة الآن! لنكمل مغامرة جديدة في الخريطة.',
      bonusXp: 0,
      goalGold: 0,
    }
  }
  if (food.isTreat && (care.treatToday ?? 0) >= MAX_TREATS_PER_DAY) {
    return {
      next: { ...economy, care },
      ok: false,
      reason: 'treat-limit',
      pose: 'happy',
      reactionLine: 'يكفي قطعة حلوى واحدة اليوم! لنجرّب وجبة صحية لذيذة.',
      bonusXp: 0,
      goalGold: 0,
    }
  }
  const unlock = isFoodUnlocked(food, learning, lessonsList)
  if (!unlock.unlocked) {
    return {
      next: { ...economy, care },
      ok: false,
      reason: 'locked',
      pose: 'happy',
      reactionLine: unlock.label,
      bonusXp: 0,
      goalGold: 0,
    }
  }
  const inv = normalizeFoodInventory(economy.food)
  const qty = inv[food.id] ?? 0
  if (qty <= 0) {
    return {
      next: { ...economy, care },
      ok: false,
      reason: 'out-of-stock',
      pose: 'happy',
      reactionLine: 'نفد هذا الصنف من السلة! يمكنك شراؤه بالذهب من المتجر.',
      bonusXp: 0,
      goalGold: 0,
    }
  }

  const nextInv = { ...inv }
  if (qty <= 1) delete nextInv[food.id]
  else nextInv[food.id] = qty - 1

  let nextCare: CareState = {
    ...care,
    fullness: Math.min(CARE_MAX, care.fullness + food.fullness),
    joy: Math.min(CARE_MAX, care.joy + food.joy),
    fedDay: day,
    fedToday: care.fedToday + 1,
    treatDay: day,
    treatToday: food.isTreat ? (care.treatToday ?? 0) + 1 : (care.treatToday ?? 0),
  }

  const goalRes = completeCareGoalIfActive(economy, nextCare, profileId, day, 'care-feed')
  nextCare = goalRes.nextCare

  return {
    ok: true,
    pose: food.pose,
    reactionLine: food.reactionLine,
    bonusXp: FEED_XP_BONUS,
    goalGold: goalRes.goldEarned,
    next: {
      ...economy,
      gold: Math.max(0, economy.gold ?? 0) + goalRes.goldEarned,
      bonusXp: (economy.bonusXp ?? 0) + FEED_XP_BONUS,
      food: nextInv,
      care: nextCare,
    },
  }
}

export type PetInteraction = {
  next: EconomyState
  reaction: 'laugh' | 'hop' | 'curious'
  pose: 'happy' | 'celebrating' | 'curious'
  line: string
  joyGained: number
  goalGold: number
  tapsToday: number
}

const PET_LINES = {
  laugh: ['هاها! الدغدغة تضحكني كثيرًا!', 'هيهي! أنت صديق لطيف جدًا!'],
  hop: ['قفزة سعادة في غرفة الوادي!', 'ياي! اللعب معك ممتع جدًا!'],
  curious: ['همم؟ هل نلعب جولة سؤال سريع؟', 'أين سنغامر اليوم على الخريطة؟'],
} as const

/**
 * Deterministic touch/tickle interaction (zero Math.random):
 * Cycles laugh -> hop -> curious, grants +6 joy every 5 taps (max 10 taps/day), zero gold.
 */
export function petMowja(economy: EconomyState, day: string, profileId: string): PetInteraction {
  const care = syncCareForDay(economy.care, day)
  const tapIndex = care.tapsToday
  const cycle = tapIndex % 3
  const reaction: 'laugh' | 'hop' | 'curious' = cycle === 0 ? 'laugh' : cycle === 1 ? 'hop' : 'curious'
  const pose: 'happy' | 'celebrating' | 'curious' = cycle === 0 ? 'happy' : cycle === 1 ? 'celebrating' : 'curious'
  const lines = PET_LINES[reaction]
  const line = lines[Math.floor(tapIndex / 3) % lines.length]

  if (care.tapsToday >= MAX_TAPS_PER_DAY) {
    return {
      next: { ...economy, care },
      reaction,
      pose: 'happy',
      line: 'موجة مرتاحة ومسرورة جدًا من اللعب اليوم!',
      joyGained: 0,
      goalGold: 0,
      tapsToday: care.tapsToday,
    }
  }

  const nextTaps = care.tapsToday + 1
  const joyGained = nextTaps % TAPS_PER_JOY_REWARD === 0 ? TAP_JOY_BONUS : 0
  let nextCare: CareState = {
    ...care,
    joy: Math.min(CARE_MAX, care.joy + joyGained),
    tapDay: day,
    tapsToday: nextTaps,
  }

  let goalGold = 0
  if (nextTaps >= TAPS_PER_JOY_REWARD) {
    const goalRes = completeCareGoalIfActive(economy, nextCare, profileId, day, 'care-play')
    nextCare = goalRes.nextCare
    goalGold = goalRes.goldEarned
  }

  return {
    reaction,
    pose,
    line,
    joyGained,
    goalGold,
    tapsToday: nextTaps,
    next: {
      ...economy,
      gold: Math.max(0, economy.gold ?? 0) + goalGold,
      care: nextCare,
    },
  }
}

export function toggleRoomDecor(
  economy: EconomyState,
  decorId: string,
  day: string,
  profileId: string,
): { next: EconomyState; placed: boolean; goalGold: number } {
  const decor = normalizeRoomDecor(economy.decor)
  if (!decor.owned.includes(decorId)) {
    return { next: economy, placed: false, goalGold: 0 }
  }
  const care = syncCareForDay(economy.care, day)
  const isPlaced = decor.placed.includes(decorId)
  const nextPlaced = isPlaced
    ? decor.placed.filter(id => id !== decorId)
    : [...decor.placed, decorId].slice(-MAX_PLACED_DECOR)

  let nextCare = care
  let goalGold = 0
  if (!isPlaced) {
    const goalRes = completeCareGoalIfActive(economy, care, profileId, day, 'care-decor')
    nextCare = goalRes.nextCare
    goalGold = goalRes.goldEarned
  }

  return {
    placed: !isPlaced,
    goalGold,
    next: {
      ...economy,
      gold: Math.max(0, economy.gold ?? 0) + goalGold,
      decor: { ...decor, placed: nextPlaced },
      care: nextCare,
    },
  }
}

export function recordQuickQuestionWin(
  economy: EconomyState,
  day: string,
  profileId: string,
): { next: EconomyState; goldAwarded: number; goalGold: number; quickToday: number } {
  const care = syncCareForDay(economy.care, day)
  if (care.quickToday >= MAX_QUICK_QUESTIONS_PER_DAY) {
    return { next: { ...economy, care }, goldAwarded: 0, goalGold: 0, quickToday: care.quickToday }
  }
  const nextQuick = care.quickToday + 1
  let nextCare: CareState = {
    ...care,
    joy: Math.min(CARE_MAX, care.joy + 4),
    quickDay: day,
    quickToday: nextQuick,
  }
  const goalRes = completeCareGoalIfActive(economy, nextCare, profileId, day, 'care-quick')
  nextCare = goalRes.nextCare

  return {
    goldAwarded: GOLD_RATES.quickQuestion,
    goalGold: goalRes.goldEarned,
    quickToday: nextQuick,
    next: {
      ...economy,
      gold: Math.max(0, economy.gold ?? 0) + GOLD_RATES.quickQuestion + goalRes.goldEarned,
      care: nextCare,
    },
  }
}

/**
 * Atomic shop purchase for both Gem and Gold items:
 * - Never allows negative balance
 * - Prevents double purchase of permanent items (including roomDecor)
 * - Caps food inventory at FOOD_INVENTORY_CAP (20)
 */
export function bathMowja(
  economy: EconomyState,
  day: string,
): { next: EconomyState; ok: boolean; joyGained: number; line: string } {
  const care = syncCareForDay(economy.care, day)
  const done = care.bathsToday ?? 0
  if (done >= MAX_BATHS_PER_DAY) {
    return {
      next: { ...economy, care },
      ok: false,
      joyGained: 0,
      line: 'موجة نظيفة ومنتعشة جدًا اليوم! رائحة الصابون رائعة!',
    }
  }
  const joyGained = 8
  return {
    ok: true,
    joyGained,
    line: 'فقاعات منعشة! يا سلام على حمّام الساحل الدافئ!',
    next: {
      ...economy,
      care: {
        ...care,
        joy: Math.min(CARE_MAX, care.joy + joyGained),
        bathDay: day,
        bathsToday: done + 1,
      },
    },
  }
}

export function napMowja(
  economy: EconomyState,
  day: string,
): { next: EconomyState; ok: boolean; joyGained: number; line: string } {
  const care = syncCareForDay(economy.care, day)
  const done = care.napsToday ?? 0
  if (done >= MAX_NAPS_PER_DAY) {
    return {
      next: { ...economy, care },
      ok: false,
      joyGained: 0,
      line: 'موجة أخذت قيلولتها الهادئة وهي نشيطة ومرتاحة الآن!',
    }
  }
  const joyGained = 6
  return {
    ok: true,
    joyGained,
    line: 'قيلولة دافئة تحت نجوم الوادي... تصبحين على خير يا موجة!',
    next: {
      ...economy,
      care: {
        ...care,
        joy: Math.min(CARE_MAX, care.joy + joyGained),
        napDay: day,
        napsToday: done + 1,
      },
    },
  }
}

export function purchaseShopItem(
  economy: EconomyState,
  item: ShopItem,
): { next: EconomyState; ok: boolean; reason?: 'insufficient-funds' | 'already-owned' | 'inventory-full' } {
  const currency = item.currency ?? 'gem'
  const goldCost = currency === 'gold' ? item.price : 0
  const gemCost = currency === 'gem' ? item.price : Math.max(0, item.gemPrice ?? 0)
  const curGold = Math.max(0, economy.gold ?? 0)
  const curGems = Math.max(0, economy.gems)
  if (curGold < goldCost || curGems < gemCost) {
    return { next: economy, ok: false, reason: 'insufficient-funds' }
  }
  const nextGold = curGold - goldCost
  const nextGems = curGems - gemCost

  if (item.category === 'food') {
    const inv = normalizeFoodInventory(economy.food)
    const curQty = inv[item.id] ?? 0
    if (curQty >= FOOD_INVENTORY_CAP) {
      return { next: economy, ok: false, reason: 'inventory-full' }
    }
    return {
      ok: true,
      next: {
        ...economy,
        gold: nextGold,
        gems: nextGems,
        food: { ...inv, [item.id]: curQty + 1 },
      },
    }
  }

  if (item.category === 'roomDecor') {
    const decor = normalizeRoomDecor(economy.decor)
    if (decor.owned.includes(item.id) || !findRoomDecor(item.id)) {
      return { next: economy, ok: false, reason: 'already-owned' }
    }
    const nextPlaced = decor.placed.length < MAX_PLACED_DECOR ? [...decor.placed, item.id] : decor.placed
    return {
      ok: true,
      next: {
        ...economy,
        gold: nextGold,
        gems: nextGems,
        decor: {
          owned: [...decor.owned, item.id],
          placed: nextPlaced,
        },
      },
    }
  }

  if (item.consumable) {
    const inv = { ...(economy.inventory ?? {}) }
    const boosts = {
      xpCharges: economy.activeBoosts?.xpCharges ?? 0,
      streakShield: Boolean(economy.activeBoosts?.streakShield),
    }
    if (item.id === 'extra-heart') inv['extra-heart'] = (inv['extra-heart'] ?? 0) + 1
    if (item.id === 'xp-boost') boosts.xpCharges += 3
    if (item.id === 'streak-shield') boosts.streakShield = true
    return {
      ok: true,
      next: {
        ...economy,
        gems: nextGems,
        gold: nextGold,
        inventory: inv,
        activeBoosts: boosts,
      },
    }
  }

  if (economy.owned.includes(item.id)) {
    return { next: economy, ok: false, reason: 'already-owned' }
  }

  const nextEquipped = { ...economy.equipped }
  if (
    item.category === 'skin' ||
    item.category === 'pet' ||
    item.category === 'vfx' ||
    item.category === 'theme' ||
    item.category === 'palette' ||
    item.category === 'decor'
  ) {
    nextEquipped[item.category] = item.id
  }

  return {
    ok: true,
    next: {
      ...economy,
      gems: nextGems,
      gold: nextGold,
      owned: [...economy.owned, item.id],
      equipped: nextEquipped,
    },
  }
}

/**
 * Pluggable interface for Mowja's Quick Question — designed to be swapped with
 * the Question Bank (Phase 2) later without touching QuickQuestion.tsx.
 */
export interface QuickQuestionProvider {
  getQuestion(
    profileId: string,
    day: string,
    index: number,
    learning: LearningState,
    lessonsList: Lesson[],
  ): Activity | null
}

function isQuickEligible(act: Activity): boolean {
  return (
    act.kind === 'choose' &&
    act.answer.length === 1 &&
    act.items.length >= 2 &&
    !act.audio?.startsWith('en.')
  )
}

export const defaultQuickQuestionProvider: QuickQuestionProvider = {
  getQuestion(profileId, day, index, learning, lessonsList) {
    const completedIds = new Set(Object.keys(learning.completed))
    const completedLessons = lessonsList.filter(l => completedIds.has(l.id))
    const sourceLessons = completedLessons.length > 0 ? completedLessons : lessonsList.slice(0, 5)
    const pool: Activity[] = []
    for (const lesson of sourceLessons) {
      for (const act of lesson.activities) {
        if (isQuickEligible(act)) pool.push(act)
      }
    }
    if (pool.length === 0) return null
    const idx = hashSeed(`${profileId}:quick:${day}:${index}`) % pool.length
    return pool[idx]
  },
}
