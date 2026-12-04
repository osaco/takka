import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { changeOrchardOrder, lighthouseAvailable, readOrchardOrder, updateLighthouseLens } from '@data/orchard-order';

const firstDay = new Date(2026, 10, 20, 12);
const later = new Date(2026, 10, 23, 12);
const nextDay = new Date(2026, 10, 24, 12);
const day = '2026-11-20';
const profile = 'first';
const values = new Map<string, string>();
const write = vi.fn((key: string, value: string) => values.set(key, value));

beforeEach(() => {
  values.clear();
  write.mockClear();
  vi.stubGlobal('localStorage', { getItem: (key: string) => values.get(key) ?? null, setItem: write });
});
afterEach(() => vi.unstubAllGlobals());

function packBasket() {
  changeOrchardOrder(profile, day, { type: 'open' }, firstDay);
  for (const fruit of [0, 1, 2, 3]) changeOrchardOrder(profile, day, { type: 'pick', fruit }, firstDay);
  return changeOrchardOrder(profile, day, { type: 'pack' }, firstDay);
}

it('keeps an unfinished basket across days and isolates books by profile', () => {
  changeOrchardOrder(profile, day, { type: 'open' }, firstDay);
  changeOrchardOrder(profile, day, { type: 'pick', fruit: 0 }, firstDay);
  expect(readOrchardOrder(profile, later)).toMatchObject({ day, picked: [0], step: 'orchard' });
  expect(readOrchardOrder('other', later)).toMatchObject({ picked: [], step: 'mail', marketOpen: false });
});

it('allows corrections and advances only on the exact quantity', () => {
  changeOrchardOrder(profile, day, { type: 'open' }, firstDay);
  expect(changeOrchardOrder(profile, day, { type: 'pack' }, firstDay).step).toBe('orchard');
  for (const fruit of [0, 1, 2, 3, 4]) changeOrchardOrder(profile, day, { type: 'pick', fruit }, firstDay);
  expect(changeOrchardOrder(profile, day, { type: 'pack' }, firstDay).step).toBe('orchard');
  expect(changeOrchardOrder(profile, day, { type: 'pick', fruit: 4 }, firstDay).picked).toEqual([0, 1, 2, 3]);
  expect(changeOrchardOrder(profile, day, { type: 'pack' }, firstDay).step).toBe('delivery');
});

it('unlocks at delivery once and offers another order after the delivery day', () => {
  expect(packBasket()).toMatchObject({ marketOpen: false, step: 'delivery' });
  const finished = changeOrchardOrder(profile, day, { type: 'deliver' }, later);
  expect(finished).toMatchObject({ step: 'complete', marketOpen: true, completedOn: '2026-11-23' });
  write.mockClear();
  expect(changeOrchardOrder(profile, day, { type: 'deliver' }, later)).toEqual(finished);
  expect(write).not.toHaveBeenCalled();
  expect(readOrchardOrder(profile, nextDay)).toMatchObject({ step: 'mail', quantity: 3, marketOpen: true });
});

it('can retry delivery after a failed storage write', () => {
  packBasket();
  write.mockImplementationOnce(() => { throw new Error('storage full'); });
  expect(() => changeOrchardOrder(profile, day, { type: 'deliver' }, firstDay)).toThrow('storage full');
  expect(readOrchardOrder(profile, firstDay)).toMatchObject({ step: 'delivery', marketOpen: false });
  expect(changeOrchardOrder(profile, day, { type: 'deliver' }, firstDay).marketOpen).toBe(true);
});

it('keeps one stamp per local day and carries an old delivery into the new diary', () => {
  const basket = packBasket();
  const { journeyDays: _dates, lens: _lens, ...oldSave } = basket;
  values.set('takka.orchard.v1.first', JSON.stringify({
    ...oldSave, step: 'complete', marketOpen: true, completedOn: day,
  }));
  expect(readOrchardOrder(profile, later).journeyDays).toEqual([day]);
  values.set('takka.orchard.v1.first', JSON.stringify({ ...basket, journeyDays: [day] }));
  const delivered = changeOrchardOrder(profile, day, { type: 'deliver' }, firstDay);
  expect(delivered.journeyDays).toEqual([day]);
  expect(lighthouseAvailable(delivered)).toBe(false);
});

it('keeps the unlocked event through absence and awards the lens once per profile', () => {
  packBasket();
  const first = changeOrchardOrder(profile, day, { type: 'deliver' }, firstDay);
  expect(first.journeyDays).toEqual([day]);
  expect(updateLighthouseLens(profile, 'win', later).lens).toBe('none');

  const second = readOrchardOrder(profile, later);
  changeOrchardOrder(profile, second.day, { type: 'open' }, later);
  for (let fruit = 0; fruit < second.quantity; fruit++) {
    changeOrchardOrder(profile, second.day, { type: 'pick', fruit }, later);
  }
  changeOrchardOrder(profile, second.day, { type: 'pack' }, later);
  changeOrchardOrder(profile, second.day, { type: 'deliver' }, later);
  const afterAbsence = readOrchardOrder(profile, nextDay);
  expect(afterAbsence.journeyDays).toEqual([day, '2026-11-23']);
  expect(lighthouseAvailable(afterAbsence)).toBe(true);
  expect(lighthouseAvailable(readOrchardOrder('other', nextDay))).toBe(false);
  expect(updateLighthouseLens(profile, 'win', nextDay).lens).toBe('earned');
  expect(updateLighthouseLens(profile, 'mount', nextDay).lens).toBe('mounted');
  write.mockClear();
  expect(updateLighthouseLens(profile, 'win', nextDay).lens).toBe('mounted');
  expect(write).not.toHaveBeenCalled();
});
