import { useState } from 'react';
import {
  advanceV3, canSubmit, currentTask, LEVELS, mathView, ordered, roundAttempt, startV3, submitV3, V3_MATH,
  type MathAnswer, type MathView, type V3Progress, type V3Round,
} from '@content/unit-one-v3';
import { Button, ProgressBar } from '@runtime/design';
import { TakkaMascot } from './TakkaMascot';
import { UnitPicture } from './UnitOneScene';
import './v3-math.css';

const number = new Intl.NumberFormat('ar-u-nu-arab');
const range = (count: number) => Array.from({ length: count }, (_, index) => index);
const digits = range(9).map(index => index + 1);

function Piece({ view }: { view: MathView }) {
  const kind = view.surface.objectType;
  const image = /كوب|أكواب|أوعِيَة/.test(kind) ? 'cup'
    : /كتب|دفاتر/.test(kind) ? 'book' : /قلم|أقلام/.test(kind) ? 'pencil'
    : /صناديق|علب/.test(kind) ? 'box' : /حقائب/.test(kind) ? 'bag'
    : /نجم/.test(kind) ? 'star' : /حصى|أحجار/.test(kind) ? 'stone'
    : /مكع|مربع|فسيفساء/.test(kind) ? 'square' : null;
  if (image) return <UnitPicture kind={image} />;
  const shape = /قوارب/.test(kind) ? 'boat' : /أصداف|صَدَف/.test(kind) ? 'shell'
    : /أوراق|زه|بذور/.test(kind) ? 'leaf' : /بطاقات|قماش|مغلفات/.test(kind) ? 'card'
    : /سهام|أعلام/.test(kind) ? 'flag' : /تفاح|برتقال|تين/.test(kind) ? 'fruit'
    : /قمر/.test(kind) ? 'moon' : 'dot';
  return <span aria-hidden="true" className="v3-shape" data-shape={shape} />;
}

