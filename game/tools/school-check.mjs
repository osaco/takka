import assert from 'node:assert/strict'
import { createReadStream } from 'node:fs'
import { mkdir, stat, readFile } from 'node:fs/promises'
import { createServer } from 'node:http'
import { extname, isAbsolute, relative, resolve, sep } from 'node:path'
import { fileURLToPath } from 'node:url'
import axe from 'axe-core'
import { chromium } from 'playwright'
import { register } from 'tsx/esm/api'

const unregister = register()
const { schoolLessons: lessons } = await import('../src/school-catalog.ts')
unregister()
assert.equal(new Set(lessons.map(l => l.id)).size, 120)

const dist = fileURLToPath(new URL('../dist-grades/', import.meta.url))
const evidence = fileURLToPath(new URL('../../docs/evidence/', import.meta.url))
const screenshots = process.argv.includes('--screenshots')
const key = 'takka2.grades.preview.v1'
const productionKey = 'takka2.valley.profiles.v1'
const mime = {
  '.js': 'text/javascript', '.css': 'text/css', '.html': 'text/html; charset=utf-8',
  '.json': 'application/json', '.webmanifest': 'application/manifest+json', '.svg': 'image/svg+xml',
  '.webp': 'image/webp', '.png': 'image/png', '.woff2': 'font/woff2', '.wav': 'audio/wav',
  '.mp3': 'audio/mpeg', '.ogg': 'audio/ogg',
}
await stat(resolve(dist, 'sw.js')).catch(() => { throw Error('Build dist-grades including the offline worker first.') })
if (screenshots) await mkdir(evidence, {recursive: true})
const server = createServer(async (request, response) => {
  try {
    const path = decodeURIComponent(new URL(request.url, 'http://127.0.0.1').pathname)
    const file = resolve(dist, path === '/' ? 'index.html' : '.' + path)
    const inside = relative(dist, file)
    assert(inside && !isAbsolute(inside) && inside !== '..' && !inside.startsWith('..' + sep))
    const info = await stat(file)
    assert(info.isFile())
    response.writeHead(200, {'Content-Type': mime[extname(file)] ?? 'application/octet-stream', 'Content-Length': info.size})
    createReadStream(file).pipe(response)
  } catch {
    response.writeHead(404).end()
  }
})
await new Promise(done => server.listen(0, '127.0.0.1', done))
const origin = 'http://127.0.0.1:' + server.address().port
const hidden = new Set(['order', 'match', 'word', 'build', 'sort', 'move'])
const errors = []
const external = new Set()
const scans = []
let browser

