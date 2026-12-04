import { useEffect, useRef, useState } from 'react';
import { resolveAsset } from '@content/registry';
import { equalShares, nextShareItem, SHARE_CHALLENGE, SHARE_ITEMS, SHARE_PRACTICE, SHARE_SKILL, SHARE_TRANSFER, type ShareItem } from '@content/orchard-shares';
import { readShareJourney, saveShareJourney, type ShareJourney } from '@data/share-journey';
import { availableFoundationItems } from '@domain/foundations';
import type { Profile } from '@domain/types';
import { useRuntime } from '@runtime/store';
import './orchard.css';

const clips = import.meta.glob<string>('../../assets/orchard/share-*.mp3', {
  eager: true, query: '?url', import: 'default',
});
const fruitImage = resolveAsset('svg/ar/rumman.svg') ?? undefined;
const number = new Intl.NumberFormat('ar-u-nu-arab');
const itemClip: Record<ShareItem, string> = { six: 'first', eight: 'eight', twelve: 'next', nine: 'nine', dates: 'return' };

function Fruit({ dates = false }: { dates?: boolean }) {
  return dates ? <span className="share-date" aria-hidden="true" /> : <img src={fruitImage} alt="" />;
}

export function OrchardSharesScreen({ profile }: { profile: Profile }) {
  const go = useRuntime(s => s.go);
  const evidence = useRuntime(s => s.evidence);
  const record = useRuntime(s => s.recordShareRound);
  const [round, setRound] = useState(() => {
    const checkpoint = readShareJourney(profile.id);
    return evidence.some(entry => entry.id === checkpoint?.id && entry.kind === 'exposed_only') ? null : checkpoint;
  });
  const [notice, setNotice] = useState('');
  const [saving, setSaving] = useState(false);
  const busy = useRef(false);
  const player = useRef<HTMLAudioElement>(null);
  const title = useRef<HTMLHeadingElement>(null);
  const suggested = nextShareItem(evidence);
  const basic = availableFoundationItems(evidence, 'shares/', SHARE_SKILL, SHARE_PRACTICE).find(id => id !== suggested);
  const harder = availableFoundationItems(evidence, 'shares/', SHARE_SKILL, SHARE_CHALLENGE).find(id => id !== suggested);
  const done = Boolean(round && evidence.some(entry => entry.id === round.id));
  const item = round ? SHARE_ITEMS[round.item] : null;
  const dates = round?.item === SHARE_TRANSFER;
  const remaining = round?.placements.filter(place => place === -1).length ?? 0;
  useEffect(() => {
    title.current?.focus();
    const audio = player.current;
    return () => audio?.pause();
  }, []);

  function update(next: ShareJourney) {
    try {
      saveShareJourney(profile.id, next);
      setRound(next);
      setNotice('');
      return true;
    } catch {
      setNotice('تعذّر حفظ مكان الثمار. جرّب مرة ثانية.');
      return false;
    }
  }

  function play(clip: string) {
    const audio = player.current;
    const url = clips[`../../assets/orchard/share-${clip}.mp3`];
    if (!profile.audioEnabled || !audio || !url) return;
    audio.src = url;
    void audio.play().catch((error: DOMException) => {
      if (error.name !== 'AbortError') setNotice('تعذّر تشغيل الصوت. يمكنك متابعة اللعب.');
    });
  }

  function start(next: ShareItem) {
    const now = Date.now();
    if (update({
      id: `shares-${now}-${Math.random().toString(36).slice(2)}`,
      item: next, placements: Array.from({ length: SHARE_ITEMS[next].fruits }, () => -1),
      selected: null, hinted: false, retries: 0, startedAt: now,
    })) play(itemClip[next]);
  }

  function place(basket: number) {
    if (!round || round.selected === null) return;
    update({ ...round, placements: round.placements.map((value, fruit) => fruit === round.selected ? basket : value), selected: null });
  }

  async function deliver(skipped = false) {
    if (busy.current || !round || !item || done || (!skipped && (remaining || round.retries >= 2))) return;
    if (!skipped && !equalShares(round.placements, item.baskets)) {
      if (update({ ...round, retries: round.retries + 1 })) setNotice('لسّه الحصص مختلفة. رجّع حبّة من سلّة وجرّب توزّعها من جديد.');
      return;
    }
    busy.current = true;
    setSaving(true);
    try {
      await record({
        id: round.id, sessionId: round.id, itemId: `shares/${round.item}`, skillId: SHARE_SKILL,
        kind: skipped ? 'exposed_only' : round.hinted || round.retries ? 'with_hint' : 'independent',
        attempts: round.retries + Number(!skipped), durationMs: Math.max(0, Date.now() - round.startedAt),
      });
      if (skipped) go('map');
      else setNotice('');
    } catch {
      setNotice('تعذّر حفظ التسليم. جرّب تسلّم السلال مرة ثانية.');
    } finally {
      busy.current = false;
      setSaving(false);
    }
  }

  const clip = !round ? 'model' : itemClip[round.item];
  return (
    <div className="orchard-page" data-reduced={profile.reducedMotion}>
      <div className="orchard-shell">
        <header className="orchard-head">
          <h1 tabIndex={-1} ref={title}>حصص البستان</h1>
          <button className="orchard-secondary" disabled={saving} onClick={() => go('map')}>نوقف هون ↩</button>
        </header>
        <div className="orchard-landscape" role="img" aria-label="بستان الجزيرة" />
        <article className="orchard-content">
          <audio ref={player} preload="none" />
          {!round && <>
            <h2>شوف كيف نوزّع بالتساوي</h2>
            <div className="share-baskets" aria-label="مثال: حبّة في كل سلّة">
              {[0, 1].map(basket => <div key={basket} className="orchard-basket"><img width="44" height="44" alt="" src={resolveAsset('svg/ar/basket.svg') ?? undefined} /><Fruit /></div>)}
            </div>
            <p>حبّة هون وحبّة هون. هسّا السلّتين فيهن نفس العدد.</p>
          </>}
          {round && item && <>
            <h2>{done ? 'وصلت الحصص!' : item.text}</h2>
            {!done && <p>المس حبّة، وبعدين سلّة. المس حبّة داخل السلّة إذا بدّك ترجعها.</p>}
            {!done && <button className="orchard-secondary"
              disabled={saving} onClick={() => {
                if (update({ ...round, hinted: true })) {
                  play('hint');
                  setNotice('حطّ حبّة في كل سلّة بالدور، وشوف إذا أعدادها قدّ بعض.');
                }
              }}>تلميح</button>}
            {!done && <div className="share-fruits" role="group" aria-label="ثمار للتوزيع">
              {round.placements.map((basket, fruit) => basket === -1 && <button key={fruit} className="share-fruit"
                aria-label={`اختَر الحبّة ${number.format(fruit + 1)}`} aria-pressed={round.selected === fruit}
                disabled={saving} onClick={() => update({ ...round, selected: fruit })}><Fruit dates={dates} /></button>)}
            </div>}
            <div className="share-baskets" data-delivered={done} role="group" aria-label="السلال">
              {Array.from({ length: item.baskets }, (_, basket) => {
                const count = round.placements.filter(place => place === basket).length;
                return <section className="orchard-basket share-basket" key={basket}>
                  <button className="orchard-secondary" aria-label={`ضع في السلّة ${number.format(basket + 1)}`}
                    disabled={done || saving || round.selected === null} onClick={() => place(basket)}>
                    <img width="36" height="36" alt="" src={resolveAsset('svg/ar/basket.svg') ?? undefined} /> سلّة {number.format(basket + 1)}
                  </button>
                  <div className="share-basket-fruits">
                    {round.placements.map((place, fruit) => place === basket && (done
                      ? <Fruit key={fruit} dates={dates} />
                      : <button key={fruit} className="share-fruit" disabled={saving}
                        aria-label={`رجّع الحبّة ${number.format(fruit + 1)} من السلّة ${number.format(basket + 1)}`}
                        onClick={() => update({ ...round, placements: round.placements.map((value, index) => index === fruit ? -1 : value), selected: fruit })}>
                        <Fruit dates={dates} />
                      </button>))}
                  </div>
                  <span aria-label={`عدد الثمار: ${number.format(count)}`}>{number.format(count)}</span>
                </section>;
              })}
            </div>
            {done ? <p role="status">وصلت العربة بحصص متساوية.</p> :
              <button className="orchard-primary" disabled={saving || remaining > 0 || round.retries >= 2} onClick={() => void deliver()}>سلّم السلال</button>}
            {!done && round.retries > 0 && <button className="orchard-secondary" disabled={saving}
              onClick={() => void deliver(true)}>جرّب نشاط ثاني</button>}
          </>}
          {profile.audioEnabled && !done && clips[`../../assets/orchard/share-${clip}.mp3`] &&
            <button className="orchard-secondary" onClick={() => play(clip)}>اسمع مجددًا</button>}
          {(!round || done) && <div className="share-actions">
            {suggested ? <button className="orchard-primary" onClick={() => start(suggested)}>
              {suggested === SHARE_TRANSFER ? 'مثال من زيارة جديدة' : done ? 'طلب جديد' : 'دَوْري'} ←
            </button> : <p>خلصت طلبات الحصص اليوم. اختار مكان ثاني على الجزيرة.</p>}
            {basic && <button className="orchard-secondary" onClick={() => start(basic)}>جرّب تمرين الحصص</button>}
            {harder && <button className="orchard-secondary" onClick={() => start(harder)}>جرّب الأصعب</button>}
          </div>}
          {notice && <p role="status">{notice}</p>}
          <button className="orchard-secondary" disabled={saving} onClick={() => go('orchard')}>ارجع لبريد الجزيرة</button>
        </article>
      </div>
    </div>
  );
}
