import { useEffect, useRef, useState } from 'react';
import { resolveAsset } from '@content/registry';
import { HARBOR_CARGO, HARBOR_QUESTIONS, HARBOR_PRACTICE, HARBOR_CHALLENGE, HARBOR_LISTEN_SKILL, POMEGRANATE, type HarborCargo } from '@content/harbor-questions';
import { availableFoundationItems, nextFoundationItem } from '@domain/foundations';
import { useRuntime } from '@runtime/store';
import { readJourney, saveJourney } from '@data/harbor-journey';
import './harbor.css';

type Step = 'model' | 'choose' | 'arrived';
const clips = import.meta.glob<string>('../../assets/harbor/voice/*.mp3', { eager: true, query: '?url', import: 'default' });
const clip = (id: string) => clips[`../../assets/harbor/voice/${id}.mp3`];

function CargoImage({ cargo }: { cargo: HarborCargo }) {
  return <img src={resolveAsset(cargo.image) ?? undefined} alt="" />;
}

/** Separate sail and deck layers let the child see the consequence of loading the boat. */
function Boat({ cargo, second }: { cargo: HarborCargo | null; second?: HarborCargo }) {
  return (
    <svg viewBox="0 0 190 145" aria-hidden="true" className="harbor-boat-art">
      <ellipse cx="94" cy="132" rx="76" ry="7" fill="#126e82" opacity=".35" />
      <path d="M93 107V11" stroke="#57392b" strokeWidth="6" strokeLinecap="round" />
      <path d="M96 12l27 6-27 9" fill="#ffbc51" stroke="#995c29" strokeWidth="2" />
      <g className="harbor-sail">
        <path d="M88 24Q61 58 30 83Q58 78 88 90Z" fill="#fff2cb" stroke="#aa7951" strokeWidth="2.4" />
        <path d="M99 26Q145 51 154 83Q128 78 99 92Z" fill="#8863df" stroke="#513993" strokeWidth="2.4" />
        <path d="M107 37Q129 57 138 74Q121 72 108 78Z" fill="#ac93f3" />
      </g>
      <path d="M14 96Q85 112 176 93L159 117Q92 143 36 120Z" fill="#a75638" stroke="#593728" strokeWidth="4" />
      <path d="M14 96Q89 111 176 93L170 102Q92 122 21 104Z" fill="#f6ba63" stroke="#69472e" strokeWidth="2.5"/>
      <path d="M45 115Q98 131 153 113" fill="none" stroke="#e28a4d" strokeWidth="4" strokeLinecap="round" />
      {cargo?.image && <image key={cargo.id} className="harbor-load" href={resolveAsset(cargo.image) ?? undefined} x="43" y="66" width="40" height="40" />}
      {second && <image href={resolveAsset(second.image) ?? undefined} x="98" y="68" width="40" height="40" />}
    </svg>
  );
}

