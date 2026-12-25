export interface SortBasket {
  id: string
  label: string
  icon?: string
  accent: string
}

export interface SortItem {
  id: string
  label: string
  icon?: string
  basketId: string
}

export interface SortingState {
  remaining: SortItem[]
  placed: Record<string, SortItem[]>
  mistakes: number
}

export function createSortingState(baskets: readonly SortBasket[], items: readonly SortItem[]): SortingState {
  const placed: Record<string, SortItem[]> = {}
  for (const b of baskets) placed[b.id] = []
  return {
    remaining: [...items],
    placed,
    mistakes: 0,
  }
}

export function placeSortItem(
  state: SortingState,
  itemId: string,
  basketId: string,
): { next: SortingState; correct: boolean } {
  const item = state.remaining.find((x) => x.id === itemId)
  if (!item) return { next: state, correct: false }

  if (item.basketId === basketId) {
    return {
      correct: true,
      next: {
        remaining: state.remaining.filter((x) => x.id !== itemId),
        placed: {
          ...state.placed,
          [basketId]: [...(state.placed[basketId] ?? []), item],
        },
        mistakes: state.mistakes,
      },
    }
  }

  return {
    correct: false,
    next: { ...state, mistakes: state.mistakes + 1 },
  }
}

export function isSortingComplete(state: SortingState): boolean {
  return state.remaining.length === 0
}
