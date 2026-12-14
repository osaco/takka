import { chromium } from 'playwright'
import { preview } from 'vite'
import { strict as assert } from 'node:assert'
import { fileURLToPath } from 'node:url'
import { mkdir } from 'node:fs/promises'

const evidence=fileURLToPath(new URL('../../docs/evidence/', import.meta.url))
await mkdir(evidence,{recursive:true})
const server=await preview({base:'/takka/',preview:{host:'127.0.0.1',port:0,open:false}})
let browser
try {
  const address=server.httpServer.address()
  const url='http://127.0.0.1:'+address.port+'/takka/'
  browser=await chromium.launch({executablePath:process.env.TAKKA_CHROMIUM})
  const context=await browser.newContext({viewport:{width:360,height:800},isMobile:true,hasTouch:true,deviceScaleFactor:1})
  const page=await context.newPage()
  const errors=[]
  page.on('pageerror',e=>errors.push(e.message))
  const button=name=>page.getByRole('button',{name,exact:true})
  const shot=async name=>{
    assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false,name+' overflows')
    await page.screenshot({path:evidence+name+'.png',fullPage:true})
  }
  // Hold the dynamic chunk to reproduce a slow first network load.
  let release
  const pending=new Promise(resolve=>{release=resolve})
  await page.route(/\/assets\/App-.*\.js$/,async route=>{await pending;await route.continue()})
  await page.goto(url,{waitUntil:'commit'})
  await page.locator('.valley-loader__walker').waitFor()
  await page.waitForTimeout(550)
  await shot('12-loading')
  await button('تخطّي المقدّمة').click()
  release()
  for(const [index,grade] of ['الأول','الثاني','الثالث','الرابع','الخامس','السادس'].entries()){
    await button(grade).click()
    assert.equal(await page.locator('.homeStages button').count(),index===0?5:1)
  }
  // Freeze the scene's 3.2-second timer while screenshots are written on slow devices.
  await page.clock.install({time:new Date('2026-12-12T09:00:00Z')})
  await page.clock.pauseAt(new Date('2026-12-12T09:01:00Z'))
  await page.locator('.homeStages button').click()
  await page.locator('.stageScene').waitFor()
  assert.match(await page.locator('.stageScene h1').innerText(),/منارة/)
  assert.equal(await page.locator('.node:enabled').count(),1)
  await shot('13-lighthouse')
  await button('تخطّي المشهد').click()
  await button('إعادة المشهد').click()
  await button('متابعة').click()
  await page.clock.resume()
  assert(await page.locator('.trail .current button').first().evaluate(node=>document.activeElement===node))
  // The clock was paused for the scene above. Resume animation-frame polling
  // before waiting for a service worker that may still be installing.
  await page.clock.resume()
  await page.waitForFunction(()=>navigator.serviceWorker.controller!==null)
  await context.setOffline(true)
  await page.locator('.node:enabled').first().click()
  await button('انطلق').click()
  await page.reload({waitUntil:'domcontentloaded'})
  await button('تابع الرحلة').click()
  await page.locator('.prompt').waitFor()
  await shot('14-grade-six')
  assert.deepEqual(errors,[])
  console.log('Subdirectory launch, slow load, skip, direct grade 6 entry, offline reload and recovery passed.')
} finally {
  await browser?.close()
  await server.close()
}
