import { describe, expect, it } from 'vitest';
import { MemoryProgressRepository } from '@data/memory-repository';
import { parseEnvelope, serializeEnvelope, stableStringify, fnv1a } from '@data/export-import';
import { createDefaultPlacement, createInitialEconomyState, createInitialIslandState } from '@domain/island';
import type { Evidence, Profile, SessionRecord } from '@domain/types';

const profile: Profile = {
  id: 'p1',
  nickname: 'نجمة',
  grade: 1,
  audioEnabled: true,
  reducedMotion: false,
  createdAt: 1,
  schemaVersion: 1,
};

const evidence: Evidence = {
  id: 'e1',
  profileId: 'p1',
  skillId: 'g1.ar.letter.ra.recognize',
  sessionId: 's1',
  at: 1000,
  kind: 'independent',
  templateId: 'listen_identify',
  itemId: 'a1',
  attempts: 1,
  durationMs: 5000,
};

const session: SessionRecord = {
  id: 's1',
  profileId: 'p1',
  grade: 1,
  startedAt: 900,
  endedAt: 2000,
  targetSkillId: 'g1.ar.letter.ra.recognize',
  phaseReached: 'close',
  completed: true,
  stoppedByChild: false,
  attempts: 1,
  correct: 1,
  hints: 0,
  durationMs: 1100,
  activityIds: ['a1'],
};

describe('المستودع في الذاكرة', () => {
  it('يحفظ الملف والأدلة والجلسات', async () => {
    const repo = new MemoryProgressRepository();
    await repo.saveProfile(profile);
    await repo.saveEvidence(evidence);
    await repo.saveSession(session);

    expect(await repo.loadProfile('p1')).toEqual(profile);
    expect(await repo.getEvidence('p1')).toHaveLength(1);
    expect(await repo.getSessions('p1')).toHaveLength(1);
    expect(await repo.getSkillStates('p1')).toEqual({
      'g1.ar.letter.ra.recognize': 'independent',
    });
  });

  it('يحذف كل شيء مع الملف', async () => {
    const repo = new MemoryProgressRepository();
    await repo.saveProfile(profile);
    await repo.saveEvidence(evidence);
    await repo.deleteProfile('p1');
    expect(await repo.listProfiles()).toHaveLength(0);
    expect(await repo.getEvidence('p1')).toHaveLength(0);
  });

  it('تصدير واستيراد يعيدان نفس التقدّم', async () => {
    const repo = new MemoryProgressRepository();
    await repo.saveProfile(profile);
    await repo.saveEvidence(evidence);
    await repo.saveSession(session);

    const blob = await repo.exportProfile('p1');
    const text = await blob.text();
    const parsed = parseEnvelope(text);
    expect(parsed.ok).toBe(true);
    expect(parsed.snapshot?.evidence).toHaveLength(1);

    const fresh = new MemoryProgressRepository();
    const imported = await fresh.importProfile(blob);
    expect(imported.id).toBe('p1');
    expect(await fresh.getEvidence('p1')).toEqual([evidence]);
    expect(await fresh.getSessions('p1')).toEqual([session]);
  });

  it('يرفض ملفاً معدّلاً بعد التصدير', async () => {
    const repo = new MemoryProgressRepository();
    await repo.saveProfile(profile);
    await repo.saveEvidence(evidence);
    const text = await (await repo.exportProfile('p1')).text();

    const tampered = text.replace('"attempts": 1', '"attempts": 9');
    const parsed = parseEnvelope(tampered);
    expect(parsed.ok).toBe(false);
    expect(parsed.error).toContain('بصمة');
  });

  it('يقرأ النسخة القديمة ويحفظ الملاحظات والجزيرة ويرفض مواضع المباني المتداخلة', async () => {
    const old = { format: 'takka-progress', version: 1, exportedAt: 1, profile, evidence: [evidence], sessions: [session] } as const;
    const base = { ...old, sessions: [session], evidence: [evidence] };
    const repo = new MemoryProgressRepository();
    await repo.importProfile(new Blob([serializeEnvelope(base, 2)]));
    const world = {
      island: createInitialIslandState(), economy: createInitialEconomyState(), placement: createDefaultPlacement(),
      journeys: { harbor: null, order: null, shares: null },
    };
    const reports = [{ id: 'note', profileId: profile.id, message: 'تجربة', activityId: 'a1', createdAt: 2, exported: false }];
    await repo.importProfile(new Blob([serializeEnvelope({ ...base, world, reports }, 3)]));
    const result = parseEnvelope(await (await repo.exportProfile(profile.id)).text()).snapshot;
    expect(result?.world).toEqual(world);
    expect(result?.reports).toEqual(reports);
    world.placement.buildings[1] = { ...world.placement.buildings[0] };
    expect(parseEnvelope(serializeEnvelope({ ...base, world }, 4)).ok).toBe(false);
  });

  it('الملف التالف لا يُستورد', async () => {
    const repo = new MemoryProgressRepository();
    await expect(repo.importProfile(new Blob(['{oops']))).rejects.toThrow();
  });

  it('البصمة مستقرة مهما اختلف ترتيب المفاتيح', () => {
    expect(stableStringify({ b: 1, a: 2 })).toBe(stableStringify({ a: 2, b: 1 }));
    expect(fnv1a('تكة')).toBe(fnv1a('تكة'));
    expect(fnv1a('تكة')).not.toBe(fnv1a('تكه'));
  });
});
