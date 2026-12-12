import assert from 'node:assert/strict'
import { createServer } from 'vite'
import { chromium } from 'playwright-core'
import { fixture } from './ai/rag-fixture.mjs'

const base = process.env.BASE_URL ?? 'http://127.0.0.1:4890'
assert.ok(['127.0.0.1', 'localhost'].includes(new URL(base).hostname))
const server = await createServer({ server: { middlewareMode: true, watch: null, ws: false } })
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH, args: ['--disable-webgl'] })
try {
  const { tutorApi } = await server.ssrLoadModule('/worker/tutor/api.ts')
  for (const width of [390, 1440]) {
    const page = await browser.newPage({ viewport: { width, height: 880 }, hasTouch: width < 400, reducedMotion: 'reduce' })
    const errors = []
    page.on('pageerror', error => errors.push(error.message))
    const f = fixture()
    let attempts = 0
    await page.route('**/api/ai/*', async route => {
      const request = route.request()
      const settings = request.url().endsWith('/settings')
      const env = f.env
      const provider = settings || ++attempts !== 2 ? f.provider : { async generate() { throw Error('fixture outage') } }
      const response = await tutorApi(new Request(request.url(), {
        method: request.method(), headers: request.headers(), body: request.postData(),
      }), env, { waitUntil() {} }, provider)
      await route.fulfill({ status: response.status, json: await response.json() })
    })
    await page.goto(base + '/ai-tutor')
    await page.getByLabel('Restricted beta code').fill(f.env.AI_TUTOR_BETA_TOKEN)
    await page.getByLabel(/Allow Workers AI/).check()
    await page.getByLabel('Explanation style').selectOption('academic')
    const send = async question => {
      await page.getByRole('textbox', { name: 'Your question' }).fill(question)
      await page.getByRole('button', { name: 'Send', exact: true }).click()
    }
    await send('What is slip?')
    const reply = page.getByRole('article', { name: 'AI-assisted answer' })
    await reply.getByRole('button', { name: 'Show source 2' }).click()
    await reply.getByText('induction motor', { exact: false }).first().waitFor()
    await send('What is resistive loss?')
    await page.getByText(/AI assistance is unavailable right now/u).waitFor()
    await send('Calculate rotor speed at 60 Hz and 4% slip')
    await page.getByRole('math').waitFor()
    assert.match(await page.locator('.tutor-solution').innerText(), /1,?728 rpm/u)
    assert.equal(attempts, 3)
    assert.equal(f.calls.length, 1)
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth))
    assert.ok(!await page.evaluate(code => JSON.stringify(localStorage).includes(code), f.env.AI_TUTOR_BETA_TOKEN))
    await page.goto(base + '/learn/induction-motor')
    await page.getByRole('button', { name: 'Cutaway', exact: true }).click()
    await page.getByRole('combobox', { name: 'Component', exact: true }).selectOption('rotor')
    await page.getByRole('button', { name: 'Ask ImmersEE about this component', exact: true }).click()
    await send('What is the difference between the rotor core and stator core?')
    const table = page.getByRole('table', { name: 'Component comparison' })
    await table.getByRole('button', { name: 'Show source 2' }).click()
    await page.getByRole('tabpanel', { name: 'Sources' }).waitFor()
    assert.deepEqual(errors, [])
    console.log('Restricted fixture, citations, outage, formula steps and component comparison passed at', width)
    await page.close()
  }
} finally { await browser.close(); await server.close() }
