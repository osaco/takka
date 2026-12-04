import { useEffect, useMemo, useRef, useState } from 'react';
import { readJourney } from '@data/harbor-journey';
import { lighthouseAvailable, readOrchardOrder } from '@data/orchard-order';
import { readShareJourney } from '@data/share-journey';
import { Button, Card } from '@runtime/design';
import { HqUpgradePanel } from '@runtime/HqUpgradePanel';
import { WorldStage } from '@runtime/world';
import { buildStageView } from '@runtime/world/stage-view';
import { buildingCenter, computeGridMetrics } from '@runtime/world/grid-layout';
import { islandViewFor } from '@runtime/world/islands';
import { useRuntime } from '@runtime/store';
import { SUBJECT_LABELS } from '@domain/types';
import { HARBOR_CARGO, HARBOR_LISTEN_SKILL, HARBOR_PRACTICE, HARBOR_CHALLENGE } from '@content/harbor-questions';
import { nextShareItem } from '@content/orchard-shares';
import { nextFoundationItem } from '@domain/foundations';
import './island-map.css';
import { IslandPassage } from './IslandPassage';
import { resolveAsset } from '@content/registry';


const MOOD_TEXT: Record<'sleeping' | 'awakening' | 'blooming', string> = {
  sleeping: 'نائمة — لم نصل إليها بعد',
  awakening: 'تستيقظ — بدأنا الخطوة',
  blooming: 'مزدهرة — أتقنّا خطواتها',
};

/**
 * خريطة العالم: Canvas للفنّ، وأزرار DOM كبيرة لكل جزيرة.
 * كل نص عربي في DOM فوق الـCanvas، واللمس 56dp على الأقل.
 */
