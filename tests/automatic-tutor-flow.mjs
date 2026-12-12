import assert from 'node:assert/strict'
import { createServer } from 'vite'
import { chromium } from 'playwright-core'
import { fixture } from './ai/rag-fixture.mjs'

// Exercise the real UI and Worker together without consuming the production allowance.
const base = process.env.BASE_URL || 'http://127.0.0.1:4930'
assert.ok(['localhost', '127.0.0.1'].includes(new URL(base).hostname))
const origin = 'https://immers-ee.erenreese1067.workers.dev'
const server = await createServer({ server: { middlewareMode: true, watch: null, ws: false } })
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH, args: ['--disable-webgl'] })
try {
  const { tutorApi } = await server.ssrLoadModule('/worker/tutor/api.ts')
  for (const width of [390, 1440]) {
    const page = await browser.newPage({ viewport: { width, height: 860 }, hasTouch: width < 400, reducedMotion: 'reduce' })
    const f = fixture()
    const env = { ...f.env, AI_TUTOR_MODE: 'hybrid', AI_TUTOR_ACTIVATION: 'owner-approved-hybrid', AI_TUTOR_BETA_TOKEN: undefined }
    const posts = []
    const errors = []
    page.on('pageerror', error => errors.push(error.message))
    const provider = { async generate(messages) {
      assert.doesNotMatch(JSON.stringify(messages), /Could you explain|Tell me more|priorStudentQuestions|session/i)
      return { value: { pick: 1 } }
    } }
    await page.route('**/api/ai/*', async route => {
      const request = route.request()
      const path = new URL(request.url()).pathname
      if (path.endsWith('/ask')) posts.push(request.postDataJSON())
      const result = await tutorApi(new Request(origin + path, {
        method: request.method(), headers: { Origin: origin, 'CF-Connecting-IP': '192.0.2.20', 'Content-Type': 'application/json' },
        body: request.postData(),
      }), env, { waitUntil() {} }, provider)
      await route.fulfill({ status: result.status, json: await result.json() })
    })
    await page.goto(base + '/ai-tutor')
    const send = async question => {
      const field = page.getByRole('textbox', { name: 'Your question' })
      const before = posts.length
      await field.fill(question)
      const response = page.waitForResponse(r => r.url().endsWith('/api/ai/ask'))
      await page.getByRole('button', { name: 'Send', exact: true }).click()
      const answer = await (await response).json()
      await page.waitForFunction(() => document.querySelector('#tutor-question')?.value === '')
      assert.equal(posts.length, before + 1)
      return answer
    }
    const topic = 'Could you explain the ammeter?'
    assert.equal((await send(topic)).kind, 'generated')
    assert.equal(f.usage.length, 1)
    assert.equal('consent' in posts[0], false)
    assert.equal(await page.getByLabel(/Allow Workers AI|Restricted beta code/).count(), 0)
    await page.getByRole('button', { name: 'Show source 1' }).first().click()
    const more = await send('Tell me more')
    assert.match(more.message, /coulomb/i)
    assert.deepEqual(posts.at(-1).history, [topic])
    for (const prompt of ['Can you give me an example?', 'Simplify that', 'Bakit ganoon?', 'Example?']) {
      const result = await send(prompt)
      assert.equal(result.citations[0].id, 'lesson:ammeter:0')
      assert.equal(posts.at(-1).history[0], topic)
      assert.equal(posts.at(-1).history.length, 2)
    }
    await page.getByLabel('Use reference answers only').check()
    const next = 'How about a voltmeter?'
    const prior = f.usage.length
    assert.equal((await send(next)).kind, 'reference')
    assert.deepEqual(posts.at(-1).history, [])
    assert.equal(posts.at(-1).consent, false)
    await page.reload()
    await page.getByLabel('Use reference answers only').waitFor()
    assert.ok(await page.getByLabel('Use reference answers only').isChecked())
    assert.equal((await send('Give me an example')).citations[0].id, 'lesson:voltmeter:0')
    assert.deepEqual(posts.at(-1).history, [next])
    assert.equal(f.usage.length, prior)
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth))
    assert.deepEqual(errors, [])
    console.log('Automatic hybrid, citations, topic retention, topic switch, opt-out and reload passed at', width)
    await page.close()
  }
} finally { await browser.close(); await server.close() }
