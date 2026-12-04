import { useEffect, useRef, useState } from 'react';
import {
  lighthouseAvailable, LIGHTHOUSE_JOURNEYS, readOrchardOrder, updateLighthouseLens,
} from '@data/orchard-order';
import { Button } from '@runtime/design';
import { useRuntime } from '@runtime/store';
import './lighthouse.css';
import { resolveAsset } from '@content/registry';

const shapes = {
  circle: { symbol: '●', label: 'دائرة' },
  square: { symbol: '■', label: 'مربّع' },
  triangle: { symbol: '▲', label: 'مثلّث' },
};
type Shape = keyof typeof shapes;
const rounds: { pattern: Shape[]; next: Shape }[] = [
  { pattern: ['circle', 'square', 'circle', 'square'], next: 'circle' },
  { pattern: ['triangle', 'circle', 'triangle', 'circle'], next: 'triangle' },
];
const lightShapes: Shape[] = ['square', 'triangle', 'circle'];
type Mode = 'diary' | 'challenge' | 'win' | 'light';

function ShapeChoices({ onChoose }: { onChoose: (shape: Shape) => void }) {
  return <div className="lighthouse-choices" role="group" aria-label="اختَر شكل الإشارة">
    {lightShapes.map(shape => (
      <button key={shape} onClick={() => onChoose(shape)} aria-label={shapes[shape].label}>
        <span aria-hidden="true">{shapes[shape].symbol}</span>
      </button>
    ))}
  </div>;
}

