import { afterEach, describe, expect, it, vi } from 'vitest';
import { UNIT_ONE, unitProgress } from '@content/unit-one';
import { readJourneys, restoreJourneys } from '../../src/data/world-backup';
import {
  advanceV3, canSubmit, currentTask, dueV3, emptyV3, hasV3Mastery, isCorrect, LEVELS, mathView,
  ordered, readV3, stageVersion, startV3, submitV3, suggestedV3Level, V3_BANK, V3_MATH, V3_TASKS, v3ProgressKey, writeV3,
  type MathAnswer, type V3Progress,
} from '@content/unit-one-v3';

const firstLevel = LEVELS[0]!.id;
const day = new Date(2026, 11, 5, 12).getTime();
const tomorrow = new Date(2026, 11, 6, 12).getTime();
const blank = { picks: [], numbers: [] };
const range = (size: number) => Array.from({ length: size }, (_, index) => index);

// Derive a response from the same visible quantities and marks a child receives.
function solve(id: string): MathAnswer {
  const task = mathView(id)!;
  const surface = task.surface;
  switch (task.mode) {
    case 'build': return { ...blank, picks: range(surface.targetNumber!) };
    case 'tap': return { ...blank, picks: range(surface.groupSize!) };
    case 'trace': return { picks: range(surface.groupSize!), numbers: [surface.groupSize!] };
    case 'audit': return { ...blank, picks: [surface.countMarks!.findIndex(mark => mark !== 1)] };
    case 'select': return { ...blank, picks: [surface.groups!.findIndex(group => group.count === surface.targetNumber)] };
    case 'proof': return { ...blank, picks: [surface.routes!.findIndex(route =>
      new Set(route.visits).size === surface.groupSize && route.visits.length === surface.groupSize)] };
    case 'match_two': case 'compare_counts': case 'two_counts':
      return { ...blank, numbers: surface.groups!.map(group => group.count) };
    default: return { ...blank, numbers: [surface.groupSize!] };
  }
}

function answer(state: V3Progress, response: MathAnswer, hinted = false) {
  return { ...state, active: { ...state.active!, answer: response, hinted } };
}

function play(state: V3Progress, errors: number[] = [], at = day) {
  for (let index = 0; index < 5; index++) {
    expect(state.active!.phase).toBe('core');
    const correct = solve(currentTask(state.active!)!);
    state = advanceV3(submitV3(answer(state, errors.includes(index) ? { ...blank, numbers: [1] } : correct), at), at);
  }
  return state;
}

function mockStorage() {
  const storage = new Map<string, string>();
  vi.stubGlobal('localStorage', {
    getItem: (key: string) => storage.get(key) ?? null,
    setItem: (key: string, value: string) => storage.set(key, value),
    removeItem: (key: string) => storage.delete(key),
  });
}

afterEach(() => vi.unstubAllGlobals());

