export interface DetectiveObject {
  id: string
  label: string
  /** Normalized center X (0..100%) */
  x: number
  /** Normalized center Y (0..100%) */
  y: number
  /** Normalized hit radius (0..100%) */
  r: number
  isTarget: boolean
  visualKind?: 'teapot' | 'banana' | 'mug' | 'apple' | 'pan' | 'pot' | 'book' | 'lantern' | 'scroll' | 'globe' | 'clock' | 'cat' | 'telescope' | 'star' | 'compass' | 'gem'
}

export interface DetectiveState {
  foundIds: string[]
  mistakes: number
}

export function createDetectiveState(): DetectiveState {
  return { foundIds: [], mistakes: 0 }
}

export function tapDetectiveObject(
  objects: readonly DetectiveObject[],
  state: DetectiveState,
  objectId: string,
): { next: DetectiveState; outcome: 'already' | 'found' | 'wrong' } {
  if (state.foundIds.includes(objectId)) {
    return { next: state, outcome: 'already' }
  }
  const obj = objects.find((o) => o.id === objectId)
  if (!obj || !obj.isTarget) {
    return { next: { ...state, mistakes: state.mistakes + 1 }, outcome: 'wrong' }
  }
  return {
    next: { ...state, foundIds: [...state.foundIds, objectId] },
    outcome: 'found',
  }
}

export function isDetectiveComplete(objects: readonly DetectiveObject[], state: DetectiveState): boolean {
  const targets = objects.filter((o) => o.isTarget)
  return targets.length > 0 && targets.every((t) => state.foundIds.includes(t.id))
}
