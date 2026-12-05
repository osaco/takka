import { useEffect, useRef, useState } from 'react';
import {
  answerId, createUnitRound, PILOT_SIZE, readUnitRound, stageCompletionId, UNIT_ONE,
  unitItems, unitOptions, unitProgress, unitSkillId, writeUnitRound,
  type UnitRound, type UnitStage,
} from '@content/unit-one';
import { Button, ProgressBar } from '@runtime/design';
import { useRuntime } from '@runtime/store';
import { optionPicture, UnitOneScene, UnitPicture, usesScreenDirections, visiblePrompt } from './UnitOneScene';
import { TakkaMascot } from './TakkaMascot';
import { UnitOnePath } from './UnitOnePath';
import { dueV3, emptyV3, LEVELS, readV3, stageVersion, startV3, suggestedV3Level, V3_MATH_ID, writeV3, type V3Progress } from '@content/unit-one-v3';
import { V3Math } from './V3Math';
import { RoundContinue, RoundFeedback, RoundFinish, vibrateAnswer } from './RoundFeedback';
import './unit-one.css';

const format = (value: number) => value.toLocaleString('ar-u-nu-arab');
const stages = UNIT_ONE.stages;

export function UnitOneScreen({ playing }: { playing: boolean }) {
  const profile = useRuntime(s => s.profile);
  const evidence = useRuntime(s => s.evidence);
  const go = useRuntime(s => s.go);
  const record = useRuntime(s => s.recordUnitEvidence);
  const [round, setRound] = useState(() => profile ? readUnitRound(profile.id) : null);
  const [v3, setV3] = useState(() => profile ? readV3(profile.id) : emptyV3());
  const [v3Open, setV3Open] = useState(false);
  const [showLevels, setShowLevels] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const inFlight = useRef(false);
  const title = useRef<HTMLHeadingElement>(null);
  const { completed, due } = unitProgress(evidence);
  if (Object.keys(v3.completed).length > 0) completed.add(V3_MATH_ID);
  const mathDue = stageVersion(V3_MATH_ID) === 'v3' ? dueV3(v3) : [];
  const mathPending = stageVersion(V3_MATH_ID) === 'v3' && v3.active && v3.active.phase !== 'done';
  const mathStage = stages.find(entry => entry.stageId === V3_MATH_ID);
  const next = stages.slice(0, PILOT_SIZE).find(stage => !completed.has(stage.stageId));
  const resumable = round && round.index < round.itemIds.length;
  const stage = round && stages.find(entry => entry.stageId === round.stageId);
  const item = round && unitItems.get(round.itemIds[round.index] ?? '');
  const result = round && evidence.find(entry => entry.id === answerId(round));

  useEffect(() => {
    if (!playing) return;
    if (!result) title.current?.focus();
  }, [playing, round?.index, result]);

  if (!profile) return null;
  const profileId = profile.id;
  const reducedMotion = profile.reducedMotion;

  function updateV3(edit: (current: V3Progress) => V3Progress) {
    try {
      const current = readV3(profileId, true);
      const updated = edit(current);
      if (updated === current) return false;
      writeV3(profileId, updated);
      setV3(updated);
      setError('');
      return true;
    } catch {
      setError('تعذّر قراءة التقدّم أو حفظه. بقي السجل السابق على الجهاز.');
      return false;
    }
  }

  function openMath(entry: 'stage' | 'levels' | 'resume' | 'review', reviewId?: string) {
    try {
      const current = readV3(profileId, true);
      let updated = current;
      if (entry === 'stage') {
        const level = suggestedV3Level(current) ?? LEVELS[0];
        if (level) updated = startV3(current, level.id);
      }
      if (entry === 'review' && reviewId) updated = startV3(current, reviewId);
      if (updated !== current) writeV3(profileId, updated);
      setV3(updated);
      setShowLevels(entry === 'levels');
      setV3Open(true);
      setError('');
      go('unit-one');
    } catch {
      setError('تعذّر فتح جولة العدّ. بقي سجلّك السابق على الجهاز.');
    }
  }

  function save(nextRound: UnitRound | null): boolean {
    try {
      writeUnitRound(profileId, nextRound);
      setRound(nextRound);
      setError('');
      return true;
    } catch {
      setError('تعذّر حفظ الجولة على هذا الجهاز. جرّب مرة ثانية.');
      return false;
    }
  }

  function start(chosen: UnitStage, review = false) {
    if (save(createUnitRound(chosen, due, review))) go('unit-one');
  }

  async function persist(action: () => Promise<void>) {
    if (inFlight.current) return;
    inFlight.current = true;
    setBusy(true);
    try {
      await action();
    } catch {
      setError('تعذّر حفظ المحاولة. اضغط مرة ثانية للحفظ.');
    } finally {
      setBusy(false);
      inFlight.current = false;
    }
  }

  if (playing && v3Open) return <V3Math progress={v3} update={updateV3} error={error}
    reducedMotion={reducedMotion} showLevels={showLevels} setShowLevels={setShowLevels}
    exit={() => { setV3Open(false); go('map'); }} />;

  if (playing && round && stage) {
    if (!item) {
      const correct = round.itemIds.filter((_, index) =>
        evidence.some(entry => entry.id === answerId(round, index) && entry.kind !== 'exposed_only'),
      ).length;
      return <RoundFinish title={round.review ? 'أنهيت المراجعة' : 'أنهيت المرحلة'}
        correct={correct} total={round.itemIds.length} character={stage.subject === 'science' ? 'filfil' : 'mawja'}>
        <Button onClick={() => go('map')}>العودة للمسار</Button>
      </RoundFinish>;
    }

    const { options, expected, order } = unitOptions(item);
    const isFork = usesScreenDirections(item);
    const sideRank = (text: string) => text === 'اليسار' ? 0 : text === 'اليمين' ? 1 : 2;
    const displayedOptions = isFork ? [...options].sort((a, b) => sideRank(a.text) - sideRank(b.text)) : options;
    const solution = expected.map(id => options.find(option => option.id === id)?.text).join(' ← ');
    const correct = round.selected.length === expected.length && expected.every((id, i) => round.selected[i] === id);
    const success = result && result.kind !== 'exposed_only';

    return <div className="takka-screen unit-app unit-play">
      <header className="unit-play-head">
        <Button variant="secondary" disabled={busy} onClick={() => go('map')}>نوقف هون</Button>
        <ProgressBar value={(round.index + Number(Boolean(result))) / round.itemIds.length}
          label={`سؤال ${format(round.index + 1)} من ${format(round.itemIds.length)}`} />
      </header>
      <div className="unit-question" key={item.itemId}>
        <div className="unit-prompt">
          <TakkaMascot character={item.subject === 'science' ? 'filfil' : 'mawja'} />
          <div>
            <p className="unit-context">{round.review ? 'مراجعة' : stage.title}</p>
            <h1 ref={title} tabIndex={-1}>{visiblePrompt(item)}</h1>
          </div>
        </div>
        <UnitOneScene item={item} marked={round.marked} settled={busy || Boolean(result)} onMark={id => {
          const marked = round.marked.includes(id) ? round.marked.filter(mark => mark !== id) : [...round.marked, id];
          save({ ...round, marked });
        }} />
        {order && <div className="unit-order" role="group" aria-label="رتّب البطاقات">
          {round.selected.length === 0 && <p>المس البطاقات بالترتيب المطلوب.</p>}
          {round.selected.map((id, index) => <button key={id} type="button" disabled={Boolean(result) || busy}
            aria-label={`إزالة ${options.find(option => option.id === id)?.text}`}
            onClick={() => save({ ...round, selected: round.selected.filter(value => value !== id) })}>
            <span aria-hidden="true">{format(index + 1)} </span>{options.find(option => option.id === id)?.text}
          </button>)}
        </div>}
        <div className="unit-options" role="group" aria-label={order ? 'البطاقات المتاحة' : 'اختر جوابًا'}
          data-order={order} data-fork={Boolean(isFork)}
          data-numeric={!order && options.every(option => /^[٠-٩]+$/.test(option.text))}
          dir={isFork ? 'ltr' : 'rtl'}>
          {displayedOptions.map(option => {
            const selected = round.selected.includes(option.id);
            const picture = optionPicture(item, option.text);
            return <button type="button" key={option.id} disabled={busy || Boolean(result) || (order && selected)}
              data-fork-side={isFork ? option.text === 'اليسار' ? 'left' : option.text === 'اليمين' ? 'right' : 'equal' : undefined}
              data-answer={result && !order && expected.includes(option.id) ? 'correct' : undefined}
              aria-pressed={selected}
              onClick={() => save({ ...round, selected: order ? [...round.selected, option.id] : [option.id] })}>
              {picture && <UnitPicture kind={picture} />}
              <bdi>{option.text}</bdi>
            </button>;
          })}
        </div>
        {!result && round.hinted && <p className="unit-hint" role="status">{item.hint}</p>}
      </div>
      <footer className="unit-play-foot">
        {result && <RoundFeedback correct={Boolean(success)} title={success ? 'أحسنت!' : 'شوف الحل'}>
          <p><bdi>{solution}</bdi></p>
        </RoundFeedback>}
        {error && <p role="alert" className="unit-error">{error}</p>}
        {!result ? <div className="unit-actions">
          <Button variant="secondary" disabled={busy || round.hinted} onClick={() => save({ ...round, hinted: true })}>تلميح</Button>
          <Button disabled={busy || round.selected.length !== expected.length} onClick={() => void persist(async () => {
            await record({
              id: answerId(round), sessionId: round.id, itemId: item.itemId, skillId: unitSkillId(item.skillId),
              kind: correct ? round.hinted ? 'with_hint' : 'independent' : 'exposed_only',
              templateId: order ? 'drag_match' : 'listen_identify', attempts: 1,
              durationMs: Math.max(0, Date.now() - round.startedAt),
            });
            vibrateAnswer(correct, reducedMotion);
          })}>تحقّق</Button>
        </div> : <RoundContinue disabled={busy} last={round.index + 1 === round.itemIds.length} onClick={() => void persist(async () => {
          const index = round.index + 1;
          if (index === round.itemIds.length && !round.review) {
            await record({
              id: `${round.id}:complete`, sessionId: round.id, itemId: stageCompletionId(stage.stageId),
              skillId: 'unit1/completion', kind: 'exposed_only', templateId: 'listen_identify',
              attempts: round.itemIds.length, durationMs: Math.max(0, Date.now() - round.startedAt),
            });
          }
          save({ ...round, index, selected: [], marked: [], hinted: false, startedAt: Date.now() });
        })} />}
      </footer>
    </div>;
  }

  return <UnitOnePath completed={completed} next={next}
    active={resumable && !round.review ? stage : mathPending ? mathStage : null}
    resumeLabel={resumable && stage ? round.review ? 'المراجعة' : stage.title : mathPending ? 'جولة العدّ' : null}
    dueCount={due.length + mathDue.length} error={error} onStage={chosen => {
      if (resumable) go('unit-one');
      else if (stageVersion(chosen.stageId) === 'v3') openMath('stage');
      else start(chosen);
    }}
    onLevels={() => openMath('levels')}
    onResume={() => { if (resumable) go('unit-one'); else openMath('resume'); }} onParent={() => go('parent')} onReview={() => {
      if (mathDue[0]) {
        openMath('review', mathDue[0].id);
        return;
      }
      const reviewStage = stages.find(entry => entry.stageId === due[0]?.stageId);
      if (reviewStage) start(reviewStage, true);
    }} />;
}
