import { afterEach, expect, it, vi } from 'vitest';
import { readJourney, saveJourney, type HarborJourney } from '@data/harbor-journey';

const previous = {
  sessionId: 'voyage', step: 'choose' as const, selectedId: 'rishah', challenge: false,
  reverse: true, retry: false, voice: true, visualSeen: false, attempts: 0,
};
afterEach(() => vi.unstubAllGlobals());

it('opens older harbor checkpoints without assuming that a recording was heard', () => {
  vi.stubGlobal('localStorage', { getItem: () => JSON.stringify(previous) });
  expect(readJourney('child')).toEqual({ ...previous, heard: [] });
});

it('restores finished recordings for the child who heard them', () => {
  const values = new Map<string, string>();
  vi.stubGlobal('localStorage', {
    getItem: (key: string) => values.get(key) ?? null,
    setItem: (key: string, value: string) => values.set(key, value),
  });
  const current: HarborJourney = { ...previous, heard: ['rishah', 'miftah'] };
  expect(saveJourney('first', current)).toBe(true);
  expect(readJourney('first')).toEqual(current);
  expect(readJourney('second')).toBe(null);
});
