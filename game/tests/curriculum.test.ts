import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { lessons } from '../src/lessons'
import { objectArtKeys } from '../src/ObjectArt'
import type { Activity } from '../src/schema'
import { audit, validatePack, type Pack, type Source } from '../tools/content-validator'

const sources = JSON.parse(readFileSync(new URL('../../content/authoring/sources.json', import.meta.url), 'utf8')) as Source[]
const options = { art: new Set(objectArtKeys) }
const starter: Pack = {
  format: 'takka-content-v1',
  packId: 'takka-first-region',
  attribution: { author: 'Codex', origin: 'Starter pack regression fixture' },
  sources,
  lessons,
}
const copy = () => structuredClone(starter)
const find = (id: string) => lessons.flatMap(lesson => lesson.activities).find(activity => activity.id === id)!
const selected = (activity: Activity) => activity.answer.map(id => activity.items.find(item => item.id === id)!)

describe('curriculum', () => {
  it('has an acyclic path across three chapters and five domains, with fresh delayed material for all skills', () => {
    const result = validatePack(starter, options)
    expect(result.errors).toEqual([])
    const report = audit(result.pack!)
    expect(report.lessonCount).toBe(50)
    expect(report.domains).toEqual({ ar: 13, math: 28, en: 3, science: 3, islam: 3 })
    expect(report.roles.REVIEW).toBe(100)
    expect(report.roles.TRANSFER).toBe(100)
    for (const chapter of [1, 2, 3]) expect(report.skillMap.filter(skill => skill.chapter === chapter)).toHaveLength(chapter===1?20:15)
    for (const review of report.reviewQueue) expect(review.educationalReview).toBe('pending')
  })

  it('keeps group counts, bridge manipulation, wet-to-dry order and Arabic construction consistent with their cues', () => {
    expect(selected(find('count-to-five.bridge-sockets')).map(item => item.art)).toEqual(['crystal', 'crystal', 'crystal'])
    for (const shortcut of ['three-seeds', 'five-pebbles', 'one-lamp', 'four-drops']) {
      const scene = find(`count-to-five.${shortcut}`)
      const visibleCount = scene.display![0].count ?? 1
      const correctNumeral = new Intl.NumberFormat('ar-EG').format(visibleCount)
      expect(selected(scene)[0].text).toBe(correctNumeral)
    }
    const equalGroups = find('compare-groups.same-as-reference')
    expect(selected(equalGroups)[0].count).toBe(equalGroups.display![0].count)
    expect(selected(find('drying-water.splash-then-dry')).map(item => item.art)).toEqual(['paper-wet', 'paper-dry'])
    expect(selected(find('read-ba-vowels.build-matching-short-word')).map(item => item.text).join('')).toBe('بِرّ')
    expect(selected(find('hear-door-window.deliver-room-plan'))[0].art).toMatch(/^window/)
  })

  it('varies correct option locations in each lesson', () => {
    for (const lesson of lessons) {
      const positions = new Set(lesson.activities.filter(activity => activity.answer.length === 1).map(activity => activity.answer[0]))
      expect(positions.size, lesson.id).toBeGreaterThan(1)
    }
  })
})

describe('external authoring boundary', () => {
  it('rejects malformed version, wrong ids, unknown fields and dangling prerequisite references', () => {
    expect(validatePack({ ...starter, format: 'takka-content-v2' }, options).pack).toBeUndefined()
    const external = copy()
    external.lessons[0].prerequisite.push('missing-skill')
    external.lessons[0].activities[2].items[0].id = 'crystal-correct'
    expect(validatePack(external, options).errors.join(' ')).toMatch(/prerequisites.*opaque|prerequisites.*id must be p1/)
    const tampered = { ...starter, attribution: { ...starter.attribution, humanApproved: true } }
    expect(validatePack(tampered, options).pack).toBeUndefined()
  })

  it('rejects an identical option with different correctness and a duplicated delayed scene', () => {
    const external = copy()
    const duplicateChoice = external.lessons[0].activities[2].items[1]
    duplicateChoice.art = 'crystal'
    const delayed = external.lessons[0].activities.filter(activity => activity.role === 'REVIEW')
    const index = external.lessons[0].activities.indexOf(delayed[1])
    external.lessons[0].activities[index] = { ...delayed[0], id: delayed[1].id, family: delayed[1].family }
    const errors = validatePack(external, options).errors
    expect(errors).toContain('count-to-five/four-crystals has visually identical tokens whose ids affect correctness')
    duplicateChoice.art = 'ring'
    expect(validatePack(external, options).errors).toContain('count-to-five repeats the scene from another activity')
  })

  it('rejects unintroduced vocabulary, missing pronunciation and captions that replace listening', () => {
    const external = copy()
    const hearing = external.lessons.find(lesson => lesson.id === 'hear-home')!
    const independent = hearing.activities.find(activity => activity.role === 'INDEPENDENT')!
    independent.items[2].text = 'home'
    const model = hearing.activities.find(activity => activity.role === 'MODEL')!
    model.audio = 'en.door'
    expect(validatePack(external, options).errors.join(' ')).toMatch(/introduce the audio.*image-only/)
    independent.audio = undefined
    expect(validatePack(external, options).errors.join(' ')).toMatch(/listening needs local pronunciation audio/)
  })
})
