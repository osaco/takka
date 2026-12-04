import { useEffect, useState } from 'react';
import { Glyph } from '@runtime/design';
import { ItemVisual } from './ItemVisual';
import type { ListenIdentifyProps } from './types';

const SHAPE_LABELS = { circle: 'دائرة', square: 'مربع', triangle: 'مثلث', star: 'نجمة', dot: 'نقطة', apple: 'تفاحة' };

/**
 * خيارات مصوّرة للأنشطة البصرية. التعليمة تظهر في شاشة الجلسة.
 */
export function ListenIdentify({ activity, activityKey, onAttempt, onDone, reducedMotion }: ListenIdentifyProps) {
  const [picked, setPicked] = useState<string | null>(null);
  const [settled, setSettled] = useState(false);

  useEffect(() => {
    setPicked(null);
    setSettled(false);
  }, [activityKey]);

  return (
    <div>
      {activity.config.pattern && (
        <div className="learning-pattern" role="group" aria-label="النمط من اليمين إلى اليسار">
          {activity.config.pattern.map((glyph, index) => (
            <span key={index} role="img" aria-label={SHAPE_LABELS[glyph]}>
              <Glyph glyph={glyph} size={32} />
            </span>
          ))}
          <span aria-label="مكان الشكل التالي">؟</span>
        </div>
      )}
      <div className="takka-options" role="group" aria-label="الخيارات">
        {activity.config.options.map((option) => {
          const isPicked = picked === option.id;
          const reveal = settled && option.correct;
          return (
            <button
              key={option.id}
              type="button"
              className={`takka-option ${isPicked && !option.correct ? 'is-trying' : ''} ${
                reveal ? 'is-correct takka-celebrate' : ''
              } ${isPicked && !option.correct && !reducedMotion ? 'takka-wiggle' : ''}`}
              aria-label={option.label}
              disabled={settled}
              onClick={() => {
                setPicked(option.id);
                if (option.correct) {
                  setSettled(true);
                  onDone(true, option.id);
                } else {
                  onAttempt(false);
                }
              }}
            >
              <ItemVisual item={option} size={72} />
              {!activity.config.hideOptionLabels && <span className="takka-item-label">{option.label}</span>}
            </button>
          );
        })}
      </div>
    </div>
  );
}
