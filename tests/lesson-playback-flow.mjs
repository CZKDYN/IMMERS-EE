import assert from 'node:assert/strict'
import process from 'node:process'
import { chromium } from 'playwright-core'

const base = process.env.BASE_URL ?? 'http://127.0.0.1:5173'
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH ?? '/usr/bin/chromium',
  args: ['--no-sandbox', '--disable-webgl'] })
try {
  const page = await browser.newPage({ viewport: { width: 390, height: 680 }, reducedMotion: 'reduce' })
  await page.goto(base + '/learn/introduction-to-inverters')
  const lab = page.getByRole('region', { name: 'Interactive laboratory' })
  const marker = lab.locator('svg circle').first()
  const play = () => lab.getByRole('button', { name: 'Play', exact: true }).click()
  const pause = () => lab.getByRole('button', { name: 'Pause', exact: true }).click()
  const reset = () => lab.getByRole('button', { name: 'Reset activity' }).click()
  const rate = lab.getByLabel('Playback rate')
  const position = async () => Number(await marker.getAttribute('cx'))
  const markerSelector = 'svg[aria-label="DC input and ideal AC representation"] circle'
  async function distance(speed) {
    await reset()
    await rate.selectOption(speed)
    const start = await position()
    await play()
    // Observe the same interval at both rates, well before the two-cycle marker wraps.
    await page.waitForTimeout(440)
    await pause()
    return await position() - start
  }
  const slow = await distance('0.5')
  const fast = await distance('2')
  assert.ok(slow > 0 && fast > slow*2, `0.5× moved ${slow}px and 2× moved ${fast}px`)
  await reset()
  assert.equal(await rate.inputValue(), '1')
  await play()
  await page.waitForFunction(selector => Number(document.querySelector(selector)?.getAttribute('cx')) > 55, markerSelector)
  await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight))
  await page.waitForFunction(() => document.querySelector('.lab').getBoundingClientRect().bottom < 0)
  await page.waitForTimeout(180)
  const hidden = await page.evaluate(selector => document.querySelector(selector)?.getAttribute('cx'), markerSelector)
  await page.waitForTimeout(350)
  assert.equal(await page.evaluate(selector => document.querySelector(selector)?.getAttribute('cx'), markerSelector), hidden,
    'offscreen playback stays idle')
  await lab.scrollIntoViewIfNeeded()
  await page.waitForFunction(([selector, start]) => document.querySelector(selector)?.getAttribute('cx') !== start, [markerSelector, hidden])
  await pause()
  console.log('Lesson playback rate, offscreen pause, resume and reset passed')
} finally { await browser.close() }