export function MapScreen() {
  const index = useRuntime((s) => s.index);
  const mastery = useRuntime((s) => s.mastery);
  const profile = useRuntime((s) => s.profile);
  const evidence = useRuntime((s) => s.evidence);
  const notice = useRuntime((s) => s.notice);
  const dismissNotice = useRuntime((s) => s.dismissNotice);
  const openIsland = useRuntime((s) => s.openIsland);
  const startSession = useRuntime((s) => s.startSession);
  const go = useRuntime((s) => s.go);
  const [offlineReady, setOfflineReady] = useState(false);
  useEffect(() => {
    if (!import.meta.env.PROD || !('serviceWorker' in navigator)) return;
    const worker = navigator.serviceWorker;
    const check = () => setOfflineReady(worker.controller?.scriptURL === new URL(import.meta.env.BASE_URL + 'sw.js', location.origin).href);
    check();
    worker.addEventListener('controllerchange', check);
    return () => worker.removeEventListener('controllerchange', check);
  }, []);
  const resumeHarbor = useMemo(() => profile && readJourney(profile.id)?.step === 'choose', [profile]);
  const shareJourney = useMemo(() => profile && readShareJourney(profile.id), [profile]);
  const resumeShares = shareJourney && !evidence.some(entry => entry.id === shareJourney.id);
  const lastPractice = evidence.filter(entry => /^(harbor|shares)\//.test(entry.itemId))
    .reduce<(typeof evidence)[number] | undefined>((last, entry) =>
      !last || entry.at >= last.at ? entry : last, undefined);
  const harborReady = Boolean(nextFoundationItem(evidence, 'harbor/', HARBOR_LISTEN_SKILL, HARBOR_PRACTICE, HARBOR_CHALLENGE, 'sand'));
  const sharesReady = Boolean(nextShareItem(evidence));
  const today = resumeHarbor ? 'harbor' : resumeShares ? 'shares'
    : sharesReady && (!harborReady || lastPractice?.itemId.startsWith('harbor/')) ? 'shares'
    : harborReady ? 'harbor' : null;
  const enterHarbor = () => go('harbor');

  const views = useMemo(
    () =>
      index.islandLayout.map((slot) => {
        const skillIds = index.skills.filter((s) => s.islandId === slot.id).map((s) => s.id);
        return {
          slot,
          view: islandViewFor(slot.id, slot.title, slot.gx, slot.gy, skillIds, mastery),
        };
      }),
    [index, mastery],
  );

  const island = useRuntime((s) => s.island);
  const economy = useRuntime((s) => s.economy);
  const placement = useRuntime((s) => s.placement);
  const upgradeHq = useRuntime((s) => s.upgradeHq);
  const [hint, setHint] = useState<{ name: string; text: string } | null>(null);
  const [panelOpen, setPanelOpen] = useState(false);
  const [sailing, setSailing] = useState(false);
  const [burst, setBurst] = useState(false);
  const burstTimer = useRef<number | null>(null);

  useEffect(
    () => () => {
      if (burstTimer.current !== null) window.clearTimeout(burstTimer.current);
    },
    [],
  );

  const stage = useMemo(
    () => buildStageView(island.hqLevel, placement),
    [island.hqLevel, placement],
  );

  const burstPoint = useMemo(() => {
    const hq = stage.buildings.find((building) => building.id === 'hq');
    if (!hq) return null;

    const metrics = computeGridMetrics(640, 420);
    const center = buildingCenter({ id: hq.id, x: hq.x, y: hq.y }, metrics);
    return {
      left: `${(center.x / 640) * 100}%`,
      top: `${(center.y / 420) * 100}%`,
    };
  }, [stage]);

  const celebrateUpgrade = (): void => {
    setBurst(true);
    if (burstTimer.current !== null) window.clearTimeout(burstTimer.current);
    burstTimer.current = window.setTimeout(() => setBurst(false), 700);
  };

  const delivery = profile?.harborDelivery;
  const orchardOrder = profile && readOrchardOrder(profile.id);

  return (
    <div className="takka-screen takka-island-home">
      <header className="takka-map-head">
        <div>
          <h1 className="takka-title">أهلاً {profile?.nickname ?? 'صديقي'}</h1>
          <p className="takka-instruction">
            {resumeHarbor ? 'قاربك بانتظارك عند المرسى.' : 'اختَر مكانًا على جزيرتك.'}
          </p>
        </div>
        <Button variant="secondary" className="takka-parent-btn" onClick={() => go('parent')}>
          للكبار
        </Button>
      </header>

      {offlineReady && <p className="takka-meta" role="status">جاهزة للعب دون إنترنت</p>}
      {notice ? (
        <div className="takka-notice" role="status">
          <span>{notice}</span>
          <button type="button" className="takka-notice-x" onClick={dismissNotice} aria-label="إخفاء">
            ×
          </button>
        </div>
      ) : null}

      {hint ? (
        <div className="takka-notice" role="status">
          <span>
            {hint.name} — {hint.text}
          </span>
          <button type="button" className="takka-notice-x" onClick={() => setHint(null)} aria-label="إخفاء">
            ×
          </button>
        </div>
      ) : null}

      <section className="island-home-card" aria-label="خريطة الجزيرة التفاعلية">
        <div className="island-home-scene" data-lens={orchardOrder?.lens}>
          {sailing ? <IslandPassage reduced={Boolean(profile?.reducedMotion)} onDock={enterHarbor} onLeave={() => setSailing(false)} /> : <>
          <span className="island-home-glow" aria-hidden="true" />
          <button className="island-vessel" onClick={() => setSailing(true)}>
            <img src={resolveAsset('svg/ar/boat.svg') ?? undefined} alt="" />قُد القارب
          </button>
          <button className="island-marker island-marker--harbor" onClick={enterHarbor} aria-label="ادخل المرسى">
            <span aria-hidden="true"><img src={resolveAsset('svg/ar/box.svg') ?? undefined} alt="" /></span><strong>المرسى</strong>
            <small>{delivery ? 'الحمولة وصلت' : 'قارب الرّاء'}</small>
          </button>
          {orchardOrder && <>
            <button className="island-marker island-marker--orchard" onClick={() => go('orchard')}>
              <span aria-hidden="true"><img src={resolveAsset(orchardOrder.marketOpen ? 'svg/ar/cup.svg' : 'svg/ar/rumman.svg') ?? undefined} alt="" /></span><strong>البستان</strong>
              <small>{orchardOrder.marketOpen ? 'السّوق مفتوح' : 'بريد الجزيرة'}</small>
            </button>
            <button className="island-marker island-marker--lighthouse" onClick={() => go('lighthouse')}>
              <span aria-hidden="true">{lighthouseAvailable(orchardOrder) ? '✦' : '▤'}</span><strong>المنارة</strong>
              <small>{orchardOrder.lens === 'mounted' ? 'لعبة الضّوء'
                : lighthouseAvailable(orchardOrder) ? 'ليلة المنارة' : 'دفتر الرّحلات'}</small>
            </button>
          </>}
          </>}
        </div>
        <button className="harbor-today" disabled={!today} onClick={() => { if (today) go(today); }}>
          <span><small>{resumeHarbor || resumeShares ? 'كمّل رحلتك' : 'تكّة اليوم'}</small>
            <strong>{today === 'shares' ? 'حصص البستان' : today === 'harbor' ? 'قارِبُ الرّاء' : 'خلصت مراجعات اليوم'}</strong></span>
          <span aria-hidden="true">←</span>
        </button>
      </section>

      {delivery && <p className="takka-delivery">{HARBOR_CARGO[delivery.cargo]?.label ?? 'الحمولة'} عند {delivery.place === 'basket' ? 'سلّة الرصيف' : 'صندوق الرصيف'}.</p>}
      <details className="takka-explore">
        <summary>استكشف مباني الجزيرة</summary>
      <div className="takka-stage-wrap">
        <WorldStage
          buildings={stage.buildings}
          reducedMotion={profile?.reducedMotion || undefined}
          onPick={(id) => {
            if (id === 'hq') setPanelOpen(true);
          }}
          onExplain={(id) => {
            const building = stage.buildings.find((entry) => entry.id === id);
            if (building) setHint({ name: building.nameAr, text: building.unlockHint });
          }}
        />
        {burst && burstPoint ? (
          <span className="takka-upgrade-burst" style={burstPoint} aria-hidden="true" />
        ) : null}
      </div>

      <Card className="takka-hq-card">
        <div>
          <h2 className="takka-section">برج تكّة</h2>
          <p className="takka-meta">المستوى {island.hqLevel} من 3 — من هنا تكبر الجزيرة.</p>
        </div>
        <Button onClick={() => setPanelOpen(true)}>افتح البرج</Button>
      </Card>

      <div className="takka-island-list" role="list">
        {views.map(({ slot, view }) => (
          <Card key={slot.id} className="takka-island-card">
            <div className="takka-island-card-head">
              <h2 className="takka-section">{slot.title}</h2>
              <span className="takka-subject-tag">{SUBJECT_LABELS[slot.subject]}</span>
            </div>
            <p className="takka-instruction">{MOOD_TEXT[view.mood]}</p>
            <p className="takka-meta">
              {view.mastered} من {view.total} مهارة · {index.activities.filter((a) => a.islandId === slot.id).length} نشاط
            </p>
            <div className="takka-row">
              <Button onClick={() => openIsland(slot.id)}>ادخل الجزيرة</Button>
              <Button
                variant="secondary"
                onClick={() => {
                  openIsland(slot.id);
                  void startSession({ warmOnly: true });
                }}
              >
                مراجعة هادئة
              </Button>
            </div>
          </Card>
        ))}
      </div>

      </details>

      {panelOpen ? (
        <HqUpgradePanel
          island={island}
          economy={economy}
          onClose={() => setPanelOpen(false)}
          onUpgraded={celebrateUpgrade}
          onUpgrade={upgradeHq}
        />
      ) : null}
    </div>
  );
}
