import { expect, it } from 'vitest';
import { pathProgress } from '@content/learning-path';
import { MemoryProgressRepository } from '@data/memory-repository';
import { useRuntime } from '@runtime/store';

it('يحفظ نجاح كل سؤال في المرحلة ويتدرج إلى السؤال التالي مع تسجيل المساعدة', async () => {
  const repo = new MemoryProgressRepository();
  const profile = {
    id: 'path-child', nickname: 'تجربة', grade: 1 as const,
    audioEnabled: true, reducedMotion: false, createdAt: 1, schemaVersion: 1,
  };
  useRuntime.setState({ profile, repo, evidence: [], sessions: [], mastery: {} });
  const runtime = useRuntime.getState;
  const first = 'g1.math.patterns.choose.01';
  const second = 'g1.math.patterns.choose.02';

  runtime().startStage([first, first, second]);
  expect(runtime().currentActivity()?.id).toBe(first);
  runtime().requestHint();
  runtime().submit(true);
  runtime().advancePhase();
  expect(runtime().currentActivity()?.id).toBe(second);
  runtime().submit(true);
  runtime().advancePhase();
  await runtime().finishSession(false);

  const stored = await repo.getEvidence(profile.id);
  expect(stored.filter(entry => entry.kind !== 'exposed_only').map(entry => [entry.itemId, entry.kind]))
    .toEqual([[first, 'with_hint'], [second, 'independent']]);
  const today = pathProgress(stored, Date.now());
  expect(today.solved).toEqual(new Set([first, second]));
  expect(today.due(first)).toBe(false);
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  expect(pathProgress(stored, tomorrow.getTime()).due(first)).toBe(true);
  expect(runtime().screen).toBe('end');
});