describe('Takka V3 math pilot', () => {
  it('suggests a five-task level and blocks a commit with an empty tray', () => {
    const state = startV3(emptyV3(), suggestedV3Level(emptyV3())!.id, day);
    expect(state.active?.core).toHaveLength(5);
    const build = mathView('U1.math.01.L1.Q3')!;
    expect(canSubmit(build, blank)).toBe(false);
    expect(canSubmit(build, { ...blank, picks: [0] })).toBe(true);
    const tray = { ...state, active: { ...state.active!, index: 2 } };
    expect(submitV3(tray, day)).toBe(tray);
    expect(suggestedV3Level(play(state))?.id).toBe(LEVELS[1]?.id);
  });

  it('holds unreadable or other-version progress in place when opening a round for editing', () => {
    mockStorage();
    const saved = JSON.stringify({ ...emptyV3(), version: 'different-content-version' });
    for (const raw of [saved, '{broken']) {
      localStorage.setItem(v3ProgressKey('child'), raw);
      expect(() => readV3('child', true)).toThrow();
      expect(localStorage.getItem(v3ProgressKey('child'))).toBe(raw);
    }
  });
  it('uses all 53 math tasks with safe child views and authored grading', () => {
    expect(V3_TASKS).toHaveLength(53);
    expect(new Set(V3_TASKS.map(task => task.exampleFamilyId)).size).toBe(53);
    for (const task of V3_TASKS) {
      const view = mathView(task.id)!;
      expect(JSON.stringify(view)).not.toMatch(/answerKey|assetRendering|visibleScene|retry_position/);
      expect(isCorrect(task.id, solve(task.id))).toBe(true);
      if (task.mode !== 'build') expect(isCorrect(task.id, blank)).toBe(false);
    }
    expect(mathView('U1.math.01.L5.Q2')?.prompt).not.toMatch(/[9٩]|تسع/);
    expect(isCorrect('U1.math.01.L3.Q5', { ...blank, numbers: [6] })).toBe(false);
  });

  it('keeps fifty stage nodes and routes every stage except math to V2', () => {
    expect(UNIT_ONE.stages).toHaveLength(50);
    expect(V3_BANK.stages[1]?.levels.reduce((count, level) => count + level.tasks.length, 0)).toBe(25);
    expect(UNIT_ONE.stages.filter(stage => stageVersion(stage.stageId) === 'v3').map(stage => stage.stageId)).toEqual([V3_MATH.id]);
    expect(startV3(emptyV3(), 'U1.arabic.01.L1').active).toBeNull();
    const legacy: Parameters<typeof unitProgress>[0] = [{
      itemId: 'unit1.complete/U1.math.01', id: 'v2:complete', profileId: 'child', sessionId: 'v2',
      skillId: 'unit1/completion', kind: 'exposed_only', templateId: 'listen_identify',
      attempts: 5, durationMs: 1000, at: day,
    }];
    expect(unitProgress(legacy).completed.has(V3_MATH.id)).toBe(true);
    expect(hasV3Mastery(emptyV3())).toBe(false);
  });

  it('completes five correct core tasks without repair or automatic mastery', () => {
    const result = play(startV3(emptyV3(), firstLevel, day));
    expect(result.active?.phase).toBe('done');
    expect(result.completed[firstLevel]).toBe(day);
    expect(result.attempts).toHaveLength(5);
    expect(hasV3Mastery(result)).toBe(false);
  });

  it('reviews only errors after the fifth task and does not retry a failed repair', () => {
    const result = play(startV3(emptyV3(), firstLevel, day), [1, 3]);
    expect(result.active?.phase).toBe('review-intro');
    expect(result.active?.repairs.map(entry => entry.taskId)).toEqual(['U1.math.01.L1.Q2.R', 'U1.math.01.L1.Q4.R']);
    let state = advanceV3(result);
    state = advanceV3(submitV3(answer(state, { ...blank, numbers: [1] }), day), day);
    expect(state.active?.index).toBe(1);
    state = advanceV3(submitV3(answer(state, solve(currentTask(state.active!)!), true), day), day);
    expect(state.active?.phase).toBe('done');
    expect(state.attempts.slice(-2).map(attempt => [attempt.correct, attempt.independent])).toEqual([[false, false], [true, false]]);
  });

  it('records only the last selection before the first commit and ignores duplicate commits', () => {
    let state = startV3(emptyV3(), firstLevel, day);
    state = answer(state, { ...blank, picks: [2] });
    state = answer(state, { ...blank, picks: [0] });
    expect(state.attempts).toEqual([]);
    state = advanceV3(submitV3(state, day), day);
    const submitted = submitV3(answer(state, { ...blank, numbers: [2] }, true), day);
    expect(submitV3(submitted, day)).toBe(submitted);
    expect(submitted.attempts.at(-1)).toMatchObject({ correct: true, hinted: true, independent: false });
  });

  it('restores the fifth draft and remaining repairs without touching V2 or another child', () => {
    mockStorage();
    localStorage.setItem('takka.unit1.round.child', 'legacy');
    let state = startV3(emptyV3(), firstLevel, day);
    for (let index = 0; index < 4; index++) {
      const response = index === 1 ? { ...blank, numbers: [1] } : solve(currentTask(state.active!)!);
      state = advanceV3(submitV3(answer(state, response), day), day);
    }
    state = answer(state, { ...blank, picks: [2] });
    writeV3('child', state);
    expect(readV3('child')).toEqual(state);
    expect(readV3('sibling')).toEqual(emptyV3());
    state = advanceV3(advanceV3(submitV3(readV3('child'), day), day), day);
    writeV3('child', state);
    expect(readV3('child').active?.repairs).toHaveLength(2);
    expect(currentTask(readV3('child').active!)).toBe('U1.math.01.L1.Q2.R');
    expect(localStorage.getItem('takka.unit1.round.child')).toBe('legacy');
  });

  it('starts delayed examples only after the prerequisite and local date and keeps replay as practice', () => {
    const second = LEVELS[1]!.id;
    const state = play(startV3(emptyV3(), second, day));
    expect(dueV3(emptyV3(), tomorrow)).toEqual([]);
    expect(dueV3(state, day)).toEqual([]);
    expect(dueV3(state, tomorrow).map(task => task.id)).toEqual(['U1.math.01.D1']);
    let review = startV3(state, 'U1.math.01.D1', tomorrow);
    review = advanceV3(submitV3(answer(review, solve('U1.math.01.D1')), tomorrow), tomorrow);
    expect(review.completed).toEqual(state.completed);
    expect(dueV3(review, tomorrow)).toEqual([]);
    expect(hasV3Mastery(review)).toBe(false); // No transfer yet.
    const replay = play(startV3(review, second, tomorrow), [], tomorrow);
    expect(replay.attempts.slice(-5).every(attempt => !attempt.fresh && !attempt.independent)).toBe(true);
  });

  it('requires a transfer example and two days and sessions', () => {
    const first = play(startV3(emptyV3(), LEVELS[1]!.id, day));
    const fifth = play(startV3(first, LEVELS[4]!.id, tomorrow), [], tomorrow);
    expect(hasV3Mastery(fifth)).toBe(true);
    expect(hasV3Mastery({ ...fifth, attempts: fifth.attempts.map(attempt => ({ ...attempt, day: 1 })) })).toBe(false);
  });

  it('round-trips V3 through profile backup and preserves it when importing an older backup', () => {
    mockStorage();
    const state = play(startV3(emptyV3(), firstLevel, day));
    writeV3('child', state);
    const backup = readJourneys('child');
    const undo = restoreJourneys('restored', backup);
    expect(readV3('restored')).toEqual(state);
    restoreJourneys('restored', { harbor: null, order: null, shares: null });
    expect(readV3('restored')).toEqual(state);
    undo();
    expect(readV3('restored')).toEqual(emptyV3());
  });

  it('keeps option order stable in a session and intact across deterministic shuffles', () => {
    const pool = [6, 7, 8];
    const id = 'U1.math.01.L3.Q4';
    expect(ordered(pool, 'a', id)).toEqual(ordered(pool, 'a', id));
    expect(new Set(Array.from({ length: 30 }, (_, index) => ordered(pool, String(index), id).join())).size).toBeGreaterThan(1);
    expect(isCorrect(id, { ...blank, numbers: [7] })).toBe(true);
  });
});
