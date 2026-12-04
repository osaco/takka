import { useEffect, useState } from 'react';
import { Button, Card } from '@runtime/design';
import { useRuntime } from '@runtime/store';
import type { Profile } from '@domain/types';
import { TakkaMascot } from './TakkaMascot';

export function ProfileScreen() {
  const createProfile = useRuntime((s) => s.createProfile);
  const profile = useRuntime((s) => s.profile);
  const [nickname, setNickname] = useState('');
  const [busy, setBusy] = useState(false);

  const repo = useRuntime(s => s.repo);
  const boot = useRuntime(s => s.boot);
  const [profiles, setProfiles] = useState<Profile[]>([]);
  const [error, setError] = useState(false);
  useEffect(() => {
    let active = true;
    repo.listProfiles().then(items => { if (active) setProfiles(items); })
      .catch(() => { if (active) setError(true); });
    return () => { active = false; };
  }, [repo]);


  return (
    <div className="takka-screen unit-app">
      <header className="takka-card unit-profile-head">
        <TakkaMascot />
        <div>
          <h1 className="takka-title">من يلعب اليوم؟</h1>
          <p className="takka-instruction">
            اكتب اسمك الأوّل لتبدأ التعلّم. يُحفظ اسمك على هذا الجهاز.
          </p>
        </div>
      </header>

      {profiles.length > 0 && <Card>
        <h2 className="takka-section">كمّل التعلّم</h2>
        {profiles.map(child => <Button key={child.id} disabled={busy} variant="secondary" onClick={async () => {
          setBusy(true);
          try { await boot(child.id); } catch { setError(true); } finally { setBusy(false); }
        }}>{child.nickname}</Button>)}
      </Card>}
      {error && <p role="alert">تعذّر فتح ملف الطفل. جرّب مرة ثانية.</p>}
      <Card>
        <form onSubmit={async event => {
          event.preventDefault();
          if (busy || !nickname.trim()) return;
          setBusy(true);
          try { await createProfile(nickname.trim(), 1); }
          catch { setError(true); }
          finally { setBusy(false); }
        }}>
          <label className="takka-section" htmlFor="child-name">اسمك الأوّل</label>
          <input id="child-name" className="takka-name-input" type="text" autoComplete="off" required
            maxLength={40} value={nickname} onChange={event => setNickname(event.target.value)} />
          <button className="takka-btn-primary takka-start" type="submit" disabled={busy || !nickname.trim()}>
            {profile ? 'أضف طفلًا جديدًا' : 'ابدأ'}
          </button>
        </form>
      </Card>
    </div>
  );
}
