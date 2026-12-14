import { describe, expect, it } from 'vitest'
import { createLearningState } from '../src/engine'
import type { Evidence } from '../src/engine'
import { dailyProgress } from '../src/daily-progress'

function attempt(day: string, correct = false, hinted = false): Evidence {
  return { day, correct, hinted, lessonId: 'bridge', activityId: 'guided', family: 'count',
    role: 'GUIDED', sessionId: 1, mode: 'lesson', fresh: false, eligible: false }
}

describe('daily practice', () => {
  it('counts real attempts and accepts a successful submission with a hint', () => {
    const day = '2026-12-06'
    const learning = createLearningState()
    learning.attempts = [attempt('2026-12-05', true), attempt(day), attempt(day)]
    expect(dailyProgress(learning, day, [])).toMatchObject({ practiced: 2, succeeded: 0, ready: false })
    learning.attempts.push(attempt(day))
    expect(dailyProgress(learning, day, [])).toMatchObject({ practiced: 3, succeeded: 0, ready: false })
    learning.attempts.push(attempt(day, true, true))
    expect(dailyProgress(learning, day, [])).toMatchObject({ practiced: 3, succeeded: 1, ready: true })
  })

  it('counts distinct consecutive practice days and preserves the streak before today’s practice', () => {
    const learning = createLearningState()
    learning.attempts = ['2026-01-01', '2025-12-31', '2025-12-31', '2025-12-29', '2026-01-03'].map(day => attempt(day))
    expect(dailyProgress(learning, '2026-01-01', []).streak).toBe(2)
    expect(dailyProgress(learning, '2026-01-02', []).streak).toBe(2)
    expect(dailyProgress(learning, '2026-01-03', []).streak).toBe(1)
    expect(dailyProgress(learning, '2026-01-05', []).streak).toBe(0)
  })

  it('keeps collected stars across days and counts each opened chest once', () => {
    const learning = createLearningState()
    const opened = ['2026-12-05', '2026-12-06', '2026-12-06']
    expect(dailyProgress(learning, '2026-12-06', opened)).toMatchObject({ openedToday: true, collected: 2 })
    expect(dailyProgress(learning, '2026-12-07', opened)).toMatchObject({ openedToday: false, collected: 2 })
  })
})
