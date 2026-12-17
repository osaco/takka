import { existsSync, statSync } from 'node:fs'
import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'
import {
  dailyQuestsFor,
  defaultEconomy,
  isEconomyState,
  normalizeEconomy,
  rewardLessonCompletion,
} from '../src/gems-store'
import { lessons } from '../src/lessons'
import { empty, parseBackup } from '../src/store'

describe('Takka living modes & unified economy', () => {
  it('validates and normalizes economy state safely', () => {
    const base = defaultEconomy()
    expect(isEconomyState(base)).toBe(true)
    expect(isEconomyState({ gems: -5, owned: [], equipped: {} })).toBe(false)
    const normalized = normalizeEconomy({ gems: 42, owned: ['explorer-hat'] })
    expect(normalized.gems).toBe(42)
    expect(normalized.owned).toContain('sparks-gold')
    expect(normalized.owned).toContain('explorer-hat')
  })

  it('prevents same-day lesson gem farming while rewarding reviews, mastery, and stage stamps', () => {
    const base = defaultEconomy()
    const day = '2026-12-17'

    // First completion without hints: +5 base +3 no-hint = +8
    const first = rewardLessonCompletion(base, day, 'count-to-five', {
      isReview: false,
      stamped: false,
      noHint: true,
    })
    expect(first.awarded).toBe(8)
    expect(first.next.gems).toBe(base.gems + 8)

    // Repeat same lesson on same day: 0 gems (anti-farming)
    const repeat = rewardLessonCompletion(first.next, day, 'count-to-five', {
      isReview: false,
      stamped: false,
      noHint: true,
    })
    expect(repeat.awarded).toBe(0)
    expect(repeat.next.gems).toBe(first.next.gems)

    // Spaced review of another lesson with stage stamp: +8 review +25 stamp = +33
    const review = rewardLessonCompletion(repeat.next, day, 'find-ba', {
      isReview: true,
      stamped: true,
      noHint: false,
    })
    expect(review.awarded).toBe(33)
    expect(review.next.gems).toBe(repeat.next.gems + 33)
  })

  it('preserves economy inside unified backup and remains compatible with legacy backups', () => {
    const save = empty()
    const customEconomy = {
      ...defaultEconomy(),
      gems: 120,
      owned: ['sparks-gold', 'theme-sunset', 'star-crown', 'light-bird'],
      equipped: { skin: 'star-crown', pet: 'light-bird', vfx: 'sparks-gold', theme: 'theme-sunset' },
      solvedRiddles: ['2026-12-17'],
    }
    save.profiles[0].economy = customEconomy

    const parsed = parseBackup(JSON.stringify(save), lessons)
    expect(parsed.profiles[0].economy?.gems).toBe(120)
    expect(parsed.profiles[0].economy?.equipped.skin).toBe('star-crown')
    expect(parsed.profiles[0].economy?.solvedRiddles).toEqual(['2026-12-17'])

    // Legacy backup without economy field still parses cleanly
    const legacy = empty()
    delete legacy.profiles[0].economy
    const parsedLegacy = parseBackup(JSON.stringify(legacy), lessons)
    expect(parsedLegacy.profiles[0].economy).toBeUndefined()
  })

  it('generates 3 deterministic daily quests per profile and day', () => {
    const q1 = dailyQuestsFor('child-1', '2026-12-17')
    const q2 = dailyQuestsFor('child-1', '2026-12-17')
    expect(q1).toHaveLength(3)
    expect(q1.map(q => q.id)).toEqual(q2.map(q => q.id))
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