export function HarborScreen() {
  const go = useRuntime((s) => s.go);
  const reduced = useRuntime((s) => s.profile?.reducedMotion ?? false);
  const profile = useRuntime(s => s.profile)!;
  const evidence = useRuntime(s => s.evidence);
  const nextItem = nextFoundationItem(evidence, 'harbor/', HARBOR_LISTEN_SKILL, HARBOR_PRACTICE, HARBOR_CHALLENGE, 'sand');
  const basic = availableFoundationItems(evidence, 'harbor/', HARBOR_LISTEN_SKILL, HARBOR_PRACTICE).find(id => id !== nextItem);
  const harder = availableFoundationItems(evidence, 'harbor/', HARBOR_LISTEN_SKILL, HARBOR_CHALLENGE).find(id => id !== nextItem);
  const indexOf = (id: string) => HARBOR_QUESTIONS.findIndex(question => question.answer === id);
  const [saved] = useState(() => {
    const checkpoint = readJourney(profile.id);
    return checkpoint?.step === 'choose' && evidence.some(entry => entry.id === checkpoint.attemptId && entry.kind === 'exposed_only') ? null : checkpoint;
  });
  const [round, setRound] = useState(() => Math.min(saved?.round ?? (saved ? Number(saved.challenge) : indexOf(nextItem ?? 'rishah')), HARBOR_QUESTIONS.length - 1));
  const question = HARBOR_QUESTIONS[round];
  const target = HARBOR_CARGO[question.answer];
  const choices = [target, ...question.distractors];
  const [unload, setUnload] = useState(() => saved ? Boolean(saved.unload) :
    HARBOR_CHALLENGE.some(id => id === target.id));
  const instruction = clip('first-sound') ? 'first-sound' : 'instruction';
  const hasVoice = [instruction, 'rumman', ...choices.map(choice => choice.id)].every(id => clip(id));
  const [sessionId] = useState(() => saved?.sessionId ?? `harbor-${Date.now()}-${Math.random().toString(36).slice(2)}`);
  const [attemptId, setAttemptId] = useState(() => saved?.attemptId ?? `${sessionId}-${target.id}`);
  const [step, setStep] = useState<Step>(() => {
    if (saved && evidence.some(entry => entry.id === attemptId)) return 'arrived';
    return saved?.step ?? (nextItem ? 'choose' : 'model');
  });
  const [selected, setSelected] = useState<HarborCargo | null>(() =>
    choices.find(cargo => cargo.id === saved?.selectedId) ?? null);
  const [retry, setRetry] = useState(saved?.retry ?? false);
  const [reverse] = useState(() => saved?.reverse ?? Math.random() < 0.5);
  const [voiceRequested, setVoice] = useState(() => profile.audioEnabled && (saved?.voice ?? true));
  const voice = voiceRequested && hasVoice;
  const [heard, setHeard] = useState<string[]>(saved?.heard ?? []);
  const [visualSeen, setVisualSeen] = useState(saved?.visualSeen ?? false);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState(false);
  const [checkpointError, setCheckpointError] = useState(false);
  const busy = useRef(false);
  const attempts = useRef(saved?.attempts ?? 0);
  const start = useRef(Date.now());
  useEffect(() => {
    if (step === 'model') return;
    setCheckpointError(!saveJourney(profile.id, {
      step, sessionId, attemptId, challenge: round > 0, round, reverse, retry, voice, heard, visualSeen: visualSeen || !voice,
      selectedId: selected?.id ?? null, attempts: attempts.current, unload,
    }));
  }, [profile.id, step, sessionId, attemptId, round, reverse, retry, voice, visualSeen, selected, heard, unload]);
  const player = useRef<HTMLAudioElement | null>(null);
  const title = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    title.current?.focus();
    return stopAudio;
  }, []);

  const offset = (round + Number(reverse)) % choices.length;
  const options = [...choices.slice(offset), ...choices.slice(0, offset)];
  const leave = () => go('map');
  const delivery = profile.harborDelivery;
  const dock = delivery?.sessionId === sessionId && delivery.cargo === target.id ? delivery.place : null;
  const suggested = nextItem;
  const [settingsError, setSettingsError] = useState(false);
  async function saveSettings(patch: Parameters<ReturnType<typeof useRuntime.getState>['updateProfile']>[0]) {
    if (busy.current) return;
    busy.current = true;
    setSaving(true);
    setSettingsError(false);
    try { await useRuntime.getState().updateProfile(patch); }
    catch { setSettingsError(true); }
    finally { busy.current = false; setSaving(false); }
  }
  const kept = unload && selected ? choices.find(cargo => cargo.id !== selected.id) ?? null : selected;
  const loaded = step === 'model' ? POMEGRANATE : step === 'arrived' ? (dock ? null : target) : kept;
  function stopAudio() {
    if (player.current) {
      player.current.onended = null;
      player.current.onerror = null;
      player.current.pause();
      player.current = null;
    }
  }
  function speak(id: string) {
    stopAudio();
    if (!voice) return;
    const audio = new Audio(clip(id));
    player.current = audio;
    audio.onended = () => setHeard(previous => [...new Set([...previous, id])]);
    const fallback = () => {
      if (player.current !== audio) return;
      stopAudio();
      setVoice(false);
      setVisualSeen(true);
    };
    audio.onerror = fallback;
    void audio.play().catch(fallback);
  }
  function begin(next: number) {
    stopAudio();
    setRound(next);
    setUnload(HARBOR_CHALLENGE.some(id => id === HARBOR_QUESTIONS[next].answer));
    setAttemptId(`${sessionId}-${HARBOR_QUESTIONS[next].answer}-${Date.now()}-${Math.random().toString(36).slice(2)}`);
    setRetry(false);
    setSelected(null);
    setSaveError(false);
    setVisualSeen(!voice);
    setHeard([]);
    attempts.current = 0;
    start.current = Date.now();
    setStep('choose');
  }
  const itemId = `harbor/${target.id === 'sand' ? 'transfer' : HARBOR_CHALLENGE.some(id => id === target.id) ? 'challenge' : 'practice'}/${target.id}`;

  async function saveRound(skipped = false) {
    if (busy.current || step !== 'choose' || (!skipped && (!selected || (attempts.current >= 2 && !saveError)))) return;
    if (!skipped && !saveError) attempts.current++;
    if (!skipped && kept?.id !== target.id) {
      setRetry(true);
      setSelected(null);
      return;
    }
    stopAudio();
    busy.current = true;
    setSaving(true);
    try {
      await useRuntime.getState().recordHarborRound({
        id: attemptId, sessionId, itemId,
        skillId: voice && !visualSeen ? HARBOR_LISTEN_SKILL : 'harbor.visual.match',
        kind: skipped || (voice && !visualSeen && !heard.includes(target.id)) ? 'exposed_only' : retry ? 'with_hint' : 'independent', attempts: attempts.current, durationMs: Date.now() - start.current,
      });
      if (skipped) {
        saveJourney(profile.id, null);
        leave();
      } else setStep('arrived');
    } catch {
      setSaveError(true);
    } finally {
      busy.current = false;
      setSaving(false);
    }
  }

  return (
    <div className="harbor-page" data-reduced={reduced}>
      <div className="harbor-shell">
        <header className="harbor-head">
          <div>
            <span className="harbor-place">مَرْسى الجَزيرة</span>
            <h1 tabIndex={-1} ref={title}>قارِبُ الرّاء</h1>
          </div>
          <button className="harbor-stop" disabled={saving} onClick={leave}>نوقف هون <span aria-hidden="true">↩</span></button>
        </header>
        <div className="harbor-panel">
          <div className="harbor-scene" data-step={step}>
            <div className="harbor-boat-position">
              <button className="harbor-boat" aria-label="ضع الحمولة في القارب"
                disabled={step !== 'choose' || !selected || saving || (attempts.current >= 2 && !saveError)} onClick={() => void saveRound()}>
                <Boat cargo={step === 'choose' && unload && !selected ? options[0] : loaded}
                  second={step === 'choose' && unload && !selected ? options[1] : undefined} />
              </button>
            </div>
            {step === 'arrived' && <div className="harbor-docks" role="group" aria-label="مكان الحمولة على الرصيف">
              {(['basket', 'box'] as const).map(place => <button key={place} disabled={saving}
                aria-pressed={dock === place} onClick={() => void saveSettings({ harborDelivery: {
                  sessionId, cargo: question.answer, place,
                } })}>
                <span aria-hidden="true">{dock === place ? <CargoImage cargo={target} /> : <img alt="" src={resolveAsset(`svg/ar/${place}.svg`) ?? undefined} />}</span>
                {place === 'basket' ? 'السلّة' : 'الصندوق'}
              </button>)}
            </div>}
          </div>
          <div className="harbor-controls">
            <div className="harbor-instruction" aria-live="polite" aria-atomic="true">
              {step === 'model' ? <span className="harbor-guide" role="img" aria-label="مرشدة المرسى" /> :
              <span className="harbor-letter" aria-label="صورة الطلب"><CargoImage cargo={step === 'choose' && !voice ? target : POMEGRANATE} /></span>}
              <div>
                {step === 'model' && <h2>وصلت حمولات اليوم</h2>}
                {step === 'choose' && <><h2>{unload ? 'أيّ حمولة نرجّعها للرصيف؟' : voice ? 'أيّ حمولة يبدأ اسمها بصوت الرّاء؟' : 'أيّ حمولة تشبه صورة الطلب؟'}</h2>
                  <p>{attempts.current >= 2 && !saveError ? 'نترك هالطلب ونجرّب نشاطًا ثانيًا.' : retry ? 'ركّز على الصوت المطلوب، وجرّب مرة ثانية.' : unload ? (voice ? 'خلّي في القارب الحمولة اللي بتبدأ بالرّاء.' : 'خلّي في القارب الحمولة اللي تشبه صورة الطلب.') : selected ? 'حطّيناها على القارب. جاهز تسلّم؟' : 'اختَر صورة من الرصيف.'}</p></>}
                {step === 'arrived' && <><h2>وصلت الحمولة!</h2><p>{dock ? `${target.label} عند ${dock === 'basket' ? 'السلّة' : 'الصندوق'}.` : 'وين تحب تحطّها؟'}</p></>}
              </div>
            </div>
            <div className="harbor-tools">
            {hasVoice && step !== 'arrived' && <button disabled={saving} aria-pressed={voice} onClick={() => {
              stopAudio();
              if (step === 'choose') setVisualSeen(true);
              setVoice(!voice);
              void saveSettings({ audioEnabled: !voice });
            }}>{voice ? 'كتم الصوت' : 'تشغيل الصوت'}</button>}
            {voice && step === 'choose' && <button onClick={() => speak(unload ? 'rumman' : instruction)}><img className="voice-mark" src={resolveAsset('svg/ar/speaker.svg') ?? undefined} alt="" /> {unload ? 'اسمع كلمة الرّاء' : 'اسمع السؤال'}</button>}
            {step === 'choose' && <button disabled={saving} onClick={() => { setRetry(true); speak(instruction); }}>تلميح</button>}
            </div>
            {settingsError && <p role="alert">تعذّر حفظ التغيير على الجهاز. جرّب مرة ثانية.</p>}
            {checkpointError && <p role="alert">تعذّر حفظ مكان الرحلة على الجهاز.</p>}
            {saveError && step === 'choose' && <p role="alert">تعذّر حفظ الحمولة. المس القارب للمحاولة مجددًا.</p>}
            {step !== 'choose' && <div className="harbor-tools">
              {suggested ? <button className="harbor-action" disabled={saving} onClick={() => begin(indexOf(suggested))}>
                {suggested === 'sand' ? 'حمولة من زيارة جديدة' : step === 'model' ? 'دَوْري' : 'حمولة جديدة'} ←
              </button> : <p>خلصت حمولات اليوم. اختار مكان ثاني على الجزيرة.</p>}
              {basic && <button disabled={saving} onClick={() => begin(indexOf(basic))}>جرّب تمرين الأصوات</button>}
              {harder && <button disabled={saving} onClick={() => begin(indexOf(harder))}>جرّب الأصعب</button>}
            </div>}
            {step === 'choose' && retry && <button className="harbor-stop" disabled={saving} onClick={() => void saveRound(true)}>جرّب نشاط ثاني</button>}
            {step === 'choose' && <div className="harbor-options" role="group" aria-label="حمولة القارب" data-three={options.length === 3}>
              {options.map(cargo => (
                <div key={cargo.id} className="harbor-option">
                  <button data-unloaded={unload && selected?.id === cargo.id} aria-pressed={selected?.id === cargo.id}
                    aria-label={cargo.label} disabled={saving} onClick={() => setSelected(cargo)}>
                    <CargoImage cargo={cargo} /><span>{cargo.label}</span>
                  </button>
                  {voice && <button className="harbor-option-audio" aria-label={`اسمع ${cargo.label}`}
                    disabled={saving} onClick={() => speak(cargo.id)}><img className="voice-mark" src={resolveAsset('svg/ar/speaker.svg') ?? undefined} alt="" /> اسمع الاسم</button>}
                </div>
              ))}
            </div>}
            {step === 'choose' && <button className="harbor-action harbor-submit"
              disabled={!selected || saving || (attempts.current >= 2 && !saveError)}
              onClick={() => void saveRound()}>{saving ? 'عم نسلّم الحمولة…' : 'سلّم الحمولة'}</button>}
            {step === 'arrived' && <button className="harbor-action" disabled={saving} onClick={() => { if (saveJourney(profile.id, null)) leave(); else setCheckpointError(true); }}>العودة إلى الجزيرة <span aria-hidden="true">←</span></button>}
          </div>
        </div>
      </div>
    </div>
  );
}
