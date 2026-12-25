export interface VocabDoor {
  id: string
  clue: string
  correctKeyId: string
  color: string
}

export interface VocabKey {
  id: string
  label: string
}

export function isDoorKeyMatch(door: VocabDoor, keyId: string): boolean {
  return door.correctKeyId === keyId
}

export function allDoorsUnlocked(doors: readonly VocabDoor[], unlockedIds: readonly string[]): boolean {
  return doors.length > 0 && doors.every((d) => unlockedIds.includes(d.id))
}