function MathScene({ view, round, change }: { view: MathView; round: V3Round; change: (answer: MathAnswer) => void }) {
  const { answer, submitted } = round;
  const { surface: scene, id, mode } = view;
  const count = scene.groupSize ?? 0;
  const toggle = (index: number) => change({ ...answer, picks: answer.picks.includes(index)
    ? answer.picks.filter(value => value !== index) : [...answer.picks, index] });
  const choose = (index: number) => change({ ...answer, picks: [index] });
  const trace = mode === 'trace';
  const tap = mode === 'tap';
  const numbers = scene.shufflePool && scene.numberPool ? ordered(scene.numberPool, round.id, id) : scene.numberPool ?? digits;

  function numberBoard(index: number, label: string) {
    return <div role="group" aria-label={label} className="v3-numbers">{numbers.map(value =>
      <button key={value} type="button" disabled={submitted} aria-pressed={answer.numbers[index] === value}
        onClick={() => {
          const next = [...answer.numbers];
          if (index === 1 && next.length === 0) next.push(null);
          next[index] = value;
          change({ ...answer, numbers: next });
        }}>{number.format(value)}</button>)}</div>;
  }

  function pieces(size: number) {
    return range(size).map(index => <span key={index} className="v3-piece"><Piece view={view} /></span>);
  }

  if (mode === 'build') return <>
    <div className="v3-target" aria-label={`العدد المطلوب ${number.format(scene.targetNumber!)}`}>{number.format(scene.targetNumber!)}</div>
    <div className="v3-pieces" role="group" aria-label="القطع المتاحة">
      {range(scene.supplyMin!).filter(index => !answer.picks.includes(index)).map(index =>
        <button className="v3-piece" key={index} type="button" disabled={submitted}
          aria-label={`أضف القطعة ${number.format(index + 1)}`} onClick={() => toggle(index)}><Piece view={view} /></button>)}
    </div>
    <div className="v3-pieces v3-tray" role="group" aria-label="القطع التي وضعتها">
      {answer.picks.map((index, slot) => <button className="v3-piece" key={index} type="button" disabled={submitted}
        aria-label={`أرجع القطعة ${number.format(slot + 1)}`} onClick={() => toggle(index)}><Piece view={view} /></button>)}
    </div>
  </>;
  if (mode === 'select') {
    const groups = scene.groups ?? [];
    return <>
      <div className="v3-target">{number.format(scene.targetNumber!)}</div>
      <div className="v3-panels">{ordered(range(groups.length), round.id, id).map((index, slot) =>
        <button type="button" key={index} className="v3-pieces v3-panel" disabled={submitted}
          aria-label={`المجموعة ${number.format(slot + 1)}`} aria-pressed={answer.picks[0] === index}
          onClick={() => choose(index)}>{pieces(groups[index]!.count)}</button>)}</div>
    </>;
  }
  if (mode === 'compare_counts' || mode === 'two_counts' || mode === 'match_two') return <div className="v3-panels">
    {scene.groups?.map((group, index) => <div className="v3-panel" key={group.id}>
      <div className="v3-pieces" data-layout={index === 1 ? 'offset' : undefined}>{pieces(group.count)}</div>
      {numberBoard(index, `عدد اللوحة ${number.format(index + 1)}`)}
    </div>)}
  </div>;
  if (mode === 'proof') {
    const routes = scene.routes ?? [];
    return <div className="v3-panels">{ordered(range(routes.length), round.id, id).map((index, slot) =>
      <button type="button" key={index} className="v3-pieces v3-panel" disabled={submitted}
        aria-label={`المسار ${number.format(slot + 1)}`} aria-pressed={answer.picks[0] === index}
        onClick={() => choose(index)}>
        {range(count).map(piece => <span className="v3-piece" key={piece}>
          <Piece view={view} />
          <span className="v3-mark">{routes[index]!.visits.flatMap((visit, step) =>
            visit === piece + 1 ? [number.format(step + 1)] : []).join(' ')}</span>
        </span>)}
      </button>)}</div>;
  }
  return <>
    <div className="v3-pieces v3-panel" data-layout={count > 6 ? 'offset' : undefined}>
      {tap || trace || mode === 'audit' ? range(count).map(index => {
        const visited = answer.picks.indexOf(index);
        const marks = scene.countMarks?.[index];
        return <button key={index} type="button" disabled={submitted} className="v3-piece"
          aria-label={`القطعة ${number.format(index + 1)}${marks !== undefined ? `، علامات العدّ ${number.format(marks)}` : ''}`}
          aria-pressed={visited !== -1} onClick={() => mode === 'audit' ? choose(index) : toggle(index)}>
          <Piece view={view} />
          {(marks || visited !== -1) ? <span aria-hidden="true" className="v3-mark">
            {marks ? '•'.repeat(marks) : trace ? number.format(visited + 1) : '✓'}
          </span> : null}
        </button>;
      }) : pieces(count)}
    </div>
    {(!tap && mode !== 'audit') && numberBoard(0, 'اختر العدد')}
  </>;
}

type Edit = (state: V3Progress) => V3Progress;
type Update = (edit: Edit) => void;

function Demo({ view, onHelp }: { view: MathView; onHelp: () => void }) {
  const [marked, setMarked] = useState(false);
  const build = view.mode === 'build';
  return <details className="v3-demo" onToggle={event => { if (event.currentTarget.open) onHelp(); }}>
    <summary>فرجيني كيف ألعب</summary>
    <div className="v3-pieces" aria-label="مثال للتدريب">
      <button className="v3-piece" type="button" aria-label={build ? 'انقل المربع' : 'علّم المربع'}
        aria-pressed={marked} onClick={() => setMarked(!marked)}>
        {(!build || !marked) && <UnitPicture kind="square" />}
        {!build && marked && <span className="v3-mark">✓</span>}
      </button>
      {build && <span className="v3-piece v3-tray">{marked && <UnitPicture kind="square" />}</span>}
      {!build && marked && <span className="v3-target">١</span>}
    </div>
  </details>;
}

