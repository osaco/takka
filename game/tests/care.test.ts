import { describe, expect, it } from 'vitest'
import {
  awardGoldWithKey,
  bathMowja,
  napMowja,
  CARE_FLOOR,
  careStatusInfo,
  dailyCareGoalsFor,
  defaultQuickQuestionProvider,
  FEED_XP_BONUS,
  feedMowja,
  FOOD_INVENTORY_CAP,
  GOLD_RATES,
  MAX_FEEDS_PER_DAY,
  MAX_QUICK_QUESTIONS_PER_DAY,
  MAX_TAPS_PER_DAY,
  petMowja,
  pruneGoldSources,
  purchaseShopItem,
  recordQuickQuestionWin,
  syncCareForDay,
  toggleRoomDecor,
} from '../src/care-store'
import { createLearningState, lessonStatus } from '../src/engine'
import { findFood, FOOD_CATALOG, isFoodUnlocked, ROOM_DECOR_CATALOG } from '../src/food-catalog'
import { defaultEconomy, isEconomyState, normalizeEconomy, SHOP_ITEMS } from '../src/gems-store'
import type { EconomyState } from '../src/gems-store'
import { lessons } from '../src/lessons'
import { empty, parseBackup } from '../src/store'
import { runEconomySimulation } from '../tools/economy-sim'

