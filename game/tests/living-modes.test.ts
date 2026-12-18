import { existsSync, statSync } from 'node:fs'
import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'
import { createLearningState } from '../src/engine'
import { buildStageReviewRound } from '../src/stage-review'
import { stages } from '../src/stages'

describe('Takka living modes: comprehensive stage review and RhythmLab audio', () => {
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
