import { existsSync, statSync } from 'node:fs'
import { resolve } from 'node:path'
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
  computeTotalXp,
  dailyQuestsFor,
  defaultEconomy,
  FIRST_TRY_DAILY_GEM_CAP,
  isEconomyState,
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
  xpThresholdForLevel,
} from '../src/gems-store'
import { lessons } from '../src/lessons'
import { buildStageReviewRound } from '../src/stage-review'
import { stages } from '../src/stages'
import { empty, parseBackup } from '../src/store'

describe('Takka Phase 1 economy: XP v2, safe migration, gem rewards, quests, achievements, shop', () => {
  it('validates and normalizes legacy economy state safely with optional fields', () => {
    const base = defaultEconomy()
    expect(isEconomyState(base)).toBe(true)
    expect(base.xpModelVersion).toBe(XP_MODEL_VERSION)
    expect(isEconomyState({ gems: -5, owned: [], equipped: {} })).toBe(false)

    // Legacy object missing all Phase 1 fields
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

  it('migrates legacy v1 saves to v2 without ever dropping a child level and is idempotent', () => {
    const learning = createLearningState()
    // Build a child who had 10 completed lessons + 150 bonusXp = 550 v1 XP -> Level 4 in v1
    for (let i = 0; i < 10; i++) {
      learning.completed[`lesson-${i}`] = '2026-12-10'
    }
    const legacyEco = normalizeEconomy({
      gems: 50,
      bonusXp: 150,
      owned: ['sparks-gold', 'theme-sunset'],
      equipped: { skin: null, pet: null, vfx: 'sparks-gold', theme: 'theme-sunset' },
    })
    expect(legacyEco.xpModelVersion).toBe(1)

    const migrated = migrateEconomy(legacyEco, learning)
    expect(migrated.xpModelVersion).toBe(XP_MODEL_VERSION)
    expect(migrated.maxLevelReached).toBeGreaterThanOrEqual(4)

    const xpAfter = computeTotalXp(learning, migrated)
    const lvlAfter = levelFromXp(xpAfter, migrated.maxLevelReached)
    expect(lvlAfter.level).toBe(migrated.maxLevelReached)
    expect(lvlAfter.level).toBeGreaterThanOrEqual(4)

    // Running migration a second time must be strictly idempotent
    const migratedAgain = migrateEconomy(migrated, learning)
    expect(migratedAgain).toEqual(migrated)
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
      // Duplicate same question same day -> must NOT add extra XP!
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
      // Wrong attempt -> must NEVER subtract XP!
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
      // Review correct answer -> +5 XP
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
    expect(xpBeforeSpend).toBe(18 + 3 + 5) // 26 XP

    // Spending gems never decreases XP; negative bonus inputs never decrease gems/XP
    const spentEco = recordDayMetric({ ...eco, gems: 0 }, '2026-12-10', 'correct', 1, -50, -100)
    expect(spentEco.gems).toBe(0)
    expect(computeTotalXp(learning, spentEco)).toBe(xpBeforeSpend)
  })

  it('enforces first-try +1 gem cap (10/day), golden seal (+5 gems), and anti-farming on lesson repeats', () => {
    let eco = defaultEconomy()
    const day = '2026-12-18'

    // Repeating exact same activity key cannot farm first-try gem
    const firstTry1 = rewardFirstTryCorrect(eco, day, 'count-to-five:a1')
    expect(firstTry1.awarded).toBe(1)
    const repeatSameKey = rewardFirstTryCorrect(firstTry1.next, day, 'count-to-five:a1')
    expect(repeatSameKey.awarded).toBe(0)

    // Cap at 10 per day across distinct keys
    eco = repeatSameKey.next
    let totalAwarded = 1
    for (let i = 2; i <= 15; i++) {
      const r = rewardFirstTryCorrect(eco, day, `count-to-five:a${i}`)
      eco = r.next
      totalAwarded += r.awarded
    }
    expect(totalAwarded).toBe(FIRST_TRY_DAILY_GEM_CAP)

    // Golden seal perfect lesson (+5 normal + 5 golden seal = +10 gems)
    const perfect = rewardLessonCompletion(eco, day, 'count-to-five', {
      isReview: false,
      stamped: false,
      noHint: true,
      perfect: true,
    })
    expect(perfect.goldenSeal).toBe(true)
    expect(perfect.awarded).toBe(10)
    expect(perfect.awardedXp).toBe(16)
    expect(perfect.next.perfectLessonsTotal).toBe(1)

    // Same lesson same day awards 0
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

    // 5 active days in the same ISO week (Mon Dec 14 -> Fri Dec 18, 2026)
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

    // Level-up reward (level 3 -> 15 gems) cannot double-claim
    const lvl1 = claimLevelReward(eco, 3, 4)
    expect(lvl1.gems).toBe(15)
    const lvl2 = claimLevelReward(lvl1.next, 3, 4)
    expect(lvl2.gems).toBe(0)

    // Streak milestone (3 days -> 10 gems) cannot double-claim
    const str1 = claimStreakReward(lvl2.next, 3, 5)
    expect(str1.gems).toBe(10)
    const str2 = claimStreakReward(str1.next, 3, 5)
    expect(str2.gems).toBe(0)

    // Weekly chest (5 of 7 days -> 35 gems) cannot double-claim
    const wk1 = claimWeeklyChest(str2.next, learning, day)
    expect(wk1.gems).toBe(35)
    const wk2 = claimWeeklyChest(wk1.next, learning, day)
    expect(wk2.gems).toBe(0)

    // Daily quest cannot double-claim
    const daily = dailyQuestsFor('child-1', day)
    eco = recordDayMetric(wk2.next, day, daily[0].metric, daily[0].target)
    const dq1 = claimDailyQuest(eco, day, daily[0])
    expect(dq1.claimed).toBe(true)
    const dq2 = claimDailyQuest(dq1.next, day, daily[0])
    expect(dq2.claimed).toBe(false)

    // Weekly quest cannot double-claim
    eco = recordDayMetric(dq2.next, day, WEEKLY_QUESTS[0].metric, WEEKLY_QUESTS[0].target)
    const wq1 = claimWeeklyQuest(eco, day, WEEKLY_QUESTS[0])
    expect(wq1.claimed).toBe(true)
    const wq2 = claimWeeklyQuest(wq1.next, day, WEEKLY_QUESTS[0])
    expect(wq2.claimed).toBe(false)

    // Monthly challenge cannot double-claim
    eco = recordDayMetric(wq2.next, day, MONTHLY_CHALLENGES[0].metric, MONTHLY_CHALLENGES[0].target)
    const mq1 = claimMonthlyChallenge(eco, day, MONTHLY_CHALLENGES[0])
    expect(mq1.claimed).toBe(true)
    const mq2 = claimMonthlyChallenge(mq1.next, day, MONTHLY_CHALLENGES[0])
    expect(mq2.claimed).toBe(false)

    // Achievement cannot double-claim
    const ach = ACHIEVEMENTS[0]
    const ac1 = claimAchievementReward(mq2.next, ach, ach.target)
    expect(ac1.claimed).toBe(true)
    const ac2 = claimAchievementReward(ac1.next, ach, ach.target)
    expect(ac2.claimed).toBe(false)
  })

  it('provides 30+ quests, deterministic 2-easy/2-medium/1-hard daily selection, 35+ achievements, and expanded shop', () => {
    expect(QUEST_POOL.length).toBeGreaterThanOrEqual(30)
    expect(ACHIEVEMENTS.length).toBeGreaterThanOrEqual(35)

    const q1 = dailyQuestsFor('child-1', '2026-12-18')
    const q2 = dailyQuestsFor('child-1', '2026-12-18')
    expect(q1).toHaveLength(5)
    expect(q1.map(q => q.id)).toEqual(q2.map(q => q.id))
    expect(q1.filter(q => q.difficulty === 'easy')).toHaveLength(2)
    expect(q1.filter(q => q.difficulty === 'medium')).toHaveLength(2)
    expect(q1.filter(q => q.difficulty === 'hard')).toHaveLength(1)

    expect(SHOP_ITEMS.some(i => i.category === 'palette')).toBe(true)
    expect(SHOP_ITEMS.some(i => i.category === 'decor')).toBe(true)
    expect(SHOP_ITEMS.some(i => i.category === 'drawing')).toBe(true)
    expect(SHOP_ITEMS.some(i => i.rarity === 'legendary' && i.price >= 90)).toBe(true)
  })

  it('builds 5-level stage review and adds 2 cumulative previous-stage questions every 2 stages', () => {
    const learning = createLearningState()
    const round1 = buildStageReviewRound(stages[0], stages, learning)
    expect(round1.includesPreviousStage).toBe(false)
    expect(round1.questions).toHaveLength(5)

    const round2 = buildStageReviewRound(stages[1], stages, learning)
    expect(round2.includesPreviousStage).toBe(true)
    expect(round2.questions).toHaveLength(7)
    expect(round2.questions.filter(q => q.fromPreviousStage)).toHaveLength(2)
  })

  it('preserves Phase 1 economy fields inside unified backup and remains compatible with legacy backups', () => {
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

  it('ships all 7 RhythmLab Arabic word audio clips', () => {
    const clips = [
      'rhythm-bayt.mp3',
      'rhythm-qamar.mp3',
      'rhythm-zaytun.mp3',
      'rhythm-fanus.mp3',
      'rhythm-madrasa.mp3',
      'rhythm-burtuqal.mp3',
      'rhythm-minara.mp3',
    ]
    for (const file of clips) {
      const full = resolve(process.cwd(), 'public/audio/voice', file)
      expect(existsSync(full)).toBe(true)
      expect(statSync(full).size).toBeGreaterThan(2000)
    }
  })
})
