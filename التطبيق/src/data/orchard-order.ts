import { z } from 'zod';

const dateSchema = z.string().regex(/^\d{4}-\d{2}-\d{2}$/);
export const orderSchema = z.object({
  day: dateSchema,
  completedOn: dateSchema.nullable(),
  quantity: z.union([z.literal(3), z.literal(4), z.literal(5)]),
  picked: z.array(z.number().int().min(0).max(5)).refine(items => new Set(items).size === items.length),
  step: z.enum(['mail', 'orchard', 'delivery', 'complete']),
  marketOpen: z.boolean(),
  journeyDays: z.array(dateSchema).default([]),
  lens: z.enum(['none', 'earned', 'mounted']).default('none'),
}).refine(order =>
  (order.step !== 'delivery' && order.step !== 'complete' || order.picked.length === order.quantity) &&
  (order.step === 'complete' ? order.marketOpen && order.completedOn !== null : order.completedOn === null),
);
export type OrchardOrder = z.infer<typeof orderSchema>;

export type OrchardAction =
  | { type: 'open' }
  | { type: 'pick'; fruit: number }
  | { type: 'pack' }
  | { type: 'deliver' };

export const orderKey = (profileId: string) => `takka.orchard.v1.${profileId}`;
export const LIGHTHOUSE_JOURNEYS = 2;

export function lighthouseAvailable(order: OrchardOrder): boolean {
  return order.lens !== 'none' || order.journeyDays.length >= LIGHTHOUSE_JOURNEYS;
}

export function clearOrchardOrder(profileId: string): void {
  try { localStorage.removeItem(orderKey(profileId)); } catch { /* The browser has disabled local storage. */ }
}

function localDay(date: Date): string {
  return [
    date.getFullYear(),
    String(date.getMonth() + 1).padStart(2, '0'),
    String(date.getDate()).padStart(2, '0'),
  ].join('-');
}

function emptyOrder(day: string): OrchardOrder {
  return { day, completedOn: null, quantity: 4, picked: [], step: 'mail', marketOpen: false, journeyDays: [], lens: 'none' };
}

function currentOrder(profileId: string, day: string): OrchardOrder {
  const fallback = emptyOrder(day);
  const raw = localStorage.getItem(orderKey(profileId));
  if (!raw) return fallback;

  const saved = orderSchema.parse(JSON.parse(raw));
  // Earlier saves had a delivery date but no diary.
  saved.journeyDays = [...new Set(saved.completedOn ? [...saved.journeyDays, saved.completedOn] : saved.journeyDays)];
  if (saved.step !== 'complete' || (saved.completedOn ?? saved.day) >= day) return saved;

  // Pending orders never expire. An earned market stays open on later days.
  const quantity = saved.quantity === 4 ? 3 : saved.quantity === 3 ? 5 : 4;
  return { ...saved, day, quantity, picked: [], step: 'mail', completedOn: null };
}

export function readOrchardOrder(profileId: string, date = new Date()): OrchardOrder {
  const day = localDay(date);
  try {
    return currentOrder(profileId, day);
  } catch {
    return emptyOrder(day);
  }
}

export function changeOrchardOrder(
  profileId: string,
  day: string,
  action: OrchardAction,
  now = new Date(),
): OrchardOrder {
  const today = localDay(now);
  const order = currentOrder(profileId, today);
  if (order.day !== day) return order;

  let next = order;
  if (order.step === 'mail' && action.type === 'open') {
    next = { ...order, step: 'orchard' };
  } else if (order.step === 'orchard' && action.type === 'pick' &&
    Number.isInteger(action.fruit) && action.fruit >= 0 && action.fruit < 6) {
    const fruit = action.fruit;
    const picked = order.picked.includes(fruit)
      ? order.picked.filter(item => item !== fruit)
      : [...order.picked, fruit];
    next = { ...order, picked };
  } else if (order.step === 'orchard' && action.type === 'pack' && order.picked.length === order.quantity) {
    next = { ...order, step: 'delivery' };
  } else if (order.step === 'delivery' && action.type === 'deliver') {
    const completedOn = today > day ? today : day;
    // Keep delivery, market access and the daily stamp in one write.
    next = {
      ...order, step: 'complete', completedOn, marketOpen: true,
      journeyDays: [...new Set([...order.journeyDays, completedOn])],
    };
  }

  if (next !== order) localStorage.setItem(orderKey(profileId), JSON.stringify(next));
  return next;
}

export function updateLighthouseLens(
  profileId: string,
  action: 'win' | 'mount',
  now = new Date(),
): OrchardOrder {
  const order = currentOrder(profileId, localDay(now));
  let next = order;
  if (action === 'win' && order.lens === 'none' && lighthouseAvailable(order)) {
    next = { ...order, lens: 'earned' };
  } else if (action === 'mount' && order.lens === 'earned') {
    next = { ...order, lens: 'mounted' };
  }
  if (next !== order) localStorage.setItem(orderKey(profileId), JSON.stringify(next));
  return next;
}
