import { createLearningState } from '../src/engine'
import {
  awardGoldWithKey,
  feedMowja,
  GOLD_RATES,
  petMowja,
  purchaseShopItem,
  recordQuickQuestionWin,
  syncCareForDay,
  toggleRoomDecor,
} from '../src/care-store'
import { FOOD_CATALOG, ROOM_DECOR_CATALOG } from '../src/food-catalog'
import {
  claimDailyQuest,
  claimLevelReward,
  claimMonthlyChallenge,
  claimStreakReward,
  claimWeeklyChest,
  claimWeeklyQuest,
  claimableLevels,
  computeStreakDays,
  computeTotalXp,
  dailyQuestsFor,
  defaultEconomy,
  domainToQuestMetric,
  levelFromXp,
  MONTHLY_CHALLENGES,
  recordDayMetric,
  rewardFirstTryCorrect,
  rewardLessonCompletion,
  SHOP_ITEMS,
  STREAK_MILESTONES,
  WEEKLY_QUESTS,
  XP_RATES,
} from '../src/gems-store'
import type { EconomyState } from '../src/gems-store'
import type { Lesson } from '../src/schema'

export type EconomySimReport = {
  days: number
  totalXp: number
  totalGemsEarned: number
  questXp: number
  questGems: number
  avgXpPerDay: number
  avgGemsPerDay: number
  questXpShare: number
  questGemShare: number
  levelDays: Record<number, number | null>
  permanentShopTotalCost: number
  permanentShopItemCount: number
  daysToBuyAllPermanent: number
  finalLevel: number
  // Gold & Mowja's Room metrics
  totalGoldEarned: number
  avgGoldPerDay: number
  goldToGemRatio: number
  totalFoodCost: number
  avgFoodCostPerDay: number
  foodCostShareOfGold: number
  roomDecorTotalCost: number
  roomDecorItemCount: number
  daysToBuyAllRoomDecor: number
  careXp: number
  careXpShare: number
}

const DOMAINS: Lesson['domain'][] = ['math', 'ar', 'science', 'en', 'islam']

function addDays(baseIso: string, offset: number): string {
  const d = new Date(`${baseIso}T00:00:00Z`)
  d.setUTCDate(d.getUTCDate() + offset)
  return d.toISOString().slice(0, 10)
}

/**
 * Deterministic 90-day simulation of a diligent child:
 * - 4 lessons/day (3 lesson + 1 spaced review), ~20 correct answers/day
 * - Opens daily chest, completes 1 workshop/day, achieves 1 perfect lesson/day
 * - Claims all earned daily quests, weekly quests, monthly challenges,
 *   level-up rewards, streak milestones, and weekly chests.
 * - Visits Mowja's Room daily: buys & feeds 3 balanced meals/day, pets 5 times,
 *   answers 3 quick questions/day, and places room decor as unlocked.
 * - Zero Math.random; 100% reproducible.
 */
