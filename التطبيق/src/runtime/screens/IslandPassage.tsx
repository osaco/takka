import { useState } from 'react';
import { resolveAsset } from '@content/registry';

/** A short navigable channel. Each gate has a buoy in clear water and a reef in the other lane. */
export function IslandPassage({ onDock, onLeave, reduced }: { onDock: () => void; onLeave: () => void; reduced: boolean }) {
  const [clear] = useState(() => Array.from({ length: 3 }, () => Math.random() < 0.5 ? 0 : 1));
  const [gate, setGate] = useState(0);
  const [reef, setReef] = useState(false);
  const arrived = gate === clear.length;
  function steer(lane: number) {
    if (lane !== clear[gate]) { setReef(true); return; }
    setReef(false);
    setGate(gate + 1);
  }
  return <section className="passage" data-reduced={reduced} aria-label="قيادة القارب">
    <header><strong>{arrived ? 'وصلنا إلى المرسى!' : 'أبحر بين الصخور'}</strong>
      <button onClick={onLeave}>ارجع للخريطة</button></header>
    <div className="passage-water" dir="ltr">
      {clear.map((safeLane, column) => [0, 1].map(lane =>
        <button key={column + '-' + lane} className="passage-point" disabled={gate !== column}
          data-safe={lane === safeLane} aria-label={lane === safeLane ? 'أبحر نحو العوّامة' : 'صخور في الطريق'}
          style={{ left: (26 + column * 28) + '%', top: (lane === 0 ? 28 : 72) + '%' }}
          onClick={() => steer(lane)}><i aria-hidden="true" /></button>))}
      <img className="passage-vessel" alt="قاربك" src={resolveAsset('svg/ar/boat.svg') ?? undefined}
        style={{ left: (gate ? 26 + (gate - 1) * 28 : 5) + '%', top: (gate ? clear[gate - 1] === 0 ? 28 : 72 : 50) + '%' }} />
    </div>
    <p role="status">{arrived ? 'الحمولة بانتظارك على الرصيف.' : reef ? 'هنا صخور. المس العوّامة المخطّطة حتى يمرّ القارب.' : 'المس العوّامة المخطّطة في الممرّ المفتوح.'}</p>
    {arrived && <button className="harbor-action" onClick={onDock}>افتح طلب المرسى</button>}
  </section>;
}