export function V3Math({ progress, update, exit, error }: {
  progress: V3Progress; update: Update; exit: () => void; error: string;
}) {
  const round = progress.active;
  const view = round && mathView(currentTask(round) ?? '');
  const result = roundAttempt(progress);
  const next = LEVELS.find(level => progress.completed[level.id] === undefined);
  const level = LEVELS.find(level => level.id === round?.levelId);
  const editRound = (edit: (round: V3Round) => V3Round) => update(state =>
    state.active?.id === round?.id && state.active && state.active.phase === round?.phase &&
    state.active.index === round?.index && !state.active.submitted ? { ...state, active: edit(state.active) } : state);
  const apply = (edit: Edit) => update(state =>
    state.active?.id === round?.id && state.active?.phase === round?.phase && state.active?.index === round?.index
      ? edit(state) : state);
  const done = round?.phase === 'done';
  if (!round || done) return <div className="takka-screen unit-app v3-screen">
    <Button variant="secondary" onClick={exit}>العودة للمسار</Button>
    <div className="unit-prompt"><TakkaMascot /><div>
      {done && <p className="unit-context" role="status">{round.core.length === 1 ? 'أنهيت مراجعة اليوم!' : 'أحسنت، أنهيت الجولة!'}</p>}
      <h1>{V3_MATH.title}</h1>
    </div></div>
    <div className="v3-levels">{LEVELS.map(level =>
      <Button key={level.id} variant={level === next ? 'primary' : 'secondary'}
        onClick={() => update(state => startV3(state, level.id))}>
        <span>{number.format(level.index)}. {level.title}</span>
        <small>{level === next ? 'المقترح' : progress.completed[level.id] !== undefined ? 'مكتمل · أعد التدريب' : ''}</small>
      </Button>)}</div>
    {error && <p className="unit-error" role="alert">{error}</p>}
  </div>;
  if (round.phase === 'review-intro') return <div className="takka-screen unit-app v3-screen">
    <Button variant="secondary" onClick={exit}>نوقف هون</Button>
    <div className="unit-prompt"><TakkaMascot /><h1>نتعلّم من المحاولة</h1></div>
    <p>نجرّب أمثلة جديدة للتمارين التي احتاجت تدريبًا.</p>
    <ul>{round.repairs.map(repair => <li key={repair.taskId}>{mathView(repair.coreId)?.prompt}</li>)}</ul>
    <Button onClick={() => apply(advanceV3)}>نجرّب مثالًا جديدًا</Button>
    {error && <p className="unit-error" role="alert">{error}</p>}
  </div>;
  if (!view) return <div className="takka-screen unit-app"><Button onClick={exit}>العودة للمسار</Button></div>;
  const total = round.phase === 'repair' ? round.repairs.length : round.core.length;
  const label = `${round.phase === 'core' ? 'سؤال' : 'مراجعة'} ${number.format(round.index + 1)} من ${number.format(total)}`;
  const seen = progress.attempts.some(attempt => attempt.session !== round.id && attempt.family === view.exampleFamilyId);
  return <div className="takka-screen unit-app unit-play v3-screen">
    <header className="unit-play-head">
      <Button variant="secondary" onClick={exit}>نوقف هون</Button>
      <ProgressBar value={(round.index + Number(round.submitted)) / total} label={label} />
    </header>
    <div className="unit-question" key={view.id}>
      <div className="unit-prompt"><TakkaMascot /><div>
        <p className="unit-context">{label} · {level?.title}</p>
        {seen && <small className="unit-context">تدريب على مثال سابق</small>}
        <h1>{view.prompt}</h1>
      </div></div>
      <MathScene view={view} round={round} change={answer => editRound(round => ({ ...round, answer }))} />
      {!round.submitted && <Demo view={view} onHelp={() => editRound(round => ({ ...round, hinted: true }))} />}
      {round.hinted && !round.submitted && <p className="unit-hint" role="status">{view.hintFirst}</p>}
    </div>
    <footer className="unit-play-foot">
      {round.submitted ? <>
        <div className="unit-feedback" data-success={Boolean(result?.correct)} role="status"><div>
          <strong>{result?.correct ? 'أحسنت!' : round.phase === 'core' ? 'سجّلنا المحاولة' : 'جرّبت مثالًا جديدًا'}</strong>
          {round.phase !== 'core' && !result?.correct && <p>{view.feedbackAfterLevel}</p>}
        </div></div>
        <Button onClick={() => apply(advanceV3)}>متابعة</Button>
      </> : <div className="unit-actions">
        <Button variant="secondary" disabled={round.hinted} onClick={() => editRound(round => ({ ...round, hinted: true }))}>تلميح</Button>
        <Button disabled={!canSubmit(view, round.answer)} onClick={() => apply(submitV3)}>تحقّق</Button>
      </div>}
      {error && <p className="unit-error" role="alert">{error}</p>}
    </footer>
  </div>;
}
