import { z } from 'zod';
import bank from './unit-one-v3.json';

export const V3_BANK = bank;
export const V3_MATH_ID = 'U1.math.01';
const mathTaskSchema = z.object({
  id: z.string(), skillId: z.string(), mode: z.string(), role: z.string(),
  prompt: z.string(), hintFirst: z.string(), feedbackAfterLevel: z.string(), exampleFamilyId: z.string(),
  remediationRef: z.string().optional(), repairsTaskId: z.string().optional(),
  delayDays: z.number().optional(), requiresTaughtLevelId: z.string().optional(),
  independence: z.object({ eligibleAsEvidence: z.boolean(), transferCandidate: z.boolean() }),
  surface: z.object({
    objectType: z.string(), groupSize: z.number().optional(), targetNumber: z.number().optional(),
    supplyMin: z.number().optional(), numberPool: z.array(z.number()).optional(),
    shufflePool: z.boolean().optional(), countMarks: z.array(z.number()).optional(),
    groups: z.array(z.object({ id: z.string(), count: z.number() })).optional(),
    routes: z.array(z.object({ id: z.string(), visits: z.array(z.number()) })).optional(),
  }),
  answerKey: z.object({
    objectCount: z.number().optional(), total: z.number().optional(), objectIndexOneBased: z.number().optional(),
    groupId: z.string().optional(), routeId: z.string().optional(), totals: z.array(z.number()).optional(),
    groups: z.record(z.string(), z.number()).optional(),
  }),
});
const mathStageSchema = z.object({
  id: z.literal(V3_MATH_ID), title: z.string(), subject: z.literal('math'),
  levels: z.array(z.object({ id: z.string(), index: z.number(), title: z.string(), tasks: z.array(mathTaskSchema) })),
  remediation: z.array(mathTaskSchema),
  delayed: z.array(mathTaskSchema.extend({ delayDays: z.number(), requiresTaughtLevelId: z.string() })),
});
export const V3_MATH = mathStageSchema.parse(bank.stages.find(stage => stage.id === V3_MATH_ID));
const enabledStages = new Set([V3_MATH_ID]);
export const LEVELS = V3_MATH.levels;
export const V3_TASKS = [...LEVELS.flatMap(level => level.tasks), ...V3_MATH.remediation, ...V3_MATH.delayed];
type Task = (typeof V3_TASKS)[number];
export type MathView = Pick<Task, 'id' | 'mode' | 'prompt' | 'surface' | 'hintFirst' | 'feedbackAfterLevel' | 'exampleFamilyId'>;
const taskById = new Map(V3_TASKS.map(task => [task.id, task]));
const supportedModes = new Set(['tap', 'count', 'build', 'match', 'audit', 'select', 'trace',
  'compare_counts', 'two_counts', 'proof', 'match_two']);

export function stageVersion(id: string) {
  return enabledStages.has(id) && LEVELS.length === 5 && LEVELS.every(level =>
    level.tasks.length === 5 && level.tasks.every(task => supportedModes.has(task.mode) &&
      V3_MATH.remediation.some(repair => repair.id === task.remediationRef && supportedModes.has(repair.mode))),
  ) ? 'v3' : 'v2';
}

export function mathView(id: string): MathView | undefined {
  const task = taskById.get(id);
  if (!task) return undefined;
  const { mode, prompt, hintFirst, feedbackAfterLevel, exampleFamilyId } = task;
  // Never pass semantic answer IDs (e.g. "valid") to rendering.
  const surface = {
    ...task.surface,
    routes: task.surface.routes?.map((route, index) => ({ id: String(index), visits: route.visits })),
    groups: task.surface.groups?.map((group, index) => ({ ...group, id: String(index) })),
  };
  return { id, mode, prompt, hintFirst, feedbackAfterLevel, exampleFamilyId, surface };
}

const picks = z.array(z.number().int().min(0).max(11)).max(11);
const answerSchema = z.object({ picks, numbers: z.array(z.number().int().min(0).max(9).nullable()).max(2) });
export type MathAnswer = z.infer<typeof answerSchema>;
export const emptyAnswer = (): MathAnswer => ({ picks: [], numbers: [] });

