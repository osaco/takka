/**
 * مخزن تكة — الحدّ الوحيد الذي يربط النطاق النقي بالواجهة.
 * القواعد البيداغوجية تُنفَّذ هنا من `domain`، ولا يُعاد كتابتها داخل الشاشات.
 */
import { saveJourney } from '@data/harbor-journey';
import { clearOrchardOrder } from '@data/orchard-order';
import { saveShareJourney } from '@data/share-journey';
import { writeUnitRound } from '@content/unit-one';
import { writeV3 } from '@content/unit-one-v3';
import { create } from 'zustand';
import type { Activity } from '@domain/content/schema';
import type { ProgressRepository } from '@domain/storage/repository';
import type {
  Evidence,
  EvidenceKind,
  Grade,
  LocalReport,
  Profile,
  SessionPlan,
  SessionRecord,
  SkillMastery,
  TemplateId,
} from '@domain/types';
import { PROFILE_SCHEMA_VERSION } from '@domain/types';
import { computeMasteryMap, emptyMastery } from '@domain/mastery';
import {
  createScaffold,
  hintAllowed,
  markHintRequested,
  submitAttempt,
  type ScaffoldState,
} from '@domain/scaffolding';
import { warmSessionSkillIds } from '@domain/review';
import { isLastPhase, planSession } from '@domain/session';
import { endSession } from '@domain/session/end';
import { makeId } from '@domain/random';
import { buildContentIndex, assertContentIndex, type ContentIndex } from '@content/registry';
import { DexieProgressRepository, ensurePersistentStorage } from '@data/dexie-repository';
import { DexiePlacementStore, loadPlacement } from '@data/placement-store';
import {
  DexieIslandStore,
  loadIslandSnapshot,
  saveIslandSnapshot,
  type IslandSnapshot,
} from '@data/island-store';
import {
  applyHqUpgrade,
  createInitialEconomyState,
  createInitialIslandState,
  grantFirstMastery,
  type EconomyState,
  type HqUpgradeOutcome,
  type IslandState,
  type PlacementState,
} from '@domain/island';
import { unlockedLandFor } from './world/stage-view';

export type ScreenId = 'splash' | 'profile' | 'map' | 'unit-one' | 'prototype' | 'harbor' | 'orchard' | 'shares' | 'lighthouse' | 'island' | 'session' | 'end' | 'parent';

const LAST_PROFILE_KEY = 'takka.lastProfileId';

/** عدّاد محلي يضمن تفرد معرّفات الأدلة داخل الميلي ثانية نفسها. */
let evidenceSeq = 0;

export interface PhaseRuntime {
  index: number;
  interactionsDone: number;
  activityId?: string;
  /** مؤشر يتقدّم في كل تفاعل لتنويع النشاط داخل المرحلة. */
  cursor: number;
}

export interface RuntimeState {
  screen: ScreenId;
  index: ContentIndex;
  repo: ProgressRepository;
  booted: boolean;
  bootError: string | null;
  profile: Profile | null;
  evidence: Evidence[];
  sessions: SessionRecord[];
  mastery: Record<string, SkillMastery>;
  plan: SessionPlan | null;
  phase: PhaseRuntime;
  scaffold: ScaffoldState;
  hintRequested: boolean;
  attempts: number;
  correct: number;
  hints: number;
  sessionActivityIds: string[];
  sessionStartedAt: number;
  lastFeedback: { kind: 'success' | 'retry'; text: string } | null;
  /** هل أُكمل نشاط المرحلة الحالي؟ (يبقى ظاهراً حتى «متابعة»). */
  activityDone: boolean;
  masteredThisSession: number;
  activeIslandId: string | null;
  reports: LocalReport[];
  notice: string | null;
  /** حالة الجزيرة — تُقرأ وتُرقّى، وتُحفظ مع الاقتصاد في معاملة واحدة. */
  island: IslandState;
  /** اقتصاد الطفل: النجوم والمواد والمهارات التي مُنحت مكافأتها. */
  economy: EconomyState;
  /** مواضع المباني المحمّلة من التخزين، أو null قبل التحميل. */
  placement: PlacementState | null;
}

