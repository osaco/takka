import { z } from 'zod';
import { SHARE_ITEMS } from '@content/orchard-shares';

export const shareJourney = z.object({
  id: z.string().min(1),
  item: z.enum(['six', 'eight', 'twelve', 'nine', 'dates']),
  placements: z.array(z.number().int().min(-1)),
  selected: z.number().int().nonnegative().nullable(),
  hinted: z.boolean(),
  retries: z.number().int().nonnegative(),
  startedAt: z.number().nonnegative(),
}).refine(round => {
  const { fruits, baskets } = SHARE_ITEMS[round.item];
  return round.placements.length === fruits && round.placements.every(place => place < baskets) &&
    (round.selected === null || round.placements[round.selected] === -1);
});
export type ShareJourney = z.infer<typeof shareJourney>;

export const shareKey = (profileId: string) => `takka.orchard-shares.v1.${profileId}`;

export function readShareJourney(profileId: string): ShareJourney | null {
  try {
    const saved = shareJourney.safeParse(JSON.parse(localStorage.getItem(shareKey(profileId)) ?? 'null'));
    return saved.success ? saved.data : null;
  } catch {
    return null;
  }
}

export function saveShareJourney(profileId: string, round: ShareJourney | null): void {
  if (round) localStorage.setItem(shareKey(profileId), JSON.stringify(round));
  else localStorage.removeItem(shareKey(profileId));
}
