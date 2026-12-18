import { createLearningState } from '../src/engine'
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
 * - Opens daily chest, completes 1–2 workshops/day, achieves 1 perfect lesson/day
 * - Claims all earned daily quests, weekly quests, monthly challenges,
 *   level-up rewards, streak milestones, and weekly chests.
 * - Zero Math.random; 100% reproducible.
 */
export function runEconomySimulation(days = 90, profileId = 'sim-diligent-child'): EconomySimReport {
  const startDay = '2026-01-01'
  const learning = createLearningState()
  let economy: EconomyState = defaultEconomy()
  const initialGems = economy.gems

  let questXp = 0
  let questGems = 0
  const milestones = [3, 5, 8, 10, 15]
  const levelDays: Record<number, number | null> = { 3: null, 5: null, 8: null, 10: null, 15: null }

  for (let dayIdx = 0; dayIdx < days; dayIdx++) {
    const day = addDays(startDay, dayIdx)

    // 1. Daily chest (+15 gems, +XP_RATES.dailyChest)
    economy = recordDayMetric(economy, day, 'chests', 1, 15, XP_RATES.dailyChest)

    // 2. One interactive workshop win per day (+4 gems, +XP_RATES.workshop)
    economy = recordDayMetric(economy, day, 'workshops', 1, 4, XP_RATES.workshop)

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
    }

    // 4. Claim completed daily quests (5 deterministic quests/day)
    const daily = dailyQuestsFor(profileId, day)
    for (const q of daily) {
      const res = claimDailyQuest(economy, day, q)
      if (res.claimed) {
        economy = res.next
        questGems += q.reward
        questXp += q.xpReward
      }
    }

    // 5. Claim completed weekly quests
    for (const wq of WEEKLY_QUESTS) {
      const res = claimWeeklyQuest(economy, day, wq)
      if (res.claimed) {
        economy = res.next
        questGems += wq.reward
        questXp += wq.xpReward
      }
    }

    // 6. Claim completed monthly challenges
    for (const mq of MONTHLY_CHALLENGES) {
      const res = claimMonthlyChallenge(economy, day, mq)
      if (res.claimed) {
        economy = res.next
        questGems += mq.reward
        questXp += mq.xpReward
      }
    }

    // 7. Claim weekly chest (5 of 7 days)
    const wkChest = claimWeeklyChest(economy, learning, day)
    if (wkChest.gems > 0) {
      economy = wkChest.next
    }

    // 8. Claim streak milestones (3, 7, 14, 30 days)
    const streak = computeStreakDays(learning, day)
    for (const ms of STREAK_MILESTONES) {
      const sr = claimStreakReward(economy, ms.days, streak)
      if (sr.gems > 0) {
        economy = sr.next
      }
    }

    // 9. Check level & claim level-up gem rewards (level * 5)
    const curXp = computeTotalXp(learning, economy)
    const curLvl = levelFromXp(curXp, economy.maxLevelReached ?? 1).level
    if (curLvl > (economy.maxLevelReached ?? 1)) {
      economy = { ...economy, maxLevelReached: curLvl }
    }
    for (const pendingLvl of claimableLevels(curLvl, economy)) {
      economy = claimLevelReward(economy, pendingLvl, curLvl).next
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

  const permanentItems = SHOP_ITEMS.filter(item => !item.consumable && item.price > 0)
  const permanentShopTotalCost = permanentItems.reduce((sum, item) => sum + item.price, 0)
  const daysToBuyAllPermanent = avgGemsPerDay > 0 ? permanentShopTotalCost / avgGemsPerDay : Infinity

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
    permanentShopItemCount: permanentItems.length,
    daysToBuyAllPermanent,
    finalLevel,
  }
}

function formatTable(r: EconomySimReport) {
  console.log(`\n=== Takka Economy Simulation (${r.days} Days · Diligent Child: 4 lessons/day, 20 correct/day) ===`)
  console.table([
    { Metric: 'Avg XP / day', Value: r.avgXpPerDay.toFixed(1) },
    { Metric: 'Total XP (90d)', Value: r.totalXp },
    { Metric: 'Quest XP share (%)', Value: `${(r.questXpShare * 100).toFixed(1)}%` },
    { Metric: 'Avg Gems / day', Value: r.avgGemsPerDay.toFixed(1) },
    { Metric: 'Total Gems earned (90d)', Value: r.totalGemsEarned },
    { Metric: 'Quest Gems share (%)', Value: `${(r.questGemShare * 100).toFixed(1)}%` },
    { Metric: 'Permanent shop items', Value: `${r.permanentShopItemCount} items (${r.permanentShopTotalCost} gems)` },
    { Metric: 'Days to buy all permanent shop', Value: r.daysToBuyAllPermanent.toFixed(1) },
    { Metric: 'Day reaching Level 3', Value: r.levelDays[3] ?? '—' },
    { Metric: 'Day reaching Level 5', Value: r.levelDays[5] ?? '—' },
    { Metric: 'Day reaching Level 8', Value: r.levelDays[8] ?? '—' },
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
