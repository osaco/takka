import { seededShuffle } from '../memory-match/logic'

export interface WordPuzzle {
  id: string
  word: string
  clue: string
  icon?: string
  distractors: readonly string[]
}

export interface LetterTile {
  uid: string
  char: string
  used: boolean
}

export interface WordFactoryState {
  tiles: LetterTile[]
  slots: (string | null)[]
  mistakes: number
}

export function createWordFactoryState(puzzle: WordPuzzle, seed = 77): WordFactoryState {
  const letters = [...Array.from(puzzle.word), ...puzzle.distractors]
  const shuffled = seededShuffle(letters, seed)
  return {
    tiles: shuffled.map((char, i) => ({ uid: `${puzzle.id}-${i}`, char, used: false })),
    slots: Array(Array.from(puzzle.word).length).fill(null),
    mistakes: 0,
  }
}

export function pickFactoryTile(state: WordFactoryState, tileUid: string): WordFactoryState {
  const emptyIdx = state.slots.findIndex((s) => s === null)
  if (emptyIdx === -1) return state
  const tile = state.tiles.find((t) => t.uid === tileUid)
  if (!tile || tile.used) return state

  const nextSlots = [...state.slots]
  nextSlots[emptyIdx] = tileUid
  return {
    ...state,
    tiles: state.tiles.map((t) => (t.uid === tileUid ? { ...t, used: true } : t)),
    slots: nextSlots,
  }
}

export function clearFactorySlot(state: WordFactoryState, slotIndex: number): WordFactoryState {
  const tileUid = state.slots[slotIndex]
  if (!tileUid) return state
  const nextSlots = [...state.slots]
  nextSlots[slotIndex] = null
  return {
    ...state,
    tiles: state.tiles.map((t) => (t.uid === tileUid ? { ...t, used: false } : t)),
    slots: nextSlots,
  }
}

export function assembledWord(state: WordFactoryState): string {
  return state.slots
    .map((uid) => (uid ? state.tiles.find((t) => t.uid === uid)?.char ?? '' : ''))
    .join('')
}

export function isWordFactoryComplete(state: WordFactoryState, targetWord: string): boolean {
  return state.slots.every((s) => s !== null) && assembledWord(state) === targetWord
}