describe('Mowja Room: Care, Gold Currency, Food Mastery Unlocks & Guardrails', () => {
  it('normalizes legacy saves without care/gold fields and sanitizes corrupted values safely', () => {
    const legacy = normalizeEconomy({
      gems: 55,
      owned: ['explorer-hat'],
      equipped: { skin: 'explorer-hat', pet: null, vfx: 'sparks-gold', theme: 'theme-sunset' },
    })
    expect(isEconomyState(legacy)).toBe(true)
    expect(legacy.gold).toBeGreaterThanOrEqual(0)
    expect(legacy.care?.fullness).toBeGreaterThanOrEqual(CARE_FLOOR)
    expect(legacy.care?.joy).toBeGreaterThanOrEqual(CARE_FLOOR)
    expect(legacy.food?.['food-taboon']).toBe(1)
    expect(legacy.decor).toEqual({ owned: [], placed: [] })

    const corrupt = normalizeEconomy({
      gems: 10,
      gold: -999,
      care: {
        fullness: Number.NaN,
        joy: -50,
        lastCareDay: 'not-a-day',
        fedDay: '2026-01-01',
        fedToday: 99,
        tapDay: '2026-01-01',
        tapsToday: -3,
        quickDay: '2026-01-01',
        quickToday: 50,
        goalsDay: '2026-01-01',
        goalsDone: ['care-feed', 123 as unknown as string],
      },
      food: { 'food-taboon': 999, 'food-olives': -4, 'food-dates': Number.NaN },
      decor: { owned: ['room-rug'], placed: ['room-rug', 'unowned-item'] },
    })
    expect(corrupt.gold).toBe(30)
    expect(corrupt.care?.fullness).toBeGreaterThanOrEqual(CARE_FLOOR)
    expect(corrupt.care?.joy).toBe(CARE_FLOOR)
    expect(corrupt.care?.fedToday).toBe(MAX_FEEDS_PER_DAY)
    expect(corrupt.care?.tapsToday).toBe(0)
    expect(corrupt.care?.quickToday).toBe(MAX_QUICK_QUESTIONS_PER_DAY)
    expect(corrupt.care?.goalsDone).toEqual(['care-feed'])
    expect(corrupt.food?.['food-taboon']).toBe(FOOD_INVENTORY_CAP)
    expect(corrupt.food?.['food-olives']).toBeUndefined()
    expect(corrupt.decor?.placed).toEqual(['room-rug'])
    expect(isEconomyState({ ...legacy, gold: -5 })).toBe(false)
  })

  it('never drops fullness or joy below floor (30) even after 365 days of absence and uses gentle copy', () => {
    const start = syncCareForDay(defaultEconomy().care, '2026-01-01')
    const afterYear = syncCareForDay(start, '2027-01-01')
    expect(afterYear.fullness).toBe(CARE_FLOOR)
    expect(afterYear.joy).toBe(CARE_FLOOR)
    expect(afterYear.fedToday).toBe(0)
    expect(afterYear.tapsToday).toBe(0)
    expect(afterYear.quickToday).toBe(0)
    expect(afterYear.goalsDone).toEqual([])

    const status = careStatusInfo(afterYear)
    expect(status.mood).toBe('sleepy')
    expect(status.label).not.toMatch(/جوع|مات|مرض|بكاء|حزين/)
    expect(status.subtitle).not.toMatch(/جوع|مات|مرض|بكاء|حزين/)
  })

  it('enforces daily limits for feeding (3/day, treat 1/day), deterministic petting (10/day), and quick questions (3/day)', () => {
    const day = '2026-06-10'
    const profileId = 'child-mowja'
    const learning = createLearningState()
    let eco: EconomyState = {
      ...defaultEconomy(),
      food: { 'food-taboon': 5, 'food-lettuce': 5 },
    }

    // 3 feeds succeed, 4th returns full-for-today
    for (let i = 0; i < MAX_FEEDS_PER_DAY; i++) {
      const res = feedMowja(eco, 'food-taboon', day, profileId, learning, [])
      expect(res.ok).toBe(true)
      expect(res.bonusXp).toBe(FEED_XP_BONUS)
      eco = res.next
    }
    const fourthFeed = feedMowja(eco, 'food-taboon', day, profileId, learning, [])
    expect(fourthFeed.ok).toBe(false)
    expect(fourthFeed.reason).toBe('full-for-today')

    // Treat limit (1/day) on a fresh day once unlocked
    const nextDay = '2026-06-11'
    const unlockedLearning = createLearningState()
    // Mark first 6 lessons mastered via independent attempts across 2 distinct days
    for (const l of lessons.slice(0, 6)) {
      unlockedLearning.completed[l.id] = '2026-06-01'
      for (const act of l.activities.slice(0, 2)) {
        unlockedLearning.attempts.push(
          {
            lessonId: l.id,
            activityId: act.id,
            family: act.kind,
            role: 'INDEPENDENT',
            day: '2026-06-01',
            sessionId: 1,
            mode: 'lesson',
            correct: true,
            hinted: false,
            fresh: true,
            eligible: true,
          },
          {
            lessonId: l.id,
            activityId: act.id,
            family: act.kind,
            role: 'REVIEW',
            day: '2026-06-03',
            sessionId: 2,
            mode: 'review',
            correct: true,
            hinted: false,
            fresh: true,
            eligible: true,
          },
        )
      }
    }
    const maamoul = findFood('food-maamoul')!
    const masteredCount = lessons.filter(l => lessonStatus(unlockedLearning, l).mastered).length
    if (masteredCount >= 6) {
      let treatEco = { ...eco, food: { 'food-maamoul': 3 } }
      const t1 = feedMowja(treatEco, maamoul.id, nextDay, profileId, unlockedLearning, lessons)
      expect(t1.ok).toBe(true)
      const t2 = feedMowja(t1.next, maamoul.id, nextDay, profileId, unlockedLearning, lessons)
      expect(t2.ok).toBe(false)
      expect(t2.reason).toBe('treat-limit')
    }

    // Deterministic touch cycle: laugh -> hop -> curious, joy bonus at tap 5 & 10, capped at 10/day
    const reactions: string[] = []
    let totalJoyGain = 0
    for (let i = 0; i < MAX_TAPS_PER_DAY; i++) {
      const p = petMowja(eco, day, profileId)
      reactions.push(p.reaction)
      totalJoyGain += p.joyGained
      eco = p.next
    }
    expect(reactions.slice(0, 6)).toEqual(['laugh', 'hop', 'curious', 'laugh', 'hop', 'curious'])
    expect(totalJoyGain).toBe(12)
    const tap11 = petMowja(eco, day, profileId)
    expect(tap11.joyGained).toBe(0)
    expect(tap11.tapsToday).toBe(MAX_TAPS_PER_DAY)

    // Quick questions: 3/day cap
    for (let i = 0; i < MAX_QUICK_QUESTIONS_PER_DAY; i++) {
      const q = recordQuickQuestionWin(eco, day, profileId)
      expect(q.goldAwarded).toBe(GOLD_RATES.quickQuestion)
      eco = q.next
    }
    const q4 = recordQuickQuestionWin(eco, day, profileId)
    expect(q4.goldAwarded).toBe(0)
  })

  it('guards anti-repeat gold awards and prunes old goldSources keys for backup size safety', () => {
    let eco = defaultEconomy()
    const g1 = awardGoldWithKey(eco, '2026-06-10', 'lesson:count-to-five', 10)
    expect(g1.awarded).toBe(10)
    const g2 = awardGoldWithKey(g1.next, '2026-06-10', 'lesson:count-to-five', 10)
    expect(g2.awarded).toBe(0)
    expect(g2.next.gold).toBe((eco.gold ?? 0) + 10)

    // Negative amount never reduces gold
    const gNeg = awardGoldWithKey(g2.next, '2026-06-10', 'neg-key', -50)
    expect(gNeg.awarded).toBe(0)
    expect(gNeg.next.gold).toBe(g2.next.gold)

    // Pruning drops days older than 7 days
    const manyDays: Record<string, string[]> = {}
    for (let d = 1; d <= 15; d++) {
      manyDays[`2026-06-${String(d).padStart(2, '0')}`] = ['k1']
    }
    const pruned = pruneGoldSources(manyDays, '2026-06-15')
    expect(Object.keys(pruned).length).toBeLessThanOrEqual(7)
    expect(pruned['2026-06-01']).toBeUndefined()
    expect(pruned['2026-06-15']).toEqual(['k1'])
  })

  it('executes atomic shop purchases without negative balances or double-buying permanent items', () => {
    const rug = SHOP_ITEMS.find(i => i.id === 'room-rug')!
    const taboon = SHOP_ITEMS.find(i => i.id === 'food-taboon')!

    const poor = { ...defaultEconomy(), gold: 5 }
    const failBuy = purchaseShopItem(poor, rug)
    expect(failBuy.ok).toBe(false)
    expect(failBuy.reason).toBe('insufficient-funds')
    expect(failBuy.next.gold).toBe(5)

    const rich = { ...defaultEconomy(), gold: 1000 }
    const buyRug = purchaseShopItem(rich, rug)
    expect(buyRug.ok).toBe(true)
    expect(buyRug.next.gold).toBe(1000 - rug.price)
    expect(buyRug.next.decor?.owned).toContain('room-rug')
    expect(buyRug.next.decor?.placed).toContain('room-rug')

    // Double-buy prevented
    const doubleRug = purchaseShopItem(buyRug.next, rug)
    expect(doubleRug.ok).toBe(false)
    expect(doubleRug.reason).toBe('already-owned')
    expect(doubleRug.next.gold).toBe(buyRug.next.gold)

    // Toggle decor placement
    const toggledOff = toggleRoomDecor(buyRug.next, 'room-rug', '2026-06-10', 'child-1')
    expect(toggledOff.placed).toBe(false)
    expect(toggledOff.next.decor?.placed).not.toContain('room-rug')

    // Food inventory cap (20)
    const fullFood = { ...rich, food: { 'food-taboon': FOOD_INVENTORY_CAP } }
    const overCap = purchaseShopItem(fullFood, taboon)
    expect(overCap.ok).toBe(false)
    expect(overCap.reason).toBe('inventory-full')
  })

  it('locks advanced foods by mastery status and preserves care/gold fields in unified backup', () => {
    const learning = createLearningState()
    const orange = findFood('food-orange')!
    expect(isFoodUnlocked(orange, learning, lessons).unlocked).toBe(false)

    // Deterministic daily care goals & quick question provider
    const gA = dailyCareGoalsFor('child-1', '2026-06-10')
    const gB = dailyCareGoalsFor('child-1', '2026-06-10')
    expect(gA).toHaveLength(2)
    expect(gA.map(g => g.id)).toEqual(gB.map(g => g.id))

    const q1 = defaultQuickQuestionProvider.getQuestion('child-1', '2026-06-10', 0, learning, lessons)
    const q2 = defaultQuickQuestionProvider.getQuestion('child-1', '2026-06-10', 0, learning, lessons)
    expect(q1).not.toBeNull()
    expect(q1?.id).toBe(q2?.id)

    // Backup round-trip
    const save = empty()
    save.profiles[0].economy = {
      ...defaultEconomy(),
      gold: 345,
      food: { 'food-taboon': 3, 'food-dates': 2 },
      decor: { owned: ['room-rug', 'room-lantern'], placed: ['room-rug'] },
      goldSources: { '2026-06-10': ['lesson:count-to-five'] },
    }
    const parsed = parseBackup(JSON.stringify(save), lessons)
    expect(parsed.profiles[0].economy?.gold).toBe(345)
    expect(parsed.profiles[0].economy?.food?.['food-dates']).toBe(2)
    expect(parsed.profiles[0].economy?.decor?.owned).toEqual(['room-rug', 'room-lantern'])
  })

  it('guards 90-day Gold & Mowja Room ratios (2-3x gems, 20-25% food cost, 45-60d decor, <=5% care XP)', () => {
    expect(FOOD_CATALOG.length).toBe(11)
    expect(ROOM_DECOR_CATALOG.filter(d => !d.gemPrice).length).toBe(11)
    expect(ROOM_DECOR_CATALOG.filter(d => Boolean(d.gemPrice)).length).toBeGreaterThanOrEqual(5)

    const sim = runEconomySimulation(90)
    expect(sim.goldToGemRatio).toBeGreaterThanOrEqual(2.0)
    expect(sim.goldToGemRatio).toBeLessThanOrEqual(3.0)

    expect(sim.foodCostShareOfGold).toBeGreaterThanOrEqual(0.2)
    expect(sim.foodCostShareOfGold).toBeLessThanOrEqual(0.25)

    expect(sim.daysToBuyAllRoomDecor).toBeGreaterThanOrEqual(45)
    expect(sim.daysToBuyAllRoomDecor).toBeLessThanOrEqual(60)

    expect(sim.careXpShare).toBeLessThanOrEqual(0.05)
  })
  it('supports dual-currency (Gold + Gems) furniture atomically and daily bath/nap actions', () => {
    const bed = SHOP_ITEMS.find(i => i.id === 'room-cozy-bed')!
    expect(bed.price).toBe(300)
    expect(bed.gemPrice).toBe(50)

    // Short on gems -> atomic failure, zero deduction
    const noGems = purchaseShopItem({ ...defaultEconomy(), gold: 500, gems: 10 }, bed)
    expect(noGems.ok).toBe(false)
    expect(noGems.next.gold).toBe(500)
    expect(noGems.next.gems).toBe(10)

    // Short on gold -> atomic failure, zero deduction
    const noGold = purchaseShopItem({ ...defaultEconomy(), gold: 100, gems: 100 }, bed)
    expect(noGold.ok).toBe(false)
    expect(noGold.next.gold).toBe(100)
    expect(noGold.next.gems).toBe(100)

    // Enough of both -> atomic deduction of both Gold and Gems
    const okBuy = purchaseShopItem({ ...defaultEconomy(), gold: 500, gems: 80 }, bed)
    expect(okBuy.ok).toBe(true)
    expect(okBuy.next.gold).toBe(200)
    expect(okBuy.next.gems).toBe(30)
    expect(okBuy.next.decor?.owned).toContain('room-cozy-bed')

    // Bath (2/day cap) & Nap (1/day cap)
    const day = '2026-06-12'
    const b1 = bathMowja(okBuy.next, day)
    expect(b1.ok).toBe(true)
    const b2 = bathMowja(b1.next, day)
    expect(b2.ok).toBe(true)
    expect(bathMowja(b2.next, day).ok).toBe(false)

    const n1 = napMowja(b2.next, day)
    expect(n1.ok).toBe(true)
    expect(napMowja(n1.next, day).ok).toBe(false)
  })
})
