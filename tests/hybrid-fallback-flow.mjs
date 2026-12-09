import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { chromium } from 'playwright-core'

const base = process.env.BASE_URL ?? 'http://127.0.0.1:5173'
const lessons = JSON.parse(await readFile('src/simulationBench/inventory.json', 'utf8'))
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH })
try {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 } })
  await page.addInitScript(() => {
    const getContext = HTMLCanvasElement.prototype.getContext
    HTMLCanvasElement.prototype.getContext = function (type, ...options) {
      if (type.includes('webgl')) return null
      return getContext.call(this, type, ...options)
    }
  })
  const errors = []
  page.on('pageerror', error => errors.push(error.message))
  for (const lesson of lessons) {
    await page.goto(base + '/learn/' + lesson.id)
    const bench = page.locator('#equipment-bench')
    await bench.scrollIntoViewIfNeeded()
    await bench.locator('[data-status="fallback"]').waitFor()
    await bench.getByRole('img').evaluate(image => image.decode())
    await bench.getByRole('combobox').selectOption('0')
    assert.ok((await bench.locator('.bench-details p').innerText()).includes(lesson.slots[0].description))
    assert.ok(await page.locator('.system-study-readout dd').count() > 1)
    assert.equal(await bench.locator('canvas').count(), 0)
    assert.equal(await page.evaluate(() => performance.getEntriesByType('resource').filter(e => e.name.endsWith('.glb')).length), 0)
  }
  assert.deepEqual(errors, [])
  console.log('All 14 lessons retained the poster, station selector and readings with WebGL unavailable.')
} finally {
  await browser.close()
}
