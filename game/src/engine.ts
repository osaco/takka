import type { Activity, Item, Lesson, Role } from './schema'

export type SessionMode = 'lesson' | 'review' | 'replay'
export type SessionPhase = 'story' | 'activity' | 'consequence' | 'finished'
export type Evidence = {
  lessonId: string
  activityId: string
  family: string
  role: Role
  day: string
  sessionId: number
  mode: SessionMode
  correct: boolean
  hinted: boolean
  fresh: boolean
  eligible: boolean
}
export type LearningSession = {
  id: number
  lessonId: string
  day: string
  mode: SessionMode
  phase: SessionPhase
  queue: string[]
  index: number
  selection: number[]
  hinted: boolean
  feedback: 'correct' | 'try-again' | null
  applied: boolean
}
export type LearningState = {
  completed: Record<string, string>
  attempts: Evidence[]
  active: LearningSession | null
  nextSession: number
}
export type SceneItem = Omit<Item, 'id'>
export type ActivityScene = {
  kind: Activity['kind']
  role: Role
  prompt: string
  items: SceneItem[]
  display: SceneItem[]
  hasAnswer: boolean
  audio?: string
  target?: number
  hint?: string
  hasHint: boolean
  explanation?: string
}

const lessonRoles: readonly Role[] = ['INTRODUCE', 'MODEL', 'GUIDED', 'INDEPENDENT', 'APPLY']
const assessmentRoles: readonly Role[] = ['INDEPENDENT', 'REVIEW', 'TRANSFER']
const orderedKinds: readonly Activity['kind'][] = ['order', 'word', 'match']
const setKinds: readonly Activity['kind'][] = ['count', 'build', 'move', 'sort', 'mark']
const maxRemediations = 2
const reviewIntervals = [1, 3, 7]
export const masteryThresholds = { attempts: 3, sessions: 2, days: 2, families: 2, transfers: 1 }

export function createLearningState(): LearningState {
  return { completed: {}, attempts: [], active: null, nextSession: 1 }
}

function dateIndex(day: string) {
  return Date.parse(`${day}T00:00:00Z`) / 86_400_000
}

function validDay(value: unknown): value is string {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false
  const time = Date.parse(`${value}T00:00:00Z`)
  return Number.isFinite(time) && new Date(time).toISOString().slice(0, 10) === value
}

function ordinaryQueue(lesson: Lesson) {
  return lessonRoles.flatMap(role => lesson.activities.filter(activity => activity.role === role))
}

function teachingReady(queue: Activity[]) {
  const hasAssessment = queue.some(activity => activity.role === 'INDEPENDENT' || activity.role === 'APPLY')
  return !hasAssessment || ['INTRODUCE', 'MODEL', 'GUIDED'].every(role => queue.some(activity => activity.role === role))
}

function tried(attempts: readonly Evidence[], lessonId: string, activityId: string) {
  return attempts.some(attempt => attempt.lessonId === lessonId && attempt.activityId === activityId)
}

const isReview = (role: Role) => role === 'REVIEW' || role === 'TRANSFER'

export function nextReviewDay(state: LearningState, lesson: Lesson) {
  const completedDay = state.completed[lesson.id]
  if (!completedDay) return undefined
  const reviews = state.attempts.filter(attempt => attempt.lessonId === lesson.id && isReview(attempt.role))
  const previous = reviews.at(-1)
  let successful = 0
  for (let i = reviews.length-1; i>=0 && reviews[i].correct && !reviews[i].hinted; i--) successful++
  const gap = previous && (!previous.correct || previous.hinted) ? reviewIntervals[0] : reviewIntervals[Math.min(successful, reviewIntervals.length - 1)]
  return new Date((dateIndex(previous?.day ?? completedDay)+gap)*86_400_000).toISOString().slice(0,10)
}

