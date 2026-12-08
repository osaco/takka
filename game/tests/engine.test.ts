import { describe, expect, it } from 'vitest'
import {
  advanceSession, checkAnswer, createLearningState, currentScene, dismissSession, dueReviews,
  isLearningState, lessonStatus, setSelection, startSession, submitAnswer, useHint,
} from '../src/engine'
import type { LearningState } from '../src/engine'
import { lessons } from '../src/lessons'
import type { Activity, Lesson, Role } from '../src/schema'

const day = '2026-12-06'
const tomorrow = '2026-12-07'
const later = '2026-12-10'

function example(id: string, role: Role, kind: Activity['kind'] = 'choose'): Activity {
  return {
    id, role, kind, family: id, prompt: 'اختر.', explanation: 'انظر إلى التفاصيل.', hint: 'تأمّل مرّة أخرى.',
    answer: kind === 'show' ? [] : ['p2'],
    items: [{ id: 'p1', art: 'ring' }, { id: 'p2', art: 'crystal' }, { id: 'p3', art: 'seed' }],
  }
}

const lesson: Lesson = {
  id: 'bridge-test', title: 'الجسر', chapter: 1, domain: 'math', hero: 'addoud', objective: 'البلّورات',
  story: 'نحتاج البلّورات.', consequence: 'أضاء الجسر.', prerequisite: [], source: 'unit-test',
  activities: [
    example('application', 'APPLY'), example('first-review', 'REVIEW'), example('test', 'INDEPENDENT'),
    example('intro', 'INTRODUCE', 'show'), example('correction-a', 'REMEDIATE'), example('demo', 'MODEL', 'show'),
    example('guided', 'GUIDED'), example('first-transfer', 'TRANSFER'), example('correction-b', 'REMEDIATE'),
    example('correction-c', 'REMEDIATE'), example('second-review', 'REVIEW'), example('second-transfer', 'TRANSFER'),
  ],
}

function restored(state: LearningState, curriculum: readonly Lesson[] = [lesson]): LearningState {
  const json: unknown = JSON.parse(JSON.stringify(state))
  expect(isLearningState(json, curriculum)).toBe(true)
  return json as LearningState
}

function answerCurrent(state: LearningState, specific: Lesson, responseDay: string, correct = true) {
  const activity = specific.activities.find(item => item.id === state.active?.queue[state.active.index])!
  const selection = correct ? activity.answer.map(id => activity.items.findIndex(item => item.id === id)) : [0]
  return submitAnswer(setSelection(state, specific, selection), specific, responseDay)
}

function continueJourney(state: LearningState, specific: Lesson, responseDay: string, curriculum = [lesson]) {
  for (let step = 0; step < 30 && state.active?.phase !== 'finished'; step++) {
    if (currentScene(state, specific)?.hasAnswer && !state.active?.feedback) {
      state = restored(answerCurrent(state, specific, responseDay), curriculum)
    }
    state = restored(advanceSession(state, specific, responseDay), curriculum)
  }
  expect(state.active?.phase).toBe('finished')
  return restored(dismissSession(state), curriculum)
}

