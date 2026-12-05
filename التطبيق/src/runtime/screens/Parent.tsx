import { useRef, useState } from 'react';
import { Button, Card } from '@runtime/design';
import { useRuntime } from '@runtime/store';
import { SKILL_STATE_LABELS, SUBJECT_LABELS } from '@domain/types';
import { DAY_MS } from '@domain/types';
import { templateCounts } from '@content/registry';
import { HARBOR_CARGO } from '@content/harbor-questions';
import { SHARE_ITEMS } from '@content/orchard-shares';
import { PILOT_SIZE, UNIT_ONE, unitItems, unitProgress } from '@content/unit-one';
import { dueV3, hasV3Mastery, readV3, V3_MATH_ID } from '@content/unit-one-v3';
import type { HarborDeliveryCargo } from '@domain/types';
import type { ShareItem } from '@content/orchard-shares';
import { UnitIcon } from './UnitOnePath';

/**
 * شاشة وليّ الأمر: شفافية كاملة، وبلا إرسال أي شيء إلى أي مكان.
 * تصدير/استيراد ملف JSON محلي، وحذف كامل عند الطلب.
 */
export function ParentScreen() {
  const index = useRuntime((s) => s.index);
  const profile = useRuntime((s) => s.profile);
  const mastery = useRuntime((s) => s.mastery);
  const evidence = useRuntime((s) => s.evidence);
  const practiceRounds = evidence.filter(entry => /^(harbor|shares)\//.test(entry.itemId));
  const sessions = useRuntime((s) => s.sessions);
  const reports = useRuntime((s) => s.reports);
  const notice = useRuntime((s) => s.notice);
  const go = useRuntime((s) => s.go);
  const updateProfile = useRuntime((s) => s.updateProfile);
  const deleteProfile = useRuntime((s) => s.deleteProfile);
  const exportProgress = useRuntime((s) => s.exportProgress);
  const importProgress = useRuntime((s) => s.importProgress);
  const saveLocalReport = useRuntime((s) => s.saveLocalReport);
  const [message, setMessage] = useState('');
  const [confirmDelete, setConfirmDelete] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);
  const [backupError, setBackupError] = useState('');

  const masteredSkills = index.skills.filter((s) => mastery[s.id]?.mastered);
  const needsReview = index.skills.filter((s) => mastery[s.id]?.needsReview);
  const touched = index.skills.filter((s) => (mastery[s.id]?.state ?? 'not_reached') !== 'not_reached');
  const totalMinutes = Math.round(sessions.reduce((sum, s) => sum + s.durationMs, 0) / 60000);
  const unitAttempts = evidence.filter(entry => unitItems.has(entry.itemId));
  const { completed, due } = unitProgress(evidence);
  const v3 = profile ? readV3(profile.id) : null;
  if (v3 && Object.keys(v3.completed).length > 0) completed.add(V3_MATH_ID);

  return (
    <div className="takka-screen unit-app refresh-parent">
      <header className="takka-map-head">
        <h1 className="takka-title">للكبار</h1>
        <Button variant="secondary" onClick={() => go('map')}>
          عودة
        </Button>
      </header>
      <nav className="parent-sections" aria-label="أقسام صفحة الكبار">
        <a href="#parent-profile">ملف الطفل</a><a href="#parent-progress">التقدّم</a>
        <a href="#parent-backup">النسخ الاحتياطي</a><a href="#parent-privacy">الخصوصية</a>
      </nav>

      {notice ? (
        <div className="takka-notice" role="status">
          {notice}
        </div>
      ) : null}

      <Card>
        <h2 className="takka-section" id="parent-profile"><UnitIcon name="adult" /> ملف الطفل</h2>
        <Button variant="secondary" onClick={() => go('profile')}>تبديل الطفل أو إضافة طفل</Button>
        <p className="takka-meta">
          الاسم: {profile?.nickname ?? '—'} · أُنشئ قبل{' '}
          {profile ? Math.max(0, Math.round((Date.now() - profile.createdAt) / DAY_MS)) : 0} يوم
        </p>
        <form key={profile?.id} onSubmit={event => {
          event.preventDefault();
          const name = String(new FormData(event.currentTarget).get('name') ?? '').trim();
          if (name) void updateProfile({ nickname: name });
        }}>
          <label htmlFor="edit-child-name">تعديل الاسم الأوّل</label>
          <input className="takka-name-input" id="edit-child-name" name="name" defaultValue={profile?.nickname}
            maxLength={40} required pattern=".*\S.*" autoComplete="off" />
          <button type="submit">حفظ الاسم</button>
        </form>
        <label className="takka-toggle">
          <input
            type="checkbox"
            checked={profile?.reducedMotion ?? false}
            onChange={(e) => void updateProfile({ reducedMotion: e.target.checked })}
          />
          تقليل الحركة
        </label>
      </Card>

      <Card>
        <h2 className="takka-section" id="parent-progress"><UnitIcon name="trail" /> تقدّم الوحدة الأولى</h2>
        <p>{completed.size} من {PILOT_SIZE} مراحل مكتملة · {due.length} تمارين مستحقة</p>
        <p className="takka-meta">
          {unitAttempts.filter(entry => entry.kind === 'independent').length} صحيحة باستقلال ·{' '}
          {unitAttempts.filter(entry => entry.kind === 'with_hint').length} صحيحة بتلميح
        </p>
        {unitAttempts.length > 0 && <ul className="takka-list">
          {unitAttempts.slice().sort((a, b) => b.at - a.at).slice(0, 5).map(entry => {
            const item = unitItems.get(entry.itemId);
            const stage = UNIT_ONE.stages.find(stage => stage.stageId === item?.stageId);
            return <li key={entry.id}>{stage?.title} · {
              entry.kind === 'independent' ? 'باستقلال' : entry.kind === 'with_hint' ? 'بتلميح' : 'شاهد الحل'
            }</li>;
          })}
        </ul>}
        {v3 && v3.attempts.length > 0 && <div>
          <h3>العدّ حتى ٩</h3>
          <p className="takka-meta">{Object.keys(v3.completed).length} من ٥ مستويات مكتملة · {dueV3(v3).length} مراجعات جاهزة</p>
          <p className="takka-meta">{v3.attempts.filter(attempt => attempt.independent).length} أمثلة جديدة حُلّت باستقلال · {hasV3Mastery(v3) ? 'ظهر دليل إتقان العدّ' : 'نجمع أدلة التعلّم من زيارات مختلفة'}</p>
        </div>}
        <p className="takka-meta">المحتوى تجريبي. نسجّل إكمال الجولة ودليل الإتقان على حدة.</p>
      </Card>

      <Card>
        <details>
        <summary>المسار التجريبي السابق وتقدّمه</summary>
        <Button variant="secondary" onClick={() => go('prototype')}>افتح المسار السابق</Button>
        <p className="takka-meta">
          جلسات: {sessions.length} · وقت مجموع: {totalMinutes} دقيقة · خطوات لُمست: {touched.length} من{' '}
          {index.skills.length}
        </p>
        <p className="takka-meta">مُتقنة (3 نجاحات مستقلة في يومين مختلفين): {masteredSkills.length}</p>
        {practiceRounds.length > 0 && <div>
          <h3>آخر محاولات التأسيس</h3>
          <ul>{practiceRounds.slice(-4).reverse().map(entry => {
            const item = entry.itemId.split('/').pop();
            const shares = entry.itemId.startsWith('shares/');
            const description = shares ? SHARE_ITEMS[item as ShareItem]?.text : HARBOR_CARGO[item as HarborDeliveryCargo]?.label;
            const skill = shares ? 'قسّم الحصص' : entry.skillId === 'harbor.visual.match' ? 'طابق صورة الحمولة' : 'ميّز صوت الراء';
            return <li key={entry.id}>
              {skill}{description && ` · ${description}`}{' · '}
              {entry.kind === 'independent' ? 'باستقلال' : entry.kind === 'exposed_only' ? 'جرّب وانتقل' : 'بمساعدة'}
            </li>;
          })}</ul>
        </div>}
        <ul className="takka-list">
          {index.skills.map((skill) => {
            const m = mastery[skill.id];
            const state = m?.state ?? 'not_reached';
            return (
              <li key={skill.id}>
                <span className="takka-subject-tag">{SUBJECT_LABELS[skill.subject]}</span> {skill.title} —{' '}
                {SKILL_STATE_LABELS[state]}
                {m?.needsReview ? ' · تحتاج مراجعة' : ''}
              </li>
            );
          })}
        </ul>
        {needsReview.length > 0 ? (
          <p className="takka-meta">
            {needsReview.length} مهارة مرّ عليها أكثر من 21 يوماً بلا نجاح مستقل. لا يُحذف شيء؛ تُقترح مراجعة لطيفة فقط.
          </p>
        ) : null}
        </details>
      </Card>

      <Card>
        <h2 className="takka-section">المحتوى ومصادره</h2>
        <p className="takka-meta">{UNIT_ONE.title} · ٥ مواد · أوّل عشر مراحل متاحة للتجربة · بانتظار مراجعة المعلّمين.</p>
        <details>
        <summary>حزم المسار السابق</summary>
        {index.packs.map((pack) => (
          <div key={pack.manifest.id} className="takka-pack">
            <p className="takka-meta">
              {pack.manifest.title} — {pack.manifest.edition} · حالة التدقيق: {pack.manifest.auditStatus}
            </p>
            <p className="takka-meta">{pack.manifest.scopeNote}</p>
            <p className="takka-meta">
              {pack.skills.length} مهارة · {pack.activities.length} نشاط · القوالب:{' '}
              {Object.entries(templateCounts(index))
                .map(([k, v]) => `${k}=${v}`)
                .join(' ')}
            </p>
          </div>
        ))}
        <p className="takka-meta">
          كل نشاط يحمل مصدره ورقم وحدته. ما لم يُراجَع بشرياً يظهر هنا بصراحة، ولا يُنشر بوصفه نهائياً.
        </p>
        </details>
      </Card>

      <Card>
        <h2 className="takka-section" id="parent-backup"><UnitIcon name="layers" /> نسخ احتياطي محلي</h2>
        <p>يحفظ الملف تقدّم الطفل ومكان توقّفه. استعادة نسخة كاملة ترجع ملفّ هذا الطفل إلى وقت التصدير.</p>
        {backupError && <p role="alert">{backupError}</p>}
        <div className="takka-row">
          <Button
            onClick={async () => {
              setBackupError('');
              const blob = await exportProgress().catch(() => {
                setBackupError('تعذّر تجهيز نسخة كاملة. جرّب التصدير مرة ثانية.');
                return null;
              });
              if (!blob) return;
              const url = URL.createObjectURL(blob);
              const a = document.createElement('a');
              a.href = url;
              a.download = `takka-progress-${Date.now()}.json`;
              a.click();
              URL.revokeObjectURL(url);
            }}
          >
            تصدير JSON
          </Button>
          <Button variant="secondary" onClick={() => fileRef.current?.click()}>
            استيراد JSON
          </Button>
        </div>
        <input
          ref={fileRef}
          type="file"
          accept="application/json,.json"
          hidden
          onChange={async (e) => {
            const file = e.target.files?.[0];
            if (!file) return;
            setBackupError('');
            try {
              await importProgress(file);
            } catch (error) {
              setBackupError(error instanceof Error ? error.message : 'تعذّرت استعادة الملف.');
            } finally {
              if (fileRef.current) fileRef.current.value = '';
            }
          }}
        />
      </Card>

      <Card>
        <h2 className="takka-section">ملاحظة أو بلاغ خطأ</h2>
        <textarea
          className="takka-textarea"
          rows={3}
          value={message}
          placeholder="مثال: كلمة «رُمَّان» في نشاط الراء تحتاج تشكيلاً أوضح."
          onChange={(e) => setMessage(e.target.value)}
        />
        <Button
          disabled={message.trim().length < 4}
          onClick={async () => {
            await saveLocalReport(message.trim());
            setMessage('');
          }}
        >
          احفظ الملاحظة على الجهاز
        </Button>
        <p className="takka-meta">
          الملاحظات تبقى محلياً ({reports.length} محفوظة)، ولا تُرسل تلقائياً. يمكن تصديرها مع ملف التقدّم.
        </p>
      </Card>

      <Card>
        <h2 className="takka-section" id="parent-privacy"><UnitIcon name="lock" /> الخصوصية</h2>
        <ul className="takka-list">
          <li>يبقى اسم الطفل وتقدّمه على هذا الجهاز.</li>
          <li>لا شبكة أثناء الاستخدام، ولا تتبّع، ولا إعلانات.</li>
          <li>تُحفظ محاولات الرحلة ومدّتها محليًا لعرض تقدّم الطفل.</li>
          <li>يمكنك تصدير نسخة من التقدّم قبل حذف الملف.</li>
        </ul>
        {confirmDelete ? <div>
          <p role="alert">هل تريد حذف ملف {profile?.nickname} وتقدّمه من هذا الجهاز؟</p>
          <div className="takka-row">
            <Button onClick={() => setConfirmDelete(false)}>احتفظ بالملف</Button>
            <Button variant="secondary" onClick={deleteProfile}>أكّد الحذف النهائي</Button>
          </div>
        </div> : <Button variant="secondary" onClick={() => setConfirmDelete(true)}>حذف ملف الطفل</Button>}
      </Card>
    </div>
  );
}
