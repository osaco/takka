import { z } from 'zod';
import type { Evidence } from '@domain/types';
import bank from './unit-one-bank.json';

export const UNIT_ONE = bank;
export type UnitStage = (typeof bank.stages)[number];
export type UnitItem = (typeof bank.items)[number] | (typeof bank.reservedReview)[number];
export const PILOT_SIZE = 10;
export const unitItems = new Map<string, UnitItem>(
  [...bank.items, ...bank.reservedReview].map(item => [item.itemId, item]),
);
export const stageCompletionId = (stageId: string) => `unit1.complete/${stageId}`;
export const unitSkillId = (skill: string) => `unit1/${skill}`;
export const answerId = (round: UnitRound, index = round.index) => `${round.id}:answer:${index}`;

export const unitRoundSchema = z.object({
  id: z.string().uuid(),
  stageId: z.string(),
  review: z.boolean(),
  itemIds: z.array(z.string()).min(1).max(5),
  index: z.number().int().nonnegative(),
  selected: z.array(z.string()).max(5),
  marked: z.array(z.string()).max(14).default([]),
  hinted: z.boolean(),
  startedAt: z.number(),
}).refine(round => {
  const stage = bank.stages.slice(0, PILOT_SIZE).find(stage => stage.stageId === round.stageId);
  if (!stage || round.index > round.itemIds.length || new Set(round.itemIds).size !== round.itemIds.length) return false;
  const authored = bank.items.filter(item => item.stageId === stage.stageId);
  const validItems = round.review
    ? round.itemIds.every(id => bank.reservedReview.some(item => item.itemId === id))
    : round.itemIds.length === authored.length && round.itemIds.every((id, index) =>
      id === authored[index]?.itemId || (index === authored.length - 1 &&
        bank.reservedReview.some(item => item.itemId === id && item.skillId === authored[index]?.skillId)));
  if (!validItems) return false;
  const current = unitItems.get(round.itemIds[round.index] ?? '');
  if (!current) return round.selected.length === 0 && round.marked.length === 0;
  const { options, expected } = unitOptions(current);
  return new Set(round.selected).size === round.selected.length && round.selected.length <= expected.length &&
    round.selected.every(id => options.some(option => option.id === id));
});
export type UnitRound = z.infer<typeof unitRoundSchema>;

export const unitCheckpointKey = (profileId: string) => `takka.unit1.round.${profileId}`;

export function readUnitRound(profileId: string): UnitRound | null {
  try {
    const result = unitRoundSchema.safeParse(JSON.parse(localStorage.getItem(unitCheckpointKey(profileId)) ?? 'null'));
    return result.success ? result.data : null;
  } catch {
    return null;
  }
}

export function writeUnitRound(profileId: string, round: UnitRound | null) {
  if (round) localStorage.setItem(unitCheckpointKey(profileId), JSON.stringify(round));
  else localStorage.removeItem(unitCheckpointKey(profileId));
}

function localDay(at: number) {
  const date = new Date(at);
  return Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / 86_400_000;
}

export function unitProgress(evidence: readonly Evidence[], now = Date.now()) {
  const completed = new Set(bank.stages.slice(0, PILOT_SIZE).filter(stage =>
    evidence.some(entry => entry.itemId === stageCompletionId(stage.stageId)),
  ).map(stage => stage.stageId));
  const due: UnitItem[] = [];
  const reservedSkills = new Set(bank.reservedReview.map(item => item.skillId));
  for (const skill of reservedSkills) {
    const firstByExample = new Map<string, Evidence>();
    for (const entry of evidence) {
      if (entry.skillId !== unitSkillId(skill) || entry.at > now || !unitItems.has(entry.itemId)) continue;
      const first = firstByExample.get(entry.itemId);
      if (!first || entry.at < first.at) firstByExample.set(entry.itemId, entry);
    }
    const history = [...firstByExample.values()].sort((a, b) => a.at - b.at);
    const last = history.at(-1);
    if (!last) continue;
    const candidates = bank.reservedReview.filter(item => item.skillId === skill);
    const independentFamilies = new Set(candidates.filter(item =>
      history.some(entry => entry.itemId === item.itemId && entry.kind === 'independent'),
    ).map(item => item.exampleFamilyId));
    const interval = last.kind !== 'independent' ? 1 : independentFamilies.size >= 2 ? 7 : independentFamilies.size === 1 ? 3 : 1;
    if (localDay(now) - localDay(last.at) < interval) continue;
    const next = candidates.find(item => !history.some(entry => entry.itemId === item.itemId));
    if (next) due.push(next);
  }
  return { completed, due };
}

export function createUnitRound(stage: UnitStage, reviewItems: readonly UnitItem[], review = false): UnitRound {
  const authored = bank.items.filter(item => item.stageId === stage.stageId);
  const base = authored.map(item => item.itemId);
  const due = reviewItems.find(item => item.skillId === authored.at(-1)?.skillId);
  if (due && !review) base[base.length - 1] = due.itemId;
  return {
    id: crypto.randomUUID(), stageId: stage.stageId, review,
    itemIds: review ? reviewItems.slice(0, 5).map(item => item.itemId) : base,
    index: 0, selected: [], marked: [], hinted: false, startedAt: Date.now(),
  };
}

export function unitOptions(item: UnitItem) {
  if ('correctSequence' in item && item.correctSequence?.length && item.correctSequence.every(Boolean)) {
    const tokens = item.correctSequence.map((text, index) => ({ id: String(index + 1), text }));
    return { options: [...tokens.slice(1), tokens[0]!], expected: tokens.map(token => token.id), order: true };
  }
  return { options: item.options, expected: [item.correctOptionId], order: false };
}
