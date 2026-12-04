import { describe, expect, it } from 'vitest';
import {
  createUnitRound, PILOT_SIZE, stageCompletionId, UNIT_ONE, unitItems,
  unitOptions, unitProgress, unitRoundSchema, unitSkillId,
} from '@content/unit-one';
import type { Evidence } from '@domain/types';

const day = (date: number) => new Date(2026, 11, date, 12).getTime();
function attempt(itemId: string, date: number, kind: Evidence['kind'] = 'independent'): Evidence {
  return {
    id: `${itemId}:${date}`, profileId: 'child', sessionId: 'round', at: day(date),
    itemId, skillId: unitSkillId('math.count'), kind,
    attempts: 1, durationMs: 10, templateId: 'listen_identify',
  };
}

describe('Unit one', () => {
  it('has a complete map, unique examples, and valid answer keys', () => {
    expect(UNIT_ONE.stages).toHaveLength(50);
    expect(UNIT_ONE.items).toHaveLength(250);
    expect(UNIT_ONE.reservedReview).toHaveLength(30);
    expect(unitItems.size).toBe(280);
    for (let round = 1; round <= 10; round++) {
      const stages = UNIT_ONE.stages.filter(stage => stage.round === round);
      expect(new Set(stages.map(stage => stage.subject)).size).toBe(5);
      for (const stage of stages) {
        const items = UNIT_ONE.items.filter(item => item.stageId === stage.stageId);
        expect(items).toHaveLength(5);
        if (stage.position <= PILOT_SIZE) {
          expect(UNIT_ONE.reservedReview.filter(item => item.stageId === stage.stageId)).toHaveLength(3);
        }
      }
    }
    for (const item of unitItems.values()) {
      expect(item.options.filter(option => option.id === item.correctOptionId)).toHaveLength(1);
      expect(item.options).toHaveLength(3);
    }
  });

  it('uses a new family on a later day and leaves the first four questions intact', () => {
    const first = attempt('U1.math.01.q1', 1, 'with_hint');
    expect(unitProgress([first], day(1)).due).toHaveLength(0);
    const { due } = unitProgress([first], day(2));
    expect(due.map(item => item.itemId)).toEqual(['U1.math.01.r1']);
    expect(unitProgress([first, attempt(first.itemId, 2)], day(2)).due.map(item => item.itemId)).toEqual(['U1.math.01.r1']);
    const compare = UNIT_ONE.stages.find(stage => stage.stageId === 'U1.math.02')!;
    const round = createUnitRound(compare, due);
    expect(round.itemIds).toEqual(['U1.math.02.q1', 'U1.math.02.q2', 'U1.math.02.q3', 'U1.math.02.q4', 'U1.math.01.r1']);
    expect(unitRoundSchema.safeParse(round).success).toBe(true);
    const second = attempt('U1.math.01.r1', 2);
    expect(unitProgress([first, second], day(4)).due).toHaveLength(0);
    expect(unitProgress([first, second], day(5)).due.map(item => item.itemId)).toEqual(['U1.math.01.r2']);
    const third = attempt('U1.math.01.r2', 5);
    expect(unitProgress([first, second, third], day(11)).due).toHaveLength(0);
    expect(unitProgress([first, second, third], day(12)).due.map(item => item.itemId)).toEqual(['U1.math.01.r3']);
  });

  it('does not mistake a wrong answer for a completed stage or repeat exhausted reserves', () => {
    const history = [
      attempt('U1.math.01.q1', 1, 'exposed_only'),
      attempt('U1.math.01.r1', 2, 'exposed_only'),
      attempt('U1.math.01.r2', 3, 'exposed_only'),
      attempt('U1.math.01.r3', 4, 'exposed_only'),
    ];
    expect(unitProgress(history, day(10)).due).toHaveLength(0);
    expect(unitProgress(history, day(10)).completed.size).toBe(0);
    const marker = attempt(stageCompletionId('U1.math.01'), 5, 'exposed_only');
    expect(unitProgress([...history, marker], day(10)).completed.has('U1.math.01')).toBe(true);
  });

  it('rejects checkpoints for changed questions or invalid selections', () => {
    const stage = UNIT_ONE.stages.find(stage => stage.stageId === 'U1.religion.02')!;
    const round = createUnitRound(stage, []);
    const { options, expected, order } = unitOptions(unitItems.get(round.itemIds[1]!)!);
    expect(order).toBe(true);
    expect(options.map(option => option.id)).not.toEqual(expected);
    expect(unitRoundSchema.safeParse({ ...round, index: 1, selected: expected.slice(0, 2) }).success).toBe(true);
    expect(unitRoundSchema.safeParse({ ...round, index: 1, selected: ['1', '1'] }).success).toBe(false);
    expect(unitRoundSchema.safeParse({ ...round, index: 1, selected: ['4'] }).success).toBe(false);
    expect(unitRoundSchema.safeParse({ ...round, itemIds: [...round.itemIds].reverse() }).success).toBe(false);
  });
});
