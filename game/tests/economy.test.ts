import { describe, expect, it } from 'vitest'
import { createLearningState } from '../src/engine'
import {
  ACHIEVEMENTS,
  badgeTierForLevel,
  claimAchievementReward,
  claimDailyQuest,
  claimLevelReward,
  claimMonthlyChallenge,
  claimStreakReward,
  claimWeeklyChest,
  claimWeeklyQuest,
  computeLegacyV1Xp,
  computeTotalXp,
  dailyQuestsFor,
  defaultEconomy,
  FIRST_TRY_DAILY_GEM_CAP,
  isEconomyState,
  legacyV1LevelFromXp,
  levelFromXp,
  migrateEconomy,
  MONTHLY_CHALLENGES,
  normalizeEconomy,
  QUEST_POOL,
  RANK_TITLES,
  recordDayMetric,
  rewardFirstTryCorrect,
  rewardLessonCompletion,
  SHOP_ITEMS,
  WEEKLY_QUESTS,
  XP_MODEL_VERSION,
  XP_RATES,
  xpThresholdForLevel,
} from '../src/gems-store'
import { lessons } from '../src/lessons'
import { empty, parseBackup } from '../src/store'
import { runEconomySimulation } from '../tools/economy-sim'

describe('Takka Economy: XP v2, legacy v1 migration, gem rewards, quests, achievements, shop', () => {
  it('validates and normalizes legacy economy state safely with optional fields', () => {
    const base = defaultEconomy()
    expect(isEconomyState(base)).toBe(true)
    expect(base.xpModelVersion).toBe(XP_MODEL_VERSION)
    expect(isEconomyState({ gems: -5, owned: [], equipped: {} })).toBe(false)

    const normalized = normalizeEconomy({ gems: 42, owned: ['explorer-hat'] })
    expect(normalized.gems).toBe(42)
    expect(normalized.xpModelVersion).toBe(1)
    expect(normalized.owned).toContain('sparks-gold')
    expect(normalized.owned).toContain('palette-classic')
    expect(normalized.owned).toContain('explorer-hat')
    expect(normalized.claimedLevelRewards).toEqual([])
    expect(normalized.claimedStreakRewards).toEqual([])
    expect(normalized.claimedWeeklyChests).toEqual([])
  })

  it('legacy: computes retroactive v1 XP accurately and migrates to v2 without any level drop', () => {
    const learning = createLearningState()
    // 6 completed lessons (6*40 = 240) + 1 unique lesson correct (10) + 1 unique review correct (15) + 100 bonusXp = 365 v1 XP
    // v1 thresholds: L1->2 = 100, L2->3 = 150 (cum 250), L3->4 = 200 (cum 450) => Level 3 in v1
    for (let i = 0; i < 6; i++) {
      learning.completed[`legacy-lesson-${i}`] = '2026-12-01'
    }
    learning.attempts.push(
      {
        lessonId: 'legacy-lesson-0',
        activityId: 'q1',
        family: 'count',
        role: 'INDEPENDENT',
        day: '2026-12-01',
        sessionId: 1,
        mode: 'lesson',
        correct: true,
        hinted: false,
        fresh: true,
        eligible: true,
      },
      // Duplicate same day must not inflate v1 XP either
      {
        lessonId: 'legacy-lesson-0',
        activityId: 'q1',
        family: 'count',
        role: 'INDEPENDENT',
        day: '2026-12-01',
        sessionId: 2,
        mode: 'replay',
        correct: true,
        hinted: false,
        fresh: false,
        eligible: false,
      },
      {
        lessonId: 'legacy-lesson-0',
        activityId: 'r1',
        family: 'count',
        role: 'REVIEW',
        day: '2026-12-02',
        sessionId: 3,
        mode: 'review',
        correct: true,
        hinted: false,
        fresh: true,
        eligible: true,
      },
    )

    const legacyEco = normalizeEconomy({
      gems: 50,
      bonusXp: 100,
      owned: ['sparks-gold', 'theme-sunset'],
      equipped: { skin: null, pet: null, vfx: 'sparks-gold', theme: 'theme-sunset' },
    })
    expect(legacyEco.xpModelVersion).toBe(1)

    const v1Xp = computeLegacyV1Xp(learning, legacyEco)
    expect(v1Xp).toBe(365)
    const v1Level = legacyV1LevelFromXp(v1Xp)
    expect(v1Level).toBe(3)

    const migrated = migrateEconomy(legacyEco, learning)
    expect(migrated.xpModelVersion).toBe(XP_MODEL_VERSION)
    expect(migrated.maxLevelReached).toBe(3)

    const migratedLevel = levelFromXp(computeTotalXp(learning, migrated), migrated.maxLevelReached).level
    expect(migratedLevel).toBeGreaterThanOrEqual(v1Level)

    // Idempotent migration
    expect(migrateEconomy(migrated, learning)).toEqual(migrated)
  })

  it('calculates slower v2 XP with anti-repeat guard, 30 rank titles, 6 badge tiers, and non-decreasing XP/gems', () => {
    expect(RANK_TITLES).toHaveLength(30)
    expect(badgeTierForLevel(1)).toBe('seedling')
    expect(badgeTierForLevel(6)).toBe('lantern')
    expect(badgeTierForLevel(11)).toBe('crystal')
    expect(badgeTierForLevel(16)).toBe('orchard')
    expect(badgeTierForLevel(21)).toBe('star')
    expect(badgeTierForLevel(26)).toBe('legend')
    expect(xpThresholdForLevel(1)).toBe(150)
    expect(xpThresholdForLevel(2)).toBe(380)

    const learning = createLearningState()
    learning.completed['count-to-five'] = '2026-12-10'
    learning.attempts.push(
      {
        lessonId: 'count-to-five',
        activityId: 'a1',
        family: 'count',
        role: 'INDEPENDENT',
        day: '2026-12-10',
        sessionId: 1,
        mode: 'lesson',
        correct: true,
        hinted: false,
        fresh: true,
        eligible: true,
      },
      {
        lessonId: 'count-to-five',
        activityId: 'a1',
        family: 'count',
        role: 'INDEPENDENT',
        day: '2026-12-10',
        sessionId: 2,
        mode: 'replay',
        correct: true,
        hinted: false,
        fresh: false,
        eligible: false,
      },
      {
        lessonId: 'count-to-five',
        activityId: 'a2',
        family: 'count',
        role: 'INDEPENDENT',
        day: '2026-12-10',
        sessionId: 2,
        mode: 'lesson',
        correct: false,
        hinted: false,
        fresh: true,
        eligible: true,
      },
      {
        lessonId: 'count-to-five',
        activityId: 'r1',
        family: 'count',
        role: 'REVIEW',
        day: '2026-12-11',
        sessionId: 3,
        mode: 'review',
        correct: true,
        hinted: false,
        fresh: true,
        eligible: true,
      },
    )

    const eco = defaultEconomy()
    const xpBeforeSpend = computeTotalXp(learning, eco)
    expect(xpBeforeSpend).toBe(XP_RATES.lessonComplete + XP_RATES.firstDailyCorrect + XP_RATES.reviewCorrect)

    const spentEco = recordDayMetric({ ...eco, gems: 0 }, '2026-12-10', 'correct', 1, -50, -100)
    expect(spentEco.gems).toBe(0)
    expect(computeTotalXp(learning, spentEco)).toBe(xpBeforeSpend)
  })

  it('enforces first-try +1 gem cap (10/day), golden seal (+5 gems), and anti-farming on lesson repeats', () => {
    let eco = defaultEconomy()
    const day = '2026-12-18'

    const firstTry1 = rewardFirstTryCorrect(eco, day, 'count-to-five:a1')
    expect(firstTry1.awarded).toBe(1)
    const repeatSameKey = rewardFirstTryCorrect(firstTry1.next, day, 'count-to-five:a1')
    expect(repeatSameKey.awarded).toBe(0)

    eco = repeatSameKey.next
    let totalAwarded = 1
    for (let i = 2; i <= 15; i++) {
      const r = rewardFirstTryCorrect(eco, day, `count-to-five:a${i}`)
      eco = r.next
      totalAwarded += r.awarded
    }
    expect(totalAwarded).toBe(FIRST_TRY_DAILY_GEM_CAP)

    const perfect = rewardLessonCompletion(eco, day, 'count-to-five', {
      isReview: false,
      stamped: false,
      noHint: true,
      perfect: true,
    })
    expect(perfect.goldenSeal).toBe(true)
    expect(perfect.awarded).toBe(10)
    expect(perfect.awardedXp).toBe(XP_RATES.lessonBonusNormal + XP_RATES.lessonBonusPerfect)
    expect(perfect.next.perfectLessonsTotal).toBe(1)

    const repeatLesson = rewardLessonCompletion(perfect.next, day, 'count-to-five', {
      isReview: false,
      stamped: false,
      noHint: true,
      perfect: true,
    })
    expect(repeatLesson.awarded).toBe(0)
    expect(repeatLesson.awardedXp).toBe(0)
    expect(repeatLesson.goldenSeal).toBe(false)
  })

  it('prevents double-claiming level rewards, streak milestones, weekly chest, quests, and achievements', () => {
    const day = '2026-12-18'
    let eco = defaultEconomy()
    const learning = createLearningState()

    for (const d of ['2026-12-14', '2026-12-15', '2026-12-16', '2026-12-17', '2026-12-18']) {
      learning.attempts.push({
        lessonId: 'count-to-five',
        activityId: `a-${d}`,
        family: 'count',
        role: 'INDEPENDENT',
        day: d,
        sessionId: 1,
        mode: 'lesson',
        correct: true,
        hinted: false,
        fresh: true,
        eligible: true,
      })
    }

    const lvl1 = claimLevelReward(eco, 3, 4)
    expect(lvl1.gems).toBe(15)
    expect(claimLevelReward(lvl1.next, 3, 4).gems).toBe(0)

    const str1 = claimStreakReward(lvl1.next, 3, 5)
    expect(str1.gems).toBe(10)
    expect(claimStreakReward(str1.next, 3, 5).gems).toBe(0)

    const wk1 = claimWeeklyChest(str1.next, learning, day)
    expect(wk1.gems).toBe(35)
    expect(claimWeeklyChest(wk1.next, learning, day).gems).toBe(0)

    const daily = dailyQuestsFor('child-1', day)
    eco = recordDayMetric(wk1.next, day, daily[0].metric, daily[0].target)
    const dq1 = claimDailyQuest(eco, day, daily[0])
    expect(dq1.claimed).toBe(true)
    expect(claimDailyQuest(dq1.next, day, daily[0]).claimed).toBe(false)

    eco = recordDayMetric(dq1.next, day, WEEKLY_QUESTS[0].metric, WEEKLY_QUESTS[0].target)
    const wq1 = claimWeeklyQuest(eco, day, WEEKLY_QUESTS[0])
    expect(wq1.claimed).toBe(true)
    expect(claimWeeklyQuest(wq1.next, day, WEEKLY_QUESTS[0]).claimed).toBe(false)

    eco = recordDayMetric(wq1.next, day, MONTHLY_CHALLENGES[0].metric, MONTHLY_CHALLENGES[0].target)
    const mq1 = claimMonthlyChallenge(eco, day, MONTHLY_CHALLENGES[0])
    expect(mq1.claimed).toBe(true)
    expect(claimMonthlyChallenge(mq1.next, day, MONTHLY_CHALLENGES[0]).claimed).toBe(false)

    const ach = ACHIEVEMENTS[0]
    const ac1 = claimAchievementReward(mq1.next, ach, ach.target)
    expect(ac1.claimed).toBe(true)
    expect(claimAchievementReward(ac1.next, ach, ach.target).claimed).toBe(false)
  })

  it('provides 30+ quests with proportional hard targets, deterministic 2/2/1 daily picks, 35+ achievements, and expanded shop', () => {
    expect(QUEST_POOL.length).toBeGreaterThanOrEqual(30)
    expect(ACHIEVEMENTS.length).toBeGreaterThanOrEqual(35)

    const q1 = dailyQuestsFor('child-1', '2026-12-18')
    const q2 = dailyQuestsFor('child-1', '2026-12-18')
    expect(q1).toHaveLength(5)
    expect(q1.map(q => q.id)).toEqual(q2.map(q => q.id))
    expect(q1.filter(q => q.difficulty === 'easy')).toHaveLength(2)
    expect(q1.filter(q => q.difficulty === 'medium')).toHaveLength(2)
    expect(q1.filter(q => q.difficulty === 'hard')).toHaveLength(1)

    // Verify Hard rewards strictly exceed Medium, and Medium strictly exceed Easy
    const maxEasy = Math.max(...QUEST_POOL.filter(q => q.difficulty === 'easy').map(q => q.reward))
    const minMed = Math.min(...QUEST_POOL.filter(q => q.difficulty === 'medium').map(q => q.reward))
    const maxMed = Math.max(...QUEST_POOL.filter(q => q.difficulty === 'medium').map(q => q.reward))
    const minHard = Math.min(...QUEST_POOL.filter(q => q.difficulty === 'hard').map(q => q.reward))
    expect(minMed).toBeGreaterThan(maxEasy)
    expect(minHard).toBeGreaterThan(maxMed)

    const maxEasyXp = Math.max(...QUEST_POOL.filter(q => q.difficulty === 'easy').map(q => q.xpReward))
    const minMedXp = Math.min(...QUEST_POOL.filter(q => q.difficulty === 'medium').map(q => q.xpReward))
    const maxMedXp = Math.max(...QUEST_POOL.filter(q => q.difficulty === 'medium').map(q => q.xpReward))
    const minHardXp = Math.min(...QUEST_POOL.filter(q => q.difficulty === 'hard').map(q => q.xpReward))
    expect(minMedXp).toBeGreaterThan(maxEasyXp)
    expect(minHardXp).toBeGreaterThan(maxMedXp)

    expect(SHOP_ITEMS.some(i => i.category === 'palette')).toBe(true)
    expect(SHOP_ITEMS.some(i => i.category === 'decor')).toBe(true)
    expect(SHOP_ITEMS.some(i => i.category === 'drawing')).toBe(true)
    expect(SHOP_ITEMS.some(i => i.rarity === 'legendary' && i.price >= 90)).toBe(true)
  })

  it('preserves economy fields inside unified backup and remains compatible with legacy backups', () => {
    const save = empty()
    save.profiles[0].economy = {
      ...defaultEconomy(),
      gems: 120,
      bonusXp: 90,
      maxLevelReached: 6,
      claimedLevelRewards: [2, 3],
      claimedStreakRewards: [3, 7],
      claimedWeeklyChests: ['2026-W51'],
      perfectLessonsTotal: 4,
      owned: ['sparks-gold', 'theme-sunset', 'palette-classic', 'star-crown', 'draw-mowja-bridge'],
      equipped: { skin: 'star-crown', pet: null, vfx: 'sparks-gold', theme: 'theme-sunset', palette: 'palette-classic', decor: null },
      solvedRiddles: ['2026-12-18'],
    }

    const parsed = parseBackup(JSON.stringify(save), lessons)
    expect(parsed.profiles[0].economy?.gems).toBe(120)
    expect(parsed.profiles[0].economy?.maxLevelReached).toBe(6)
    expect(parsed.profiles[0].economy?.claimedLevelRewards).toEqual([2, 3])
    expect(parsed.profiles[0].economy?.claimedWeeklyChests).toEqual(['2026-W51'])

    const legacy = empty()
    delete legacy.profiles[0].economy
    const parsedLegacy = parseBackup(JSON.stringify(legacy), lessons)
    expect(parsedLegacy.profiles[0].economy).toBeUndefined()
  })

  it('guards 90-day diligent-child economy ratios (XP pacing, quest shares <= 35%, permanent shop 75-90d)', () => {
    const sim = runEconomySimulation(90)
    expect(sim.levelDays[5]).not.toBeNull()
    expect(sim.levelDays[5]!).toBeGreaterThanOrEqual(12)
    expect(sim.levelDays[5]!).toBeLessThanOrEqual(15)

    expect(sim.levelDays[8]).not.toBeNull()
    expect(sim.levelDays[8]!).toBeGreaterThanOrEqual(40)
    expect(sim.levelDays[8]!).toBeLessThanOrEqual(45)

    expect(sim.questXpShare).toBeLessThanOrEqual(0.35)
    expect(sim.questGemShare).toBeLessThanOrEqual(0.35)

    expect(sim.daysToBuyAllPermanent).toBeGreaterThanOrEqual(75)
    expect(sim.daysToBuyAllPermanent).toBeLessThanOrEqual(90)
  })
})
