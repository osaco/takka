import { useEffect, useRef, type ReactNode } from 'react';
import { Button } from '@runtime/design';
import { TakkaMascot } from './TakkaMascot';
import { UnitIcon } from './UnitOnePath';
import './round-feedback.css';

export function vibrateAnswer(correct: boolean, reducedMotion: boolean) {
  if (!reducedMotion && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    navigator.vibrate?.(correct ? 14 : [18, 26, 18]);
  }
}

export function RoundFeedback({ correct, title, children }: {
  correct: boolean; title: string; children?: ReactNode;
}) {
  const feedback = useRef<HTMLDivElement>(null);
  useEffect(() => { feedback.current?.focus(); }, []);
  return <div className="unit-feedback round-feedback" data-success={correct} role="status" tabIndex={-1} ref={feedback}>
    <span className="unit-feedback-mark"><UnitIcon name={correct ? 'check' : 'review'} /></span>
    <div><strong>{title}</strong>{children}</div>
  </div>;
}

export function RoundFinish({ title, correct, total, character, children }: {
  title: string; correct: number; total: number; character?: 'mawja' | 'filfil'; children: ReactNode;
}) {
  const heading = useRef<HTMLHeadingElement>(null);
  const format = new Intl.NumberFormat('ar-u-nu-arab');
  useEffect(() => { heading.current?.focus(); }, []);
  return <div className="takka-screen unit-app unit-summary round-finish">
    <div className="unit-summary-celebration"><TakkaMascot character={character} named />
      <span className="unit-summary-mark"><UnitIcon name="check" /></span>
    </div>
    <h1 ref={heading} tabIndex={-1}>{title}</h1>
    <p className="round-score">{format.format(correct)} من {format.format(total)} إجابات صحيحة</p>
    <div className="round-finish-actions">{children}</div>
  </div>;
}

export function RoundContinue({ last, onClick, disabled }: { last: boolean; onClick: () => void; disabled?: boolean }) {
  return <Button disabled={disabled} onClick={onClick}>{last ? 'إنهاء الجولة' : 'متابعة'}</Button>;
}
