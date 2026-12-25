import { GOLD_RATES } from '../../care-store'
import { recordDayMetric } from '../../gems-store'
import type { EconomyState } from '../../gems-store'
import type { GameResult, MiniGameProgressMap } from '../core/types'

export const MINIGAME_FIRST_CLEAR_GEMS = 4
export const MINIGAME_FIRST_CLEAR_XP = 5
export const MINIGAME_STAR_UPGRADE_GEMS = 2
export const MINIGAME_STAR_UPGRADE_XP = 2

export function recordMiniGameCompletion(
  economy: EconomyState,
  day: string,
  result: GameResult,
): { next: EconomyState; awardedGems: number; awardedXp: number; firstClear: boolean } {
  const prevMap: MiniGameProgressMap = economy.miniGames ?? {}
  const prevGame = prevMap[result.gameId] ?? {}
  const existing = prevGame[result.levelId]

  const firstClear = !existing
  const starUpgrade = Boolean(existing && result.stars > existing.bestStars)

  const awardedGems = firstClear
    ? MINIGAME_FIRST_CLEAR_GEMS + (result.stars === 3 ? 2 : 0)
    : starUpgrade
      ? MINIGAME_STAR_UPGRADE_GEMS
      : 0

  const awardedXp = firstClear
    ? MINIGAME_FIRST_CLEAR_XP
    : starUpgrade
      ? MINIGAME_STAR_UPGRADE_XP
      : 0

  const awardedGold = awardedGems > 0 ? Math.round(awardedGems * GOLD_RATES.gemRewardMultiplier) : 0

  const nextMap: MiniGameProgressMap = {
    ...prevMap,
    [result.gameId]: {
      ...prevGame,
      [result.levelId]: {
        completedAt: existing?.completedAt ?? day,
        bestStars: existing ? (Math.max(existing.bestStars, result.stars) as 1 | 2 | 3) : result.stars,
        attempts: (existing?.attempts ?? 0) + 1,
      },
    },
  }

  let nextEco: EconomyState = {
    ...economy,
    miniGames: nextMap,
  }

  if (firstClear || starUpgrade) {
    nextEco = recordDayMetric(nextEco, day, 'workshops', firstClear ? 1 : 0, awardedGems, awardedXp, awardedGold)
  }

  return { next: nextEco, awardedGems, awardedXp, firstClear }
}
