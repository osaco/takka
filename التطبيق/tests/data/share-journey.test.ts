import { afterEach, expect, it, vi } from 'vitest';
import { readShareJourney, saveShareJourney, type ShareJourney } from '@data/share-journey';

const round: ShareJourney = {
  id: 'shares-visit', item: 'six', placements: [0, 1, -1, -1, -1, -1],
  selected: 2, hinted: true, retries: 1, startedAt: 1,
};

afterEach(() => vi.unstubAllGlobals());

it('restores the selection, help, and placement only for the owning child', () => {
  const values = new Map<string, string>();
  vi.stubGlobal('localStorage', {
    getItem: (key: string) => values.get(key) ?? null,
    setItem: (key: string, data: string) => values.set(key, data),
    removeItem: (key: string) => values.delete(key),
  });
  saveShareJourney('first', round);
  expect(readShareJourney('first')).toEqual(round);
  expect(readShareJourney('sibling')).toBeNull();
  saveShareJourney('first', { ...round, placements: [3, 1, -1, -1, -1, -1] });
  expect(readShareJourney('first')).toBeNull();
  saveShareJourney('first', null);
  expect(readShareJourney('first')).toBeNull();
});
