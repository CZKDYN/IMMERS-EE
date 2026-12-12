import assert from 'node:assert/strict'
import process from 'node:process'
import { chromium } from 'playwright-core'

const base = process.env.BASE_URL || 'http://127.0.0.1:5173'
const ids = [
  'induction-motor', 'single-phase-transformer', 'three-phase-transformer', 'distribution-transformers',
  'solar-photovoltaic-systems', 'circuit-breakers', 'wind-energy-systems', 'digital-multimeter', 'oscilloscope',
]
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM_PATH || '/usr/bin/chromium',
  args: ['--no-sandbox', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'],
})
try {
  const context = await browser.newContext({ viewport: { width: 390, height: 844 },
    isMobile: true, hasTouch: true, deviceScaleFactor: 2, reducedMotion: 'reduce' })
  const page = await context.newPage()
  const errors = []
  page.on('pageerror', error => errors.push(error.message))
  const cdp = await context.newCDPSession(page)
  const canvas = page.locator('canvas[role="img"]')
  const pixels = async () => {
    await canvas.scrollIntoViewIfNeeded()
    await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))))
    return canvas.screenshot({ timeout: 25000 })
  }
  const button = name => page.getByRole('button', { name, exact: true })
  const transformerAnchors = () => page.locator('.transformer-leader:visible').evaluateAll(lines => lines.map(line => {
    const position = new DOMMatrixReadOnly(getComputedStyle(line).transform)
    return [line.offsetLeft + position.e, line.offsetTop + position.f].map(Math.round)
  }))

  async function swipe() {
    const bounds = await canvas.boundingBox()
    const point = { x: Math.round(bounds.x + bounds.width * 0.34), y: Math.round(bounds.y + bounds.height * 0.56) }
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [point] })
    for (const delta of [18, 34, 52, 69]) {
      await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: point.x + delta, y: point.y + 16 }] })
    }
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] })
  }

  for (const id of process.argv.length > 2 ? process.argv.slice(2) : ids) {
    await page.goto(base + '/learn/' + id)
    await canvas.waitFor()
    await canvas.scrollIntoViewIfNeeded()
    const dimensions = await canvas.evaluate(element => ({
      width: element.clientWidth, height: element.clientHeight, pixels: element.width,
      noOverflow: document.documentElement.scrollWidth <= innerWidth,
    }))
    assert.ok(dimensions.width > 260 && dimensions.height > 200 && dimensions.noOverflow, id + ' mobile bounds')
    assert.ok(dimensions.pixels <= dimensions.width * 1.36, id + ' mobile pixel ratio is capped')
    await button('Reset camera').tap()
    const home = await pixels()
    // Software WebGL can round a pixel differently after orbit. Compare projected
    // component anchors, while still requiring a visible change for orbit and reset.
    const verifyAnchors = ['three-phase-transformer', 'oscilloscope', 'digital-multimeter', 'circuit-breakers'].includes(id)
    const homeAnchors = verifyAnchors ? await transformerAnchors() : []
    if (verifyAnchors) assert.ok(homeAnchors.length > 0, id + ' projected anchors')
    await swipe()
    const orbited = await pixels()
    assert.ok(!home.equals(orbited), id + ' mobile orbit')
    await button('Reset camera').tap()
    if (verifyAnchors) {
      await page.waitForFunction(expected => {
        const lines = [...document.querySelectorAll('.transformer-leader:not([hidden])')]
        const projected = lines.map(line => {
          const position = new DOMMatrixReadOnly(getComputedStyle(line).transform)
          return [line.offsetLeft + position.e, line.offsetTop + position.f].map(Math.round)
        })
        return JSON.stringify(projected) === JSON.stringify(expected)
      }, homeAnchors)
    }
    const reset = await pixels()
    assert.ok(!orbited.equals(reset), id + ' reset camera')
    if (verifyAnchors) {
      assert.deepEqual(await transformerAnchors(), homeAnchors, id + ' restored camera pose')
    } else if (id !== 'induction-motor') assert.ok(home.equals(reset), id + ' restored camera pose')

    if (id === 'induction-motor') {
      await page.locator('.transformer-callout:visible').first().waitFor()
      await button('Labels').tap()
      await page.locator('.transformer-callout:visible').first().waitFor({ state: 'hidden' })
      await button('Assembled').tap()
      assert.equal(await button('Cutaway').getAttribute('aria-pressed'), 'false')
      assert.ok(!home.equals(await pixels()), 'housing should cover the cutaway')
      await button('Cutaway').tap()
      await button('Exploded').tap()
      assert.equal(await button('Exploded').getAttribute('aria-pressed'), 'true')
      await button('Reset model controls and camera').tap()
      assert.equal(await button('Exploded').getAttribute('aria-pressed'), 'false')
      assert.equal(await button('Cutaway').getAttribute('aria-pressed'), 'true')
    } else if (id === 'solar-photovoltaic-systems') {
      await page.getByLabel('Panel view').selectOption({ label: 'Exploded layers' })
      await page.locator('.transformer-inspector[data-pose="exploded"]').waitFor()
      assert.ok(!home.equals(await pixels()), 'panel layers move apart in 3D')
      await button('Reset activity').tap()
      assert.equal(await page.getByLabel('Panel view').inputValue(), '0')
    }
    console.log(id + ' passed mobile WebGL rendering, touch orbit and camera reset')
  }
  assert.deepEqual(errors, [])
} finally {
  await browser.close()
}
