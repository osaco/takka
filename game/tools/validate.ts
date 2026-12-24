import { createHash } from 'node:crypto'
import { existsSync, lstatSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { basename, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { lessons } from '../src/lessons'
import { objectArtKeys } from '../src/ObjectArt'
import { validateDialogueSystem } from '../src/dialogue-engine'
import { DIALOGUE_CHAINS } from '../src/dialogue-scripts'
import { audit, validatePack, type Pack, type Source } from './content-validator'

const authoring = fileURLToPath(new URL('../../content/authoring/', import.meta.url))
const art = new Set(objectArtKeys)
const maxFileBytes = 1_000_000
const json = (value: unknown) => JSON.stringify(value, null, 2)
const parse = (input: string): unknown => JSON.parse(input.replace(/^\uFEFF/, ''))
const sources = parse(readFileSync(join(authoring, 'sources.json'), 'utf8')) as Source[]
const starter: Pack = {
  format: 'takka-content-v1',
  packId: 'takka-first-region',
  attribution: { author: 'Codex curriculum workstream', origin: 'Original authored material with public references' },
  sources,
  lessons,
}

function importInbox(filename: string) {
  if (basename(filename) !== filename || !/^[a-z0-9][a-z0-9-]{0,79}\.json$/i.test(filename)) {
    throw new Error('Provide a simple JSON filename from content/authoring/inbox')
  }
  const inputPath = join(authoring, 'inbox', filename)
  const stat = lstatSync(inputPath)
  if (!stat.isFile() || stat.size > maxFileBytes) throw new Error('The inbox entry must be a regular JSON file of at most 1 MB')
  const bytes = readFileSync(inputPath)
  const checksum = createHash('sha256').update(bytes).digest('hex')
  const input = bytes.toString('utf8')
  const digest = { filename, sha256: checksum }
  let value: unknown
  let result: ReturnType<typeof validatePack>
  try {
    value = parse(input)
    result = validatePack(value, {
      art,
      knownSources: new Set(sources.map(source => source.id)),
      knownLessons: new Set(lessons.map(lesson => lesson.id)),
    })
  } catch (error) {
    result = { errors: [error instanceof SyntaxError ? 'Invalid JSON input' : 'Could not validate input'] }
  }
  const decision = result.pack ? 'validated' : 'rejected'
  const output = join(authoring, decision, `${checksum}.json`)
  const report = result.pack
    ? { ...digest, pack: result.pack, report: audit(result.pack) }
    : { ...digest, input, errors: result.errors }
  mkdirSync(join(authoring, decision), { recursive: true })
  if (!existsSync(output)) {
    try {
      writeFileSync(output, `${json(report)}\n`, { flag: 'wx', encoding: 'utf8' })
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code !== 'EEXIST') throw error
    }
  }
  console.log(json({ ...digest, decision, report: `content/authoring/${decision}/${checksum}.json`, errors: result.errors }))
  if (!result.pack) process.exitCode = 1
}

try {
  const [action, filename, ...extra] = process.argv.slice(2)
  if (action === '--import' && filename && !extra.length) {
    importInbox(filename)
  } else if ((!action || action === '--audit' || action === '--export') && !filename) {
    const result = validatePack(starter, { art })
    if (!result.pack) throw new Error(result.errors.join('\n'))
    const dialogueErrors = validateDialogueSystem(DIALOGUE_CHAINS)
    if (dialogueErrors.length) throw new Error(dialogueErrors.join('\n'))
    const report = audit(result.pack)
    if (action === '--audit') console.log(json(report))
    else if (action === '--export') console.log(json(result.pack))
    else console.log(`Validated ${report.lessonCount} skills and ${report.activityCount} activities. Human curriculum review remains pending.`)
  } else {
    throw new Error('Use npm run validate -- [--audit | --export | --import filename.json]')
  }
} catch (error) {
  console.error(error instanceof Error ? error.message : error)
  process.exitCode = 1
}