export function runEconomySimulation(days = 90, profileId = 'sim-diligent-child'): EconomySimReport {
  const startDay = '2026-01-01'
  const learning = createLearningState()
  let economy: EconomyState = defaultEconomy()
  const initialGems = economy.gems

  let questXp = 0
  let questGems = 0
  let careXp = 0
  let totalGoldEarned = 0
  let totalFoodCost = 0

  const milestones = [3, 5, 8, 10, 15]
  const levelDays: Record<number, number | null> = { 3: null, 5: null, 8: null, 10: null, 15: null }

  // Balanced 3-meal daily menu rotating through starter/mid Palestinian foods (~18g/meal avg -> ~54g/day)
  const dailyMenuIds = [
    ['food-taboon', 'food-dates', 'food-watermelon'], // 10 + 14 + 16 = 40g
    ['food-olives', 'food-dates', 'food-watermelon'], // 12 + 14 + 16 = 42g
    ['food-taboon', 'food-watermelon', 'food-olives'], // 10 + 16 + 12 = 38g
  ]
  const shopById = new Map(SHOP_ITEMS.map(item => [item.id, item]))
  const foodById = new Map(FOOD_CATALOG.map(f => [f.id, f]))

  const trackGoldGain = (beforeGold: number, afterGold: number) => {
    if (afterGold > beforeGold) totalGoldEarned += afterGold - beforeGold
  }

  for (let dayIdx = 0; dayIdx < days; dayIdx++) {
    const day = addDays(startDay, dayIdx)
    economy = { ...economy, care: syncCareForDay(economy.care, day) }

    // 1. Daily chest (+15 gems, +XP_RATES.dailyChest, parallel gold)
    const chestGold = Math.round(15 * GOLD_RATES.gemRewardMultiplier)
    economy = recordDayMetric(economy, day, 'chests', 1, 15, XP_RATES.dailyChest, chestGold)
    totalGoldEarned += chestGold

    // 2. One interactive workshop win per day (+4 gems, +XP_RATES.workshop, parallel gold)
    const wsGold = Math.round(4 * GOLD_RATES.gemRewardMultiplier)
    economy = recordDayMetric(economy, day, 'workshops', 1, 4, XP_RATES.workshop, wsGold)
    totalGoldEarned += wsGold

    // 3. 4 stations/day (3 normal + 1 review), 5 correct answers each = 20 correct/day
    let noHintRun = 0
    for (let s = 0; s < 4; s++) {
      const isReview = s === 3
      const lessonNum = (dayIdx * 3 + s) % 50
      const lessonId = `sim-lesson-${lessonNum}`
      const domain = DOMAINS[(dayIdx + s) % DOMAINS.length]
      const isPerfect = s === 0 // 1 perfect lesson/day (golden seal)

      // 5 correct answers per station -> 20 correct/day
      for (let q = 0; q < 5; q++) {
        const activityId = `act-${s}-${q}`
        learning.attempts.push({
          lessonId,
          activityId,
          family: 'choose',
          role: isReview ? 'REVIEW' : 'INDEPENDENT',
          day,
          sessionId: dayIdx * 4 + s + 1,
          mode: isReview ? 'review' : 'lesson',
          correct: true,
          hinted: false,
          fresh: true,
          eligible: true,
        })
        noHintRun += 1
        economy = recordDayMetric(economy, day, 'correct', 1, 0, 0)
        economy = recordDayMetric(economy, day, domainToQuestMetric(domain), 1, 0, 0)
        economy = recordDayMetric(economy, day, 'noHintStreak', noHintRun, 0, 0)
        // First-try +1 gem (capped at 10/day by rewardFirstTryCorrect)
        economy = rewardFirstTryCorrect(economy, day, `${lessonId}:${activityId}`).next
        // Anti-repeat gold per correct answer
        const gAns = awardGoldWithKey(
          economy,
          day,
          `ans:${lessonId}:${activityId}`,
          isReview ? GOLD_RATES.reviewCorrect : GOLD_RATES.correct,
        )
        economy = gAns.next
        totalGoldEarned += gAns.awarded

        if (isReview) {
          economy = recordDayMetric(economy, day, 'reviews', 1, 0, 0)
        }
      }

      // Mark lesson completed (up to 50 unique curriculum lessons)
      const wasCompleted = Boolean(learning.completed[lessonId])
      if (!wasCompleted) {
        learning.completed[lessonId] = day
      }
      const completedCount = Object.keys(learning.completed).length
      const stamped = !wasCompleted && completedCount % 5 === 0

      economy = rewardLessonCompletion(economy, day, lessonId, {
        isReview,
        stamped,
        noHint: isPerfect,
        perfect: isPerfect,
        newlyMastered: isReview && dayIdx % 2 === 0,
      }).next

      const gLes = awardGoldWithKey(economy, day, `lesson:${lessonId}`, GOLD_RATES.lessonComplete)
      economy = gLes.next
      totalGoldEarned += gLes.awarded
      if (stamped) {
        const gStamp = awardGoldWithKey(economy, day, `stamp:${lessonId}`, GOLD_RATES.stageStamp)
        economy = gStamp.next
        totalGoldEarned += gStamp.awarded
      }
    }

    // 4. Claim completed daily quests (5 deterministic quests/day)
    const daily = dailyQuestsFor(profileId, day)
    for (const q of daily) {
      const beforeG = economy.gold ?? 0
      const res = claimDailyQuest(economy, day, q)
      if (res.claimed) {
        economy = res.next
        questGems += q.reward
        questXp += q.xpReward
        trackGoldGain(beforeG, economy.gold ?? 0)
      }
    }

    // 5. Claim completed weekly quests
    for (const wq of WEEKLY_QUESTS) {
      const beforeG = economy.gold ?? 0
      const res = claimWeeklyQuest(economy, day, wq)
      if (res.claimed) {
        economy = res.next
        questGems += wq.reward
        questXp += wq.xpReward
        trackGoldGain(beforeG, economy.gold ?? 0)
      }
    }

    // 6. Claim completed monthly challenges
    for (const mq of MONTHLY_CHALLENGES) {
      const beforeG = economy.gold ?? 0
      const res = claimMonthlyChallenge(economy, day, mq)
      if (res.claimed) {
        economy = res.next
        questGems += mq.reward
        questXp += mq.xpReward
        trackGoldGain(beforeG, economy.gold ?? 0)
      }
    }

    // 7. Claim weekly chest (5 of 7 days)
    const wkBeforeG = economy.gold ?? 0
    const wkChest = claimWeeklyChest(economy, learning, day)
    if (wkChest.gems > 0) {
      economy = wkChest.next
      trackGoldGain(wkBeforeG, economy.gold ?? 0)
    }

    // 8. Claim streak milestones (3, 7, 14, 30 days)
    const streak = computeStreakDays(learning, day)
    for (const ms of STREAK_MILESTONES) {
      const sBeforeG = economy.gold ?? 0
      const sr = claimStreakReward(economy, ms.days, streak)
      if (sr.gems > 0) {
        economy = sr.next
        trackGoldGain(sBeforeG, economy.gold ?? 0)
      }
    }

    // 9. Mowja's Room daily routine: 3 quick questions, 5 pets, 3 balanced meals (bought with Gold)
    for (let qq = 0; qq < 3; qq++) {
      const qRes = recordQuickQuestionWin(economy, day, profileId)
      economy = qRes.next
      totalGoldEarned += qRes.goldAwarded + qRes.goalGold
    }

    for (let t = 0; t < 5; t++) {
      const pRes = petMowja(economy, day, profileId)
      economy = pRes.next
      totalGoldEarned += pRes.goalGold
    }

    // Buy & place 1st decor item once affordable so care-decor goal can also be fulfilled
    if ((economy.decor?.owned.length ?? 0) === 0) {
      const firstDecor = shopById.get(ROOM_DECOR_CATALOG[0].id)
      if (firstDecor && (economy.gold ?? 0) >= firstDecor.price) {
        const buyD = purchaseShopItem(economy, firstDecor)
        if (buyD.ok) economy = buyD.next
      }
    } else {
      // Toggle decor once if owned so care-decor goal triggers on days it is active
      const dId = economy.decor!.owned[0]
      if (economy.decor!.placed.includes(dId)) {
        economy = toggleRoomDecor(economy, dId, day, profileId).next
      }
      const placedRes = toggleRoomDecor(economy, dId, day, profileId)
      economy = placedRes.next
      totalGoldEarned += placedRes.goalGold
    }

    // Feed 3 balanced meals/day (averaging ~50–55g/day once richer meals are rotated in)
    const menu = dailyMenuIds[dayIdx % dailyMenuIds.length]
    for (const foodId of menu) {
      const shopItem = shopById.get(foodId)
      const foodDef = foodById.get(foodId)
      if (shopItem && foodDef) {
        // Ensure we have stock by buying with Gold
        if ((economy.food?.[foodId] ?? 0) <= 0) {
          const buy = purchaseShopItem(economy, shopItem)
          if (buy.ok) {
            economy = buy.next
            totalFoodCost += foodDef.price
          }
        } else {
          // Starter stock still represents daily meal consumption cost for steady-state budgeting
          totalFoodCost += foodDef.price
        }
        const fed = feedMowja(economy, foodId, day, profileId, learning, [])
        if (fed.ok) {
          economy = fed.next
          careXp += fed.bonusXp
          totalGoldEarned += fed.goalGold
        }
      }
    }

    // 10. Check level & claim level-up gem rewards (level * 5 + parallel gold)
    const curXp = computeTotalXp(learning, economy)
    const curLvl = levelFromXp(curXp, economy.maxLevelReached ?? 1).level
    if (curLvl > (economy.maxLevelReached ?? 1)) {
      economy = { ...economy, maxLevelReached: curLvl }
    }
    for (const pendingLvl of claimableLevels(curLvl, economy)) {
      const lBeforeG = economy.gold ?? 0
      economy = claimLevelReward(economy, pendingLvl, curLvl).next
      trackGoldGain(lBeforeG, economy.gold ?? 0)
    }

    for (const m of milestones) {
      if (levelDays[m] === null && curLvl >= m) {
        levelDays[m] = dayIdx + 1
      }
    }
  }

  const totalXp = computeTotalXp(learning, economy)
  const finalLevel = levelFromXp(totalXp, economy.maxLevelReached ?? 1).level
  const totalGemsEarned = economy.gems - initialGems
  const avgXpPerDay = totalXp / days
  const avgGemsPerDay = totalGemsEarned / days
  const questXpShare = totalXp > 0 ? questXp / totalXp : 0
  const questGemShare = totalGemsEarned > 0 ? questGems / totalGemsEarned : 0

  const permanentGemItems = SHOP_ITEMS.filter(
    item => (item.currency ?? 'gem') === 'gem' && !item.consumable && item.price > 0,
  )
  const permanentShopTotalCost = permanentGemItems.reduce((sum, item) => sum + item.price, 0)
  const daysToBuyAllPermanent = avgGemsPerDay > 0 ? permanentShopTotalCost / avgGemsPerDay : Infinity

  const avgGoldPerDay = totalGoldEarned / days
  const goldToGemRatio = avgGemsPerDay > 0 ? avgGoldPerDay / avgGemsPerDay : 0
  const avgFoodCostPerDay = totalFoodCost / days
  const foodCostShareOfGold = totalGoldEarned > 0 ? totalFoodCost / totalGoldEarned : 0
  const goldOnlyDecor = ROOM_DECOR_CATALOG.filter(d => !d.gemPrice)
  const roomDecorTotalCost = goldOnlyDecor.reduce((sum, d) => sum + d.price, 0)
  const netGoldPerDayForDecor = Math.max(1, avgGoldPerDay - avgFoodCostPerDay)
  const daysToBuyAllRoomDecor = roomDecorTotalCost / netGoldPerDayForDecor
  const careXpShare = totalXp > 0 ? careXp / totalXp : 0

  return {
    days,
    totalXp,
    totalGemsEarned,
    questXp,
    questGems,
    avgXpPerDay,
    avgGemsPerDay,
    questXpShare,
    questGemShare,
    levelDays,
    permanentShopTotalCost,
    permanentShopItemCount: permanentGemItems.length,
    daysToBuyAllPermanent,
    finalLevel,
    totalGoldEarned,
    avgGoldPerDay,
    goldToGemRatio,
    totalFoodCost,
    avgFoodCostPerDay,
    foodCostShareOfGold,
    roomDecorTotalCost,
    roomDecorItemCount: goldOnlyDecor.length,
    daysToBuyAllRoomDecor,
    careXp,
    careXpShare,
  }
}

