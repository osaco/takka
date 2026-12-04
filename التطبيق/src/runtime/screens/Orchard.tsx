import { useEffect, useRef, useState } from 'react';
import { resolveAsset } from '@content/registry';
import { changeOrchardOrder, readOrchardOrder, type OrchardAction } from '@data/orchard-order';
import { useRuntime } from '@runtime/store';
import './orchard.css';

const fruitImage = resolveAsset('svg/ar/rumman.svg') ?? undefined;
const clips = import.meta.glob<string>('../../assets/orchard/order-*.mp3', {
  eager: true, query: '?url', import: 'default',
});
const fruits = [0, 1, 2, 3, 4, 5];

/** Talk about quantities, with a visible object for each one. */
function FruitRow({ count }: { count: number }) {
  return <span className="orchard-fruit-row" aria-hidden="true">
    {fruits.slice(0, count).map(fruit => <img key={fruit} src={fruitImage} alt="" />)}
  </span>;
}

export function OrchardScreen({ profileId, audioEnabled }: { profileId: string; audioEnabled: boolean }) {
  const go = useRuntime(s => s.go);
  const [order, setOrder] = useState(() => readOrchardOrder(profileId));
  const [error, setError] = useState(false);
  const [audioError, setAudioError] = useState(false);
  const [market, setMarket] = useState(false);
  const player = useRef<HTMLAudioElement>(null);
  const count = order.picked.length;
  const clip = clips[`../../assets/orchard/order-${order.quantity}.mp3`];
  const titleRef = useRef<HTMLHeadingElement>(null);
  const atRummanTrees = !market && order.step === 'orchard';
  const atPier = !market && order.step === 'delivery';
  const heading = market ? 'سوق العصير' : atRummanTrees ? 'بستان الرّمان' : atPier ? 'رصيف المرسى' : 'بريد الجزيرة';

  useEffect(() => { titleRef.current?.focus(); }, [heading]);

  function apply(action: OrchardAction) {
    try {
      setOrder(changeOrchardOrder(profileId, order.day, action));
      setError(false);
    } catch {
      setError(true);
    }
  }

  function openMarket() {
    player.current?.pause();
    setMarket(true);
  }

  function replay() {
    const audio = player.current;
    if (!audio) return;
    setAudioError(false);
    audio.currentTime = 0;
    void audio.play().catch(() => setAudioError(true));
  }

  return (
    <div className="orchard-page">
      <div className="orchard-shell">
        <header className="orchard-head">
          <h1 ref={titleRef} tabIndex={-1}>{heading}</h1>
          <button className="orchard-secondary" onClick={() => go('map')}>نوقف هون <span aria-hidden="true">↩</span></button>
        </header>
        <div className="orchard-landscape" data-location={atPier ? 'pier' : 'orchard'}
          role="img" aria-label={atPier ? 'رصيف المرسى' : 'أشجار الرمان في بستان الجزيرة'} />
        <article className="orchard-content">
          {market ? (
            <JuiceMarket onBack={() => setMarket(false)} />
          ) : (
            <>
              {order.step !== 'complete' && <>
                <div className="orchard-request">
                  <div><h2>بدنا {new Intl.NumberFormat('ar').format(order.quantity)} رُمّانات</h2><FruitRow count={order.quantity} /></div>
                  {audioEnabled && clip && <>
                    <audio ref={player} src={clip} preload="none" />
                    <button className="orchard-secondary" onClick={replay}>اسمع الطلب</button>
                  </>}
                </div>
                {audioError && <p role="status">تعذّر تشغيل الصوت. شوف صور الرمان في الطلب.</p>}
              </>}
              {order.step === 'mail' && <>
                <p>عُدّ الرّمان في البستان، وبعدين وصّل السّلّة للمرسى.</p>
                <button className="orchard-primary" onClick={() => apply({ type: 'open' })}>إلى البستان <span aria-hidden="true">←</span></button>
              </>}
              {atRummanTrees && <>
                <h3>المس كلّ رُمّانة لتحطّها في السّلّة</h3>
                <div className="orchard-grid" aria-label="رمان البستان" role="group">
                  {fruits.map(fruit => (
                    <button key={fruit} className="orchard-fruit" aria-label={`الرمانة ${fruit + 1}`}
                      aria-pressed={order.picked.includes(fruit)} onClick={() => apply({ type: 'pick', fruit })}>
                      <img src={fruitImage} alt="" />
                      {order.picked.includes(fruit) && <span aria-hidden="true">✓</span>}
                    </button>
                  ))}
                </div>
                <div className="orchard-basket" role="status" aria-atomic="true">
                  <strong>في السّلّة {new Intl.NumberFormat('ar').format(count)}</strong>
                  <FruitRow count={count} />
                </div>
                <p>{count > order.quantity ? 'السّلّة فيها زيادة. المس رُمّانة محدّدة لترجّعها.' : 'قارن رُمّان السّلّة بالرّمان في الطّلب.'}</p>
                <button className="orchard-primary" disabled={count !== order.quantity}
                  onClick={() => apply({ type: 'pack' })}>خذ السّلّة إلى المرسى <span aria-hidden="true">←</span></button>
              </>}
              {atPier && <>
                <div className="orchard-basket"><strong>سلّة التّسليم</strong><FruitRow count={count} /></div>
                <p>وصلت بالسّلّة للمرسى. سلّم الرّمان عشان يجهّزوا العصير.</p>
                <button className="orchard-primary" onClick={() => apply({ type: 'deliver' })}>سلّم الرّمان</button>
              </>}
              {order.step === 'complete' && <><h2>وصل الرّمان!</h2><p>سوق العصير مفتوح. تعال نجهّز كاسات للضيوف.</p></>}
              {order.marketOpen && <button className={order.step === 'complete' ? 'orchard-primary' : 'orchard-secondary'}
                onClick={openMarket}>العب في سوق العصير</button>}
              {order.step === 'complete' && <button className="orchard-secondary" onClick={() => go('lighthouse')}>شوف ختم الرحلة</button>}
              <button className="orchard-secondary" onClick={() => go('shares')}>قسّم الثّمار بالتساوي</button>
              {error && <p role="alert">تعذّر حفظ الطّلب. جرّب مرة ثانية.</p>}
            </>
          )}
        </article>
      </div>
    </div>
  );
}

