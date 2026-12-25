import type { AssetManifestEntry } from '../core/types'

/**
 * Asset Manifest for Takka Mini Adventures.
 * Combines 2.5D PNG sprites generated for Takka 2.0 with original layered 2.5D-styled SVG scenes
 * for interactive geometry-based and hidden-object mini-games.
 */
export const MINIGAME_ASSET_MANIFEST: readonly AssetManifestEntry[] = [
  { id: 'mg-icon-memory', path: 'icons/star.png', gameId: 'memory-match', width: 256, height: 256, format: 'png', usage: 'Hub card & card-back emblem' },
  { id: 'mg-icon-sorting', path: 'icons/shop-booth.png', gameId: 'sorting-baskets', width: 256, height: 256, format: 'png', usage: 'Hub card & category container' },
  { id: 'mg-icon-detective', path: 'icons/compass.png', gameId: 'little-detective', width: 256, height: 256, format: 'png', usage: 'Hub card & clue finder' },
  { id: 'mg-icon-fraction', path: 'icons/food-zaatar.png', gameId: 'fraction-restaurant', width: 256, height: 256, format: 'png', usage: 'Hub card & kitchen emblem' },
  { id: 'mg-icon-train', path: 'icons/stages/stage-bridge.png', gameId: 'pattern-train', width: 256, height: 256, format: 'png', usage: 'Hub card & station track' },
  { id: 'mg-icon-factory', path: 'icons/stages/stage-workshop.png', gameId: 'word-factory', width: 256, height: 256, format: 'png', usage: 'Hub card & factory gear' },
  { id: 'mg-icon-doors', path: 'icons/ui/lock.png', gameId: 'vocabulary-doors', width: 128, height: 128, format: 'png', usage: 'Hub card & door lock' },
  { id: 'mg-icon-balance', path: 'icons/gold-coin.png', gameId: 'treasure-balance', width: 256, height: 256, format: 'png', usage: 'Hub card & treasure weights' },
  { id: 'mg-icon-maze', path: 'icons/ui/map.png', gameId: 'multiplication-maze', width: 128, height: 128, format: 'png', usage: 'Hub card & maze navigator' },
  { id: 'mg-icon-shadow', path: 'icons/lantern.png', gameId: 'shadow-laboratory', width: 256, height: 256, format: 'png', usage: 'Hub card & light source' },
  { id: 'shared-chest-closed', path: 'chests/chest-closed.png', gameId: 'shared', width: 512, height: 512, format: 'png', usage: 'Treasure Balance locked chest' },
  { id: 'shared-chest-open', path: 'chests/chest-open.png', gameId: 'shared', width: 512, height: 512, format: 'png', usage: 'Treasure Balance unlocked chest' },
  { id: 'shared-gem', path: 'icons/gem.png', gameId: 'shared', width: 256, height: 256, format: 'png', usage: 'Reward & collectible gem' },
  { id: 'shared-trophy', path: 'icons/trophy.png', gameId: 'shared', width: 256, height: 256, format: 'png', usage: 'Completion celebration badge' },
  { id: 'detective-garden-bg', path: 'art/minigames/detective-garden.jpg', gameId: 'little-detective', width: 1408, height: 768, format: 'jpg', usage: 'Little Detective Sunny Garden hidden-object scene' },
]
