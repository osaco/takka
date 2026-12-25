import fs from 'node:fs'
import path from 'node:path'
import { describe, expect, it } from 'vitest'
import { defaultEconomy, isEconomyState, normalizeEconomy } from '../src/gems-store'
import { MINIGAME_ASSET_MANIFEST } from '../src/minigames/assets/manifest'
import { MINI_GAMES } from '../src/minigames/core/registry'
import { calculateStars, isLevelUnlocked } from '../src/minigames/core/session'
import { recordMiniGameCompletion } from '../src/minigames/progression/takka-bridge'
import { clearMemoryFlipped, createMemoryState, flipMemoryCard, isMemoryComplete } from '../src/minigames/games/memory-match/logic'
import { createSortingState, isSortingComplete, placeSortItem } from '../src/minigames/games/sorting-baskets/logic'
import { createDetectiveState, isDetectiveComplete, tapDetectiveObject } from '../src/minigames/games/little-detective/logic'
import { isFractionServeValid } from '../src/minigames/games/fraction-restaurant/logic'
import { generateArithmeticPattern, isPatternChoiceCorrect } from '../src/minigames/games/pattern-train/logic'
import { assembledWord, clearFactorySlot, createWordFactoryState, isWordFactoryComplete, pickFactoryTile } from '../src/minigames/games/word-factory/logic'
import { allDoorsUnlocked, isDoorKeyMatch } from '../src/minigames/games/vocabulary-doors/logic'
import { beamTiltDegrees, isBalanceExact, sumWeights } from '../src/minigames/games/treasure-balance/logic'
import { hasValidMazePath, isAdjacentCoord, isValidMazeCell } from '../src/minigames/games/multiplication-maze/logic'
import { MULTIPLICATION_MAZE_LEVELS } from '../src/minigames/games/multiplication-maze/levels'
import { computeShadowGeometry, isShadowExperimentMatched } from '../src/minigames/games/shadow-laboratory/logic'

describe('Takka Mini Adventures — Framework & Progression', () => {
  it('registers all 10 mini-games with 5 progressive worlds each and unique level IDs', () => {
    expect(MINI_GAMES).toHaveLength(10)
    const ids = new Set<string>()
    for (const game of MINI_GAMES) {
      expect(game.levels).toHaveLength(5)
      expect(game.levels.map((l) => l.world)).toEqual([1, 2, 3, 4, 5])
      for (const lvl of game.levels) {
        expect(ids.has(lvl.id)).toBe(false)
        ids.add(lvl.id)
        expect(lvl.instruction.trim().length).toBeGreaterThan(0)
        expect(lvl.objective.trim().length).toBeGreaterThan(0)
      }
    }
  })

  it('verifies every asset in MINIGAME_ASSET_MANIFEST exists in game/public/', () => {
    const publicDir = path.resolve(import.meta.dirname, '..', 'public')
    for (const entry of MINIGAME_ASSET_MANIFEST) {
      const fullPath = path.join(publicDir, entry.path)
      expect(fs.existsSync(fullPath), `Missing asset: ${entry.path}`).toBe(true)
    }
  })

  it('records mini-game completion into EconomyState without farming and preserves save validity', () => {
    const eco = defaultEconomy()
    const first = recordMiniGameCompletion(eco, '2026-12-25', {
      gameId: 'memory-match',
      levelId: 'mm-w1',
      skillId: 'ar-word-picture',
      stars: 2,
      mistakes: 2,
      hintsUsed: 1,
      durationMs: 12000,
    })
    expect(first.firstClear).toBe(true)
    expect(first.awardedGems).toBeGreaterThan(0)
    expect(isEconomyState(first.next)).toBe(true)
    expect(normalizeEconomy(first.next).miniGames?.['memory-match']?.['mm-w1']?.bestStars).toBe(2)

    // Repeat at same stars -> 0 gems (anti-farming)
    const repeat = recordMiniGameCompletion(first.next, '2026-12-25', {
      gameId: 'memory-match',
      levelId: 'mm-w1',
      skillId: 'ar-word-picture',
      stars: 2,
      mistakes: 2,
      hintsUsed: 1,
      durationMs: 10000,
    })
    expect(repeat.firstClear).toBe(false)
    expect(repeat.awardedGems).toBe(0)

    // Star upgrade -> small upgrade reward
    const upgrade = recordMiniGameCompletion(repeat.next, '2026-12-25', {
      gameId: 'memory-match',
      levelId: 'mm-w1',
      skillId: 'ar-word-picture',
      stars: 3,
      mistakes: 0,
      hintsUsed: 0,
      durationMs: 9000,
    })
    expect(upgrade.awardedGems).toBeGreaterThan(0)
    expect(upgrade.next.miniGames?.['memory-match']?.['mm-w1']?.bestStars).toBe(3)
    expect(calculateStars(0, 0)).toBe(3)
    expect(isLevelUnlocked(MINI_GAMES[0].levels, 1, upgrade.next.miniGames?.['memory-match'])).toBe(true)
  })
})

