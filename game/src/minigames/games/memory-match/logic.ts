export interface MemoryPair {
  id: string
  left: string
  right: string
  leftIcon?: string
  rightIcon?: string
}

export interface MemoryCard {
  uid: string
  pairId: string
  label: string
  icon?: string
  matched: boolean
}

export interface MemoryState {
  cards: MemoryCard[]
  flipped: number[]
  moves: number
  mistakes: number
}

export function seededShuffle<T>(items: readonly T[], seed: number): T[] {
  const arr = [...items]
  let s = seed >>> 0 || 1
  for (let i = arr.length - 1; i > 0; i--) {
    s = (s * 1664525 + 1013904223) >>> 0
    const j = s % (i + 1)
    ;[arr[i], arr[j]] = [arr[j], arr[i]]
  }
  return arr
}

export function createMemoryState(pairs: readonly MemoryPair[], seed = 42): MemoryState {
  const raw: MemoryCard[] = pairs.flatMap((p) => [
    { uid: `${p.id}-a`, pairId: p.id, label: p.left, icon: p.leftIcon, matched: false },
    { uid: `${p.id}-b`, pairId: p.id, label: p.right, icon: p.rightIcon, matched: false },
  ])
  return {
    cards: seededShuffle(raw, seed),
    flipped: [],
    moves: 0,
    mistakes: 0,
  }
}

export function flipMemoryCard(
  state: MemoryState,
  index: number,
): { next: MemoryState; outcome: 'ignored' | 'first' | 'match' | 'mismatch' } {
  const card = state.cards[index]
  if (!card || card.matched) return { next: state, outcome: 'ignored' }
  if (state.flipped.includes(index) || state.flipped.length >= 2) {
    return { next: state, outcome: 'ignored' }
  }

  const nextFlipped = [...state.flipped, index]
  if (nextFlipped.length === 1) {
    return { next: { ...state, flipped: nextFlipped }, outcome: 'first' }
  }

  const [aIdx, bIdx] = nextFlipped
  const isMatch = state.cards[aIdx].pairId === state.cards[bIdx].pairId
  if (isMatch) {
    const cards = state.cards.map((c, i) => (i === aIdx || i === bIdx ? { ...c, matched: true } : c))
    return {
      next: { cards, flipped: [], moves: state.moves + 1, mistakes: state.mistakes },
      outcome: 'match',
    }
  }

  return {
    next: { ...state, flipped: nextFlipped, moves: state.moves + 1, mistakes: state.mistakes + 1 },
    outcome: 'mismatch',
  }
}

export function clearMemoryFlipped(state: MemoryState): MemoryState {
  return { ...state, flipped: [] }
}

export function isMemoryComplete(state: MemoryState): boolean {
  return state.cards.length > 0 && state.cards.every((c) => c.matched)
}
