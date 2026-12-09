import assert from 'node:assert/strict'
import { chromium, firefox, webkit } from 'playwright-core'

const base = process.env.BASE_URL ?? 'http://127.0.0.1:5173'
const launchOptions = process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {}
for (const engine of [chromium, firefox, webkit]) {
  const browser = await engine.launch(engine === chromium ? launchOptions : {})
  const errors = []
  try {
    console.log('Checking ' + engine.name() + ' ' + browser.version())
    const sizes = [[390, 850], [768, 1000], [1440, 950]]
    for (const [width, height] of sizes) {
      const page = await browser.newPage({ viewport: { width, height }, hasTouch: width < 1000, reducedMotion: 'reduce' })
      page.on('pageerror', error => errors.push(error.message))
      const modelRequests = []
      page.on('request', request => { if (new URL(request.url()).pathname.endsWith('.glb')) modelRequests.push(request.url()) })
      await page.addInitScript(() => {
        const context = HTMLCanvasElement.prototype.getContext
        HTMLCanvasElement.prototype.getContext = function (kind, ...options) {
          return /^webgl/.test(kind) ? null : context.call(this, kind, ...options)
        }
      })
      assert.equal((await page.goto(base)).status(), 200)
      await page.getByRole('link', { name: 'Start Learning', exact: true }).waitFor()
      if (engine === webkit) await page.getByRole('link', { name: 'Skip to content', exact: true }).focus()
      else await page.keyboard.press('Tab')
      assert.equal(await page.evaluate(() => document.activeElement.textContent.trim()), 'Skip to content')
      await page.keyboard.press('Enter')
      assert.equal(await page.locator(':focus').getAttribute('id'), 'main-content')
      const theme = page.getByRole('button', { name: 'Switch to light mode' })
      if (width < 1000) await theme.tap()
      else await theme.click()
      assert.equal(await page.locator('html').getAttribute('data-theme'), 'light')
      assert.equal(await page.evaluate(() => matchMedia('(prefers-reduced-motion: reduce)').matches), true)
      await page.goto(base + '/laboratory/transformer-voltage/assessment')
      await page.getByText('3D unavailable. Showing a studio preview.').waitFor()
      assert.equal(await page.locator('canvas').count(), 0)
      await page.getByLabel('Component', { exact: true }).selectOption('core')
      await page.getByRole('button', { name: 'Check component', exact: true }).click()
      await page.getByText('Correct component', { exact: true }).waitFor()
      assert.deepEqual(modelRequests, [])
      assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), engine.name() + ' at ' + width)
      await page.goto(base + '/laboratory/oscilloscope-waveforms')
      await page.getByRole('button', { name: 'Next step' }).click()
      const prediction = page.getByRole('textbox', { name: /What does doubling frequency/ })
      await prediction.fill('Period will halve when frequency doubles.')
      await page.getByRole('button', { name: 'Save progress' }).click()
      await page.reload()
      assert.equal(await prediction.inputValue(), 'Period will halve when frequency doubles.')
      assert.equal(await page.locator('html').getAttribute('data-theme'), 'light')
      await page.close()
    }
    const page = await browser.newPage({ viewport: { width: 1440, height: 950 } })
    page.on('pageerror', error => errors.push(error.message))
    await page.goto(base + '/learn/electrical-generator')
    const viewer = page.getByRole('region', { name: 'Electrical generator viewer', exact: true })
    await viewer.scrollIntoViewIfNeeded()
    const fallback = viewer.getByText('3D unavailable. Showing a studio preview.')
    const canvas = viewer.locator('canvas')
    await canvas.or(fallback).first().waitFor()
    if (await canvas.isVisible()) {
      await viewer.getByRole('button', { name: 'Orbit', exact: true }).click()
      await viewer.getByRole('button', { name: 'Reset camera', exact: true }).click()
      await page.locator('.transformer-callout:visible').first().waitFor()
    }
    assert.deepEqual(errors, [], engine.name() + ' browser errors')
    console.log(JSON.stringify({ engine: engine.name(), version: browser.version(), widths: sizes.map(([width]) => width),
      keyboard: engine === webkit ? 'keyboard activation from explicit focus' : 'Tab order and keyboard activation',
      webgl: await canvas.isVisible() ? 'available, model and camera verified' : 'automatic studio fallback' }))
  } finally { await browser.close() }
}