export interface RuntimeActions {
  recordUnitEvidence(entry: Pick<Evidence, 'id' | 'sessionId' | 'itemId' | 'skillId' | 'kind' | 'templateId' | 'attempts' | 'durationMs'>): Promise<void>;
  recordHarborRound(entry: Pick<Evidence, 'itemId' | 'skillId' | 'sessionId' | 'attempts' | 'durationMs' | 'kind' | 'id'>): Promise<void>;
  recordShareRound(entry: Pick<Evidence, 'itemId' | 'skillId' | 'sessionId' | 'attempts' | 'durationMs' | 'kind' | 'id'>): Promise<void>;
  boot(selectedProfileId?: string): Promise<void>;
  createProfile(nickname: string, grade: Grade): Promise<void>;
  updateProfile(
    patch: Partial<Pick<Profile, 'nickname' | 'audioEnabled' | 'reducedMotion' | 'harborDelivery'>>,
  ): Promise<void>;
  deleteProfile(): Promise<void>;
  go(screen: ScreenId): void;
  openIsland(islandId: string | null): void;
  startSession(opts?: { preferredSkillId?: string; warmOnly?: boolean }): Promise<void>;
  startStage(activityIds: readonly string[]): void;
  currentActivity(): Activity | null;
  currentPhaseSkillId(): string | null;
  phaseAllowsHints(): boolean;
  canHint(): boolean;
  requestHint(): void;
  /** محاولة جزئية: تُعلّم وتُغذّي راجعةً ولا تُنهي تفاعل المرحلة. */
  noteAttempt(correct: boolean): void;
  /** تفاعل كامل: يُنهي تفاعلاً، ويسجّل دليلاً عند النجاح. */
  submit(correct: boolean, opts?: { itemId?: string }): void;
  phaseComplete(): boolean;
  /** جولة أخرى داخل المرحلة نفسها (عندما تحتاج المرحلة تفاعلاً إضافياً). */
  nextRound(): void;
  advancePhase(): void;
  finishSession(stoppedByChild: boolean): Promise<void>;
  /** ترقية برج تكّة: تخصم الموارد وترفع المستوى فوراً، أو تعيد سبب الرفض. */
  upgradeHq(): Promise<HqUpgradeOutcome>;
  exportProgress(): Promise<Blob | null>;
  importProgress(file: Blob): Promise<void>;
  saveLocalReport(message: string): Promise<void>;
  dismissNotice(): void;
}

export type RuntimeStore = RuntimeState & RuntimeActions;

const initialPhase: PhaseRuntime = { index: 0, interactionsDone: 0, cursor: 0 };

function readLastProfileId(): string | null {
  try {
    return globalThis.localStorage?.getItem(LAST_PROFILE_KEY) ?? null;
  } catch {
    return null;
  }
}

function writeLastProfileId(id: string | null): void {
  try {
    if (id) globalThis.localStorage?.setItem(LAST_PROFILE_KEY, id);
    else globalThis.localStorage?.removeItem(LAST_PROFILE_KEY);
  } catch {
    /* التخزين المحلي اختياري؛ الملف الرمزي نفسه في Dexie. */
  }
}

function pickActivity(
  index: ContentIndex,
  skillId: string | null,
  seed: number,
  cursor: number,
  used: ReadonlySet<string>,
): Activity | null {
  if (!skillId) return null;
  const list = index.activitiesBySkill.get(skillId)?.filter(activity => !used.has(activity.id));
  if (!list?.length) return null;
  return list[(seed + cursor) % list.length] ?? list[0] ?? null;
}

function masteredSkillIds(
  mastery: Readonly<Record<string, SkillMastery>>,
): string[] {
  return Object.entries(mastery)
    .filter(([, state]) => state.mastered)
    .map(([skillId]) => skillId);
}