export function canSubmit(view: MathView, answer: MathAnswer) {
  switch (view.mode) {
    case 'build': return answer.picks.length > 0;
    case 'tap': case 'audit': case 'select': case 'proof': return answer.picks.length > 0;
    case 'trace': return answer.picks.length > 0 && answer.numbers[0] != null;
    case 'compare_counts': case 'two_counts': case 'match_two': return answer.numbers[0] != null && answer.numbers[1] != null;
    default: return answer.numbers[0] != null;
  }
}

export function isCorrect(id: string, answer: MathAnswer) {
  const task = taskById.get(id);
  if (!task) return false;
  const key = task.answerKey;
  const { picks, numbers } = answer;
  const touchedAll = (count: number) => picks.length === count && new Set(picks).size === count &&
    picks.every(index => index >= 0 && index < count);
  switch (task.mode) {
    case 'tap': return touchedAll(key.objectCount!);
    case 'trace': return touchedAll(task.surface.groupSize!) && numbers[0] === key.total;
    case 'audit': return picks[0] === key.objectIndexOneBased! - 1;
    case 'select': return task.surface.groups?.[picks[0]!]?.id === key.groupId;
    case 'proof': return task.surface.routes?.[picks[0]!]?.id === key.routeId;
    case 'build': return picks.length === key.total && new Set(picks).size === picks.length &&
      picks.every(index => index >= 0 && index < task.surface.supplyMin!);
    case 'match_two': return task.surface.groups?.every((group, index) =>
      numbers[index] === key.groups?.[group.id]) === true;
    case 'compare_counts': case 'two_counts': return key.totals?.every((total, index) => numbers[index] === total) === true;
    default: return numbers[0] === key.total;
  }
}

const attemptSchema = z.object({
  id: z.string(), family: z.string(), session: z.string(), day: z.number(), at: z.number(),
  answer: answerSchema, hinted: z.boolean(), correct: z.boolean(), fresh: z.boolean(),
  independent: z.boolean(), transfer: z.boolean(),
});
const roundSchema = z.object({
  id: z.string(), levelId: z.string(), startedAt: z.number(), core: z.array(z.string()),
  repairs: z.array(z.object({ taskId: z.string(), coreId: z.string() })),
  phase: z.enum(['core', 'review-intro', 'repair', 'delayed', 'done']), index: z.number().int().nonnegative(),
  answer: answerSchema, hinted: z.boolean(), submitted: z.boolean(),
});
export const v3ProgressSchema = z.object({
  version: z.literal(bank.version), active: roundSchema.nullable(),
  completed: z.record(z.string(), z.number()), attempts: z.array(attemptSchema),
});
export type V3Progress = z.infer<typeof v3ProgressSchema>;
export type V3Round = z.infer<typeof roundSchema>;
export const emptyV3 = (): V3Progress => ({ version: bank.version, active: null, completed: {}, attempts: [] });
export const v3ProgressKey = (profileId: string) => `takka.unit1.v3.${profileId}`;

export function readV3(profileId: string, requireReadable = false): V3Progress {
  try {
    const saved = localStorage.getItem(v3ProgressKey(profileId));
    return saved === null ? emptyV3() : v3ProgressSchema.parse(JSON.parse(saved));
  } catch (error) {
    if (requireReadable) throw error;
    return emptyV3();
  }
}

export function suggestedV3Level(progress: V3Progress) {
  return LEVELS.find(level => progress.completed[level.id] === undefined);
}

export function writeV3(profileId: string, state: V3Progress | null) {
  if (state) localStorage.setItem(v3ProgressKey(profileId), JSON.stringify(state));
  else localStorage.removeItem(v3ProgressKey(profileId));
}

export function localDay(at: number) {
  const date = new Date(at);
  return Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / 86_400_000;
}

export function dueV3(progress: V3Progress, now = Date.now()) {
  return V3_MATH.delayed.filter(task => {
    const taught = progress.completed[task.requiresTaughtLevelId];
    return taught !== undefined && taught <= now && localDay(now) - localDay(taught) >= task.delayDays &&
      !progress.attempts.some(attempt => attempt.family === task.exampleFamilyId);
  });
}