function JuiceMarket({ onBack }: { onBack: () => void }) {
  const [requested, setRequested] = useState(2);
  const [poured, setPoured] = useState(0);
  const [served, setServed] = useState(false);
  return (
    <div className="orchard-market">
      <h2>{served ? 'صِحّة وعافية!' : `جهّز ${new Intl.NumberFormat('ar').format(requested)} كاسات عصير`}</h2>
      <div className="orchard-cups" aria-label={`كاسات العصير: ${poured} من ${requested}`} role="status">
        {fruits.slice(0, requested).map(cup => <span aria-hidden="true" key={cup} data-full={cup < poured}>
          <img width="46" height="46" alt="" style={{ opacity: cup < poured ? 1 : .25 }} src={resolveAsset('svg/ar/cup.svg') ?? undefined} /></span>)}
      </div>
      {served ? <button className="orchard-primary" onClick={() => {
        setRequested(requested === 2 ? 3 : 2);
        setPoured(0);
        setServed(false);
      }}>ضيف جديد</button> : <>
        <button className="orchard-primary" disabled={poured >= requested}
          onClick={() => setPoured(value => Math.min(value + 1, requested))}>صبّ كاسة</button>
        <button className="orchard-secondary" disabled={poured !== requested} onClick={() => setServed(true)}>قدّم العصير</button>
      </>}
      <button className="orchard-secondary" onClick={onBack}>ارجع لبريد الجزيرة</button>
    </div>
  );
}
