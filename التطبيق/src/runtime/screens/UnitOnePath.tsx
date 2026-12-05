import { useEffect, useRef } from 'react';
import { Button } from '@runtime/design';
import { PILOT_SIZE, UNIT_ONE, type UnitStage } from '@content/unit-one';
import { stageVersion } from '@content/unit-one-v3';
import { TakkaMascot } from './TakkaMascot';

const number = new Intl.NumberFormat('ar-u-nu-arab');
const groups = Array.from(new Set(UNIT_ONE.stages.map(stage => stage.round)),
  round => UNIT_ONE.stages.filter(stage => stage.round === round));
const symbols = {
  touch: 'M8 13V6a2 2 0 0 1 4 0v5l5-1a3 3 0 0 1 3 3v3a5 5 0 0 1-5 5h-3a5 5 0 0 1-4-2l-3-4a2 2 0 0 1 3-2Z',
  pieces: 'M3 15h18v5H3zM9 9h6v6H9zM6 4h5v5H6z',
  layers: 'M12 3 3 8l9 5 9-5-9-5Zm-9 9 9 5 9-5m-18 4 9 5 9-5',
  search: 'M16 10a6 6 0 1 1-12 0 6 6 0 0 1 12 0Zm-2 4 6 6',
  star: 'm12 3 2.6 5.5 6.1.9-4.4 4.3 1 6.1-5.3-2.9-5.4 2.9 1-6.1-4.4-4.3 6.1-.9Z',
  trail: 'M5 20c8 0 3-8 9-8h3m-3 0v-8l5 2-5 2M5 20h.01',
  review: 'M4 10a8 8 0 0 1 13-5l3 3m0-5v5h-5M20 14a8 8 0 0 1-13 5l-3-3m0 5v-5h5',
  adult: 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8Zm-7 8v-1a5 5 0 0 1 5-5h4a5 5 0 0 1 5 5v1',
  arrow: 'M14 6l-6 6 6 6',
  check: 'M5 12l5 5L20 7',
  lock: 'M7 10V8a5 5 0 0 1 10 0v2m-10 0h10a2 2 0 0 1 2 2v6a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2v-6a2 2 0 0 1 2-2Zm5 4v2',
  math: 'M7 4v10m-5-5h10m3 6h7m-7 4h7',
  arabic: 'M4 9v4a4 4 0 0 0 4 4h8a4 4 0 0 0 4-4V9m-8 12h.01',
  english: 'M3 5.5c3-1 6-.3 9 2 3-2.3 6-3 9-2v13c-3-1-6-.3-9 2-3-2.3-6-3-9-2v-13ZM12 8v12',
  religion: 'M3 11l9-7 9 7M6 10v10h12V10m-8 10v-7h4v7',
  science: 'M10 4h4m-3 0v6l-5 7a2 2 0 0 0 1.6 3h8.8a2 2 0 0 0 1.6-3l-5-7V4m-4 11h6',
};

export function UnitIcon({ name }: { name: keyof typeof symbols }) {
  return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1"
    strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d={symbols[name]} />
  </svg>;
}

function subjectIcon(subject: string) {
  if (subject === 'math' || subject === 'arabic' || subject === 'english' || subject === 'religion' || subject === 'science') {
    return subject;
  }
  return 'trail';
}

interface UnitOnePathProps {
  completed: ReadonlySet<string>;
  next: UnitStage | undefined;
  active: UnitStage | null | undefined;
  resumeLabel: string | null;
  dueCount: number;
  error: string;
  onStage: (stage: UnitStage) => void;
  onLevels: () => void;
  onResume: () => void;
  onReview: () => void;
  onParent: () => void;
}

