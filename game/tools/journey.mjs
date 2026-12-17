import assert from 'node:assert/strict'
import { createReadStream } from 'node:fs'
import { mkdir, readFile, stat } from 'node:fs/promises'
import { createServer } from 'node:http'
import { extname, isAbsolute, relative, resolve, sep } from 'node:path'
import { fileURLToPath } from 'node:url'
import axe from 'axe-core'
import { chromium } from 'playwright'
import { register } from 'tsx/esm/api'

const unregister = register()
const { lessons } = await import('../src/lessons.ts')
const { stages } = await import('../src/stages.ts')
unregister()
const voices = JSON.parse(await readFile(new URL('../src/voices.json', import.meta.url), 'utf8'))
const vocabulary = voices.filter(c=>c.language==='en-US')
const dist = fileURLToPath(new URL('../dist/', import.meta.url))
const evidence = fileURLToPath(new URL('../../docs/evidence/', import.meta.url))
const screenshots = process.argv.includes('--screenshots')
const saveKey = 'takka2.valley.profiles.v1'
const types = {
  '.css': 'text/css', '.html': 'text/html; charset=utf-8', '.js': 'text/javascript',
  '.mp3': 'audio/mpeg', '.ogg': 'audio/ogg', '.wav': 'audio/wav', '.svg': 'image/svg+xml',
  '.webmanifest': 'application/manifest+json', '.webp': 'image/webp', '.woff2': 'font/woff2',
}
const hiddenWhenPlaced = new Set(['build', 'match', 'move', 'order', 'sort', 'word'])

assert.equal(stages.length, 10, 'The path must have ten stages')
assert(stages.every(stage => stage.levels.length === 5), 'Every stage must have five playable lessons')
assert.deepEqual(stages.flatMap(stage => stage.levels.map(level => level.id)), lessons.map(lesson => lesson.id))
assert.equal(new Set(lessons.map(lesson => lesson.id)).size, 50, 'All 50 playable lessons must be distinct')
const stageByLevel = new Map(stages.flatMap(stage => stage.levels.map(level => [level.id, stage])))

await stat(resolve(dist, 'sw.js')).catch(() => { throw Error('Build the offline distribution before running the browser journey.') })
if (screenshots) await mkdir(evidence, { recursive: true })

const server = createServer(async (request, response) => {
  try {
    const pathname = decodeURIComponent(new URL(request.url, 'http://127.0.0.1').pathname)
    const file = resolve(dist, pathname === '/' ? 'index.html' : `.${pathname}`)
    const inside = relative(dist, file)
    assert(inside && !isAbsolute(inside) && inside !== '..' && !inside.startsWith(`..${sep}`))
    const info = await stat(file)
    assert(info.isFile())
    response.writeHead(200, { 'Content-Type': types[extname(file)] ?? 'application/octet-stream', 'Content-Length': info.size })
    createReadStream(file).pipe(response)
  } catch {
    response.writeHead(404).end()
  }
})
await new Promise(resolve => server.listen(0, '127.0.0.1', resolve))
const origin = `http://127.0.0.1:${server.address().port}`
const visitedKinds = new Set()
const audits = []
const browserErrors = []
const outbound = new Set()
let browser

