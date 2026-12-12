import assert from 'node:assert/strict'
import { chromium } from 'playwright-core'

const base = process.env.BASE_URL ?? 'http://127.0.0.1:4860'
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH, args: ['--enable-unsafe-swiftshader'] })
const page = await browser.newPage({
  viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, hasTouch: true, isMobile: true, reducedMotion: 'reduce',
})
const modelRequests = []
page.on('request', request => { if (request.url().endsWith('.glb')) modelRequests.push(request.url()) })
await page.addInitScript(() => {
  // Reproduce a fast exit and re-entry delivered together, without relying on scroll timing.
  const NativeObserver = window.IntersectionObserver
  window.IntersectionObserver = class extends NativeObserver {
    constructor(callback, options) {
      super((entries, observer) => {
        const current = entries.at(-1)
        if (current.isIntersecting && current.target.matches('.transformer-canvas, .bench-view')) {
          const exit = { target: current.target, time: current.time - 1, isIntersecting: false }
          callback([exit, current], observer)
        } else callback(entries, observer)
      }, options)
    }
  }
  const bus = new EventTarget()
  window.__THREE_DEVTOOLS__ = bus
  bus.addEventListener('observe', event => {
    const renderer = event.detail
    if (!renderer.isWebGLRenderer) return
    const render = renderer.render.bind(renderer)
    renderer.render = (scene, camera) => {
      renderer.domElement.dataset.testZoom = String(camera.zoom)
      return render(scene, camera)
    }
  })
})
try {
  await page.goto(base + '/learn/dc-motor')
  const menu = page.getByRole('button', { name: 'Open navigation' })
  await menu.click()
  await page.getByRole('navigation', { name: 'Mobile navigation' }).getByRole('link').first().focus()
  await page.keyboard.press('Escape')
  assert.equal(await menu.evaluate(node => node === document.activeElement), true)
  const model = page.locator('.transformer-inspector').first()
  await model.scrollIntoViewIfNeeded()
  const canvas = model.locator('canvas')
  const quality = model.getByLabel('Graphics quality')
  await model.getByRole('button', { name: 'Orbit', exact: true }).and(model.locator('button:enabled')).waitFor()
  await quality.selectOption('low')
  await page.waitForFunction(() => localStorage.getItem('immersee.graphics-quality') === '"low"')
  await canvas.evaluate(el => el.scrollIntoView({ block: 'center' }))
  await page.waitForFunction(() => {
    const canvas = document.querySelector('.transformer-inspector canvas')
    return canvas && Math.abs(canvas.width / canvas.clientWidth - 1) < .03
  })
  await quality.selectOption('high')
  await page.waitForFunction(() => localStorage.getItem('immersee.graphics-quality') === '"high"')
  await canvas.evaluate(el => el.scrollIntoView({ block: 'center' }))
  await canvas.press('ArrowRight')
  await page.waitForFunction(() => {
    const canvas = document.querySelector('.transformer-inspector canvas')
    return canvas && Math.abs(canvas.width / canvas.clientWidth - 1.8) < .03
  })
  assert.equal(modelRequests.length, 1)
  const scroll = model.getByRole('button', { name: 'Scroll over model' })
  await scroll.tap()
  await page.waitForFunction(() => document.querySelector('.transformer-inspector canvas')?.style.touchAction.includes('pan-y'))
  assert.equal(await scroll.getAttribute('aria-pressed'), 'true')
  await scroll.tap()
  await page.waitForFunction(() => document.querySelector('.transformer-inspector canvas')?.style.touchAction === 'none')
  await model.getByRole('button', { name: 'Zoom in', exact: true }).click()
  await canvas.evaluate(el => el.scrollIntoView({ block: 'center' }))
  await page.waitForFunction(() => Number(document.querySelector('.transformer-inspector canvas')?.dataset.testZoom) > 1)
  const point = await canvas.evaluate(element => {
    const view = element.getBoundingClientRect()
    for (const vertical of [.08, .92, .25, .65]) {
      for (const horizontal of [.08, .92, .25, .65]) {
        const x = view.left + horizontal * view.width
        const y = view.top + vertical * view.height
        if (document.elementFromPoint(x, y) === element) return { x, y }
      }
    }
    throw new Error('No exposed canvas point for a touch gesture')
  })
  const cdp = await page.context().newCDPSession(page)
  const start = Date.now() / 1000
  for (const offset of [0, .14]) {
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [point], timestamp: start + offset })
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [], timestamp: start + offset + .04 })
  }
  await cdp.detach()
  await page.waitForFunction(() => Number(document.querySelector('.transformer-inspector canvas')?.dataset.testZoom) === 1)
  await canvas.evaluate(el => el.getContext('webgl2').getExtension('WEBGL_lose_context').loseContext())
  await model.getByText('3D unavailable. Showing a studio preview.').waitFor()
  await model.getByRole('button', { name: 'Load interactive 3D' }).click()
  await model.getByRole('button', { name: 'Orbit', exact: true }).and(model.locator('button:enabled')).waitFor()
  assert.equal(await quality.inputValue(), 'high')
  await model.getByRole('button', { name: 'Use studio preview' }).click()
  assert.equal(await canvas.count(), 0)
  assert.equal(await model.getByRole('combobox', { name: 'Component', exact: true }).isEnabled(), true)
  console.log('Navigation focus, quality overrides, scroll mode, double-tap reset, context recovery and static preview passed')

  await page.goto(base + '/learn/electrical-transmission')
  const bench = page.locator('#equipment-bench')
  await bench.scrollIntoViewIfNeeded()
  await bench.locator('[data-status="ready"]').waitFor()
  assert.equal(await bench.getByLabel('Graphics quality').inputValue(), 'high')
  await bench.getByLabel('Graphics quality').selectOption('medium')
  await bench.getByText('Camera controls', { exact: true }).click()
  await bench.getByRole('button', { name: 'Zoom in', exact: true }).press('Enter')
  await page.waitForFunction(() => Number(document.querySelector('.bench-view canvas')?.dataset.testZoom) > 1)
  await bench.locator('canvas').press('Home')
  await page.waitForFunction(() => Number(document.querySelector('.bench-view canvas')?.dataset.testZoom) === 1)
  await bench.getByRole('combobox', { name: 'Inspect station' }).selectOption('0')
  await bench.locator('.bench-callout:visible').waitFor()
  await page.locator('.bench-numeric input').fill('2')
  await page.locator('.bench-numeric input').press('Enter')
  await page.getByText('0.5 pu', { exact: true }).first().waitFor()
  console.log('Bench keyboard camera, station labels, persisted graphics and numeric readings passed')

  // Exercise the same visual viewport event the browser emits on keyboard resize.
  await page.addInitScript(() => {
    const native = window.visualViewport
    const visual = new EventTarget()
    Object.defineProperties(visual, {
      height: { get: () => window.mockKeyboard ? 300 : native.height },
      width: { get: () => native.width },
      offsetTop: { get: () => 0 },
      offsetLeft: { get: () => 0 },
    })
    Object.defineProperty(window, 'visualViewport', { value: visual })
  })
  await page.setViewportSize({ width: 320, height: 568 })
  await page.goto(base + '/learn/dc-motor')
  const trigger = page.getByRole('button', { name: 'Ask ImmersEE', exact: true })
  await trigger.click()
  const tutor = page.locator('#embedded-tutor')
  const draft = tutor.getByRole('textbox', { name: 'Your question' })
  await draft.fill('What does a commutator do?')
  await page.evaluate(() => {
    window.mockKeyboard = true
    window.visualViewport.dispatchEvent(new Event('resize'))
  })
  const send = tutor.getByRole('button', { name: 'Send', exact: true })
  await page.waitForFunction(() => {
    const composer = document.querySelector('#embedded-tutor .tutor-send button')
    if (!composer) return false
    const rect = composer.getBoundingClientRect()
    return rect.top >= 0 && rect.bottom <= 301
  })
  await send.click()
  await tutor.getByRole('button', { name: 'Show source 1' }).first().waitFor()
  await tutor.getByRole('button', { name: 'Show source 1' }).first().press('Enter')
  await tutor.getByRole('tabpanel', { name: 'Sources' }).waitFor()
  await page.keyboard.press('Escape')
  await trigger.waitFor()
  await page.waitForFunction(() => document.activeElement?.classList.contains('embedded-trigger'))
  console.log('320 px keyboard resize, pinned composer, reference source and focus restoration passed')
} finally {
  await browser.close()
}