export function LighthouseScreen({ profileId }: { profileId: string }) {
  const go = useRuntime(state => state.go);
  const reducedMotion = useRuntime(state => state.profile?.reducedMotion ?? false);
  const [order, setOrder] = useState(() => readOrchardOrder(profileId));
  const [mode, setMode] = useState<Mode>('diary');
  const [round, setRound] = useState(0);
  const [hint, setHint] = useState(false);
  const [error, setError] = useState(false);
  const [lightRound, setLightRound] = useState(0);
  const [projection, setProjection] = useState<Shape | null>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => { heading.current?.focus(); }, [mode]);

  const pattern = rounds[round];
  const lightTarget = lightShapes[lightRound];
  const lit = mode === 'light' && projection !== null;
  const matched = projection === lightTarget;
  const title = mode === 'diary' ? 'دفتر الرّحلات' : mode === 'light' ? 'لعبة الضّوء' : 'ليلة المنارة';

  function startChallenge() {
    setRound(0);
    setHint(false);
    setError(false);
    setMode('challenge');
  }

  function openLightGame() {
    setProjection(null);
    setMode('light');
  }

  function saveLens(action: 'win' | 'mount') {
    try {
      const next = updateLighthouseLens(profileId, action);
      setOrder(next);
      setError(false);
      if (action === 'win' && next.lens !== 'none') setMode('win');
      if (action === 'mount' && next.lens === 'mounted') openLightGame();
    } catch {
      setError(true);
    }
  }

  function chooseSignal(shape: Shape) {
    if (shape !== pattern.next) {
      setHint(true);
      return;
    }
    setHint(false);
    if (round === rounds.length - 1) saveLens('win');
    else setRound(round + 1);
  }

  return (
    <div className="orchard-page lighthouse-page" data-reduced={reducedMotion}>
      <div className="orchard-shell">
        <header className="orchard-head">
          <h1 ref={heading} tabIndex={-1}>{title}</h1>
          <button className="orchard-secondary" onClick={() => go('map')}>نوقف هون <span aria-hidden="true">↩</span></button>
        </header>
        <div className="lighthouse-world" data-boat={mode === 'win' ? 2 : round}>
          {mode === 'challenge' || mode === 'win' ? <img className="lighthouse-boat" width="54" height="54" src={resolveAsset('svg/ar/boat.svg') ?? undefined} alt="" /> : null}
          {lit && <span className="lighthouse-beam" aria-hidden="true"><span>{shapes[projection].symbol}</span></span>}
        </div>
        <article className="orchard-content lighthouse-content">
          {mode === 'diary' && <>
            <h2>أختام رحلاتي</h2>
            {order.journeyDays.length > 0 ? (
              <ul className="lighthouse-stamps">
                {[...order.journeyDays].sort().reverse().map(day => <li key={day}>
                  <span aria-hidden="true">✓</span><time dateTime={day} dir="ltr">{day}</time>
                </li>)}
              </ul>
            ) : <p>سلّم طلبًا من بريد الجزيرة لتحصل على أوّل ختم.</p>}
            {lighthouseAvailable(order) ? (
              <>
                {order.lens === 'none' && <p>ليلة المنارة بانتظارك. كمّل الإشارات عشان توصل القارب وتكسب عدسة النّجوم.</p>}
                {order.lens === 'earned' && <Button onClick={() => saveLens('mount')}>ركّب عدسة النّجوم</Button>}
                {order.lens === 'mounted' && <Button onClick={openLightGame}>العب بالضّوء</Button>}
                <Button variant={order.lens === 'none' ? 'primary' : 'secondary'} onClick={startChallenge}>
                  {order.lens === 'none' ? 'ابدأ ليلة المنارة' : 'أعِد تحدّي المنارة'}
                </Button>
              </>
            ) : <>
              <p>تفتح ليلة المنارة بعد {LIGHTHOUSE_JOURNEYS.toLocaleString('ar')} من أختام الرّحلات.</p>
              <Button onClick={() => go('orchard')}>افتح بريد الجزيرة</Button>
            </>}
          </>}
          {mode === 'challenge' && <>
            <h2>شو الإشارة الجايّة؟</h2>
            <ol className="lighthouse-pattern" aria-label="إشارات القارب بالترتيب">
              {pattern.pattern.map((shape, index) => <li key={index} aria-label={shapes[shape].label}>{shapes[shape].symbol}</li>)}
              <li aria-label="الإشارة الناقصة">؟</li>
            </ol>
            <p role="status">{hint ? 'شوف أوّل شكلين. بيتكرّروا بنفس التّرتيب. جرّب مرّة ثانية.' : 'كمّل النّمط حتى يتحرّك القارب.'}</p>
            <ShapeChoices onChoose={chooseSignal} />
          </>}
          {mode === 'win' && <>
            <h2>وصل القارب إلى المرسى!</h2>
            {order.lens === 'earned' ? (
              <><p>كسبت عدسة النّجوم. ركّبها في المنارة لتلعب بالضّوء.</p>
                <Button onClick={() => saveLens('mount')}>ركّب عدسة النّجوم</Button></>
            ) : (
              <><p>عدسة النّجوم مُركّبة. ضوّي المنارة مرّة ثانية.</p>
                <Button onClick={openLightGame}>العب بالضّوء</Button></>
            )}
            <Button variant="secondary" onClick={() => setMode('diary')}>ارجع للدّفتر</Button>
          </>}
          {mode === 'light' && <>
            <h2>ضوّي بنفس الشّكل <span aria-label={shapes[lightTarget].label}>{shapes[lightTarget].symbol}</span></h2>
            <ShapeChoices onChoose={setProjection} />
            <p role="status">{matched ? 'لمع الشّكل فوق البحر!' : projection ? 'جرّب ضوءًا يشبه الشّكل المطلوب.' : 'المس شكلًا لتوجّه الضّوء.'}</p>
            <Button disabled={!matched} onClick={() => {
              setProjection(null);
              setLightRound((lightRound + 1) % lightShapes.length);
            }}>شكل جديد</Button>
            <Button variant="secondary" onClick={() => setMode('diary')}>ارجع للدّفتر</Button>
          </>}
          {error && <p role="alert">تعذّر حفظ العدسة. جرّب مرة ثانية.</p>}
        </article>
      </div>
    </div>
  );
}
