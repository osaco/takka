import { describe, expect, it } from 'vitest'
import { createLearningState } from '../src/engine'
import {
  applyDialogueChoiceTags,
  buildDialogueTags,
  collectConditionTags,
  evaluateCondition,
  parseCondition,
  validateDialogueSystem,
} from '../src/dialogue-engine'
import { DIALOGUE_LOC } from '../src/dialogue-loc'
import { KNOWN_TAG_IDS } from '../src/dialogue-registry'
import { DIALOGUE_CHAINS, resolveDialogue } from '../src/dialogue-scripts'
import { defaultEconomy } from '../src/gems-store'
import { lessons } from '../src/lessons'
import { stages } from '../src/stages'
import { empty, parseBackup } from '../src/store'

describe('Dialogue System: Tag Conditions, Fallback Chains, Localization & Validation', () => {
  it('passes automated validation across every dialogue chain, tag, loc key, and maxChars limit', () => {
    expect(validateDialogueSystem(DIALOGUE_CHAINS)).toEqual([])
    expect(KNOWN_TAG_IDS.size).toBeGreaterThanOrEqual(25)
    for (const entry of Object.values(DIALOGUE_LOC)) {
      expect(entry.context.length).toBeGreaterThan(10)
      expect(['f', 'm', 'n']).toContain(entry.speakerGender)
    }
  })

  it('evaluates tag expressions safely and rejects malformed syntax or unknown tags', () => {
    const tags = new Set(['chapter:bridge_lit', 'state:returning_player'])
    expect(evaluateCondition('has(chapter:bridge_lit) AND NOT has(chapter:library_lit)', tags)).toBe(true)
    expect(evaluateCondition('has(chapter:bridge_lit) AND has(chapter:library_lit)', tags)).toBe(false)
    expect(evaluateCondition('(has(state:first_visit) OR has(state:returning_player)) AND NOT has(valley:all_lit)', tags)).toBe(true)
    expect(evaluateCondition('', tags)).toBe(true)

    expect(collectConditionTags('has(chapter:bridge_lit) OR NOT has(state:due_reviews)')).toEqual([
      'chapter:bridge_lit',
      'state:due_reviews',
    ])
    expect(() => parseCondition('has(unclosed')).toThrow()
    expect(() => parseCondition('has()')).toThrow()
    expect(() => parseCondition('eval(alert(1))')).toThrow()

    const broken = {
      ...DIALOGUE_CHAINS,
      'play.consolation': {
        pointId: 'play.consolation' as const,
        variants: [
          { id: 'bad', locKey: 'MISSING_KEY', speaker: 'mowja' as const, mood: 'idle' as const, condition: 'has(bogus:tag)' },
        ],
      },
    }
    const errs = validateDialogueSystem(broken)
    expect(errs.some(e => e.includes('MISSING_KEY'))).toBe(true)
    expect(errs.some(e => e.includes('bogus:tag'))).toBe(true)
    expect(errs.some(e => e.includes('unconditional fallback'))).toBe(true)
  })

  it('resolves priority-ordered fallback chains from live game state across chapters and rooms', () => {
    const day = '2026-12-10'
    const eco = defaultEconomy()

    // First visit
    const freshLearning = createLearningState()
    const firstTags = buildDialogueTags({ learning: freshLearning, economy: eco, stages, lessons, day })
    expect(firstTags.has('state:first_visit')).toBe(true)
    expect(resolveDialogue('home.greeting', firstTags).variantId).toBe('first-visit')

    // Crystal Bridge lit (first 5 lessons completed) -> bridge-lit variant wins
    const bridgeLitLearning = createLearningState()
    for (const lvl of stages[0].levels) bridgeLitLearning.completed[lvl.id] = day
    const bridgeTags = buildDialogueTags({ learning: bridgeLitLearning, economy: eco, stages, lessons, day })
    expect(bridgeTags.has('chapter:bridge_lit')).toBe(true)
    expect(resolveDialogue('home.greeting', bridgeTags).variantId).toBe('bridge-lit')

    // Comeback wins over streak/role in play.bark
    const comebackTags = buildDialogueTags({
      learning: bridgeLitLearning,
      economy: eco,
      stages,
      lessons,
      day,
      activeLesson: lessons[0],
      role: 'APPLY',
      comeback: true,
    })
    expect(resolveDialogue('play.bark', comebackTags).variantId).toBe('comeback')

    // Room dialogue reacts to active room & care state
    const kitchenTags = buildDialogueTags({
      learning: bridgeLitLearning,
      economy: eco,
      stages,
      lessons,
      day,
      roomId: 'kitchen',
      profileId: 'p1',
    })
    expect(resolveDialogue('room.greeting', kitchenTags).variantId).toBe('kitchen-hungry')
  })

  it('persists dialogue choice tags cleanly across save backup serialization', () => {
    const eco = defaultEconomy()
    const withChoice = applyDialogueChoiceTags(eco.dialogueTags, {
      setTags: ['choice:focus_stories'],
      clearTags: ['choice:focus_puzzles'],
    })
    expect(withChoice).toEqual(['choice:focus_stories'])

    const swapped = applyDialogueChoiceTags(withChoice, {
      setTags: ['choice:focus_puzzles'],
      clearTags: ['choice:focus_stories'],
    })
    expect(swapped).toEqual(['choice:focus_puzzles'])

    const save = empty()
    save.profiles[0].economy = { ...eco, dialogueTags: swapped }
    const restored = parseBackup(JSON.stringify(save), lessons)
    expect(restored.profiles[0].economy?.dialogueTags).toEqual(['choice:focus_puzzles'])
  })
})
