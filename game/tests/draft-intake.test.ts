import { describe, expect, it } from 'vitest'
import { bridge } from '../src/content/bridge'
import { objectArtKeys } from '../src/ObjectArt'
import { inspectDraft } from '../tools/draft-intake'

const options = { art: new Set(objectArtKeys) }
const jobId = 'ps-g01-math-t1-s01-l01'
function fixture() {
  const lesson = structuredClone(bridge[0])
  lesson.id = jobId
  lesson.source = 'fixture-book'
  const roles = ['INTRODUCE', 'MODEL', 'GUIDED', 'INDEPENDENT', 'APPLY', 'REMEDIATE', 'REVIEW', 'TRANSFER']
  const examples = lesson.activities.filter(a => a.family !== 'three-seeds')
  lesson.activities = examples.sort((a, b) => roles.indexOf(a.role) - roles.indexOf(b.role))
  for (const activity of lesson.activities) activity.id = jobId + '.' + activity.family
  return {
    format: 'takka-draft-v1', status: 'draft', educationalReview: 'pending',
    jobId, grade: 1, subject: 'math', stage: 1, level: 1, term: 1,
    source: {
      id: lesson.source, title: 'اختبار بنيوي', url: 'https://moe.edu.ps/fixture.pdf',
      indexURL: 'https://elearn.edu.ps/c1/', edition: 'للاختبار', consulted: '2026-01-01',
      unit: 'الوحدة الأولى', lessonTitle: lesson.title, printedPage: null, pdfPage: 2,
      scope: 'تدريب تجريبي', evidence: 'مثال اختبار بلا صفحة مطبوعة', objectiveBasis: 'inferred',
    },
    stagePlan: ['أعدّ', 'أطابق', 'أقارن', 'أرتّب', 'أتحقق'],
    skill: { id: 'count', priorSkills: [], success: 'يعدّ العناصر', misconceptions: ['تكرار', 'إغفال'] },
    scene: ['الممر', 'بناء الجسر', 'العبور'], lesson, blockers: [] as string[],
    notes: lesson.activities.map(a => ({
      activityId: a.id, visual: 'إضاءة الجسر', likelyError: null, correction: null, assetNeeds: [] as string[],
    })),
  }
}

describe('draft-only Dot intake', () => {
  it('projects a valid pending draft into v1 without leaking editorial metadata or granting approval', () => {
    const draft = fixture()
    const report = inspectDraft(draft, options)
    if (report.decision !== 'preview_only') throw Error(JSON.stringify(report))
    expect(report.preview.lessons).toEqual([draft.lesson])
    expect(report.preview.sources[0]).not.toHaveProperty('edition')
    expect(report.sidecar).not.toHaveProperty('lesson')
    expect(report.sidecar.notes).toEqual(draft.notes)
    expect(report.audit.reviewQueue[0].educationalReview).toBe('pending')
    expect(inspectDraft(draft, { ...options, knownLessons: new Set([jobId]) }).decision).toBe('rejected')
  })

  it('quarantines missing sources and assets without returning playable packs', () => {
    const missing = {
      format: 'takka-draft-v1', jobId, status: 'needs_source', checkedUrls: ['https://elearn.edu.ps/c1/'],
      reason: 'لم أجد المصدر', needed: 'رقم الصفحة', alternative: null,
    }
    expect(inspectDraft(missing, options)).toEqual({ decision: 'needs_source', sidecar: missing })
    expect(inspectDraft({ ...missing, lesson: fixture().lesson }, options).decision).toBe('rejected')
    const draft = fixture()
    draft.notes[0].assetNeeds.push('لوحة')
    expect(inspectDraft(draft, options).decision).toBe('rejected')
    draft.blockers.push('blocked_art')
    const blocked = inspectDraft(draft, options)
    expect(blocked.decision).toBe('blocked_assets')
    expect(blocked).not.toHaveProperty('preview')
  })

  it('fails closed on bad metadata, unsafe nested values, misplaced keys and broken answer contracts', () => {
    const mutate: Array<(v: ReturnType<typeof fixture>) => void> = [
      d => { d.grade = 2 },
      d => { d.jobId = 'ps-g07-math-t1-s01-l01' },
      d => { d.educationalReview = 'approved' },
      d => { d.source.indexURL = 'https://elearn.edu.ps/c2/' },
      d => { d.source.pdfPage = -3 },
      d => { d.source.url = 'https://moe.edu.ps.invalid/book.pdf' },
      d => { d.source.consulted = '2026-02-31' },
      d => { d.notes[0].activityId = d.notes[1].activityId },
      d => { d.notes[1].visual = '<script>alert(1)</script>' },
      d => { d.scene = ['أ'.repeat(3000), 'فعل', 'نتيجة'] },
      d => { Object.assign(d.skill, JSON.parse('{"__proto__":{}}')) },
      d => { Object.assign(d.lesson, { grade: 1 }) },
      d => { d.lesson.activities[2].answer = ['p0'] },
      d => { d.lesson.activities[2].audio = 'en.not-registered' },
      d => { d.lesson.activities[4].target = 1 },
      d => { d.lesson.prerequisite = ['unknown-prior'] },
      d => { d.lesson.activities.reverse() },
    ]
    for (const change of mutate) {
      const draft = fixture()
      change(draft)
      expect(inspectDraft(draft, options).decision, String(change)).toBe('rejected')
    }
  })
})
