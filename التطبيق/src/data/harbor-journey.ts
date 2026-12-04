import { z } from 'zod';

export const journey = z.object({
  sessionId: z.string().min(1),
  step: z.enum(['choose', 'arrived']),
  selectedId: z.string().nullable(),
  unload: z.boolean().optional(),
  heard: z.array(z.string()).default([]),
  challenge: z.boolean(), reverse: z.boolean(), retry: z.boolean(),
  round: z.number().int().min(0).optional(),
  attemptId: z.string().min(1).optional(),
  voice: z.boolean(), visualSeen: z.boolean(), attempts: z.number().int().nonnegative(),
});

export type HarborJourney = z.infer<typeof journey>;
export const harborKey = (id: string) => 'takka.harbor.v1.' + id;

export function readJourney(profileId: string): HarborJourney | null {
  try {
    const value = journey.safeParse(JSON.parse(localStorage.getItem(harborKey(profileId)) ?? 'null'));
    return value.success ? value.data : null;
  } catch { return null; }
}

export function saveJourney(profileId: string, value: HarborJourney | null): boolean {
  try {
    if (value) localStorage.setItem(harborKey(profileId), JSON.stringify(value));
    else localStorage.removeItem(harborKey(profileId));
    return true;
  } catch { return false; }
}
