// Start Vite and set BASE_URL and CHROMIUM_PATH as needed.
import assert from 'node:assert/strict'
import { chromium } from 'playwright-core'
import process from 'node:process'

const base = process.env.BASE_URL || 'http://127.0.0.1:5173'
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || '/usr/bin/chromium',
  args: ['--no-sandbox', '--disable-webgl'] })
const page = await browser.newPage({ viewport:{width:390,height:844}, reducedMotion:'reduce' })
const errors = []
const normalize = markup => markup.replace(/id="[^"]*"|clip-path="url\(#[^)]+\)"/g, '')
page.on('pageerror', error => errors.push(error.message))
try {
  await page.goto(base+'/modules')
  await page.getByRole('link',{name:/Three-Phase Induction Motor/}).first().waitFor()
  assert.equal(await page.locator('a[href="/activities/circuit"]').count(), 0)
  await page.goto(base+'/activities/circuit')
  await page.getByRole('heading',{name:'Electrical Circuits'}).waitFor()
  await page.getByText('Coming Soon', { exact: true }).waitFor()
  await page.goto(base+'/learn/unknown-topic')
  await page.getByRole('heading',{name:'Page not found'}).waitFor()
  for (const id of process.argv.slice(2)) {
    const url = base+'/learn/'+id
    await page.goto(base+'/modules')
    await page.locator('main a[href="/learn/'+id+'"]').first().click()
    const lab = page.locator('[data-activity]')
    const figure = lab.locator('figure').first()
    const graphic = figure.locator('svg').first()
    await graphic.waitFor()
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth), id+' mobile width')
    const original = await graphic.innerHTML()
    const control = lab.locator('input,select').first()
    if (await control.evaluate(e=>e.tagName==='SELECT')) {
      const value = await control.inputValue()
      await control.selectOption(value === '0' ? '1' : '0')
    } else await control.press(await control.inputValue() === await control.getAttribute('max') ? 'Home' : 'End')
    await page.waitForFunction(initial => {
      const svg = document.querySelector('[data-activity] figure svg')
      return !!svg && svg.innerHTML !== initial
    }, original)
    const play = lab.getByRole('button',{name:'Play',exact:true})
    if(await play.count()) {
      const still = await graphic.innerHTML()
      await play.click()
      await page.waitForFunction(([selector,html])=>document.querySelector(selector)?.innerHTML !== html,['[data-activity] figure svg',still])
      await lab.getByRole('button',{name:'Pause',exact:true}).click()
    }
    await lab.getByRole('button',{name:'Reset activity'}).click()
    assert.equal(normalize(await graphic.innerHTML()),normalize(original),id+' reset')
    await page.getByRole('button',{name:'Bookmark',exact:true}).click()
    await page.getByRole('link',{name:'Take quiz'}).click()
    let score=0
    for(let i=0;i<5;i++) {
      await page.locator('input[type=radio]').first().check()
      await page.getByRole('button',{name:'Check answer'}).click()
      const feedback = page.locator('.learning-feedback')
      assert.ok((await feedback.locator('p').textContent()).length>15)
      if(await feedback.locator('strong').textContent()==='Correct') score++
      await page.getByRole('button',{name:i===4?'See results':'Next question'}).click()
    }
    await page.getByRole('heading',{name:'Assessment complete'}).waitFor()
    await page.getByRole('link',{name:'View My Learning'}).click()
    await page.reload()
    await page.locator('main a[href="/learn/'+id+'"]').first().waitFor()
    const state=await page.evaluate(id=>JSON.parse(localStorage.getItem('immersee.progress.v2')).lessons[id],id)
    assert.deepEqual({visited:state.visited,bookmarked:state.bookmarked,result:state.result},{visited:true,bookmarked:true,result:{score,total:5}})
    assert.ok(state.attempts[0].at > 0)
    await page.goto(url)
    await page.getByRole('button',{name:'Bookmarked',exact:true}).waitFor()
    console.log('Passed',id)
  }
  assert.deepEqual(errors,[])
  console.log('Legacy navigation and unknown lesson handling passed')
} finally { await browser.close() }
