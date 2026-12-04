import { expect, it } from 'vitest';
import { equalShares, nextShareItem, SHARE_SKILL } from '@content/orchard-shares';
import { nextFoundationItem } from '@domain/foundations';
import type { Evidence } from '@domain/types';

const dayOne = new Date(2026, 10, 20, 10);
const dayTwo = new Date(2026, 10, 21, 10);
const listen = 'g1.ar.letter.ra.recognize';

function attempt(item: string, kind: Evidence['kind'], skillId = listen): Evidence {
  return {
    id: item, profileId: 'child', skillId, itemId: `harbor/practice/${item}`,
    sessionId: 'visit', at: dayOne.getTime(), kind, templateId: 'listen_identify', attempts: 1, durationMs: 0,
  };
}

function next(history: Evidence[], day = dayOne) {
  return nextFoundationItem(history, 'harbor/', listen, ['rishah', 'robot'], ['ragheef', 'head'], 'sand', day);
}

it('suggests a harder example after independent listening and stays at the same level after help', () => {
  expect(next([attempt('rishah', 'independent')])).toBe('ragheef');
  expect(next([attempt('rishah', 'with_hint')])).toBe('robot');
  expect(next([attempt('rishah', 'independent', 'harbor.visual.match')])).toBe('robot');
  expect(next([attempt('ragheef', 'with_hint')])).toBe('head');
  expect(next([attempt('rishah', 'independent'), attempt('ragheef', 'independent')])).toBe('head');
});

it('ends today’s work when every example has already been seen, even after reopening', () => {
  const history = ['rishah', 'robot', 'ragheef', 'head'].map(item => attempt(item, 'with_hint'));
  expect(next(history)).toBeNull();
  expect(next(history, dayTwo)).toBe('ragheef');
});

it('reserves the new example for a later day and keeps its result separate', () => {
  const practiced = attempt('ragheef', 'independent');
  expect(next([practiced])).toBe('head');
  expect(next([attempt('ragheef', 'with_hint')], dayTwo)).toBe('head');
  expect(next([practiced], dayTwo)).toBe('sand');
  expect(next([practiced, { ...attempt('sand', 'independent'), at: dayTwo.getTime() }], dayTwo)).toBe('head');
  expect(next([practiced, attempt('sand', 'with_hint', 'harbor.visual.match')], dayTwo)).toBe('head');
});

it('requires every fruit to be assigned and every basket to contain the same amount', () => {
  expect(equalShares([0, 1, 0, 1, 0, 1], 2)).toBe(true);
  expect(equalShares([0, 1, 0, 0, 0, 1], 2)).toBe(false);
  expect(equalShares([0, 1, 0, 1, -1, -1], 2)).toBe(false);
  expect(equalShares([], 2)).toBe(false);
});

it('offers a second two-basket problem before increasing the basket count', () => {
  const six = { ...attempt('six', 'independent', SHARE_SKILL), itemId: 'shares/six' };
  expect(nextShareItem([], dayOne)).toBe('six');
  expect(nextShareItem([six], dayOne)).toBe('eight');
  expect(nextShareItem([six, { ...six, itemId: 'shares/eight' }], dayOne)).toBe('twelve');
});