describe('All 10 Mini-Games Core Mechanics', () => {
  it('01 Memory Match: prevents duplicate selection and detects match/completion', () => {
    let state = createMemoryState([
      { id: 'a', left: 'قمر', right: 'قمر' },
      { id: 'b', left: 'نجمة', right: 'نجمة' },
    ], 11)
    const idxA0 = state.cards.findIndex((c) => c.pairId === 'a')
    const idxA1 = state.cards.findIndex((c, i) => c.pairId === 'a' && i !== idxA0)
    const idxB0 = state.cards.findIndex((c) => c.pairId === 'b')

    const r1 = flipMemoryCard(state, idxA0)
    expect(r1.outcome).toBe('first')
    // Duplicate tap on same card is ignored
    expect(flipMemoryCard(r1.next, idxA0).outcome).toBe('ignored')

    const rBad = flipMemoryCard(r1.next, idxB0)
    expect(rBad.outcome).toBe('mismatch')
    state = clearMemoryFlipped(rBad.next)

    state = flipMemoryCard(state, idxA0).next
    const rMatch = flipMemoryCard(state, idxA1)
    expect(rMatch.outcome).toBe('match')
    state = rMatch.next
    expect(isMemoryComplete(state)).toBe(false)

    const idxB1 = state.cards.findIndex((c, i) => c.pairId === 'b' && i !== idxB0)
    state = flipMemoryCard(state, idxB0).next
    state = flipMemoryCard(state, idxB1).next
    expect(isMemoryComplete(state)).toBe(true)
  })

  it('02 Sorting Baskets: validates category placement and completion', () => {
    const baskets = [
      { id: 'f', label: 'فواكه', accent: '#f59e0b' },
      { id: 'v', label: 'خضار', accent: '#3f9e3c' },
    ]
    const items = [
      { id: 'i1', label: 'برتقالة', basketId: 'f' },
      { id: 'i2', label: 'خس', basketId: 'v' },
    ]
    let s = createSortingState(baskets, items)
    const bad = placeSortItem(s, 'i1', 'v')
    expect(bad.correct).toBe(false)
    expect(bad.next.mistakes).toBe(1)

    s = placeSortItem(bad.next, 'i1', 'f').next
    s = placeSortItem(s, 'i2', 'v').next
    expect(isSortingComplete(s)).toBe(true)
  })

  it('03 Little Detective: tracks found targets, rejects distractors, completes mission', () => {
    const objs = [
      { id: 't1', label: 'إبريق', x: 20, y: 80, r: 8, isTarget: true },
      { id: 'd1', label: 'فطر', x: 50, y: 50, r: 8, isTarget: false },
    ]
    let s = createDetectiveState()
    expect(tapDetectiveObject(objs, s, 'd1').outcome).toBe('wrong')
    s = tapDetectiveObject(objs, s, 't1').next
    expect(tapDetectiveObject(objs, s, 't1').outcome).toBe('already')
    expect(isDetectiveComplete(objs, s)).toBe(true)
  })

  it('04 Fraction Restaurant: validates exact and equivalent fractions', () => {
    expect(isFractionServeValid(1, 2, 1, 2, false)).toBe(true)
    expect(isFractionServeValid(2, 4, 1, 2, false)).toBe(false)
    expect(isFractionServeValid(2, 4, 1, 2, true)).toBe(true)
    expect(isFractionServeValid(2, 6, 1, 3, true)).toBe(true)
    expect(isFractionServeValid(0, 4, 1, 2, true)).toBe(false)
  })

  it('05 Pattern Train: generates valid arithmetic sequences and evaluates choices', () => {
    const round = generateArithmeticPattern(2, 3, 5, 3) // 2, 5, 8, [11], 14
    expect(round.sequence[3]).toBeNull()
    expect(isPatternChoiceCorrect(round, 'n-11')).toBe(true)
    expect(isPatternChoiceCorrect(round, 'n-12')).toBe(false)
  })

  it('06 Word Factory: picks, clears, and validates Arabic & English words', () => {
    let s = createWordFactoryState({ id: 'w', word: 'SUN', clue: 'شمس', distractors: ['A'] }, 5)
    for (const ch of ['S', 'U', 'N']) {
      const tile = s.tiles.find((t) => !t.used && t.char === ch)!
      s = pickFactoryTile(s, tile.uid)
    }
    expect(assembledWord(s)).toBe('SUN')
    expect(isWordFactoryComplete(s, 'SUN')).toBe(true)
    s = clearFactorySlot(s, 1)
    expect(isWordFactoryComplete(s, 'SUN')).toBe(false)
  })

  it('07 Vocabulary Doors: matches keys to doors and detects full unlock', () => {
    const doors = [
      { id: 'd1', clue: 'فَرِح', correctKeyId: 'k1', color: '#3b82f6' },
      { id: 'd2', clue: 'ضخم', correctKeyId: 'k2', color: '#8b5cf6' },
    ]
    expect(isDoorKeyMatch(doors[0], 'k1')).toBe(true)
    expect(isDoorKeyMatch(doors[0], 'k2')).toBe(false)
    expect(allDoorsUnlocked(doors, ['d1'])).toBe(false)
    expect(allDoorsUnlocked(doors, ['d1', 'd2'])).toBe(true)
  })

  it('08 Treasure Balance: calculates weights, beam tilt, and exact balance', () => {
    const weights = [
      { id: 'a', label: '2', weight: 2, icon: '' },
      { id: 'b', label: '3', weight: 3, icon: '' },
    ]
    const total = sumWeights(weights, ['a', 'b'])
    expect(total).toBe(5)
    expect(isBalanceExact(5, total)).toBe(true)
    expect(beamTiltDegrees(5, 5)).toBe(0)
    expect(beamTiltDegrees(5, 2)).toBeLessThan(0)
  })

  it('09 Multiplication Maze: validates adjacency, multiples, and solvability of all 5 levels', () => {
    expect(isAdjacentCoord({ r: 0, c: 0 }, { r: 0, c: 1 })).toBe(true)
    expect(isAdjacentCoord({ r: 0, c: 0 }, { r: 1, c: 1 })).toBe(false)
    expect(isValidMazeCell(12, 3)).toBe(true)
    expect(isValidMazeCell(10, 3)).toBe(false)
    for (const lvl of MULTIPLICATION_MAZE_LEVELS) {
      expect(hasValidMazePath(lvl.content.maze), `Unsolvable maze: ${lvl.id}`).toBe(true)
    }
  })

  it('10 Shadow Laboratory: computes geometric shadow opposite light and validates experiments', () => {
    const leftLight = computeShadowGeometry(-45, 2)
    const rightLight = computeShadowGeometry(45, 2)
    expect(leftLight.offsetX).toBeGreaterThan(0)
    expect(rightLight.offsetX).toBeLessThan(0)
    const closeLight = computeShadowGeometry(45, 1)
    const farLight = computeShadowGeometry(45, 3)
    expect(closeLight.scaleX).toBeGreaterThan(farLight.scaleX)
    expect(isShadowExperimentMatched(-45, 2, -45, 2)).toBe(true)
    expect(isShadowExperimentMatched(0, 2, -45, 2)).toBe(false)
  })
})