export function UnitOnePath({
  completed, next, active, resumeLabel, dueCount, error, onStage, onLevels, onResume, onReview, onParent,
}: UnitOnePathProps) {
  const review = useRef<HTMLElement>(null);
  const nextNode = useRef<HTMLButtonElement>(null);
  const nextStop = active ?? next;

  useEffect(() => {
    // Keep the child's current stop in view after returning from a later stage.
    if (nextStop && nextStop.position > 2) nextNode.current?.scrollIntoView({ block: 'center' });
  }, [nextStop]);

  return <div className="unit-app unit-path">
    <header className="coast-top">
      <div className="coast-top-inner">
        <a className="coast-brand" href="#unit-title"><TakkaMascot /><strong>تكّة</strong></a>
        <nav className="coast-nav" aria-label="أقسام تكة">
          <a href="#unit-trail" aria-current="page"><UnitIcon name="trail" /> المسار</a>
          <button type="button" onClick={() => {
            review.current?.scrollIntoView({ block: 'center' });
            review.current?.focus({ preventScroll: true });
          }}><UnitIcon name="review" /> أراجع{dueCount > 0 && <span className="coast-nav-count">{number.format(dueCount)}</span>}</button>
          <button type="button" onClick={onParent}><UnitIcon name="adult" /> للكبار</button>
        </nav>
      </div>
    </header>
    <div className="coast-layout">
      <div className="coast-learning">
        <section className="coast-course" aria-labelledby="unit-title">
          <div>
            <p className="coast-eyebrow">الوحدة الأولى</p>
            <h1 id="unit-title">{UNIT_ONE.title}</h1>
            <p className="coast-course-progress">{number.format(completed.size)} من {number.format(PILOT_SIZE)} مراحل مكتملة</p>
            <progress className="coast-course-meter" aria-label="تقدّم الوحدة الأولى" value={completed.size} max={PILOT_SIZE} />
          </div>
          <div className="coast-course-mascot"><TakkaMascot /></div>
          <svg className="coast-course-compass" viewBox="0 0 124 124" fill="none" aria-hidden="true">
            <circle cx="62" cy="62" r="44" stroke="currentColor" opacity=".5" />
            <circle cx="62" cy="62" r="53" stroke="currentColor" strokeDasharray="2 7" />
            <path d="m62 24 8 29 29 9-29 9-8 29-9-29-29-9 29-9 9-29Z" fill="var(--gold)" />
            <path d="m62 24 8 29-8 9-9-9 9-29Zm0 38 37 0-29 9-8 29V62Z" fill="var(--coast-on-color)" opacity=".24" />
            <circle cx="62" cy="62" r="4" fill="var(--coast-glass)" />
          </svg>
        </section>
        {resumeLabel && <Button className="coast-resume" aria-label={`كمّل الجولة الحالية، ${resumeLabel}`}
          onClick={onResume}>كمّل {resumeLabel}</Button>}
        {error && <p role="alert" className="unit-error">{error}</p>}
        <section id="unit-trail" aria-label="مراحل الوحدة الأولى">
          {groups.map((group, index) => (
            <details key={group[0]?.round} className="coast-round" open={index < 2}>
              <summary>
                <span className="coast-round-title"><strong>{group[0]?.roundTitle}</strong>
                  <span>{index < 2 ? group[0]?.bridge : 'قيد تجهيز الأنشطة'}</span></span>
                <UnitIcon name="arrow" />
              </summary>
              <div className="coast-steps">
                <svg className="coast-route" viewBox="0 0 300 580" preserveAspectRatio="none" aria-hidden="true">
                  <path d="M150 40 C150 90 207 103 207 156 S150 219 150 272 S93 329 93 388 S150 452 150 504" />
                </svg>
                <ol className="coast-trail" role="list">{group.map(chosen => {
                  const done = completed.has(chosen.stageId);
                  const current = chosen.stageId === nextStop?.stageId;
                  const available = (done || current) && (!resumeLabel || chosen.stageId === active?.stageId);
                  const state = available && current ? 'ready' : done ? 'done' : 'locked';
                  const action = state === 'ready' ? active ? 'كمّل' : 'ابدأ' : done ? 'أعد' : 'مقفلة';
                  const companion = chosen.position === 2 ? 'mawja' : chosen.position === 8 ? 'filfil' : null;
                  return <li key={chosen.stageId} className="coast-stop" data-state={state} data-subject={chosen.subject}>
                    <button type="button" className="coast-node" ref={current ? nextNode : null} disabled={!available}
                      aria-current={state === 'ready' ? 'step' : undefined} aria-label={`${action} ${chosen.title}`}
                      aria-description={chosen.label} onClick={() => onStage(chosen)}>
                      <UnitIcon name={state === 'done' ? 'check' : subjectIcon(chosen.subject)} />
                      {state === 'locked' && <span className="coast-node-lock"><UnitIcon name="lock" /></span>}
                      {state === 'ready' && <span className="coast-stop-action" aria-hidden="true">{action}</span>}
                    </button>
                    <span className="coast-stop-name">{chosen.title}</span>
                    {available && !resumeLabel && stageVersion(chosen.stageId) === 'v3' &&
                      <button className="coast-level-shortcut" type="button" aria-label="مستويات العدّ" onClick={onLevels}>
                        <UnitIcon name="layers" /> مستويات
                      </button>}
                    {companion && <div className="coast-stop-companion">
                      <TakkaMascot character={companion} named />
                    </div>}
                  </li>;
                })}</ol>
              </div>
            </details>
          ))}
        </section>
      </div>
      <aside className="coast-sidebar">
        <section className="coast-guide" aria-labelledby="unit-guide">
          <div className="coast-guide-art"><TakkaMascot /></div>
          <div className="coast-guide-copy">
            <h2 id="unit-guide">موجة</h2>
            <p>{completed.size === PILOT_SIZE
              ? 'كمّلت أول جولتين! فيك ترجع للتمارين وتجرّبها من جديد.'
              : 'المس الدائرة المضيئة ونكمّل سوا!'}</p>
          </div>
        </section>
        <section className="coast-practice" data-due={dueCount > 0} id="unit-review" ref={review} tabIndex={-1} aria-labelledby="unit-review-title">
          <div className="coast-practice-heading"><UnitIcon name="review" /><h2 id="unit-review-title">مراجعتي</h2></div>
          <p>{dueCount ? `${number.format(dueCount)} تمارين جاهزة من زيارات سابقة` : 'ما في مراجعة مستحقة اليوم.'}</p>
          {dueCount > 0 && <Button variant="secondary" disabled={Boolean(resumeLabel)} onClick={onReview}>ابدأ المراجعة</Button>}
          {dueCount > 0 && resumeLabel && <p>كمّل الجولة الحالية حتى تبدأ المراجعة.</p>}
        </section>
      </aside>
    </div>
  </div>;
}