try {
  browser = await chromium.launch({ executablePath: process.env.TAKKA_CHROMIUM, channel: process.env.TAKKA_BROWSER_CHANNEL || undefined })
  const context = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true,
    deviceScaleFactor: 1, timezoneId: 'Asia/Hebron', acceptDownloads: true })
  context.on('request', request => {
    const url = new URL(request.url())
    if ((url.protocol === 'http:' || url.protocol === 'https:') && url.origin !== origin) outbound.add(url.href)
  })
  const page = await context.newPage()
  await page.addInitScript(()=>{
    window.playedAudio=[]
    const NativeAudio=window.Audio
    window.Audio=class extends NativeAudio {
      constructor(url){
        super(url)
        this.addEventListener('playing',()=>window.playedAudio.push(new URL(this.src).pathname))
      }
    }
  })
  page.setDefaultTimeout(25_000)
  page.on('pageerror', error => browserErrors.push(error.message))
  const button = (name, exact = true) => page.getByRole('button', { name, exact })
  const saved = () => page.evaluate(key => JSON.parse(localStorage.getItem(key)), saveKey)
  const profile = async () => {
    const save = await saved()
    return save.profiles.find(item => item.id === save.active)
  }
  const progress = async () => (await profile()).learning
  const setDay = day => page.clock.setFixedTime(new Date(`2026-12-${day}T12:00:00+02:00`))

  async function shot(name) {
    if (!screenshots) return
    await page.locator('main').evaluate(element => document.fonts.ready.then(() => element.getBoundingClientRect().width))
    await page.screenshot({ path: resolve(evidence, `${name}.png`), animations: 'disabled', fullPage: true })
  }

  async function audit(name) {
    await page.addScriptTag({ content: axe.source })
    const violations = await page.evaluate(async () => {
      const result = await window.axe.run(document, { runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'] } })
      return result.violations.map(({ id, impact, nodes }) => ({ id, impact, targets: nodes.map(node => node.target.join(' > ')) }))
    })
    audits.push({ name, violations })
    if(violations.length) console.error(name,JSON.stringify(violations))
    const overflows = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth)
    assert(!overflows, `${name} overflows the viewport`)
  }

  async function showStage(stage) {
    await page.locator('.tabs').getByRole('button', { name: stage.title, exact: true }).click()
    assert.equal(await page.locator('.node').count(), 5, `${stage.title} must show exactly five playable lessons`)
  }

  async function openLesson(lesson) {
    await showStage(stageByLevel.get(lesson.id))
    await page.locator('.node').filter({ hasText: lesson.title }).click()
    assert.equal((await progress()).active.lessonId, lesson.id)
  }

  async function assertVisibleScene(activity) {
    assert.equal(await page.locator('.prompt').innerText(), activity.prompt)
    const html = await page.locator('.activity-body').innerHTML()
    assert(!html.includes(activity.id), `Visible HTML includes activity ID: ${activity.id}`)
    assert(!/data-(?:answer|correct|family|key)\b|\b(?:id|value)="[pv]\d+"/u.test(html), 'Visible HTML contains answer metadata')
    if (activity.answer.length) assert(!await page.locator('.feedback').count())
    for (const option of await page.locator('.activity-options button').all()) {
      assert(await option.getAttribute('aria-label'), `Unnamed control in ${activity.id}`)
    }
    visitedKinds.add(activity.kind)
  }

  async function choose(activity, indices, removed = []) {
    for (const index of indices) {
      const preceding = removed.filter(position => position < index).length
      await page.locator('.activity-options button').nth(index - preceding).click()
      if (hiddenWhenPlaced.has(activity.kind)) removed.push(index)
    }
  }

  async function reloadAndResume() {
    await page.reload({ waitUntil: 'domcontentloaded' })
    await button('تابع الرحلة').click()
  }

  let simulatedMistake = false
  let failedApplication = false
  async function playActivities(lesson, { testErrors = false, capture = false } = {}) {
    const roles = []
    for (let step = 0; step < 25; step++) {
      const active = (await progress()).active
      if (!active || active.phase !== 'activity') break
      const activity = lesson.activities.find(item => item.id === active.queue[active.index])
      assert(activity, `Unknown activity ${active.queue[active.index]}`)
      roles.push(activity.role)
      await assertVisibleScene(activity)
      if (!activity.answer.length) {
        if (capture && activity.role === 'MODEL') {
          await audit('worked example')
          await shot('04-model-mobile')
        }
        await button('متابعة').click()
        continue
      }
      const mathError = testErrors && lesson.id === lessons[0].id && activity.role === 'INDEPENDENT' && !simulatedMistake
      const applicationError = testErrors && lesson.id === lessons[1].id && activity.role === 'APPLY' && !failedApplication
      const indices = activity.answer.map(id => activity.items.findIndex(item => item.id === id))
      const wrong = mathError || applicationError
      if (capture && activity.role === 'GUIDED' && activity.kind === 'count') {
        assert(await page.locator('.hint').isVisible(), 'Guided practice has immediate help')
        await audit('guided counting')
        await shot('05-count-mobile')
      }
      if (wrong) {
        const distractor = activity.items.findIndex(item => !activity.answer.includes(item.id))
        assert(distractor >= 0)
        await choose(activity, [distractor])
        if (mathError) {
          simulatedMistake = true
          await reloadAndResume()
          assert.deepEqual((await progress()).active.selection, [distractor])
          assert.equal(await page.locator('.activity-options button[aria-pressed=true]').count(), 1)
        } else failedApplication = true
      } else {
        if (capture && activity.kind === 'move') {
          await page.locator('.activity-options button').nth(indices[0]).dragTo(page.locator('.activity-tray'))
          assert.deepEqual((await progress()).active.selection, [indices[0]], 'Dragging places the card in the tray')
          await choose(activity, indices.slice(1), [indices[0]])
        } else {
          await choose(activity, indices)
        }
      }
      if (capture && activity.role === 'APPLY') {
        await audit('drag-or-tap application')
        await shot('07-application-mobile')
      }
      await button('تحقّق').click()
      assert.equal((await progress()).active.feedback, wrong ? 'try-again' : 'correct', activity.id)
      if (mathError) {
        const submissions = (await progress()).attempts.length
        await reloadAndResume()
        assert.equal((await progress()).attempts.length, submissions)
        assert.equal(await page.locator('.feedback p').innerText(), activity.explanation)
        await audit('saved corrective feedback')
        await shot('06-correction-mobile')
      }
      await button('متابعة').click()
    }
    assert.notEqual((await progress()).active?.phase, 'activity', `${lesson.id} ran beyond the activity bound`)
    return roles
  }

  await setDay('06')
  await page.goto(origin, { waitUntil: 'domcontentloaded' })
  await page.waitForFunction(() => navigator.serviceWorker.controller, undefined, { timeout: 45_000 })
  await page.getByText('جاهز دون إنترنت', { exact: true }).waitFor()
  await audit('landing')
  await shot('01-landing-mobile')
  await button('سلّم على موجة').click()
  await page.locator('.heroFriend .is-hopping').waitFor()
  await page.emulateMedia({reducedMotion:'reduce'})
  await page.locator('.app.quiet').waitFor()
  assert(await button('أغنية تكة').isDisabled())
  await button('سلّم على موجة').click()
  assert.equal(await page.locator('.heroFriend .is-hopping').count(),0)
  await page.emulateMedia({reducedMotion:'no-preference'})
  await page.locator('.app.quiet').waitFor({state:'detached'})
  await button('أغنية تكة').click()
  await page.waitForFunction(()=>window.playedAudio.includes('/audio/music/theme.mp3'))
  await button('إيقاف أغنية تكة').click()
  await button('ترحيب موجة').click()
  await page.waitForFunction(()=>window.playedAudio.includes('/audio/voice/welcome.mp3'))
  const scale=page.locator('.balanceLab')
  const beforePractice=await saved()
  await scale.locator('summary').click()
  await button('صحّح لموجة').click()
  await button('أضف بلورة من اليمين').click()
  await button('أضف بلورة من اليمين').click()
  await button('جرّب مسألة أخرى').click()
  await button('أزل بلورة من اليمين').click()
  assert.match(await scale.getByRole('status').innerText(),/توازن الميزان/)
  await scale.locator('summary').click()
  assert.deepEqual(await saved(),beforePractice)
  const beforeGuide = await saved()
  await button('كيف نلعب؟').click()
  const guide = page.getByRole('region',{name:'تجربة طريقة اللعب'})
  assert(await guide.getByRole('button',{name:'تحقّق'}).isDisabled())
  await guide.getByRole('button',{name:'اختر البلّورة'}).click()
  await guide.getByRole('button',{name:'تحقّق'}).click()
  await guide.getByRole('button',{name:'أعد التجربة'}).click()
  assert.deepEqual(await saved(),beforeGuide)
  await button('كيف نلعب؟').click()
  await button('ابدأ الرحلة').click()
  assert.equal(await page.locator('.tabs button').count(), stages.length)
  assert.equal(await page.locator('.stageStamp').count(), 0)
  await showStage(stages[3])
  assert.equal(await page.locator('.node:disabled').count(), 5, 'Expansion is locked on a new profile')
  await showStage(stages[0])
  await audit('path')
  await shot('02-path-mobile')
  await openLesson(lessons[0])
  assert.equal((await progress()).active.phase, 'story')
  await shot('03-story-mobile')

  await context.setOffline(true)
  await reloadAndResume()
  assert.equal((await progress()).active.phase, 'story')
  const cacheUrls = await page.evaluate(async()=> (await (await caches.open((await caches.keys()).find(k=>k.startsWith('takka2-journey-')))).keys()).map(r=>r.url))
  assert(!cacheUrls.some(url=>url.includes('/audio/ar.')))
  const englishClip = voices.find(clip => clip.id === 'en.home')
  assert(englishClip, 'Missing local English pronunciation clip')
  const sound = await page.evaluate(async path => {
    const response = await fetch(path, { headers: { Range: 'bytes=0-127' } })
    const player = new Audio(path)
    const duration = await new Promise((resolve, reject) => {
      player.onloadedmetadata = () => resolve(player.duration)
      player.onerror = () => reject(new Error('Could not decode the cached clip.'))
    })
    return { status: response.status, bytes: (await response.arrayBuffer()).byteLength, duration }
  }, `/${englishClip.file}`)
  assert.equal(sound.status, 206)
  assert.equal(sound.bytes, 128)
  assert(sound.duration > 0)
  const living=cacheUrls.filter(url=>/\/audio\/(voice|music|sfx)\/.+\.mp3$/.test(url))
  for(const {id} of lessons)for(const kind of ['story','consequence']){
    assert(living.includes(origin+'/audio/voice/'+kind+'-'+id+'.mp3'),kind+' '+id)
  }
  assert(living.filter(url=>url.includes('/sfx/')).length>=18)
  assert(living.filter(url=>url.includes('/music/')).length>=2)
  const decoded = await page.evaluate(async files => {
    const audio = new OfflineAudioContext(1, 1, 22050)
    for (const file of files) {
      const res = await fetch(file)
      if (!res.ok) throw Error(file)
      const pcm = await audio.decodeAudioData(await res.arrayBuffer())
      if (pcm.duration < 0.08 || !pcm.getChannelData(0).some(v => Math.abs(v) > 0.002)) throw Error('Silent clip '+file)
    }
    return files.length
  }, [...vocabulary.map(clip => './'+clip.file), './audio/chime.wav',...living])
  console.log('Decoded non-silent local audio offline:', decoded)
  await button('اسمع الحكاية').click()
  await page.waitForFunction(id=>window.playedAudio.includes('/audio/voice/story-'+id+'.mp3'),lessons[0].id)
  await page.locator('.storyArt img').evaluate(image => image.decode())

  for (const [index, lesson] of lessons.entries()) {
    if (index % 5 === 0) console.log('Playing stage',index/5+1)
    if (index) await openLesson(lesson)
    await button(index ? 'تخطّ الحكاية' : 'انطلق').click()
    if(!index){
      await page.locator('.teacher .takka-hoppable').click()
      await page.locator('.teacher .is-hopping').waitFor()
    }
    const played = await playActivities(lesson, { testErrors: true, capture: index === 0 })
    assert(played.indexOf('INTRODUCE') < played.indexOf('INDEPENDENT'))
    assert(played.indexOf('MODEL') < played.indexOf('INDEPENDENT'))
    assert(played.indexOf('GUIDED') < played.indexOf('INDEPENDENT'))
    if (!index) assert(played.includes('REMEDIATE'))
    const learning = await progress()
    assert.equal(learning.active.phase, 'consequence')
    assert.equal(learning.active.applied, index !== 1)
    assert.equal(await page.locator('.storyArt.lit').count(), index === 1 ? 0 : 1)
    assert.equal(learning.completed[lesson.id], '2026-12-06')
    if (!index) {
      await page.waitForFunction(id=>window.playedAudio.includes('/audio/voice/consequence-'+id+'.mp3'),lesson.id)
      await shot('08-consequence-mobile')
    }
    await button('العودة إلى الطريق').click()
    const stage = stageByLevel.get(lesson.id)
    await showStage(stage)
    const cleared = stage.levels.every(level => Object.hasOwn(learning.completed, level.id))
    assert.equal(await page.locator('.stageStamp').isVisible(), cleared, `${stage.title} stamp follows all five completions`)
    if (!index) {
      assert(await page.locator('.node').filter({ hasText: stage.levels[1].title }).isEnabled(), 'The next level unlocks')
      assert(await page.locator('.node').filter({ hasText: stage.levels[2].title }).isDisabled(), 'Later levels remain locked')
    }
    if (index === 0) {
      await button('افتح الصندوق').click()
      assert.equal(await page.locator('.daily__particle').count(),8)
      await page.waitForFunction(()=>window.playedAudio.includes('/audio/voice/cheer-chest.mp3'))
      assert.deepEqual((await profile()).opened,['2026-12-06'])
      await shot('15-open-chest')
      await reloadAndResume()
      assert.equal(await page.locator('.daily__open').count(),0)
      assert.deepEqual((await profile()).opened,['2026-12-06'])
    }
    if (index === 4) {
      await audit('first completed stage')
      await shot('11-stage-stamp-mobile')
    }
  }
  console.log(`Offline journey completed ${lessons.length} lessons, earned ${stages.length} stage stamps and used ${visitedKinds.size} activity kinds.`)

  await showStage(stages[0])
  const beforeRecap = await progress()
  await page.locator('.trail li').filter({ hasText: lessons[0].title }).getByRole('button', { name: 'اعرض الحكاية' }).click()
  assert.deepEqual(await progress(), beforeRecap)
  await page.locator('.storyRecap').getByRole('button', { name: 'إغلاق' }).click()
  assert.equal(await page.locator('.reviewCard').count(), 0)
  for (const [day, expected] of [['07', 'REVIEW'], ['10', 'TRANSFER'], ['17', 'REVIEW'], ['24', 'TRANSFER']]) {
    console.log('Review day',day)
    await setDay(day)
    await page.reload({ waitUntil: 'domcontentloaded' })
    await button('تابع الرحلة').click()
    for (const lesson of lessons) {
      await page.locator('.reviewCard').click()
      assert.equal((await progress()).active.lessonId, lesson.id)
      assert.deepEqual(await playActivities(lesson), [expected])
    }
    assert.equal(await page.locator('.reviewCard').count(), 0)
    assert.equal(await page.locator('.reviewLights svg').count(),5)
    assert.equal(await page.locator('.reviewLights [fill="#ffca5e"]').count(),5)
  }
  const afterReview = await progress()
  const fresh = afterReview.attempts.filter(attempt => attempt.lessonId === lessons[0].id && attempt.eligible)
  assert.equal(fresh.length, 4)
  assert.equal(new Set(fresh.map(attempt => attempt.activityId)).size, 4)
  assert.equal(new Set(fresh.map(attempt => attempt.day)).size, 4)
  assert(fresh.some(attempt => attempt.role === 'TRANSFER'))
  for (const lesson of lessons) {
    const delayed = afterReview.attempts.filter(a => a.lessonId === lesson.id && ['REVIEW','TRANSFER'].includes(a.role))
    const expectedIds = lesson.activities.filter(a => ['REVIEW','TRANSFER'].includes(a.role)).map(a => a.id)
    assert.deepEqual(delayed.map(a => a.activityId).sort(), expectedIds.sort())
    assert(delayed.every(a => a.eligible && a.correct && a.fresh && !a.hinted))
  }
  const allKinds = new Set(lessons.flatMap(l => l.activities.map(a => a.kind)))
  assert.deepEqual(visitedKinds, allKinds)
  console.log('Completed all fresh delayed scenes and exercised', visitedKinds.size, 'authored interaction kinds.')

  await setDay('31')
  await page.reload({ waitUntil: 'domcontentloaded' })
  await button('تابع الرحلة').click()
  await page.locator('.reviewCard').click()
  assert.equal((await progress()).active.lessonId, lessons[0].id)
  assert.equal((await progress()).active.queue[0], fresh[0].activityId, 'Maintenance starts with the oldest example')
  assert.deepEqual(await playActivities(lessons[0]), ['REVIEW'])
  const maintenance = (await progress()).attempts.at(-1)
  assert.equal(maintenance.activityId, fresh[0].activityId)
  assert.equal(maintenance.fresh, false)
  assert.equal(maintenance.eligible, false)

  await button('للأسرة').click()
  const summary = page.locator('summary').filter({ hasText: lessons[0].title })
  assert.match(await summary.innerText(), /أتقنها/u)
  await summary.click()
  await audit('caregiver progress')
  await shot('09-caregiver-mobile')
  const original = await profile()
  const downloadEvent = page.waitForEvent('download')
  await button('تنزيل نسخة').click()
  const downloaded = await downloadEvent
  assert.equal(downloaded.suggestedFilename(), 'takka-valley-backup.json')
  const backup = await readFile(await downloaded.path())
  assert.equal(JSON.parse(backup).active, original.id)
  await page.getByRole('textbox', { name: 'اسم مستعار' }).fill('نور')
  await button('إضافة طفل').click()
  assert.deepEqual((await progress()).completed, {})
  assert.equal((await profile()).opened,undefined)
  const importer = page.locator('input[type=file]')
  await importer.setInputFiles({ name: 'invalid.json', mimeType: 'application/json', buffer: Buffer.from('{}') })
  await page.getByText('تعذّرت الاستعادة. لم تتغيّر الملفات الحالية.').waitFor()
  assert.equal((await saved()).profiles.length, 2)
  await importer.setInputFiles({ name: 'backup.json', mimeType: 'application/json', buffer: backup })
  await page.getByText('أضيفت الملفات المستعادة.').waitFor()
  const imported = await profile()
  assert.notEqual(imported.id, original.id)
  assert.deepEqual(imported.learning, original.learning)
  assert.deepEqual(imported.opened, original.opened)
  assert.equal((await saved()).profiles.length, 3)

  await page.getByRole('checkbox', { name: /وضع هادئ/u }).check()
  await page.setViewportSize({ width: 320, height: 720 })
  await button('إلى الرحلة').click()
  await openLesson(lessons[0])
  assert.equal((await progress()).active.mode, 'replay')
  await button('انطلق').click()
  assert.equal(await page.locator('.activity-object').first().evaluate(node => getComputedStyle(node).animationName), 'none')
  await audit('320 px reduced-motion demonstration')
  await shot('10-quiet-320px')

  assert.deepEqual(browserErrors, [], 'Browser JavaScript errors')
  assert.deepEqual([...outbound], [], 'External requests')
  const failures = audits.filter(result => result.violations.length > 0)
  assert.deepEqual(failures, [], `Accessibility violations: ${JSON.stringify(failures)}`)
  console.log(`Passed ${audits.length} axe scans, offline audio decode and reload, spaced transfer, backup round trip and profile isolation.`)
} finally {
  await browser?.close()
  await new Promise(resolve => server.close(resolve))
}