function scheduledActivity(state: LearningState, lesson: Lesson, day: string) {
  const due = nextReviewDay(state,lesson)
  if (!due || !validDay(day) || day < due) return undefined
  const reviews = state.attempts.filter(attempt => attempt.lessonId === lesson.id && isReview(attempt.role))
  const previous = reviews.at(-1)

  const available = lesson.activities.filter(activity => isReview(activity.role) && !tried(reviews, lesson.id, activity.id))
  const nextRole = previous?.role === 'REVIEW' ? 'TRANSFER' : 'REVIEW'
  const unseen = available.find(activity => activity.role === nextRole) ?? available[0]
  if (unseen) return unseen
  // After all variants have been seen, rotate the oldest. Repeated answers cannot earn new mastery evidence.
  const lastSeen = (id: string) => reviews.reduce((last, r, i) => r.activityId === id ? i : last, -1)
  return lesson.activities.filter(activity => isReview(activity.role))
    .sort((a,b) => lastSeen(a.id) - lastSeen(b.id))[0]
}

export function dueReviews(state: LearningState, lessons: readonly Lesson[], day: string): Lesson[] {
  return lessons.filter(lesson => scheduledActivity(state, lesson, day)).sort((a,b) => nextReviewDay(state,a)!.localeCompare(nextReviewDay(state,b)!))
}

export function lessonStatus(state: LearningState, lesson: Lesson, thresholds = masteryThresholds) {
  const independent = state.attempts.filter(attempt => attempt.lessonId === lesson.id && attempt.eligible)
  const transfer = independent.filter(attempt => attempt.role === 'TRANSFER').length
  const completed = Object.hasOwn(state.completed, lesson.id)
  const mastered = completed && independent.length >= thresholds.attempts
    && new Set(independent.map(attempt => attempt.sessionId)).size >= thresholds.sessions
    && new Set(independent.map(attempt => attempt.day)).size >= thresholds.days
    && new Set(independent.map(attempt => attempt.family)).size >= thresholds.families
    && transfer >= thresholds.transfers
  return { completed, mastered, independent: independent.length, transfer }
}

export function startSession(state: LearningState, lesson: Lesson, day: string, mode: SessionMode = 'lesson'): LearningState {
  if (state.active || !validDay(day) || !lesson.prerequisite.every(id => Object.hasOwn(state.completed, id))) return state
  const completed = Object.hasOwn(state.completed, lesson.id)
  if ((mode === 'lesson' && completed) || (mode !== 'lesson' && !completed)) return state

  const reviewActivity = mode === 'review' ? scheduledActivity(state, lesson, day) : undefined
  const activities = mode === 'review' ? (reviewActivity ? [reviewActivity] : []) : ordinaryQueue(lesson)
  if (activities.length === 0 || (mode !== 'review' && !teachingReady(activities))) return state

  return {
    ...state,
    nextSession: state.nextSession + 1,
    active: {
      id: state.nextSession, lessonId: lesson.id, day, mode,
      phase: mode === 'review' ? 'activity' : 'story',
      queue: activities.map(activity => activity.id),
      index: 0, selection: [], hinted: false, feedback: null, applied: false,
    },
  }
}

function lessonSession(state: LearningState, lesson: Lesson) {
  return state.active?.lessonId === lesson.id ? state.active : null
}

function activityAt(session: LearningSession, lesson: Lesson) {
  return session.phase === 'activity' ? lesson.activities.find(activity => activity.id === session.queue[session.index]) : undefined
}

// Explicitly project public fields so authored metadata never enters the scene.
function sceneItem({ text, art, count, voice }: Item): SceneItem {
  return { text, art, count, voice }
}

