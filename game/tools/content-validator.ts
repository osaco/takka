import type { Activity, Kind, Lesson, Role } from '../src/schema'

export type Source = { id: string; title: string; url: string; consulted: string; scope: string }
export type Pack = {
  format: 'takka-content-v1'
  packId: string
  attribution: { author: string; origin: string }
  sources: Source[]
  lessons: Lesson[]
}
type RecordValue = Record<string, unknown>
type Options = { art: ReadonlySet<string>; knownSources?: ReadonlySet<string>; knownLessons?: ReadonlySet<string> }

const roles = ['INTRODUCE', 'MODEL', 'GUIDED', 'INDEPENDENT', 'APPLY', 'REMEDIATE', 'REVIEW', 'TRANSFER'] satisfies Role[]
const kinds = ['show', 'choose', 'listen', 'count', 'build', 'match', 'sort', 'order', 'pattern', 'mark', 'error', 'compare', 'word', 'path', 'story', 'observe', 'move'] satisfies Kind[]
const domains = ['ar', 'math', 'en', 'science', 'islam'] satisfies Lesson['domain'][]
const heroes = ['mowja', 'nuqta', 'addoud'] satisfies Lesson['hero'][]
const ordered = new Set<Kind>(['match', 'order', 'word'])
const sets = new Set<Kind>(['count', 'build', 'sort', 'mark', 'move'])
const englishArt = new Map<string, string>([
  ['en.home', 'home'], ['en.door', 'door'], ['en.window', 'window'],
  ['en.leaf', 'leaf'], ['en.flower', 'flower'], ['en.tree', 'tree'],
])

const isRecord = (value: unknown): value is RecordValue =>
  value !== null && typeof value === 'object' && !Array.isArray(value)
const isText = (value: unknown): value is string =>
  typeof value === 'string' && value.trim().length > 0 && value.length <= 2000 && !/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/.test(value)
const isSlug = (value: unknown): value is string =>
  typeof value === 'string' && /^[a-z][a-z0-9]*(?:-[a-z0-9]+)*$/.test(value) && !Object.hasOwn(Object.prototype, value) && value.length <= 80
const isArabic = (value: unknown): value is string => isText(value) && /[\u0621-\u064a]/.test(value)
const allowed = (value: RecordValue, keys: string[]) => Object.keys(value).every(key => keys.includes(key))
const stringList = (value: unknown): value is string[] => Array.isArray(value) && value.every(isText)
const isEnum = <T extends string>(choices: readonly T[], value: unknown): value is T =>
  typeof value === 'string' && choices.some(choice => choice === value)
const isDay = (value: unknown): value is string => {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false
  const date = new Date(`${value}T00:00:00Z`)
  return Number.isFinite(date.valueOf()) && date.toISOString().slice(0, 10) === value
}
function isSourceUrl(value: unknown) {
  if (!isText(value)) return false
  try {
    const url = new URL(value)
    return url.protocol === 'https:' && url.hostname.includes('.') && !url.username && !url.password
  } catch {
    return false
  }
}

function itemSignature(item: Activity['items'][number]) {
  return JSON.stringify([item.text?.normalize('NFC').trim() ?? '', item.art ?? '', item.count ?? 1, item.voice ?? ''])
}

function activitySignature(activity: Activity) {
  return JSON.stringify([
    activity.prompt.normalize('NFC').trim(), activity.audio ?? '',
    activity.items.map(itemSignature).sort(), (activity.display ?? []).map(itemSignature),
  ])
}

function validateTokenList(
  value: unknown, prefix: 'p' | 'v', where: string, options: Options, errors: string[],
): value is Activity['items'] {
  if (!Array.isArray(value) || value.length > 12) {
    errors.push(`${where} must be an array with at most 12 cue/choice tokens`)
    return false
  }
  const start = errors.length
  for (const [index, item] of value.entries()) {
    const at = `${where}[${index}]`
    if (!isRecord(item) || !allowed(item, ['id', 'text', 'art', 'count', 'voice'])) {
      errors.push(`${at} must contain visible token fields and an opaque id only`)
      continue
    }
    if (item.id !== `${prefix}${index + 1}`) errors.push(`${at} id must be ${prefix}${index + 1}`)
    if (item.text !== undefined && !isText(item.text)) errors.push(`${at} has invalid text`)
    if (item.art !== undefined && (typeof item.art !== 'string' || !options.art.has(item.art))) errors.push(`${at} has unknown art`)
    if (item.count !== undefined && (typeof item.count !== 'number' || !Number.isInteger(item.count) || item.count < 1 || item.count > 6)) {
      errors.push(`${at} count must be a whole number from 1 to 6`)
    }
    if (item.voice !== undefined && (!isText(item.voice) || prefix === 'p')) errors.push(`${at} voice needs a static display token`)
    if (item.text === undefined && item.art === undefined && item.count === undefined) errors.push(`${at} needs visible content`)
  }
  return errors.length === start
}

