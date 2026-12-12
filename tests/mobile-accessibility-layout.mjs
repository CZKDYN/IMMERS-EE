import assert from 'node:assert/strict'
import { mkdir, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import { chromium } from 'playwright-core'

const base = process.env.BASE_URL ?? 'http://127.0.0.1:4860'
const output = process.env.MOBILE_REPORT
const auditOnly = process.env.MOBILE_AUDIT_ONLY === '1'
const sizes = [[320, 568], [360, 800], [375, 812], [390, 844], [414, 896], [430, 932], [480, 900],
  [768, 1024], [1024, 768], [1280, 800], [1440, 900], [1920, 1080], [844, 390]]
const captureOnly = process.env.MOBILE_CAPTURE_ONLY === '1'
const representative = ['/', '/modules', '/learn/dc-motor', '/learn/introduction-to-inverters', '/learn/induction-motor',
  '/learn/three-phase-transformer/quiz', '/laboratory/transformer-voltage', '/laboratory/transformer-voltage/report',
  '/components/circuit-breakers', '/calculators', '/pathways', '/my-learning', '/ai-tutor']
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH, args: ['--disable-webgl'] })
const captures = new Map([
  ['320:/learn/introduction-to-inverters', 'phone-simulation'],
  ['768:/modules', 'tablet-modules'],
  ['1440:/learn/dc-motor', 'desktop-lesson'],
  ['844:/learn/dc-motor', 'landscape-tutor'],
])
const findings = []
if (output) await mkdir(output, { recursive: true })
try {
  for (const [width, height] of sizes) {
    const page = await browser.newPage({ viewport: { width, height }, hasTouch: width <= 844, reducedMotion: 'reduce' })
    const routes = new Set(representative)
    if ([320, 430, 1440].includes(width)) {
      for (const path of ['/glossary', '/pathways/machines', '/about', '/support', '/feedback',
        '/explore/electronics', '/unknown-address']) routes.add(path)
    }
    if ([320, 390, 1440].includes(width)) {
      await page.goto(base + '/modules')
      await page.getByRole('link', { name: /Three-Phase Induction Motor/ }).first().waitFor()
      const lessons = await page.locator('main a[href^="/learn/"]').evaluateAll(links =>
        [...new Set(links.map(link => link.getAttribute('href')).filter(path => !path.endsWith('/quiz')))])
      assert.equal(lessons.length, 40)
      for (const path of lessons) routes.add(path)
    }
    for (const path of routes) {
      const capture = captures.get(width + ':' + path)
      if (captureOnly && !capture) continue
      await page.goto(base + path)
      await page.getByRole('heading', { level: 1 }).first().waitFor()
      await page.evaluate(() => document.fonts.ready.then(() => true))
      const result = await page.evaluate(() => {
        const width = document.documentElement.clientWidth
        const overflow = document.documentElement.scrollWidth - width
        const offenders = overflow > 1 ? [...document.querySelectorAll('header *, main *, footer *')].filter(el => {
          const rect = el.getBoundingClientRect()
          return rect.width > 0 && rect.right > width + 1 && ['visible',''].includes(getComputedStyle(el).overflowX)
        }).slice(0, 8).map(el => `${el.tagName}.${String(el.className).slice(0,80)}`) : []
        return { overflow, offenders }
      })
      if (result.overflow > 1) findings.push({ path, width, height, ...result })
      if (!output || !capture) continue
      if (capture === 'phone-simulation') {
        const bench = page.locator('#equipment-bench')
        await bench.scrollIntoViewIfNeeded()
        await bench.getByRole('img', { name: /Default equipment arrangement/ }).evaluate(image => image.decode())
        await bench.evaluate(element => element.closest('.lab').scrollIntoView({ block: 'start' }))
      }
      if (capture === 'desktop-lesson') {
        const viewer = page.locator('.transformer-inspector').first()
        await viewer.scrollIntoViewIfNeeded()
        await viewer.locator('.transformer-preview img').evaluate(image => image.decode())
        await page.getByRole('textbox', { name: 'Your question' }).waitFor()
      }
      if (capture === 'landscape-tutor') {
        await page.getByRole('button', { name: 'Ask ImmersEE', exact: true }).click()
        await page.getByRole('textbox', { name: 'Your question' }).waitFor()
      }
      await page.screenshot({ path: join(output, capture + '.png') })
    }
    console.log(`${width} × ${height}: ${routes.size} routes`)
    await page.close()
  }
} finally {
  await browser.close()
}
if (output && !captureOnly) await writeFile(join(output, 'reflow.json'), JSON.stringify(findings, null, 2))
console.log(JSON.stringify(findings))
if (!auditOnly) assert.deepEqual(findings, [])