export function currentScene(state: LearningState, lesson: Lesson): ActivityScene | null {
  const session = lessonSession(state, lesson)
  const activity = session && activityAt(session, lesson)
  if (!activity) return null
  return {
    kind: activity.kind, role: activity.role, prompt: activity.prompt,
    items: activity.items.map(sceneItem), display: (activity.display ?? []).map(sceneItem),
    hasAnswer: activity.answer.length > 0, audio: activity.audio, target: activity.target,
    hasHint: Boolean(activity.hint),
    hint: (activity.role === 'GUIDED' || session.hinted) && !session.feedback ? activity.hint || undefined : undefined,
    explanation: !activity.answer.length || session.feedback ? activity.explanation : undefined,
  }
}

export function selectionLimit(scene: Pick<ActivityScene, 'kind' | 'target' | 'items' | 'display'>) {
  if (scene.kind === 'build' || scene.kind === 'move') return scene.target ?? scene.items.length
  if (setKinds.includes(scene.kind)) return scene.items.length
  if (scene.kind === 'match') return scene.target ?? (scene.display.length || scene.items.length)
  if (orderedKinds.includes(scene.kind)) return scene.target ?? scene.items.length
  return 1
}

function validSelection(selection: unknown, activity: Activity): selection is number[] {
  const limit = selectionLimit({ ...activity, display: activity.display ?? [] })
  return Array.isArray(selection) && selection.length <= limit && new Set(selection).size === selection.length
    && [...selection].every(value => Number.isInteger(value) && value >= 0 && value < activity.items.length)
}

export function setSelection(state: LearningState, lesson: Lesson, selection: number[]): LearningState {
  const session = lessonSession(state, lesson)
  if (!session) return state
  const activity = activityAt(session, lesson)
  if (!activity?.answer.length || session.feedback || !validSelection(selection, activity)) return state
  return { ...state, active: { ...session, selection: [...selection] } }
}

export function useHint(state: LearningState, lesson: Lesson): LearningState {
  const session = lessonSession(state, lesson)
  if (!session) return state
  const activity = activityAt(session, lesson)
  if (!activity?.hint || !activity.answer.length || session.feedback || session.hinted) return state
  return { ...state, active: { ...session, hinted: true } }
}

export function checkAnswer(activity: Activity, selection: readonly number[]): boolean {
  if (!validSelection(selection, activity) || selection.length !== activity.answer.length || !selection.length) return false
  const chosen = selection.map(index => activity.items[index].id)
  return setKinds.includes(activity.kind)
    ? chosen.every(id => activity.answer.includes(id))
    : chosen.every((id, index) => id === activity.answer[index])
}

function eligibleEvidence(role: Role, mode: SessionMode, correct: boolean, hinted: boolean, fresh: boolean) {
  return mode !== 'replay' && assessmentRoles.includes(role) && correct && !hinted && fresh
}

export function submitAnswer(state: LearningState, lesson: Lesson, day?: string): LearningState {
  const session = lessonSession(state, lesson)
  if (!session) return state
  const activity = activityAt(session, lesson)
  if (!activity?.answer.length || session.feedback || !session.selection.length) return state

  const correct = checkAnswer(activity, session.selection)
  const hinted = session.hinted || (activity.role === 'GUIDED' && Boolean(activity.hint))
  const fresh = !tried(state.attempts, lesson.id, activity.id)
  const queue = [...session.queue]
  if (!correct && activity.role !== 'REMEDIATE') {
    const remediations = lesson.activities.filter(practice => practice.role === 'REMEDIATE')
    const used = remediations.filter(practice => queue.includes(practice.id)).length
    if (used < maxRemediations) {
      const available = remediations.filter(practice => !queue.includes(practice.id)
        && !tried(state.attempts, lesson.id, practice.id))
      const correction = available.find(practice => practice.kind === activity.kind) ?? available[0]
        ?? remediations.find(practice=>!queue.includes(practice.id))
      if (correction) queue.splice(session.index + 1, 0, correction.id)
    }
  }

  return {
    ...state,
    active: {
      ...session, queue, feedback: correct ? 'correct' : 'try-again',
      applied: session.applied || (correct && activity.role === 'APPLY'),
    },
    attempts: [...state.attempts, {
      lessonId: lesson.id, activityId: activity.id, role: activity.role, family: activity.family,
      day: validDay(day) ? day : session.day, sessionId: session.id, mode: session.mode, correct, hinted, fresh,
      eligible: eligibleEvidence(activity.role, session.mode, correct, hinted, fresh),
    }],
  }
}