function validateActivity(value: unknown, lessonId: string, options: Options, errors: string[]): value is Activity {
  if (!isRecord(value) || !allowed(value, ['id', 'family', 'role', 'kind', 'prompt', 'explanation', 'hint', 'items', 'answer', 'display', 'audio', 'target'])) {
    errors.push(`${lessonId}: invalid activity fields`)
    return false
  }
  const { id, family, role, kind, prompt, explanation, hint, items, answer, display, audio, target } = value
  const where = `${lessonId}/${typeof family === 'string' ? family : '?'}`
  if (!isSlug(family) || id !== `${lessonId}.${family}` || !isEnum(roles, role) || !isEnum(kinds, kind) || !isArabic(prompt)) {
    errors.push(`${where} needs a stable lesson.family id, role, kind and Arabic prompt`)
    return false
  }
  const start = errors.length
  const validItems = validateTokenList(items, 'p', `${where} items`, options, errors)
  const validDisplay = display === undefined || validateTokenList(display, 'v', `${where} display`, options, errors)
  const validAnswer = stringList(answer)
  if (!validItems || !validDisplay || !validAnswer) {
    if (!validAnswer) errors.push(`${where} answer must be an array of token ids`)
    return false
  }
  const teaching = role === 'INTRODUCE' || role === 'MODEL'
  const answerSet = new Set(answer)
  if (teaching) {
    if (kind !== 'show' || answer.length || (!items.length && !display?.length) || explanation !== '' || hint !== '') {
      errors.push(`${where} must teach using a visible worked example and no answer, feedback or hint`)
    }
  } else {
    if (kind === 'show' || !isArabic(explanation) || !isArabic(hint) || items.length < 2 || !answer.length) {
      errors.push(`${where} needs an interaction, choices, answer, Arabic explanation and Arabic hint`)
    }
    if (answerSet.size !== answer.length || answer.some(key => !items.some(item => item.id === key))) {
      errors.push(`${where} answer refers to missing or repeated tokens`)
    }
    if (!ordered.has(kind) && !sets.has(kind) && answer.length !== 1) {
      errors.push(`${where} needs exactly one correct token`)
    }
    if (kind === 'match' && display?.length !== answer.length) errors.push(`${where} needs one cue per matched token`)
    if (ordered.has(kind) && answer.length !== (target ?? items.length)) errors.push(`${where} needs one answer per ordered slot`)
    if (kind === 'word' && items.some(item => !item.text || item.art)) errors.push(`${where} word pieces must be text`)
    for (const item of items) {
      if (items.some(other => other.id !== item.id && itemSignature(other) === itemSignature(item)
        && (ordered.has(kind) || answerSet.has(other.id) !== answerSet.has(item.id)))) {
        errors.push(`${where} has visually identical tokens whose ids affect correctness`)
        break
      }
    }
  }
  if (target !== undefined && (typeof target !== 'number' || !Number.isInteger(target) || target < 1 || target > items.length)) {
    errors.push(`${where} target must be a whole number between one and the number of choices`)
  }
  if (audio !== undefined && (typeof audio !== 'string' || !/^en\.[a-z][a-z0-9-]*$/.test(audio))) errors.push(`${where} has an invalid pronunciation audio id`)
  if (kind === 'listen' && audio === undefined) errors.push(`${where} listening needs local pronunciation audio`)
  return errors.length === start
}

function validateEnglishLesson(lesson: Lesson, errors: string[]) {
  const introduced = new Set<string>()
  for (const activity of lesson.activities) {
    const audio = activity.audio
    const targetArt = audio && englishArt.get(audio)
    const where = activity.id
    if (!audio || !targetArt) {
      errors.push(`${where}: use a pronunciation clip registered for the English starter vocabulary`)
      continue
    }
    const belongs = (name?: string) => name === targetArt || name?.startsWith(`${targetArt}-`) === true
    if (activity.items.some(item => item.text || !item.art) || activity.display?.some(item => item.text)) {
      errors.push(`${where}: keep English listening choices image-only`)
    }
    if (activity.role === 'INTRODUCE' && activity.items.some(item => belongs(item.art))) introduced.add(audio)
    if (!introduced.has(audio)) errors.push(`${where}: introduce the audio and image before using the word`)
    if (!activity.answer.length) continue
    if (!activity.items.every(item => belongs(item.art) === activity.answer.includes(item.id))) {
      errors.push(`${where}: only the image matching the spoken word can be correct`)
    }
    if (['INDEPENDENT', 'REVIEW', 'TRANSFER'].includes(activity.role)
      && new RegExp(`\\b${targetArt}\\b`, 'i').test(activity.prompt)) {
      errors.push(`${where}: the prompt reveals the English listening target`)
    }
  }
}

