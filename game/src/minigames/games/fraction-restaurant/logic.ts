export interface FractionOrder {
  id: string
  customer: 'mowja' | 'nuqta' | 'addoud'
  food: 'pizza' | 'cake' | 'pie'
  num: number
  den: number
  label: string
  allowEquivalent?: boolean
}

export function isFractionServeValid(
  selectedSlices: number,
  totalSlices: number,
  targetNum: number,
  targetDen: number,
  allowEquivalent = false,
): boolean {
  if (totalSlices <= 0 || selectedSlices <= 0) return false
  if (!allowEquivalent) {
    return totalSlices === targetDen && selectedSlices === targetNum
  }
  return selectedSlices * targetDen === targetNum * totalSlices
}
