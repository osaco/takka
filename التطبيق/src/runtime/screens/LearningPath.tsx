import { FOUNDATION_UNITS, pathProgress } from '@content/learning-path';
import { Button } from '@runtime/design';
import { useRuntime } from '@runtime/store';
import './learning-path.css';

const number = new Intl.NumberFormat('ar-u-nu-arab');

export function LearningPathScreen() {
  const profile = useRuntime(s => s.profile);
  const index = useRuntime(s => s.index);
  const evidence = useRuntime(s => s.evidence);
  const notice = useRuntime(s => s.notice);
  const go = useRuntime(s => s.go);
  const startStage = useRuntime(s => s.startStage);
  const units = FOUNDATION_UNITS.map(unit => ({
    ...unit,
    stages: unit.stages.filter(stage => stage.activities.every(id => index.byActivityId.has(id))),
  })).filter(unit => unit.stages.length > 0);
  const stages = units.flatMap(unit => unit.stages);
  const { solved, due } = pathProgress(evidence, Date.now());
  const complete = (ids: readonly string[]) => ids.every(id => solved.has(id));
  const next = stages.find(stage => !complete(stage.activities));
  const reviewIds = stages.flatMap(stage => stage.activities).filter(due).slice(0, 3);
  const completedCount = stages.filter(stage => complete(stage.activities)).length;

  return (
    <div className="takka-screen learning-path">
      <header className="learning-path-header">
        <strong className="learning-brand">تكّة<span aria-hidden="true">.</span></strong>
        <Button variant="secondary" onClick={() => go('parent')}>للكبار</Button>
      </header>

      <section className="learning-intro" aria-labelledby="path-title">
        <p>أهلًا {profile?.nickname ?? 'يا بطل'}</p>
        <h1 id="path-title">مسار التأسيس</h1>
        <p>{number.format(completedCount)} من {number.format(stages.length)} مراحل مكتملة</p>
        {next && (
          <Button onClick={() => startStage(next.activities.filter(id => !solved.has(id)))}>
            {next.activities.some(id => solved.has(id)) ? 'كمّل' : 'ابدأ'}: {next.title}
            <span aria-hidden="true"> ←</span>
          </Button>
        )}
      </section>
      {notice && <p className="takka-notice" role="status">{notice}</p>}
      {reviewIds.length > 0 && (
        <Button variant="secondary" className="learning-review" onClick={() => startStage(reviewIds)}>
          راجع من زياراتك السابقة
        </Button>
      )}

      {units.map((unit, unitIndex) => (
        <section key={unit.id} className="learning-unit" data-unit={unit.id} aria-labelledby={unit.id + '-heading'}>
          <header>
            <p>{unit.subject} <span aria-hidden="true">·</span> الوحدة {number.format(unitIndex + 1)}</p>
            <h2 id={unit.id + '-heading'}>{unit.title}</h2>
          </header>
          <ol>
            {unit.stages.map((stage, stageIndex) => {
              const done = complete(stage.activities);
              const remaining = stage.activities.filter(id => !solved.has(id));
              const status = done ? 'مكتملة · مراجعة' : next?.id === stage.id ? 'الخطوة التالية' : 'مرحلة متاحة';
              return (
                <li key={stage.id}>
                  <button type="button" className="learning-step" data-next={next?.id === stage.id}
                    data-done={done} onClick={() => startStage(done ? stage.activities : remaining)}>
                    <span className="learning-step-marker" aria-hidden="true">{done ? '✓' : number.format(stageIndex + 1)}</span>
                    <span><strong>{stage.title}</strong><small>{status}</small></span>
                  </button>
                </li>
              );
            })}
          </ol>
        </section>
      ))}
    </div>
  );
}
