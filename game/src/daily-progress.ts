import type { LearningState } from './engine'

export const practiceTarget = 3
export const successTarget = 1
const millisecondsPerDay = 86_400_000

function dayIndex(day: string) {
  return Date.parse(`${day}T00:00:00Z`) / millisecondsPerDay
}

export function dailyProgress(learning: LearningState, day: string, opened: readonly string[]) {
  const today = dayIndex(day)
  const practiceDays = new Set<number>()
  let practiced = 0
  let succeeded = 0

  for (const attempt of learning.attempts) {
    practiceDays.add(dayIndex(attempt.day))
    if (attempt.day !== day) continue
    practiced++
    if (attempt.correct) succeeded++
  }

  let current = practiceDays.has(today) ? today : today - 1
  let streak = 0
  while (Number.isFinite(current) && practiceDays.has(current)) {
    streak++
    current--
  }

  const collected = new Set(opened)
  return {
    practiced: Math.min(practiced, practiceTarget),
    succeeded: Math.min(succeeded, successTarget),
    ready: practiced >= practiceTarget && succeeded >= successTarget,
    streak,
    openedToday: collected.has(day),
    collected: collected.size,
  }
}
