import { audit, validatePack, type Pack } from './content-validator'

type Fields = Record<string, unknown>
type Options = Parameters<typeof validatePack>[1]
type DraftReport =
  | { decision: 'rejected'; errors: string[] }
  | { decision: 'needs_source'; sidecar: Fields }
  | { decision: 'blocked_assets'; sidecar: Fields; audit: ReturnType<typeof audit> }
  | { decision: 'preview_only'; sidecar: Fields; audit: ReturnType<typeof audit>; preview: Pack }

const steps = ['INTRODUCE', 'MODEL', 'GUIDED', 'INDEPENDENT', 'APPLY', 'REMEDIATE', 'REVIEW', 'REVIEW', 'TRANSFER', 'TRANSFER']
const jobPattern = /^ps-g0([1-6])-(ar|math)-t([12])-s([0-9]{2})-l0([1-5])$/
const record = (v: unknown): v is Fields => typeof v === 'object' && !!v && !Array.isArray(v)
const fields = (v: unknown, required: string): v is Fields => {
  const keys = required.split(' ')
  return record(v) && Object.keys(v).length === keys.length && keys.every(key => Object.hasOwn(v, key))
}
const text = (v: unknown): v is string => typeof v === 'string' && !!v.trim() && v.length <= 2000
const list = (v: unknown, min = 0, max = 20): v is string[] =>
  Array.isArray(v) && v.length >= min && v.length <= max && v.every(text) && new Set(v.map(t => t.trim())).size === v.length
const page = (v: unknown) => typeof v === 'number' && Number.isInteger(v) && v > 0 && v <= 10000
const rejected = (...errors: string[]): DraftReport => ({ decision: 'rejected', errors })