export function startV3(progress: V3Progress, levelId: string, now = Date.now()): V3Progress {
  if (progress.active && progress.active.phase !== 'done') return progress;
  const level = LEVELS.find(level => level.id === levelId);
  const delayed = dueV3(progress, now).find(task => task.id === levelId);
  if (!level && !delayed) return progress;
  return { ...progress, active: {
    id: crypto.randomUUID(), levelId: delayed?.requiresTaughtLevelId ?? levelId, startedAt: now,
    core: delayed ? [delayed.id] : level!.tasks.map(task => task.id), repairs: [],
    phase: delayed ? 'delayed' : 'core', index: 0, answer: emptyAnswer(), hinted: false, submitted: false,
  } };
}

export const currentTask = (round: V3Round) => round.phase === 'repair'
  ? round.repairs[round.index]?.taskId
  : round.phase === 'core' || round.phase === 'delayed' ? round.core[round.index] : undefined;

export function roundAttempt(progress: V3Progress) {
  const round = progress.active;
  return round && progress.attempts.find(attempt => attempt.session === round.id && attempt.id === currentTask(round));
}

export function submitV3(progress: V3Progress, now = Date.now()): V3Progress {
  const round = progress.active;
  const task = round ? taskById.get(currentTask(round) ?? '') : undefined;
  if (!round || round.submitted || !task || !canSubmit(task, round.answer)) return progress;
  const correct = isCorrect(task.id, round.answer);
  const fresh = !progress.attempts.some(attempt => attempt.family === task.exampleFamilyId);
  const independent = correct && !round.hinted && round.phase !== 'repair' &&
    fresh && task.independence.eligibleAsEvidence;
  return {
    ...progress,
    attempts: [...progress.attempts, {
      id: task.id, family: task.exampleFamilyId, session: round.id, at: now, day: localDay(now),
      answer: round.answer, hinted: round.hinted, correct, fresh, independent,
      transfer: independent && task.independence.transferCandidate,
    }],
    active: { ...round, submitted: true,
      repairs: !correct && round.phase === 'core' && task.remediationRef
        ? [...round.repairs, { taskId: task.remediationRef, coreId: task.id }] : round.repairs },
  };
}

export function advanceV3(progress: V3Progress, now = Date.now()): V3Progress {
  const round = progress.active;
  if (!round || (round.phase !== 'review-intro' && !round.submitted)) return progress;
  let phase = round.phase;
  let index = round.index + 1;
  if (phase === 'review-intro') {
    phase = 'repair';
    index = 0;
  } else if (phase === 'core' && index === round.core.length) {
    phase = round.repairs.length ? 'review-intro' : 'done';
  } else if ((phase === 'repair' && index === round.repairs.length) || phase === 'delayed') {
    phase = 'done';
  }
  const completed = phase === 'done' && round.phase !== 'delayed' && progress.completed[round.levelId] === undefined
    ? { ...progress.completed, [round.levelId]: now } : progress.completed;
  return { ...progress, completed, active: {
    ...round, phase, index, answer: emptyAnswer(), hinted: false, submitted: false,
  } };
}

export function hasV3Mastery(progress: V3Progress) {
  const independent = progress.attempts.filter(attempt => attempt.independent);
  return new Set(independent.map(a => a.family)).size >= 3 &&
    new Set(independent.map(a => a.session)).size >= 2 &&
    new Set(independent.map(a => a.day)).size >= 2 && independent.some(a => a.transfer);
}

export function ordered<T>(values: readonly T[], session: string, task: string): T[] {
  let hash = 0;
  for (const character of session + task) hash = (Math.imul(hash, 31) + character.charCodeAt(0)) >>> 0;
  const result = [...values];
  for (let index = result.length - 1; index > 0; index--) {
    hash = (Math.imul(hash, 1664525) + 1013904223) >>> 0;
    const position = hash % (index + 1);
    [result[index], result[position]] = [result[position]!, result[index]!];
  }
  return result;
}
