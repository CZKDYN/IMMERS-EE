import assert from 'node:assert/strict'
import { chromium } from 'playwright-core'
import { createServer } from 'vite'

const server = await createServer({ optimizeDeps: { noDiscovery: true, include: [] },
  server: { middlewareMode: true, watch: null, ws: false } })
const { laboratories } = await server.ssrLoadModule('/src/labs/catalog.ts')
await server.close()
const base = process.env.BASE_URL ?? 'http://127.0.0.1:5173'
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || '/usr/bin/chromium',
  args: ['--no-sandbox', '--disable-webgl'] })
try {
  for (const width of [360, 768, 1440]) {
    const page = await browser.newPage({ viewport: { width, height: 880 } })
    const modelRequests = []
    page.on('request', request => { if (request.url().endsWith('.glb')) modelRequests.push(request.url()) })
    await page.goto(base)
    await page.getByRole('link', { name: 'Start Learning', exact: true }).waitFor()
    assert.equal(await page.locator('.home-category-link').count(), 5)
    for (const picture of await page.locator('.home-feature img').all()) {
      await picture.scrollIntoViewIfNeeded()
      assert.ok(await picture.evaluate(img => img.decode().then(() => img.naturalWidth > 0)))
    }
    assert.deepEqual(modelRequests, [])
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth))
    await page.getByRole('link', { name: 'Explore Virtual Laboratory', exact: true }).click()
    await page.locator('.lab-index-link').first().waitFor()
    assert.equal(await page.locator('.lab-index-link[href^="/laboratory/"]').count(), 10)
    assert.deepEqual(modelRequests, [])
    await page.close()
  }

  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, reducedMotion: 'reduce' })
  const errors = []
  page.on('pageerror', error => errors.push(error.message))
  const button = name => page.getByRole('button', { name, exact: true })
  for (const lab of laboratories) {
    const route = base + '/laboratory/' + lab.id
    assert.equal((await page.goto(route)).status(), 200)
    await page.getByRole('heading', { name: lab.title, exact: true }).waitFor()
    await page.getByRole('heading', { name: 'Understand', exact: true }).waitFor()
    await button('Next step').click()
    assert.equal(await button('Next step').isDisabled(), true)
    await page.getByRole('textbox', { name: lab.prediction }).fill('I expect a difference between the two trials.')
    await button('Show hint').click()
    await page.getByText(lab.hint, { exact: true }).waitFor()
    await button('Next step').click()
    await page.getByRole('heading', { name: 'Explore', exact: true }).waitFor()
    await button('Next step').click()
    for (const trial of ['A', 'B']) {
      await page.getByRole('button', { name: new RegExp('Trial ' + trial + ' ·') }).click()
      await button('Record sample').click()
    }
    assert.equal(await page.locator('table tbody tr').count(), 2)
    await page.reload()
    await page.getByRole('heading', { name: 'Collect', exact: true }).waitFor()
    assert.equal(await page.locator('table tbody tr').count(), 2)
    assert.notEqual(await page.locator('table tbody tr').nth(0).locator('td').last().textContent(),
      await page.locator('table tbody tr').nth(1).locator('td').last().textContent())
    await button('Next step').click()
    await page.getByText(lab.metric + (lab.unit ? ' (' + lab.unit + ')' : '') + ' by trial', { exact: true }).waitFor()
    await page.getByRole('textbox', { name: 'Which trial settings and readings show the change?' }).fill('The first and second readings correspond to the preset cases.')
    await button('Next step').click()
    await page.getByRole('textbox').last().fill('The second trial changed the measured indicator.')
    await button('Next step').click()
    await page.getByRole('radio', { name: lab.interpretation.options[lab.interpretation.answer], exact: true }).check()
    await button('Complete experiment').click()
    await page.getByText('Correct interpretation', { exact: true }).waitFor()
    await page.reload()
    await page.getByRole('heading', { name: 'Summary', exact: true }).waitFor()
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth))
    console.log('Verified', lab.id)
  }
  await button('Repeat experiment').click()
  await page.getByRole('heading', { name: 'Understand', exact: true }).waitFor()
  await page.getByText('Earlier attempt · synthetic readings', { exact: true }).waitFor()
  const saved = await page.evaluate(() => JSON.parse(localStorage.getItem('immersee.progress.v2')).labs)
  assert.equal(Object.values(saved).filter(record => record.result.score === 1).length, 10)
  assert.equal(Object.values(saved).filter(record => record.attempts.length === 1 && record.attempts[0].draft.samples.length === 2).length, 10)
  await page.evaluate(() => {
    const key = 'immersee.progress.v2'
    const state = JSON.parse(localStorage.getItem(key))
    state.labs['transformer-voltage'] = {
      draft: { step: 4, values: [0, 2], prediction: 'Voltage doubles.', reflection: 'Frequency remained fixed.', samples: [[0, 1], [0, 2]], interpretation: 1 },
      result: { score: 1, total: 1, at: 123 },
    }
    localStorage.setItem(key, JSON.stringify(state))
  })
  await page.goto(base + '/laboratory/transformer-voltage')
  await page.getByRole('heading', { name: 'Summary', exact: true }).waitFor()
  await page.getByText('Voltage doubles.', { exact: true }).waitFor()
  await button('Repeat experiment').click()
  await page.getByText('Earlier attempt · synthetic readings', { exact: true }).waitFor()
  assert.deepEqual(errors, [])
} finally { await browser.close() }