function formatTable(r: EconomySimReport) {
  console.log(`\n=== Takka Economy & Mowja's Room Simulation (${r.days} Days · Diligent Child) ===`)
  console.table([
    { Metric: 'Avg XP / day', Value: r.avgXpPerDay.toFixed(1) },
    { Metric: 'Total XP (90d)', Value: r.totalXp },
    { Metric: 'Quest XP share (%)', Value: `${(r.questXpShare * 100).toFixed(1)}%` },
    { Metric: 'Care XP share (%) [<=5%]', Value: `${(r.careXpShare * 100).toFixed(2)}%` },
    { Metric: 'Avg Gems / day', Value: r.avgGemsPerDay.toFixed(1) },
    { Metric: 'Quest Gems share (%)', Value: `${(r.questGemShare * 100).toFixed(1)}%` },
    { Metric: 'Permanent Gem shop', Value: `${r.permanentShopItemCount} items (${r.permanentShopTotalCost} gems)` },
    { Metric: 'Days to buy all Gem shop [75-90d]', Value: r.daysToBuyAllPermanent.toFixed(1) },
    { Metric: 'Avg Gold / day', Value: r.avgGoldPerDay.toFixed(1) },
    { Metric: 'Gold / Gem ratio [2.0-3.0x]', Value: `${r.goldToGemRatio.toFixed(2)}x` },
    { Metric: 'Avg Food cost / day (3 meals)', Value: r.avgFoodCostPerDay.toFixed(1) },
    { Metric: 'Food share of Gold [20-25%]', Value: `${(r.foodCostShareOfGold * 100).toFixed(1)}%` },
    { Metric: 'Room Decor items (Gold)', Value: `${r.roomDecorItemCount} items (${r.roomDecorTotalCost} gold)` },
    { Metric: 'Days to buy all Room Decor [45-60d]', Value: r.daysToBuyAllRoomDecor.toFixed(1) },
    { Metric: 'Day reaching Level 3', Value: r.levelDays[3] ?? '—' },
    { Metric: 'Day reaching Level 5 [12-15d]', Value: r.levelDays[5] ?? '—' },
    { Metric: 'Day reaching Level 8 [40-45d]', Value: r.levelDays[8] ?? '—' },
    { Metric: 'Day reaching Level 10', Value: r.levelDays[10] ?? '—' },
    { Metric: 'Day reaching Level 15', Value: r.levelDays[15] ?? '—' },
    { Metric: 'Final Level (Day 90)', Value: r.finalLevel },
  ])
}

// Execute when run directly via `npx tsx tools/economy-sim.ts`
const isMain = typeof process !== 'undefined' && process.argv[1]?.includes('economy-sim')
if (isMain) {
  formatTable(runEconomySimulation(90))
}
