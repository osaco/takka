import { z } from 'zod';
import { BUILDING_IDS, EconomyStateSchema, IslandStateSchema, PlacementStateSchema, validatePlacement } from '@domain/island';
import { harborKey, journey } from './harbor-journey';
import { orderKey, orderSchema } from './orchard-order';
import { shareKey, shareJourney } from './share-journey';
import { readUnitRound, unitCheckpointKey, unitRoundSchema } from '@content/unit-one';
import { v3ProgressKey, v3ProgressSchema } from '@content/unit-one-v3';

const journeys = z.object({
  harbor: journey.nullable(),
  order: orderSchema.nullable(),
  shares: shareJourney.nullable(),
  unitOne: unitRoundSchema.nullable().optional(),
  unitOneV3: v3ProgressSchema.nullable().optional(),
});

export const worldBackup = z.object({
  island: IslandStateSchema.nullable(),
  economy: EconomyStateSchema.nullable(),
  placement: PlacementStateSchema.nullable(),
  journeys,
}).refine(({ island, economy, placement }) =>
  Boolean(island) === Boolean(economy) &&
  (!island || island.unlockedLand === (island.hqLevel === 3 ? 12 : 10)) &&
  (!placement || (placement.buildings.length === BUILDING_IDS.length &&
    validatePlacement(placement, island?.unlockedLand ?? 10).valid)));

export function readJourneys(id: string) {
  const read = (key: string) => JSON.parse(localStorage.getItem(key) ?? 'null');
  return journeys.parse({
    harbor: read(harborKey(id)), order: read(orderKey(id)), shares: read(shareKey(id)), unitOne: readUnitRound(id),
    unitOneV3: read(v3ProgressKey(id)),
  });
}

/** Keep the previous raw values until the IndexedDB transaction commits. */
export function restoreJourneys(id: string, saved: z.infer<typeof journeys>) {
  const entries: [string, unknown][] = [
    [harborKey(id), saved.harbor], [orderKey(id), saved.order], [shareKey(id), saved.shares],
    [unitCheckpointKey(id), saved.unitOne ?? null],
  ];
  // An older backup has no V3 field, so it leaves the existing pilot data alone.
  if (saved.unitOneV3 !== undefined) entries.push([v3ProgressKey(id), saved.unitOneV3]);
  const previous = entries.map(([key]) => localStorage.getItem(key));
  let written = 0;
  const undo = () => {
    while (written > 0) {
      const index = --written;
      const key = entries[index]![0];
      const value = previous[index];
      if (value === null) localStorage.removeItem(key);
      else localStorage.setItem(key, value);
    }
  };
  try {
    for (const [key, value] of entries) {
      if (value === null) localStorage.removeItem(key);
      else localStorage.setItem(key, JSON.stringify(value));
      written++;
    }
  } catch (error) {
    undo();
    throw error;
  }
  return undo;
}
