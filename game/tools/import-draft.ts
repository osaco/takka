// Read-only. Never import submissions into the game or write to the release tree.
import { createHash } from 'node:crypto'
import { closeSync, lstatSync, openSync, readSync } from 'node:fs'
import { basename } from 'node:path'
import { lessons } from '../src/lessons'
import { objectArtKeys } from '../src/ObjectArt'
import sources from '../../content/authoring/sources.json'
import { inspectDraft } from './draft-intake'

const limit = 256 * 1024
const files = process.argv.slice(2)
if (!files.length || files.length > 60) {
  console.error('Use npm run -s draft:check -- path/to/jobId.json [additional drafts, up to 60]')
  process.exit(2)
}

const options = {
  art: new Set(objectArtKeys),
  knownSources: new Set(sources.map(source => source.id)),
  knownLessons: new Set(lessons.map(lesson => lesson.id)),
}
function readDraft(filename: string) {
  const stat = lstatSync(filename)
  if (!/\.json$/i.test(filename) || !stat.isFile() || stat.size > limit)
    throw new Error('Expected a regular .json file of at most 256 KiB')
  const fd = openSync(filename, 'r')
  try {
    const buffer = Buffer.alloc(limit + 1)
    let size = 0
    while (size <= limit) {
      const n = readSync(fd, buffer, size, buffer.length - size, null)
      if (!n) break
      size += n
    }
    if (size > limit) throw new Error('Draft exceeds 256 KiB')
    return buffer.subarray(0, size)
  } finally {
    closeSync(fd)
  }
}

const reports = files.map(path => {
  const filename = basename(path)
  let sha256: string | undefined
  try {
    const bytes = readDraft(path)
    sha256 = createHash('sha256').update(bytes).digest('hex')
    const draft: unknown = JSON.parse(new TextDecoder('utf-8', { fatal: true }).decode(bytes))
    const report = inspectDraft(draft, options)
    if (report.decision === 'preview_only') {
      // A later level may reference earlier validated drafts in this same run.
      options.knownLessons.add(report.preview.lessons[0].id)
    }
    return { filename, sha256, ...report }
  } catch (error) {
    const reason = error instanceof SyntaxError ? 'Invalid JSON' : error instanceof Error ? error.message : 'Could not read draft'
    return { filename, sha256, decision: 'rejected', errors: [reason] }
  }
})
console.log(JSON.stringify({ format: 'takka-intake-report-v1', publishable: false, reports }, null, 2))
if (reports.some(report => report.decision !== 'preview_only')) process.exitCode = 1
