import type { Activity, Lesson } from './schema'
import type { LearningState } from './engine'
import type { Stage } from './stages'

export type StageReviewQuestion = {
  lessonId: string
  lessonTitle: string
  stageTitle: string
  fromPreviousStage: boolean
  activity: Activity
}

export type StageReviewRound = {
  stageIndex: number
  stageTitle: string
  includesPreviousStage: boolean
  questions: StageReviewQuestion[]
}

function pickReviewActivity(lesson: Lesson, learning: LearningState): Activity | undefined {
  const candidates = lesson.activities.filter(
    a => a.answer.length > 0 && (a.role === 'REVIEW' || a.role === 'TRANSFER' || a.role === 'INDEPENDENT' || a.role === 'APPLY'),
  )
  if (!candidates.length) {
    return lesson.activities.find(a => a.answer.length > 0)
  }
  // Prefer a question the child missed before, or least recently seen
  const missed = candidates.find(c =>
    learning.attempts.some(att => att.lessonId === lesson.id && att.activityId === c.id && !att.correct),
  )
  if (missed) return missed
  const preferred = candidates.find(c => c.role === 'REVIEW' || c.role === 'TRANSFER')
  return preferred ?? candidates[0]
}

/**
 * Builds a comprehensive multi-level stage review round:
 * - ALWAYS available once all 5 levels of a stage are completed (never blocked by nextReviewDay).
 * - Covers all 5 levels of the current stage.
 * - Every 2 stages (stages 2, 4, 6, 8, 10), ALSO mixes in 2 cumulative questions from the previous stage!
 */
export function buildStageReviewRound(
  stage: Stage,
  allStages: readonly Stage[],
  learning: LearningState,
): StageReviewRound {
  const questions: StageReviewQuestion[] = []

  for (const level of stage.levels) {
    const act = pickReviewActivity(level, learning)
    if (act) {
      questions.push({
        lessonId: level.id,
        lessonTitle: level.title,
        stageTitle: stage.title,
        fromPreviousStage: false,
        activity: act,
      })
    }
  }

  const includesPreviousStage = (stage.index + 1) % 2 === 0 && stage.index > 0
  if (includesPreviousStage) {
    const prevStage = allStages[stage.index - 1]
    if (prevStage) {
      // Pick the 2 levels from previous stage with the highest mistakes/hints, or levels 0 and 2
      const ranked = [...prevStage.levels].sort((a, b) => {
        const score = (id: string) =>
          learning.attempts
            .filter(att => att.lessonId === id)
            .reduce((acc, att) => acc + (att.correct ? 0 : 2) + (att.hinted ? 1 : 0), 0)
        return score(b.id) - score(a.id)
      })
      for (const prevLvl of ranked.slice(0, 2)) {
        const act = pickReviewActivity(prevLvl, learning)
        if (act) {
          questions.push({
            lessonId: prevLvl.id,
            lessonTitle: prevLvl.title,
            stageTitle: prevStage.title,
            fromPreviousStage: true,
            activity: act,
          })
        }
      }
    }
  }

  return {
    stageIndex: stage.index,
    stageTitle: stage.title,
    includesPreviousStage,
    questions,
  }
}
