import assert from 'node:assert/strict'
import { chromium } from 'playwright-core'

const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || '/usr/bin/chromium',
  args: ['--no-sandbox', '--disable-webgl'] })
try {
  const base = process.env.BASE_URL ?? 'http://127.0.0.1:5173'
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, hasTouch: true, reducedMotion: 'reduce' })
  await page.goto(base + '/learn/oscilloscope')
  const probe = page.getByRole('slider', { name: 'Probe time (relative units)' })
  await probe.fill('0.25')
  const readout = page.getByLabel('Probe reading', { exact: true })
  assert.equal(await readout.textContent(), '0.25 time units · 0.5 pu')
  const chart = page.getByLabel('Live chart values')
  assert.match(await chart.textContent(), /Synthetic signal 0.5 pu/)
  await page.getByRole('slider', { name: 'Frequency', exact: true }).press('End')
  assert.equal(await readout.textContent(), '0.25 time units · 0 pu')
  assert.match(await chart.textContent(), /Synthetic signal 0 pu/)
  await probe.press('Home')
  await probe.press('ArrowRight')
  assert.equal(await probe.inputValue(), '0.01')
  assert.equal(await page.getByRole('slider', { name: 'Peak amplitude' }).inputValue(), '0.5')
  assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth))
  console.log('Oscilloscope probe and chart agree through frequency and keyboard changes in the WebGL fallback')
} finally { await browser.close() }