function publicReference(value: unknown, grade?:number, subject?:string, term?:number) {
  if (!text(value)) return false
  try {
    const url = new URL(value)
    if (url.protocol !== 'https:' || url.username || url.password || url.port) return false
    if (/(^|\.)edu\.ps$/.test(url.hostname)) return true
    // The Palestinian portal links to these book files on its CDN. Bind the exact
    // resource to the task, without trusting unrelated files on the shared host.
    const code=subject==='math'?'ma':'ar'
    return !!grade && url.hostname==='elearn.azureedge.net' && !url.search &&
      url.pathname==='/Books/c'+grade+'/'+code+grade+'-p'+term+'.pdf' &&
      (!url.hash || /^#page=[1-9]\d{0,3}$/.test(url.hash))
  } catch {
    return false
  }
}

// Bound traversal before invoking the production validator. References are never fetched.
function safeTree(value: unknown, depth = 0): boolean {
  if (depth > 8) return false
  if (typeof value === 'string') return value.length <= 2000 &&
    !/[\u0000-\u001f\u007f\u202a-\u202e\u2066-\u2069]|<\/?[a-z!][^>]*>/i.test(value)
  if (Array.isArray(value)) return value.length <= 40 && value.every(v => safeTree(v, depth + 1))
  if (record(value)) return Object.getPrototypeOf(value) === Object.prototype &&
    Object.keys(value).length <= 24 && Object.entries(value).every(([key, v]) =>
    /^[a-z][A-Za-z]*$/.test(key) && !Object.hasOwn(Object.prototype, key) && safeTree(v, depth + 1))
  return value === null || (typeof value === 'number' && Number.isSafeInteger(value))
}

export function inspectDraft(input: unknown, options: Options): DraftReport {
  if (!record(input) || !safeTree(input) || input.format !== 'takka-draft-v1' || !text(input.jobId))
    return rejected('Invalid takka-draft-v1 document or unsafe fields')
  const job = jobPattern.exec(input.jobId)
  if (!job || Number(job[4]) === 0) return rejected('jobId must identify a grade 1–6 Arabic or math task, term, stage and level')
  if (input.status === 'needs_source') {
    if (!fields(input, 'format jobId status checkedUrls reason needed alternative') ||
        !list(input.checkedUrls) || !input.checkedUrls.every(url=>publicReference(url,Number(job[1]),job[2],Number(job[3]))) ||
        !text(input.reason) || !text(input.needed) || !(input.alternative === null || text(input.alternative)))
      return rejected('Incomplete or invalid needs_source record')
    return { decision: 'needs_source', sidecar: input }
  }

  if (!fields(input, 'format jobId status educationalReview grade subject term stage level source stagePlan skill scene lesson notes blockers') ||
      input.status !== 'draft' || input.educationalReview !== 'pending')
    return rejected('Expected draft with educationalReview pending and only the documented fields')
  const { source, skill, lesson, notes, blockers, grade, subject, stage, term, level } = input
  if (grade !== Number(job[1]) || subject !== job[2] || term !== Number(job[3]) ||
      stage !== Number(job[4]) || level !== Number(job[5]))
    return rejected('grade, subject, term, stage and level must match jobId')

  if (!fields(source, 'id title url indexURL edition consulted unit lessonTitle printedPage pdfPage scope evidence objectiveBasis') ||
      ![source.edition, source.unit, source.lessonTitle, source.evidence].every(text) ||
      !(source.objectiveBasis === 'explicit' || source.objectiveBasis === 'inferred') ||
      !page(source.pdfPage) || !(source.printedPage === null || page(source.printedPage)) ||
      !publicReference(source.url,Number(grade),job[2],Number(term)) || !publicReference(source.indexURL) ||
      !text(source.indexURL) || !new RegExp('^https://elearn\\.edu\\.ps/c' + grade + '/?$').test(source.indexURL) ||
      source.url === source.indexURL)
    return rejected('source needs the grade index, separate Palestinian education HTTPS book reference, page, edition and evidence')
  if (!list(input.stagePlan, 5, 5) || !list(input.scene, 3, 3) ||
      !fields(skill, 'id priorSkills success misconceptions') || !text(skill.id) || !text(skill.success) ||
      !list(skill.priorSkills) || !list(skill.misconceptions, 2) || !list(blockers))
    return rejected('Invalid stagePlan, scene, skill evidence or blockers')
  if (!record(lesson) || lesson.id !== input.jobId || lesson.source !== source.id || lesson.domain !== subject ||
      !Array.isArray(lesson.activities) || lesson.activities.length !== steps.length ||
      !Array.isArray(notes) || notes.length !== steps.length)
    return rejected('lesson must match job and source and contain exactly ten activities with ten notes')

  // Only the narrow v1 source fields cross the boundary. Grade and review metadata
  // remain sidecar-only. The original validator checks all lesson/activity/token keys.
  const { id, title, url, consulted, scope } = source
  const result = validatePack({
    format: 'takka-content-v1', packId: input.jobId,
    attribution: { author: 'External draft', origin: 'Unverified authoring submission' },
    sources: [{ id, title, url, consulted, scope }], lessons: [lesson],
  }, options)
  if (!result.pack) return rejected(...result.errors)

  const activities = result.pack.lessons[0].activities
  const errors: string[] = []
  for (const [index, activity] of activities.entries()) {
    if (activity.role !== steps[index])
      errors.push('lesson.activities[' + index + '] expected ' + steps[index])
    if (activity.audio || activity.display?.some(token => token.voice))
      errors.push(activity.id + ' unverified audio is not supported in this intake')
    if (activity.target && ['move', 'build'].includes(activity.kind) && activity.answer.length > activity.target)
      errors.push(activity.id + ' answer cannot fit the tray')
  }
  const ids = new Set(activities.map(activity => activity.id))
  for (const [index, note] of notes.entries()) {
    if (!fields(note, 'activityId visual likelyError correction assetNeeds') ||
        !text(note.activityId) || !ids.delete(note.activityId) || !text(note.visual) ||
        !list(note.assetNeeds) || !(note.likelyError === null || text(note.likelyError)) ||
        !(note.correction === null || text(note.correction))) {
      errors.push('notes[' + index + '] requires a unique matching activityId and complete visual and correction fields')
    } else if (note.assetNeeds.length && !blockers.length) {
      errors.push('notes[' + index + '] missing assets require a blocker')
    }
  }
  if (errors.length) return rejected(...errors)

  const { lesson: _lesson, ...sidecar } = input
  const report = { sidecar, audit: audit(result.pack) }
  return blockers.length
    ? { ...report, decision: 'blocked_assets' }
    : { ...report, decision: 'preview_only', preview: result.pack }
}