/**
 * يقرأ الجزيرة والاقتصاد معاً، ويصلح ما نقص من سجل الأدلة.
 * الكتابة بعد القراءة تُثبّت المصالحة، فلا تتكرر المكافأة في الإقلاع التالي.
 */
async function readIslandSnapshot(
  profileId: string,
  mastery: Readonly<Record<string, SkillMastery>>,
): Promise<IslandSnapshot> {
  const store = new DexieIslandStore();
  const loaded = await loadIslandSnapshot(store, profileId, masteredSkillIds(mastery));
  const snapshot: IslandSnapshot = { island: loaded.island, economy: loaded.economy };

  if (loaded.islandSource === 'fallback' || loaded.economySource === 'rebuilt') {
    try {
      await saveIslandSnapshot(store, profileId, snapshot);
    } catch {
      /* التخزين قد يكون محجوباً؛ الحالة في الذاكرة تبقى صالحة لهذه الجلسة. */
    }
  }

  return snapshot;
}

async function readPlacementFor(
  profileId: string,
  hqLevel: IslandState['hqLevel'],
): Promise<PlacementState | null> {
  try {
    const loaded = await loadPlacement(
      new DexiePlacementStore(),
      profileId,
      unlockedLandFor(hqLevel),
    );
    return loaded.state;
  } catch {
    return null;
  }
}

