import assert from 'node:assert/strict'
import { chromium } from 'playwright-core'

const base = process.env.BASE_URL ?? 'http://127.0.0.1:4860'
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH, args: ['--enable-unsafe-swiftshader'] })
try {
  for (const id of ['dc-motor', 'electrical-transmission', 'introduction-to-inverters']) {
    const page = await browser.newPage({
      viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2, reducedMotion: 'reduce',
    })
    await page.addInitScript(() => {
      window.labMetrics = { lcpMs: null, cls: 0, slowestRecordedEventMs: null, renderers: [] }
      const metrics = window.labMetrics
      const observe = (type, update) => {
        if (PerformanceObserver.supportedEntryTypes.includes(type)) {
          new PerformanceObserver(list => list.getEntries().forEach(update)).observe({ type, buffered: true })
        }
      }
      observe('largest-contentful-paint', entry => { metrics.lcpMs = Math.round(entry.startTime) })
      let sessionStart = 0
      let previousShift = 0
      let sessionScore = 0
      observe('layout-shift', entry => {
        if (entry.hadRecentInput) return
        if (!previousShift || entry.startTime - previousShift > 1000 || entry.startTime - sessionStart > 5000) {
          sessionStart = entry.startTime
          sessionScore = 0
        }
        previousShift = entry.startTime
        sessionScore += entry.value
        metrics.cls = Math.max(metrics.cls, sessionScore)
      })
      observe('event', entry => {
        if (entry.interactionId) metrics.slowestRecordedEventMs = Math.max(metrics.slowestRecordedEventMs ?? 0, entry.duration)
      })
      window.__THREE_DEVTOOLS__ = new EventTarget()
      window.__THREE_DEVTOOLS__.addEventListener('observe', event => {
        if (event.detail.isWebGLRenderer) metrics.renderers.push(event.detail)
      })
    })
    const cdp = await page.context().newCDPSession(page)
    await cdp.send('Network.enable')
    await cdp.send('Network.emulateNetworkConditions', {
      offline: false, latency: 100, downloadThroughput: 375_000, uploadThroughput: 375_000,
    })
    const start = Date.now()
    await page.goto(base + '/learn/' + id)
    const equipment = id === 'dc-motor'
    const viewer = page.locator(equipment ? '.transformer-inspector' : '#equipment-bench').first()
    await viewer.scrollIntoViewIfNeeded()
    if (equipment) await viewer.getByRole('button', { name: 'Orbit', exact: true }).and(viewer.locator('button:enabled')).waitFor()
    else await viewer.locator('[data-status="ready"]').waitFor()
    const readyMs = Date.now() - start
    const quality = viewer.getByLabel('Graphics quality')
    if (await quality.count()) await quality.selectOption('low')
    const canvas = viewer.locator('canvas')
    await canvas.evaluate(el => {
      window.labMetrics.canvas = el
      el.scrollIntoView({ block: 'center' })
    })
    await page.waitForFunction(() => window.labMetrics.renderers.find(r => r.domElement === window.labMetrics.canvas)?.info.render.frame > 0)
    await page.waitForTimeout(350)
    const idleFrames = await page.evaluate(async () => {
      const renderer = window.labMetrics.renderers.find(r => r.domElement === window.labMetrics.canvas)
      const before = renderer.info.render.frame
      await new Promise(resolve => setTimeout(resolve, 250))
      const elapsed = renderer.info.render.frame - before
      window.labMetrics.frameTimes = []
      const render = renderer.render.bind(renderer)
      renderer.render = (...args) => {
        window.labMetrics.frameTimes.push(performance.now())
        return render(...args)
      }
      return elapsed
    })
    const rect = await canvas.boundingBox()
    const x = Math.round(rect.x + rect.width / 2)
    const y = Math.round(rect.y + rect.height / 2)
    const gestureStart = Date.now()
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y }] })
    for (let step = 0; step < 30; step++) {
      await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: x - 50 + step * 3, y: y + 8 }] })
      await page.waitForTimeout(16)
    }
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] })
    const gestureMs = Date.now() - gestureStart
    await viewer.getByRole('button', { name: equipment ? 'Reset camera' : 'Reset bench camera', exact: true }).tap()
    await page.waitForTimeout(100)
    const report = await page.evaluate(() => {
      const { lcpMs, cls, slowestRecordedEventMs, frameTimes, renderers, canvas } = window.labMetrics
      const { info } = renderers.find(r => r.domElement === canvas)
      const bytes = performance.getEntriesByType('resource').find(r => r.name.endsWith('.glb'))?.encodedBodySize
      return {
        lcpMs, cls, slowestRecordedEventMs, modelBytes: bytes, frames: frameTimes.length,
        meanFrameIntervalMs: frameTimes.length > 1 ? (frameTimes.at(-1) - frameTimes[0]) / (frameTimes.length - 1) : null,
        lastDrawCalls: info.render.calls, geometries: info.memory.geometries, textures: info.memory.textures,
        jsHeapBytes: performance.memory?.usedJSHeapSize ?? null,
      }
    })
    assert.ok(report.modelBytes > 0 && report.frames > 0, JSON.stringify(report))
    console.log(JSON.stringify({ id, readyMs, idleFrames, gestureMs, ...report }))
    await page.close()
  }
} finally { await browser.close() }