export function advanceSession(state: LearningState, lesson: Lesson, day?: string): LearningState {
  const session = lessonSession(state, lesson)
  if (!session || session.phase === 'finished') return state
  if (session.phase === 'story') return { ...state, active: { ...session, phase: 'activity' } }
  if (session.phase === 'consequence') return { ...state, active: { ...session, phase: 'finished' } }

  const activity = activityAt(session, lesson)
  if (!activity || (activity.answer.length && !session.feedback)) return state
  const index = session.index + 1
  const checkpoint: LearningSession = { ...session, index, selection: [], hinted: false, feedback: null }
  if (index < session.queue.length) return { ...state, active: checkpoint }
  if (session.mode === 'review') return { ...state, active: { ...checkpoint, phase: 'finished' } }
  return {
    ...state,
    active: { ...checkpoint, phase: 'consequence' },
    completed: session.mode === 'lesson' ? { ...state.completed, [lesson.id]: validDay(day) ? day : session.day } : state.completed,
  }
}

export function dismissSession(state: LearningState): LearningState {
  return state.active?.phase === 'finished' ? { ...state, active: null } : state
}

function record(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function positiveInteger(value: unknown): value is number {
  return typeof value === 'number' && Number.isSafeInteger(value) && value > 0 && value < Number.MAX_SAFE_INTEGER
}

function validMode(value: unknown): value is SessionMode {
  return value === 'lesson' || value === 'review' || value === 'replay'
}

export function isLearningState(value: unknown, lessons: readonly Lesson[]): value is LearningState {
  if (!record(value) || !record(value.completed) || !Array.isArray(value.attempts) || !positiveInteger(value.nextSession)) return false
  const byId = new Map(lessons.map(lesson => [lesson.id, lesson]))
  for (const [id, day] of Object.entries(value.completed)) {
    const lesson = byId.get(id)
    if (!lesson || !validDay(day) || !lesson.prerequisite.every(prerequisite => Object.hasOwn(value.completed as object, prerequisite))) return false
  }

  const seen = new Set<string>()
  const attemptsInSession = new Set<string>()
  let previousSession: Pick<Evidence, 'sessionId' | 'mode' | 'lessonId'> | undefined
  for (const attempt of value.attempts) {
    if (!record(attempt) || typeof attempt.lessonId !== 'string' || !positiveInteger(attempt.sessionId)
      || attempt.sessionId >= value.nextSession || !validMode(attempt.mode) || !validDay(attempt.day)
      || typeof attempt.correct !== 'boolean' || typeof attempt.hinted !== 'boolean') return false
    const activity = byId.get(attempt.lessonId)?.activities.find(item => item.id === attempt.activityId)
    if (!activity?.answer.length || activity.role !== attempt.role || activity.family !== attempt.family) return false
    if (previousSession && (previousSession.sessionId > attempt.sessionId || (previousSession.sessionId === attempt.sessionId
      && (previousSession.mode !== attempt.mode || previousSession.lessonId !== attempt.lessonId)))) return false
    if (activity.role !== 'REMEDIATE' && (attempt.mode === 'review' ? !isReview(activity.role) : !lessonRoles.includes(activity.role))) return false
    const activityKey = JSON.stringify([attempt.lessonId, activity.id])
    const sessionKey = JSON.stringify([attempt.sessionId, activityKey])
    const fresh = !seen.has(activityKey)
    if (attemptsInSession.has(sessionKey) || attempt.fresh !== fresh
      || attempt.eligible !== eligibleEvidence(activity.role, attempt.mode, attempt.correct, attempt.hinted, fresh)) return false
    seen.add(activityKey)
    attemptsInSession.add(sessionKey)
    previousSession = { sessionId: attempt.sessionId, mode: attempt.mode, lessonId: attempt.lessonId }
  }

  if (value.active === null) return true
  if (!record(value.active)) return false
  const session = value.active
  if (session.id !== value.nextSession - 1 || !positiveInteger(session.id) || typeof session.lessonId !== 'string'
    || !validDay(session.day) || !validMode(session.mode) || typeof session.hinted !== 'boolean' || typeof session.applied !== 'boolean'
    || (session.feedback !== null && session.feedback !== 'correct' && session.feedback !== 'try-again')
    || !Array.isArray(session.queue) || session.queue.length === 0 || new Set(session.queue).size !== session.queue.length
    || typeof session.index !== 'number' || !Number.isInteger(session.index) || session.index < 0 || session.index > session.queue.length
    || !Array.isArray(session.selection)) return false

  const lesson = byId.get(session.lessonId)
  if (!lesson || !lesson.prerequisite.every(id => Object.hasOwn(value.completed as object, id))) return false
  const queue = session.queue.map(id => lesson.activities.find(activity => activity.id === id))
  if (queue.some(activity => !activity)) return false
  const phases = session.mode === 'review' ? ['activity', 'finished'] : ['story', 'activity', 'consequence', 'finished']
  if (typeof session.phase !== 'string' || !phases.includes(session.phase)) return false

  const lastPhase = session.phase === 'finished' || session.phase === 'consequence'
  const completed = Object.hasOwn(value.completed, lesson.id)
  if (completed !== (session.mode !== 'lesson' || lastPhase)) return false
  const expectedQueue = ordinaryQueue(lesson)
  const core = queue.filter(activity => activity?.role !== 'REMEDIATE')
  if (queue.length - core.length > maxRemediations) return false
  if (session.mode === 'review') {
    if (core.length !== 1 || !core[0] || !isReview(core[0].role) || core[0] !== queue[0]) return false
  } else if (!teachingReady(expectedQueue) || core.length !== expectedQueue.length
    || core.some((activity, index) => activity !== expectedQueue[index])) return false

  const activeAttempts = (value.attempts as Evidence[]).filter(attempt => attempt.sessionId === session.id)
  const submitted = queue.slice(0, session.index + (session.feedback ? 1 : 0)).filter(activity => activity?.answer.length)
  if (activeAttempts.length !== submitted.length || activeAttempts.some((attempt, index) => attempt.activityId !== submitted[index]?.id
    || attempt.lessonId !== session.lessonId || attempt.mode !== session.mode)) return false
  if (session.applied !== activeAttempts.some(attempt => attempt.role === 'APPLY' && attempt.correct)) return false

  for (const [index, activity] of queue.entries()) {
    if (activity?.role === 'REMEDIATE' && !activeAttempts.some(attempt => !attempt.correct && attempt.activityId === queue[index - 1]?.id
      && attempt.role !== 'REMEDIATE')) return false
  }

  if (session.phase !== 'activity') {
    return !session.feedback && !session.hinted && session.selection.length === 0
      && session.index === (lastPhase ? session.queue.length : 0)
  }
  const current = queue[session.index]
  if (!current || !validSelection(session.selection, current)) return false
  if (!current.answer.length) return !session.hinted && !session.feedback && session.selection.length === 0
  if (session.hinted && !current.hint) return false
  if (!session.feedback) return true
  const attempt = activeAttempts.at(-1)
  return Boolean(attempt && session.selection.length > 0 && attempt.correct === (session.feedback === 'correct')
    && attempt.correct === checkAnswer(current, session.selection)
    && attempt.hinted === (session.hinted || (current.role === 'GUIDED' && Boolean(current.hint))))
}