describe('teaching and correctness', () => {
  it('composes teaching, guided practice, independent assessment and application before later reviews', () => {
    const start = restored(startSession(createLearningState(), lesson, day))
    expect(start.active?.queue).toEqual(['intro', 'demo', 'guided', 'test', 'application'])
    expect(start.active?.phase).toBe('story')
    expect(currentScene(start, lesson)).toBeNull()
    const first = restored(advanceSession(start, lesson))
    expect(currentScene(first, lesson)?.role).toBe('INTRODUCE')
    const guided = advanceSession(advanceSession(first, lesson), lesson)
    expect(currentScene(guided, lesson)?.hint).toBe('تأمّل مرّة أخرى.')
    expect(advanceSession(guided, lesson)).toBe(guided)
    const projected = JSON.stringify(currentScene(guided, lesson))
    expect(projected).not.toMatch(/p1|p2|p3|answer"|family|activityId|انظر إلى التفاصيل/)
  })

  it('leaves untaught and locked lessons unopened', () => {
    const empty = createLearningState()
    const untaught = { ...lesson, activities: lesson.activities.filter(activity => activity.role !== 'MODEL') }
    expect(startSession(empty, untaught, day)).toBe(empty)
    expect(startSession(empty, { ...lesson, prerequisite: ['other'] }, day)).toBe(empty)
    expect(startSession(empty, lesson, '2026-02-30')).toBe(empty)
  })

  it('compares tray and marked sets without order and checks ordered sequences exactly', () => {
    for (const kind of ['count', 'build', 'move', 'sort', 'mark'] as const) {
      const activity = { ...example('set', 'APPLY', kind), answer: ['p1', 'p2'] }
      expect(checkAnswer(activity, [1, 0])).toBe(true)
      expect(checkAnswer(activity, [1, 1])).toBe(false)
      expect(checkAnswer(activity, [0, 2])).toBe(false)
    }
    for (const kind of ['match', 'word', 'order'] as const) {
      const activity = { ...example('sequence', 'APPLY', kind), answer: ['p1', 'p2'], target: 2 }
      expect(checkAnswer(activity, [0, 1])).toBe(true)
      expect(checkAnswer(activity, [1, 0])).toBe(false)
      expect(checkAnswer(activity, [0, 1, 3])).toBe(false)
    }
  })
})

describe('checkpoint and remediation', () => {
  it('resumes a pending choice, hint and corrective practice, and bounds repeat errors', () => {
    let state = startSession(createLearningState(), lesson, day)
    for (let index = 0; index < 3; index++) state = advanceSession(state, lesson)
    state = restored(setSelection(useHint(state, lesson), lesson, [0]))
    expect(state.active).toMatchObject({ selection: [0], hinted: true, feedback: null })
    expect(lessonStatus(state, lesson).independent).toBe(0)
    const feedback = restored(submitAnswer(state, lesson, tomorrow))
    expect(feedback.attempts.at(-1)).toMatchObject({ correct: false, hinted: true, eligible: false, day: tomorrow })
    expect(submitAnswer(feedback, lesson, tomorrow)).toBe(feedback)
    expect(currentScene(feedback, lesson)?.explanation).toBe('انظر إلى التفاصيل.')
    let correction = restored(advanceSession(feedback, lesson))
    expect(currentScene(correction, lesson)?.role).toBe('REMEDIATE')
    correction = restored(answerCurrent(correction, lesson, tomorrow, false))
    expect(correction.active?.queue).toEqual(['intro', 'demo', 'guided', 'correction-a', 'test', 'application'])
    const missedIndependent = answerCurrent(advanceSession(correction, lesson), lesson, tomorrow, false)
    expect(missedIndependent.active?.queue).toContain('correction-b')
    const secondPractice = answerCurrent(advanceSession(missedIndependent, lesson), lesson, tomorrow)
    const missedApplication = restored(answerCurrent(advanceSession(secondPractice, lesson), lesson, tomorrow, false))
    expect(missedApplication.active?.queue).not.toContain('correction-c')
    const checkpoint = restored(advanceSession(missedApplication, lesson, tomorrow))
    expect(checkpoint.active).toMatchObject({ phase: 'consequence', applied: false })
    expect(checkpoint.completed[lesson.id]).toBe(tomorrow)
    expect(lessonStatus(checkpoint, lesson)).toEqual({ completed: true, mastered: false, independent: 0, transfer: 0 })
  })

  it('rejects unknown content and contradictory saved attempts and current answers', () => {
    let state = startSession(createLearningState(), lesson, day)
    for (let index = 0; index < 3; index++) state = advanceSession(state, lesson)
    const attempt = restored(answerCurrent(state, lesson, day))
    expect(isLearningState({ ...attempt, active: { ...attempt.active, selection: [0] } }, [lesson])).toBe(false)
    expect(isLearningState({ ...attempt, attempts: [{ ...attempt.attempts[0], eligible: true }] }, [lesson])).toBe(false)
    expect(isLearningState({ ...attempt, active: { ...attempt.active, queue: ['unknown'] } }, [lesson])).toBe(false)
    expect(isLearningState({ ...attempt, nextSession: 1 }, [lesson])).toBe(false)
  })
})

describe('delayed retrieval and transfer', () => {
  it('requires success on fresh assessment scenes across calendar days and sessions', () => {
    const completed = continueJourney(startSession(createLearningState(), lesson, day), lesson, day)
    expect(lessonStatus(completed, lesson)).toEqual({ completed: true, mastered: false, independent: 1, transfer: 0 })
    expect(dueReviews(completed, [lesson], day)).toEqual([])
    expect(dueReviews(completed, [lesson], tomorrow)).toEqual([lesson])
    const review = restored(startSession(completed, lesson, tomorrow, 'review'))
    expect(currentScene(review, lesson)?.role).toBe('REVIEW')
    const reviewed = continueJourney(review, lesson, tomorrow)
    expect(lessonStatus(reviewed, lesson).mastered).toBe(false)
    expect(dueReviews(reviewed, [lesson], '2026-12-09')).toEqual([])

    const transfer = restored(startSession(reviewed, lesson, later, 'review'))
    expect(currentScene(transfer, lesson)?.role).toBe('TRANSFER')
    const mastered = continueJourney(transfer, lesson, later)
    expect(lessonStatus(mastered, lesson)).toEqual({ completed: true, mastered: true, independent: 3, transfer: 1 })

    const replayed = continueJourney(startSession(mastered, lesson, later, 'replay'), lesson, later)
    expect(replayed.attempts.filter(attempt => attempt.mode === 'replay').every(attempt => !attempt.eligible && !attempt.fresh)).toBe(true)
    expect(replayed.completed).toEqual(mastered.completed)
    expect(lessonStatus(replayed, lesson)).toEqual(lessonStatus(mastered, lesson))
  })

  it('uses only fresh candidates after a miss and treats a hinted correct answer as practice', () => {
    const completed = continueJourney(startSession(createLearningState(), lesson, day), lesson, day)
    let review = startSession(completed, lesson, tomorrow, 'review')
    review = restored(answerCurrent(useHint(review, lesson), lesson, tomorrow))
    expect(review.attempts.at(-1)).toMatchObject({ role: 'REVIEW', correct: true, hinted: true, eligible: false })
    const reviewed = continueJourney(review, lesson, tomorrow)
    expect(dueReviews(reviewed, [lesson], tomorrow)).toEqual([])
    let transfer = startSession(reviewed, lesson, '2026-12-08', 'review')
    expect(transfer.active?.queue).toEqual(['first-transfer'])
    transfer = restored(answerCurrent(transfer, lesson, '2026-12-08', false))
    expect(transfer.active?.queue).toContain('correction-a')
    const afterTransfer = continueJourney(transfer, lesson, '2026-12-08')
    const freshReview = startSession(afterTransfer, lesson, '2026-12-09', 'review')
    expect(freshReview.active?.queue).toEqual(['second-review'])
    expect(lessonStatus(afterTransfer, lesson).independent).toBe(1)
  })
})

it('completes and restores every authored lesson and verifies its first scheduled review', () => {
  let progress = createLearningState()
  for (const authored of lessons) {
    const session = restored(startSession(progress, authored, day), lessons)
    expect(session.active?.lessonId).toBe(authored.id)
    progress = continueJourney(session, authored, day, lessons)
    expect(lessonStatus(progress, authored)).toMatchObject({ completed: true, mastered: false })
    const review = restored(startSession(progress, authored, tomorrow, 'review'), lessons)
    expect(currentScene(review, authored)?.role).toBe('REVIEW')
    const reviewed = continueJourney(review, authored, tomorrow, lessons)
    const transfer = restored(startSession(reviewed, authored, later, 'review'), lessons)
    expect(currentScene(transfer, authored)?.role).toBe('TRANSFER')
    progress = continueJourney(transfer, authored, later, lessons)
    expect(lessonStatus(progress, authored).mastered).toBe(true)
  }
})
