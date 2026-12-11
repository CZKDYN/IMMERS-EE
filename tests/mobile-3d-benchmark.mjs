import assert from 'node:assert/strict'
import { chromium } from 'playwright-core'

const [baseline, candidate] = process.argv.slice(2)
assert.ok(baseline && candidate, 'Provide the baseline and candidate preview URLs')
const lessons = [
  ['dc-motor', false],
  ['electrical-transmission', true],
  ['circuit-breakers', false],
  ['oscilloscope', false],
  ['renewable-energy-conversion', true],
]
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM_PATH,
  args: ['--enable-unsafe-swiftshader', '--use-angle=swiftshader'],
})
try {
  for (const [lesson, bench] of lessons) {
    for (const [release, base] of [['7.4.1', baseline], ['7.5', candidate]]) {
      const page = await browser.newPage({
        viewport: { width: 390, height: 844 }, deviceScaleFactor: 2,
        isMobile: true, hasTouch: true, reducedMotion: 'reduce',
      })
      await page.addInitScript(() => {
        const bus = new EventTarget()
        window.__THREE_DEVTOOLS__ = bus
        window.testRenderers = []
        bus.addEventListener('observe', event => {
          if (event.detail.isWebGLRenderer) window.testRenderers.push(event.detail)
        })
      })
      const network = await page.context().newCDPSession(page)
      await network.send('Network.enable')
      const rate = 375_000
      await network.send('Network.emulateNetworkConditions', {
        offline: false, latency: 100, downloadThroughput: rate, uploadThroughput: rate,
      })
      const start = Date.now()
      await page.goto(base + '/learn/' + lesson, { waitUntil: 'domcontentloaded' })
      const viewer = page.locator(bench ? '#equipment-bench' : '.transformer-inspector').first()
      await viewer.scrollIntoViewIfNeeded()
      if (bench) await viewer.locator('[data-status="ready"]').waitFor({ timeout: 60_000 })
      else await viewer.getByRole('button', { name: 'Orbit', exact: true }).and(viewer.locator('button:enabled')).waitFor({ timeout: 60_000 })
      const readyMs = Date.now() - start
      if (!bench) await viewer.getByRole('button', { name: 'Assembled', exact: true }).evaluate(button => button.click())
      const canvas = viewer.locator('canvas').first()
      await canvas.evaluate(node => {
        window.testCanvas = node
        node.scrollIntoView({ block: 'center' })
      })
      await page.waitForFunction(() => window.testRenderers.some(r => r.domElement === window.testCanvas && r.info.render.frame > 0))
      await page.waitForTimeout(300)
      const play = bench ? page.getByRole('button', { name: 'Play', exact: true }).first()
        : viewer.getByRole('button', { name: 'Play assembly animation', exact: true })
      const activity = await page.evaluate(async () => {
        const renderer = window.testRenderers.find(r => r.domElement === window.testCanvas)
        const beforeIdle = renderer.info.render.frame
        await new Promise(resolve => setTimeout(resolve, 180))
        const idleFrames = renderer.info.render.frame - beforeIdle
        let shadowPasses = 0
        const shadowRender = renderer.shadowMap.render.bind(renderer.shadowMap)
        renderer.shadowMap.render = (...args) => {
          if (renderer.shadowMap.enabled && renderer.shadowMap.needsUpdate) shadowPasses++
          return shadowRender(...args)
        }
        window.sampleFrames = () => ({ frame: renderer.info.render.frame, shadowPasses })
        return { idleFrames, ...window.sampleFrames() }
      })
      const playingAt = Date.now()
      await play.click()
      await canvas.evaluate(node => node.scrollIntoView({ block: 'center' }))
      await page.waitForTimeout(1600)
      const activityEnd = await page.evaluate(() => ({
        ...window.sampleFrames(),
        modelBytes: performance.getEntriesByType('resource')
          .find(resource => new URL(resource.name).pathname.endsWith('.glb'))?.encodedBodySize,
      }))
      const result = {
        idleFrames: activity.idleFrames,
        activeFrames: activityEnd.frame - activity.frame,
        shadowPasses: activityEnd.shadowPasses - activity.shadowPasses,
        sampleMs: Date.now() - playingAt,
        modelBytes: activityEnd.modelBytes,
      }
      assert.ok(result.modelBytes && result.activeFrames > 0, JSON.stringify({ lesson, release, ...result }))
      console.log(JSON.stringify({ lesson, release, readyMs, ...result }))
      await page.close()
    }
  }
} finally {
  await browser.close()
}