export const useRuntime = create<RuntimeStore>((set, get) => {
  const pendingAnswers = new Set<Promise<void>>();

  /** تسجيل دليل واحد وتحديث الإتقان فوراً — الكتابة أولا، ثم الحالة. */
  const recordEvidence = async (
    skillId: string,
    kind: EvidenceKind,
    templateId: TemplateId,
    itemId: string,
    round?: Pick<Evidence, 'sessionId' | 'attempts' | 'durationMs' | 'id'>,
  ): Promise<void> => {
    const { profile, repo, index, plan, attempts } = get();
    if (!profile) return;
    const at = Date.now();
    const entry: Evidence = {
      id: makeId('ev', (evidenceSeq += 1), at),
      profileId: profile.id,
      skillId,
      sessionId: plan?.id ?? 'session_adhoc',
      at,
      kind,
      templateId,
      itemId,
      attempts: attempts + 1,
      durationMs: Math.max(0, at - (get().sessionStartedAt || at)),
      ...round,
    };
    await repo.saveEvidence(entry);
    if (profile.id !== get().profile?.id) return;
    const all = [...get().evidence.filter(previous => previous.id !== entry.id), entry];
    const next = computeMasteryMap(
      index.skills.map((s) => s.id),
      all,
      at,
    );
    const before = get().mastery[skillId] ?? emptyMastery(skillId);
    const after = next[skillId] ?? emptyMastery(skillId);

    let notice = get().notice;
    if (after.mastered && !before.mastered) {
      const skill = index.bySkillId.get(skillId);
      notice = skill ? `ازدهرت خطوة: ${skill.title}` : 'ازدهرت خطوة جديدة.';
    } else if (after.needsReview && !before.needsReview) {
      notice = 'مهارة قديمة صارت تحتاج مراجعة لطيفة.';
    }

    set({
      evidence: all,
      mastery: next,
      masteredThisSession: get().masteredThisSession + (after.mastered && !before.mastered ? 1 : 0),
      notice,
    });

    // أول إتقان فقط: مكافأة واحدة لكل مهارة، محمية بـ masteredSkills داخل الاقتصاد.
    if (after.mastered && !before.mastered) {
      const current = get().economy;
      const nextEconomy = grantFirstMastery(current, skillId);

      if (nextEconomy !== current) {
        set({ economy: nextEconomy });
        try {
          await saveIslandSnapshot(new DexieIslandStore(), profile.id, {
            island: get().island,
            economy: nextEconomy,
          });
        } catch {
          /* إن فشل الحفظ، تُصلَح المكافأة عند الإقلاع من سجل الأدلة. */
        }
      }
    }
  };

  /** مسار واحد للمحاولة: سقالة + تغذية راجعة + عدّادات، مع أو بلا إنهاء تفاعل. */
  const applyAttempt = (correct: boolean, consumeInteraction: boolean): void => {
    const {
      plan,
      phase,
      scaffold,
      attempts,
      correct: correctCount,
      hintRequested,
    } = get();
    const spec = plan?.phases[phase.index];
    if (!plan || !spec || get().activityDone) return;

    const outcome = submitAttempt(scaffold, correct, { requestedHint: hintRequested });
    const activity = get().currentActivity();
    const skillId = spec.skillId;

    if (consumeInteraction && correct && skillId && activity) {
      const save = recordEvidence(
        skillId,
        outcome.evidenceKind,
        activity.template,
        activity.id,
      ).catch(() => set({ notice: 'تعذّر حفظ الإجابة على الجهاز.' }));
      pendingAnswers.add(save);
      void save.then(() => pendingAnswers.delete(save));
    }

    // Persist each wrong attempt as exposure-only evidence. It cannot increase mastery,
    // but survives a reload and keeps the next suggestion from replaying the same item.
    if (!correct && skillId && activity) {
      void recordEvidence(skillId, 'exposed_only', activity.template, activity.id).catch(() => {
        set({ notice: 'تعذّر حفظ المحاولة على الجهاز.' });
      });
    }

    set({
      scaffold: outcome.scaffold,
      hintRequested: false,
      attempts: attempts + 1,
      correct: correctCount + (correct ? 1 : 0),
      lastFeedback: activity
        ? correct
          ? { kind: 'success', text: activity.feedback.success }
          : { kind: 'retry', text: activity.feedback.retry }
        : null,
      phase: consumeInteraction
        ? { ...phase, interactionsDone: phase.interactionsDone + 1 }
        : phase,
      activityDone: get().activityDone || (consumeInteraction && correct),
    });
  };

  function openSessionActivity(from: number, cursor: number, interactionsDone = 0) {
    const { plan, index, sessionActivityIds, evidence, sessions } = get();
    if (!plan) return;
    const day = new Date().toDateString();
    const used = new Set(sessionActivityIds);
    for (const attempt of evidence) if (new Date(attempt.at).toDateString() === day) used.add(attempt.itemId);
    for (const session of sessions) {
      if (new Date(session.startedAt).toDateString() === day) {
        for (const id of session.activityIds) used.add(id);
      }
    }

    for (let phaseIndex = from; phaseIndex < plan.phases.length; phaseIndex++) {
      const spec = plan.phases[phaseIndex];
      const activity = spec.activityId
        ? index.byActivityId.get(spec.activityId)
        : spec.phase === 'close' ? null : pickActivity(index, spec.skillId, plan.seed, cursor, used);
      if (!activity && spec.phase !== 'close') continue;
      set({
        phase: { index: phaseIndex, interactionsDone: phaseIndex === from ? interactionsDone : 0, cursor, activityId: activity?.id },
        sessionActivityIds: activity ? [...sessionActivityIds, activity.id] : sessionActivityIds,
        scaffold: createScaffold(false), hintRequested: false, lastFeedback: null, activityDone: false,
      });
      if (activity) void recordEvidence(activity.skillId, 'exposed_only', activity.template, activity.id).catch(() => {
        set({ notice: 'تعذّر حفظ السؤال على الجهاز.' });
      });
      return;
    }
  }

  return {
    async recordUnitEvidence({ skillId, kind, templateId, itemId, ...round }) {
      if (!get().evidence.some(entry => entry.id === round.id)) {
        await recordEvidence(skillId, kind, templateId, itemId, round);
      }
    },
    recordHarborRound({ skillId, kind, itemId, ...round }) {
      return recordEvidence(skillId, kind, skillId === 'harbor.visual.match' ? 'drag_match' : 'listen_identify', itemId, round);
    },
    recordShareRound({ skillId, kind, itemId, ...round }) {
      return recordEvidence(skillId, kind, 'drag_match', itemId, round);
    },
    screen: 'splash',    index: buildContentIndex(),
    repo: new DexieProgressRepository(),
    booted: false,
    bootError: null,
    profile: null,
    evidence: [],
    sessions: [],
    mastery: {},
    plan: null,
    phase: initialPhase,
    scaffold: createScaffold(false),
    hintRequested: false,
    attempts: 0,
    correct: 0,
    hints: 0,
    sessionActivityIds: [],
    sessionStartedAt: 0,
    lastFeedback: null,
    activityDone: false,
    masteredThisSession: 0,
    activeIslandId: null,
    reports: [],
    notice: null,
    island: createInitialIslandState(),
    economy: createInitialEconomyState(),
    placement: null,

    async boot(selectedProfileId) {
      const { index, repo } = get();
      try {
        assertContentIndex(index);
      } catch (err) {
        set({
          booted: true,
          bootError: err instanceof Error ? err.message : String(err),
        });
        return;
      }

      void ensurePersistentStorage();

      const profiles = await repo.listProfiles();
      const lastId = selectedProfileId ?? readLastProfileId();
      const profile = profiles.find((p) => p.id === lastId) ?? profiles[0] ?? null;
      if (!profile) {
        set({ booted: true, screen: 'profile' });
        return;
      }

      const evidence = await repo.getEvidence(profile.id);
      const mastery = computeMasteryMap(
        index.skills.map((s) => s.id),
        evidence,
        Date.now(),
      );
      const reports = await repo.listReports(profile.id);
      const sessions = await repo.getSessions(profile.id);
      const { island, economy } = await readIslandSnapshot(profile.id, mastery);
      const placement = await readPlacementFor(profile.id, island.hqLevel);

      writeLastProfileId(profile.id);
      set({
        booted: true,
        profile,
        evidence,
        sessions,
        mastery,
        reports,
        island,
        economy,
        placement,
        screen: 'map',
        plan: null, activeIslandId: null, phase: initialPhase,
        notice: staleReviewNotice(mastery),
      });
    },

    async createProfile(nickname, grade) {
      const { repo, index } = get();
      const at = Date.now();
      if (!nickname.trim()) return;
      const profile: Profile = {
        id: makeId('profile', nickname.length + grade, at),
        nickname: nickname.trim(),
        grade,
        audioEnabled: false,
        reducedMotion: false,
        createdAt: at,
        schemaVersion: PROFILE_SCHEMA_VERSION,
      };
      await repo.saveProfile(profile);
      writeLastProfileId(profile.id);
      const mastery = computeMasteryMap(
        index.skills.map((s) => s.id),
        [],
        at,
      );
      set({
        profile,
        evidence: [],
        sessions: [],
        mastery,
        reports: [],
        island: createInitialIslandState(),
        economy: createInitialEconomyState(),
        placement: null,
        screen: 'map',
        notice: null,
      });
    },

    async updateProfile(patch) {
      const { repo, profile } = get();
      if (!profile) return;
      const next: Profile = { ...profile, ...patch };
      await repo.saveProfile(next);
      if (get().profile?.id === next.id) set({ profile: next });
    },

    async deleteProfile() {
      const { repo, profile } = get();
      if (!profile) return;
      await repo.deleteProfile(profile.id);
      saveJourney(profile.id, null);
      clearOrchardOrder(profile.id);
      try { saveShareJourney(profile.id, null); } catch { /* Local storage is unavailable. */ }
      try { writeUnitRound(profile.id, null); } catch { /* Local storage is unavailable. */ }
      try { writeV3(profile.id, null); } catch { /* Local storage is unavailable. */ }
      writeLastProfileId(null);
      set({
        profile: null,
        evidence: [],
        sessions: [],
        mastery: {},
        reports: [],
        plan: null,
        activeIslandId: null,
        island: createInitialIslandState(),
        economy: createInitialEconomyState(),
        placement: null,
        screen: 'profile',
        notice: null,
      });
    },

    go(screen) {
      set({ screen });
    },

    openIsland(islandId) {
      set(islandId ? { screen: 'island', activeIslandId: islandId } : { screen: 'map', activeIslandId: null });
    },

    startStage(activityIds) {
      const { profile, index } = get();
      if (!profile) return;
      const activities = [...new Set(activityIds)]
        .map(id => index.byActivityId.get(id))
        .filter((activity): activity is Activity => Boolean(activity));
      if (activities.length === 0) return;
      const now = Date.now();
      const plan: SessionPlan = {
        id: makeId('session', ++evidenceSeq, now),
        profileId: profile.id, grade: profile.grade, createdAt: now,
        targetSkillId: activities[0]!.skillId, reviewSkillIds: [],
        phases: [
          ...activities.map(activity => ({
            phase: 'guided' as const, activityId: activity.id, skillId: activity.skillId,
            minutes: 1, interactions: 1, allowHints: true,
          })),
          { phase: 'close', skillId: null, minutes: 0, interactions: 0, allowHints: false },
        ],
        totalMinutes: activities.length, totalInteractions: activities.length, seed: 0,
      };
      set({
        plan, phase: initialPhase, attempts: 0, correct: 0, hints: 0,
        sessionActivityIds: [], sessionStartedAt: now, masteredThisSession: 0, screen: 'session', notice: null,
      });
      openSessionActivity(0, 0);
    },

    async startSession(opts) {
      const { index, profile, mastery, activeIslandId } = get();
      if (!profile) return;

      const scoped = activeIslandId
        ? index.skills.filter((s) => s.islandId === activeIslandId)
        : index.skills;
      const pool = scoped.length > 0 ? scoped : index.skills;

      const now = Date.now();
      const warm = opts?.warmOnly ? warmSessionSkillIds(pool, mastery, now) : [];
      const preferred = warm[0] ?? opts?.preferredSkillId;

      const plan = planSession({
        profileId: profile.id,
        grade: profile.grade,
        skills: pool,
        mastery,
        now,
        seed: now % 1_000_000,
        preferredSkillId: preferred,
      });

      set({
        plan,
        phase: initialPhase,
        scaffold: createScaffold(false),
        hintRequested: false,
        attempts: 0,
        correct: 0,
        hints: 0,
        sessionActivityIds: [],
        sessionStartedAt: now,
        lastFeedback: null,
        activityDone: false,
        masteredThisSession: 0,
        screen: 'session',
        notice: null,
      });

      openSessionActivity(0, 0);
    },

    currentActivity() {
      const { phase, index } = get();
      return phase.activityId ? index.byActivityId.get(phase.activityId) ?? null : null;
    },

    currentPhaseSkillId() {
      const { plan, phase } = get();
      return plan?.phases[phase.index]?.skillId ?? null;
    },

    phaseAllowsHints() {
      const { plan, phase } = get();
      return plan?.phases[phase.index]?.allowHints ?? false;
    },

    canHint() {
      const { scaffold } = get();
      return hintAllowed(get().phaseAllowsHints(), scaffold.level);
    },

    requestHint() {
      const { scaffold, hints } = get();
      set({ scaffold: markHintRequested(scaffold), hintRequested: true, hints: hints + 1 });
    },

    noteAttempt(correct) {
      applyAttempt(correct, false);
    },

    submit(correct) {
      applyAttempt(correct, true);
    },

    phaseComplete() {
      const { plan, phase } = get();
      const spec = plan?.phases[phase.index];
      if (!spec) return false;
      return phase.interactionsDone >= spec.interactions;
    },

    nextRound() {
      const { phase } = get();
      openSessionActivity(phase.index, phase.cursor + 1, phase.interactionsDone);
    },

    advancePhase() {
      const { plan, phase } = get();
      if (!plan) return;
      if (isLastPhase(plan, phase.index)) {
        void get().finishSession(false);
        return;
      }
      openSessionActivity(phase.index + 1, phase.cursor + 1);
    },

    async finishSession(stoppedByChild) {
      const {
        plan,
        profile,
        repo,
        phase,
        attempts,
        correct,
        hints,
        sessionActivityIds,
        sessionStartedAt,
      } = get();
      if (!plan || !profile) {
        set({ screen: 'map' });
        return;
      }

      const record = endSession({
        sessionId: plan.id,
        profileId: profile.id,
        grade: profile.grade,
        startedAt: sessionStartedAt || plan.createdAt,
        now: Date.now(),
        targetSkillId: plan.targetSkillId,
        phaseReached: plan.phases[phase.index]?.phase ?? 'close',
        attempts,
        correct,
        hints,
        activityIds: sessionActivityIds,
        stoppedByChild,
      });
      try {
        await Promise.all(pendingAnswers);
        await repo.saveSession(record);
        const sessions = await repo.getSessions(profile.id);
        if (get().plan?.id === plan.id && get().profile?.id === profile.id) {
          set({ sessions, screen: 'end' });
        }
      } catch {
        set({ notice: 'تعذّر حفظ الجولة. جرّب مرة ثانية.' });
      }
    },

    async upgradeHq() {
      const { island, economy, profile } = get();
      if (!profile) {
        return { ok: false, reason: 'NO_PROFILE', quote: null };
      }

      const outcome = applyHqUpgrade(island, economy);
      if (!outcome.ok) return outcome;

      // الكتابة أولاً: لا يرى الطفل برجاً مرفوعاً بلا خصم محفوظ، ولا العكس.
      try {
        const saved = await saveIslandSnapshot(new DexieIslandStore(), profile.id, {
          island: outcome.island,
          economy: outcome.economy,
        });
        if (!saved.ok) {
          return { ok: false, reason: 'SAVE_FAILED', quote: outcome.quote };
        }
      } catch {
        return { ok: false, reason: 'SAVE_FAILED', quote: outcome.quote };
      }

      set({
        island: outcome.island,
        economy: outcome.economy,
        notice: `كبر برج تكّة — صار المستوى ${outcome.island.hqLevel}، وكبرت الجزيرة معه.`,
      });

      return outcome;
    },

    async exportProgress() {
      const { repo, profile } = get();
      if (!profile) return null;
      return repo.exportProfile(profile.id);
    },

    async importProgress(file) {
      const { repo, index } = get();
      const profile = await repo.importProfile(file);
      const evidence = await repo.getEvidence(profile.id);
      const sessions = await repo.getSessions(profile.id);
      const reports = await repo.listReports(profile.id);
      const mastery = computeMasteryMap(
        index.skills.map((s) => s.id),
        evidence,
        Date.now(),
      );
      const { island, economy } = await readIslandSnapshot(profile.id, mastery);
      const placement = await readPlacementFor(profile.id, island.hqLevel);
      writeLastProfileId(profile.id);
      set({
        profile,
        evidence,
        reports,
        sessions,
        plan: null, activeIslandId: null, phase: initialPhase,
        mastery,
        island,
        economy,
        placement,
        screen: 'map',
        notice: 'استرجعنا التقدّم من الملف.',
      });
    },

    async saveLocalReport(message) {
      const { repo, profile, plan } = get();
      if (!profile) return;
      const report: LocalReport = {
        id: makeId('report', message.length, Date.now()),
        profileId: profile.id,
        activityId: plan?.targetSkillId ?? 'unknown',
        message,
        createdAt: Date.now(),
        exported: false,
      };
      await repo.saveReport(report);
      set((s) => ({
        reports: [report, ...s.reports],
        notice: 'وصلت الملاحظة وبقيت على هذا الجهاز. شكراً لك.',
      }));
    },

    dismissNotice() {
      set({ notice: null });
    },
  };
});

function staleReviewNotice(mastery: Readonly<Record<string, SkillMastery>>): string | null {
  const stale = Object.values(mastery).filter((m) => m.needsReview).length;
  return stale > 0 ? `${stale} مهارة تنتظر مراجعة هادئة — لا شيء ضائع.` : null;
}
