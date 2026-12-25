import type { MiniGameId, MiniGameLevel, MiniGameProgressMap, WorldTier } from '../core/types'

export const WORLD_NAMES: Readonly<Record<WorldTier, { title: string; badge: string }>> = {
  1: { title: 'العالم ١: البداية', badge: 'تعارف' },
  2: { title: 'العالم ٢: التحديات الأساسية', badge: 'أساسي' },
  3: { title: 'العالم ٣: التحديات المتوسطة', badge: 'متوسط' },
  4: { title: 'العالم ٤: التحديات المتقدمة', badge: 'متقدم' },
  5: { title: 'العالم ٥: تحدي الإتقان', badge: 'إتقان' },
}

export function calculateStars(mistakes: number, hintsUsed: number): 1 | 2 | 3 {
  if (mistakes <= 1 && hintsUsed === 0) return 3
  if (mistakes <= 4 && hintsUsed <= 2) return 2
  return 1
}

export function isLevelUnlocked(
  levels: readonly MiniGameLevel<unknown>[],
  levelIndex: number,
  progress?: Record<string, { bestStars: number }>,
): boolean {
  if (levelIndex <= 0) return true
  const prev = levels[levelIndex - 1]
  return Boolean(prev && progress?.[prev.id])
}

export function countCompletedInGame(
  gameId: MiniGameId,
  levels: readonly MiniGameLevel<unknown>[],
  progress?: MiniGameProgressMap,
): number {
  const map = progress?.[gameId]
  if (!map) return 0
  return levels.filter((lvl) => Boolean(map[lvl.id])).length
}