try {
  browser = await chromium.launch({
    executablePath: process.env.TAKKA_CHROMIUM,
    channel: process.env.TAKKA_BROWSER_CHANNEL || undefined,
  })
  const context = await browser.newContext({
    viewport: {width: 390, height: 844}, isMobile: true, hasTouch: true,
    deviceScaleFactor: 1, timezoneId: 'Asia/Hebron',
  })
  context.on('request', request => {
    const url = new URL(request.url())
    if (['http:', 'https:'].includes(url.protocol) && url.origin !== origin) external.add(url.href)
  })
  const page = await context.newPage()
  page.setDefaultTimeout(15_000)
  page.on('pageerror', error => errors.push(error.message))
  const button = name => page.getByRole('button', {name, exact: true})
  const desk = page.locator('.schoolDesk')
  const grades = desk.locator('.schoolGrades button')
  const load = storageKey => page.evaluate(k => JSON.parse(localStorage.getItem(k)), storageKey)
  async function profile() {
    const data = await load(key)
    assert(data, 'Missing isolated preview save')
    return data.profiles.find(p => p.id === data.active)
  }
  const progress = async () => (await profile()).school
  const setDay = day => page.clock.setFixedTime(new Date('2026-12-' + day + 'T12:00:00+02:00'))

  async function inspect(name) {
    await page.evaluate(() => document.fonts.ready.then(() => true))
    assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), name + ' overflows mobile viewport')
    if (screenshots) {
      await page.screenshot({path: resolve(evidence, 'grades-' + name + '.png'), animations: 'disabled', fullPage: true})
    }
    await page.addScriptTag({content: axe.source})
    const violations = await page.evaluate(async () => {
      const result = await window.axe.run(document, {runOnly: {type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']}})
      return result.violations.map(({id, impact, nodes}) => ({id, impact, targets: nodes.map(node => node.target)}))
    })
    scans.push({name, violations})
    if (violations.length) console.error(name, JSON.stringify(violations))
  }

  async function openSchool() {
    await button('دروس صفّي').click()
    await desk.waitFor()
    assert.equal(await grades.count(), 6)
  }

  async function play(lesson, capture = false) {
    const roles = []
    for (let step = 0; step < 15; step++) {
      const a = (await progress()).active
      if (a?.phase !== 'activity') break
      assert.equal(a.lessonId, lesson.id)
      const activity = lesson.activities.find(item => item.id === a.queue[a.index])
      assert(activity, 'Unknown scene ' + a.queue[a.index])
      const prompt=await page.locator('.prompt').evaluate(el=>{
        const copy=el.cloneNode(true)
        for(const word of copy.querySelectorAll('.powerWord'))word.replaceWith('^')
        return copy.textContent.trim()
      })
      assert.equal(prompt,activity.prompt.trim())
      const body = page.locator('.activity-body')
      assert(!/data-(?:answer|correct|family|key)\b|\b(?:id|value)="[pv]\d+"/u.test(await body.innerHTML()))
      if(activity.role==='MODEL'&&/g06-math.*l0[345]$/.test(lesson.id)&&lesson.id.includes('s01')){
        assert(await page.locator('.prompt bdi[dir=ltr],.activity-body bdi[dir=ltr]').count(),activity.id)
        await inspect('operations-'+lesson.id.slice(-7))
      }
      if(activity.role==='MODEL'&&lesson.id.includes('g06-math-t1-s02')){
        if(JSON.stringify(activity).includes('^'))assert(await page.locator('sup').count(),activity.id)
        await inspect('powers-'+lesson.id.slice(-3))
      }
      if(activity.role==='INTRODUCE'&&/g01-(ar.*l04|math.*l05)$/.test(lesson.id)){
        await inspect('visual-'+lesson.domain+lesson.id.slice(-7))
      }
      roles.push(activity.role)
      if (!activity.answer.length) {
        assert.equal(await body.locator('.activity-options button').count(), 0)
        if (activity.role === 'MODEL') {
          const lab=page.locator('.gradeLab, .ar-lab')
          await lab.locator('button').last().click()
          assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),activity.id)
          if (capture) await inspect('model-' + lesson.domain)
        }
      } else {
        if (activity.role === 'GUIDED') assert(await page.locator('.hint').isVisible(), activity.id)
        if (activity.role === 'INDEPENDENT') assert(!await page.locator('.hint').isVisible(), activity.id)
        if (capture && activity.role === 'INDEPENDENT') await inspect('independent-' + lesson.domain)
        if (activity.role === 'REVIEW') await inspect('review')
        const removed = []
        const options = body.locator('.activity-options button')
        for (const id of activity.answer) {
          const index = activity.items.findIndex(item => item.id === id)
          assert(index >= 0, activity.id)
          const option = options.nth(index - removed.filter(n => n < index).length)
          assert(await option.getAttribute('aria-label'), activity.id)
          if(capture)await option.click()
          else await option.evaluate(el=>el.click())
          if (hidden.has(activity.kind)) removed.push(index)
        }
        await button('تحقّق').click()
        assert.equal((await progress()).active.feedback, 'correct', activity.id)
      }
      await button('متابعة').click()
    }
    return roles
  }

  await setDay('13')
  await page.goto(origin, {waitUntil: 'domcontentloaded'})
  await page.waitForFunction(() => navigator.serviceWorker.controller, undefined, {timeout: 45_000})
  await page.getByText('جاهز دون إنترنت', {exact: true}).waitFor()
  await openSchool()
  await inspect('desk')
  await context.setOffline(true)
  let foundation
  for (const [index, lesson] of lessons.entries()) {
    const grade = Math.floor((index%12) / 2) + 1
    const level = Math.floor((index%60)/12)+1
    const stage=index<60?1:2
    const domain = index % 2 ? 'ar' : 'math'
    assert.equal(lesson.domain, domain)
    assert.equal(lesson.id, 'ps-g0' + grade + '-' + domain + '-t1-s0'+stage+'-l0'+level)
    await grades.nth(grade - 1).click()
    if (index === 10) {
      await page.setViewportSize({width: 360, height: 800})
      await inspect('sixth')
    }
    await desk.locator('.schoolStages button').nth(stage-1).click()
    const cards=desk.locator('.schoolSubject[data-domain=' + domain + ']')
    assert.equal(await cards.count(),5)
    if(level<5)assert(await cards.nth(level).isDisabled())
    await cards.nth(level-1).click()
    const state = await progress()
    if (!index) foundation = (await profile()).learning
    assert.equal(state.active.lessonId, lesson.id)
    assert.equal(state.active.phase, 'story')
    if (!index) await inspect('story')
    await button(index ? 'تخطّ الحكاية' : 'انطلق').click()
    const roles = await play(lesson, index < 2)
    assert.deepEqual(roles.slice(0, 5), ['INTRODUCE', 'MODEL', 'GUIDED', 'INDEPENDENT', 'APPLY'], lesson.id)
    const end = await progress()
    assert.equal(end.active.phase, 'consequence')
    assert.equal(end.active.applied, true)
    assert.equal(end.completed[lesson.id], '2026-12-13')
    if (!index) await inspect('consequence')
    await button('العودة إلى الطريق').click()
    await desk.waitFor()
    assert.equal(await desk.locator('button.schoolReview:enabled').count(), 0)
    if (!index) {
      const before = await progress()
      await page.reload({waitUntil: 'domcontentloaded'})
      assert.equal(await page.evaluate(() => navigator.onLine), false)
      await openSchool()
      assert.deepEqual(await progress(), before, 'Offline reload lost progress')
    }
    await desk.locator('.schoolStages button').nth(stage-1).click()
    if(level===5)assert.equal(await desk.locator('.stageStamp').count(),domain==='math'?1:2)
    console.log('Completed', lesson.id)
  }

  const before = await progress()
  assert.equal(Object.keys(before.completed).length, lessons.length)
  await setDay('14')
  await page.reload({waitUntil: 'domcontentloaded'})
  await openSchool()
  assert.deepEqual(await progress(), before)
  await desk.locator('.schoolTerms button').last().click()
  assert.equal(await desk.locator('.schoolReview').count(),0,'Term two showed a term one review')
  await desk.locator('.schoolTerms button').first().click()
  await desk.locator('button.schoolReview').first().click()
  const review = (await progress()).active
  assert.match(review.lessonId,/^ps-g06-/, 'Review must stay in the selected grade')
  assert.equal(review.mode, 'review')
  const lesson = lessons.find(item => item.id === review.lessonId)
  assert(lesson)
  assert.deepEqual(await play(lesson), ['REVIEW'])
  await desk.waitFor()
  const after = await progress()
  assert.equal(after.attempts.length, before.attempts.length + 1)
  const last = after.attempts.at(-1)
  assert.equal(last.day, '2026-12-14')
  assert(last.correct && last.fresh && last.eligible)
  assert.deepEqual((await profile()).learning, foundation, 'School lessons changed free progress')
  const savedBefore = await load(key)
  await button('للأسرة').click()
  const workshop = page.locator('.workshop')
  await workshop.locator(':scope > summary').click()
  const drafts = JSON.parse(await readFile(new URL('../src/content/workshop.json', import.meta.url),'utf8'))
  assert.equal(drafts.length,12)
  for (const {grade,lesson} of drafts) {
    await workshop.locator('select').first().selectOption(String(grade))
    await workshop.locator('select').last().selectOption(lesson.domain)
    assert.equal(await workshop.locator('h3').innerText(),lesson.title)
    for (const [i,activity] of lesson.activities.entries()){
      await workshop.locator('.trialPages button').nth(i).click()
      assert.equal((await workshop.locator('.prompt').innerText()).trim(),activity.prompt)
      assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),activity.id+' overflows')
      if(!activity.answer.length) continue
      if(grade===1&&lesson.domain==='math'&&i===2) {
        assert.equal(await workshop.locator('.activity-options .takka-object').count(),6)
        await inspect('workshop')
      }
      if(grade===6&&lesson.domain==='math'&&i===3) {
        const equation=workshop.locator('.activity-item-text[dir=ltr]').first()
        assert(await equation.evaluate(el=>getComputedStyle(el).direction==='ltr'))
        await inspect('equation')
      }
      const removed=[]
      for(const token of activity.answer){
        const target=activity.items.findIndex(item=>item.id===token)
        await workshop.locator('.activity-options button').nth(target-removed.filter(n=>n<target).length).click()
        if(hidden.has(activity.kind))removed.push(target)
      }
      await workshop.getByRole('button',{name:'تحقّق',exact:true}).click()
      assert(await workshop.locator('.feedback.good').isVisible(),activity.id)
    }
    console.log('Checked workshop',lesson.id)
  }
  assert.deepEqual(await load(key),savedBefore,'Adult trial changed learner progress')
  assert.equal(await load(productionKey), null, 'Preview wrote to production storage')
  assert.deepEqual([...external], [])
  assert.deepEqual(errors, [])
  assert.deepEqual(scans.filter(scan => scan.violations.length), [])
  console.log('Passed', lessons.length,'grade levels, offline reload, next-day retrieval, save isolation and', scans.length, 'axe scans.')
} finally {
  await browser?.close()
  await new Promise(done => server.close(done))
}
