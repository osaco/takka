import { existsSync, statSync } from 'node:fs'
import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'
import { createLearningState } from '../src/engine'
import {
  ACHIEVEMENTS,
  computeTotalXp,
  dailyQuestsFor,
  defaultEconomy,
  isEconomyState,
  levelFromXp,
  normalizeEconomy,
  rewardLessonCompletion,
} from '../src/gems-store'
import { lessons } from '../src/lessons'
import { buildStageReviewRound } from '../src/stage-review'
import { stages } from '../src/stages'
import { empty, parseBackup } from '../src/store'

describe('Takka flagship economy, XP, comprehensive stage review, and audio', () => {
  it('validates and normalizes economy state safely', () => {
    const base = defaultEconomy()
    expect(isEconomyState(base)).toBe(true)
    expect(isEconomyState({ gems: -5, owned: [], equipped: {} })).toBe(false)
    const normalized = normalizeEconomy({ gems: 42, owned: ['explorer-hat'] })
    expect(normalized.gems).toBe(42)
    expect(normalized.owned).toContain('sparks-gold')
    expect(normalized.owned).toContain('explorer-hat')
  })

  it('calculates retroactive XP without same-day farming and never drops XP when spending gems', () => {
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
    )
    const eco = defaultEconomy()
    const xpBeforeSpend = computeTotalXp(learning, eco)
    expect(xpBeforeSpend).toBe(50) // 40 completed + 10 unique correct

    const spentEco = { ...eco, gems: 0 }
    expect(computeTotalXp(learning, spentEco)).toBe(xpBeforeSpend)

    const lvl = levelFromXp(260)
    expect(lvl.level).toBe(3)
    expect(lvl.progressPct).toBeGreaterThanOrEqual(0)
  })

  it('prevents same-day lesson gem farming while rewarding reviews, mastery, and stage stamps', () => {
    const base = defaultEconomy()
    const day = '2026-12-18'

    const first = rewardLessonCompletion(base, day, 'count-to-five', {
      isReview: false,
      stamped: false,
      noHint: true,
    })
    expect(first.awarded).toBe(8)
    expect(first.awardedXp).toBe(25)

    const repeat = rewardLessonCompletion(first.next, day, 'count-to-five', {
      isReview: false,
      stamped: false,
      noHint: true,
    })
    expect(repeat.awarded).toBe(0)
    expect(repeat.awardedXp).toBe(0)

    const review = rewardLessonCompletion(repeat.next, day, 'find-ba', {
      isReview: true,
      stamped: true,
      noHint: false,
    })
    expect(review.awarded).toBe(33)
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

  it('preserves economy inside unified backup and remains compatible with legacy backups', () => {
    const save = empty()
    save.profiles[0].economy = {
      ...defaultEconomy(),
      gems: 120,
      bonusXp: 90,
      owned: ['sparks-gold', 'theme-sunset', 'star-crown', 'light-bird'],
      equipped: { skin: 'star-crown', pet: 'light-bird', vfx: 'sparks-gold', theme: 'theme-sunset' },
      solvedRiddles: ['2026-12-18'],
    }

    const parsed = parseBackup(JSON.stringify(save), lessons)
    expect(parsed.profiles[0].economy?.gems).toBe(120)
    expect(parsed.profiles[0].economy?.bonusXp).toBe(90)
    expect(parsed.profiles[0].economy?.solvedRiddles).toEqual(['2026-12-18'])

    const legacy = empty()
    delete legacy.profiles[0].economy
    const parsedLegacy = parseBackup(JSON.stringify(legacy), lessons)
    expect(parsedLegacy.profiles[0].economy).toBeUndefined()
  })

  it('generates 5 deterministic daily quests and defines 10 permanent achievements', () => {
    const q1 = dailyQuestsFor('child-1', '2026-12-18')
    const q2 = dailyQuestsFor('child-1', '2026-12-18')
    expect(q1).toHaveLength(5)
    expect(q1.map(q => q.id)).toEqual(q2.map(q => q.id))
    expect(ACHIEVEMENTS).toHaveLength(10)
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
