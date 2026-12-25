import { statSync } from 'node:fs'
import { stageArt } from '../src/Art'
import { expect, it } from 'vitest'
import { stages, stageCount, stageFor } from '../src/stages'
import { lessons } from '../src/lessons'

it('assigns every playable lesson to exactly one five-level destination', () => {
  expect(stages).toHaveLength(10)
  const ordered = stages.flatMap(s => s.levels)
  expect(ordered).toEqual(lessons)
  expect(new Set(ordered.map(l => l.id)).size).toBe(50)
  for (const stage of stages) {
    expect(stage.levels).toHaveLength(5)
    const completed: Record<string, string> = {}
    for (const [i, level] of stage.levels.entries()) {
      expect(stageFor(level)).toBe(stage)
      expect(stageCount(stage, completed)).toBe(i)
      completed[level.id] = '2026-12-08'
    }
    expect(stageCount(stage, completed)).toBe(5)
  }
})

it('allows each grade to start from a new profile and advance within its own story', () => {
  for (const grade of [1, 2, 3, 4, 5, 6]) {
    const route = stages.filter(stage => stage.grade === grade).flatMap(stage => stage.levels)
    expect(route.length).toBeGreaterThanOrEqual(5)
    expect(route[0].prerequisite).toEqual([])
    const visited = new Set<string>()
    for (const level of route) {
      expect(level.prerequisite.every(id => visited.has(id))).toBe(true)
      visited.add(level.id)
    }
  }
})

it('ships a dedicated webp landscape backdrop for all 10 stages', () => {
  expect(stageArt.length).toBe(10)
  for (const item of stageArt) {
    expect(statSync(new URL('../public/art/' + item.file + '.webp', import.meta.url)).size).toBeGreaterThan(10000)
  }
})
