export interface TreasureWeight {
  id: string
  label: string
  weight: number
  icon: string
}

export function sumWeights(weights: readonly TreasureWeight[], selectedIds: readonly string[]): number {
  return selectedIds.reduce((sum, id) => {
    const item = weights.find((w) => w.id === id)
    return sum + (item?.weight ?? 0)
  }, 0)
}

export function isBalanceExact(targetWeight: number, currentWeight: number): boolean {
  return targetWeight > 0 && currentWeight === targetWeight
}

export function beamTiltDegrees(targetWeight: number, currentWeight: number): number {
  const diff = currentWeight - targetWeight
  return Math.max(-16, Math.min(16, diff * 1.8))
}