function validateLesson(
  value: unknown, availableLessons: Set<string>, availableSources: ReadonlySet<string>, options: Options, errors: string[],
): value is Lesson {
  if (!isRecord(value) || !allowed(value, ['id', 'title', 'objective', 'domain', 'chapter', 'hero', 'story', 'consequence', 'prerequisite', 'source', 'activities'])) {
    errors.push('Lesson must have the fields from the version 1 schema')
    return false
  }
  const { id, title, objective, domain, chapter, hero, story, consequence, prerequisite, source, activities } = value
  if (!isSlug(id) || ![title, objective, story, consequence].every(isArabic) || !isEnum(domains, domain)
    || !(chapter === 1 || chapter === 2 || chapter === 3) || !isEnum(heroes, hero)
    || !stringList(prerequisite) || !isText(source) || !Array.isArray(activities) || activities.length > 40) {
    errors.push(`${typeof id === 'string' ? id : 'Lesson'} has invalid skill metadata or activities`)
    return false
  }
  const start = errors.length
  if (availableLessons.has(id)) errors.push(`${id} duplicates an existing skill id`)
  if (new Set(prerequisite).size !== prerequisite.length
    || prerequisite.some(required => required === id || !availableLessons.has(required))) {
    errors.push(`${id} prerequisites must be unique and defined before this skill`)
  }
  const refs = source.split(';')
  if (new Set(refs).size !== refs.length || refs.some(key => !availableSources.has(key))) {
    errors.push(`${id} references unknown or duplicate source ids`)
  }
  if (activities.map(activity => validateActivity(activity, id, options, errors)).some(result => !result)) return false
  const lesson = value as Lesson
  const families = new Set<string>()
  const scenes = new Set<string>()
  for (const activity of lesson.activities) {
    if (families.has(activity.family)) errors.push(`${id} reuses activity family ${activity.family}`)
    families.add(activity.family)
    const signature = activitySignature(activity)
    if (scenes.has(signature)) errors.push(`${id} repeats the scene from another activity`)
    scenes.add(signature)
  }
  for (const role of roles) {
    const required = role === 'REVIEW' || role === 'TRANSFER' ? 2 : 1
    if (lesson.activities.filter(activity => activity.role === role).length < required) {
      errors.push(`${id} needs ${required} distinct ${role} example(s)`)
    }
  }
  for (const [index, role] of roles.slice(0, 5).entries()) {
    const first = lesson.activities.findIndex(activity => activity.role === role)
    const previous = roles[index - 1]
    if (previous && lesson.activities.some((activity, i) => activity.role === previous && i > first)) {
      errors.push(`${id} must teach, model and guide before asking for independent examples and story application`)
      break
    }
  }
  if (lesson.domain === 'en') validateEnglishLesson(lesson, errors)
  availableLessons.add(id)
  return errors.length === start
}

export function validatePack(value: unknown, options: Options): { pack?: Pack; errors: string[] } {
  if (!isRecord(value) || !allowed(value, ['format', 'packId', 'attribution', 'sources', 'lessons']) || value.format !== 'takka-content-v1'
    || !isSlug(value.packId) || !isRecord(value.attribution) || !allowed(value.attribution, ['author', 'origin'])
    || !isText(value.attribution.author) || !isText(value.attribution.origin)
    || !Array.isArray(value.sources) || value.sources.length > 100
    || !Array.isArray(value.lessons) || !value.lessons.length || value.lessons.length > 100) {
    return { errors: ['Invalid version 1 authoring pack. Provide attribution, a source register and 1–100 lessons.'] }
  }
  const errors: string[] = []
  const packetSources = new Set<string>()
  const availableSources = new Set(options.knownSources)
  for (const source of value.sources) {
    if (!isRecord(source) || !allowed(source, ['id', 'title', 'url', 'consulted', 'scope']) || !isSlug(source.id)
      || !isText(source.title) || !isSourceUrl(source.url) || !isDay(source.consulted) || !isText(source.scope)) {
      errors.push('Source entry must have a stable id, title, public HTTPS URL, consultation date and scope')
      continue
    }
    if (packetSources.has(source.id) || availableSources.has(source.id)) errors.push(`Duplicate source id: ${source.id}`)
    packetSources.add(source.id)
    availableSources.add(source.id)
  }
  const availableLessons = new Set(options.knownLessons)
  for (const lesson of value.lessons) validateLesson(lesson, availableLessons, availableSources, options, errors)
  return errors.length ? { errors } : { pack: value as Pack, errors }
}

export function audit(pack: Pack) {
  const activities = pack.lessons.flatMap(lesson => lesson.activities)
  const histogram = <T extends string>(keys: readonly T[], found: T[]) =>
    Object.fromEntries(keys.map(key => [key, found.filter(value => value === key).length]))
  return {
    format: 'takka-audit-v1',
    packId: pack.packId,
    attribution: pack.attribution,
    structure: 'passed',
    lessonCount: pack.lessons.length,
    activityCount: activities.length,
    domains: histogram(domains, pack.lessons.map(lesson => lesson.domain)),
    roles: histogram(roles, activities.map(activity => activity.role)),
    kinds: histogram(kinds, activities.map(activity => activity.kind)),
    skillMap: pack.lessons.map(({ id, title, objective, domain, chapter, prerequisite, source }) =>
      ({ id, title, objective, domain, chapter, prerequisite, sources: source.split(';') })),
    reviewQueue: pack.lessons.map(({ id, domain }) => ({
      lessonId: id,
      educationalReview: 'pending',
      ...(domain === 'islam' && { qualifiedIslamicReview: 'pending' }),
      ...(domain === 'en' && { pronunciationReview: 'pending' }),
    })),
  }
}
