import assert from 'node:assert/strict'
import { chromium } from 'playwright-core'
import { createServer } from 'vite'

const discovery = await createServer({ optimizeDeps: { noDiscovery: true, include: [] },
  server: { middlewareMode: true, watch: null, ws: false } })
try {
  const { formulaCatalog } = await discovery.ssrLoadModule('/src/education/formulaCatalog.ts')
  const { laboratories } = await discovery.ssrLoadModule('/src/labs/catalog.ts')
  const cases = [
    ['transformer-ratio', [1, 2], 2],
    ['induced-voltage', [2, 270], -2],
    ['induction-slip', [50, 8], 1380],
    ['sinusoidal-power', [4, .5, .5], 1],
    ['measurement-offset', [0, 8, 1.5], 1.5],
    ['waveform-period', [2], .5],
    ['photovoltaic-output', [.4], .4],
    ['wind-conversion', [.8], .512],
    ['line-energy-balance', [2], .85],
  ]
  assert.equal(Object.keys(formulaCatalog).length, cases.length)
  const near = (actual, expected) => assert.ok(Math.abs(actual - expected) < 1e-10, actual + ' differs from ' + expected)
  for (const [id, values, expected] of cases) near(formulaCatalog[id].evaluate(values).value, expected)
  const measure = formulaCatalog['measurement-offset']
  near(measure.evaluate([1, 8, 1]).value - measure.evaluate([1, 8, 0]).value, 1)
  const line = laboratories.find(lab => lab.id === 'transmission-loss')
  near(formulaCatalog['line-energy-balance'].evaluate([2]).value + line.sample([2]), 1)
  const slip = laboratories.find(lab => lab.id === 'induction-motor-speed')
  near(slip.sample([50, 8]), formulaCatalog['induction-slip'].evaluate([50, 8]).value)
  const wind = laboratories.find(lab => lab.id === 'wind-conversion')
  near(wind.sample([.8]) / wind.sample([.4]), 8)
} finally { await discovery.close() }

const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || '/usr/bin/chromium',
  args: ['--no-sandbox', '--disable-webgl'] })
try {
  const base = process.env.BASE_URL ?? 'http://127.0.0.1:5173'
  const page = await browser.newPage({ viewport: { width: 390, height: 840 } })
  for (const [route, slider, result] of [
    ['/laboratory/transformer-voltage', 'Turns ratio', 'Secondary peak'],
    ['/learn/electrical-generator', 'Coil normal angle', 'Instantaneous emf'],
    ['/learn/induction-motor', 'Slip', 'Rotor speed'],
    ['/learn/wattmeter', 'Power factor', 'Average power'],
    ['/laboratory/synthetic-measurement', 'Added offset', 'Mean minus reference'],
    ['/learn/oscilloscope', 'Frequency', 'Period'],
    ['/laboratory/solar-conversion', 'Relative irradiance', 'Relative electrical output'],
    ['/laboratory/wind-conversion', 'Relative wind speed', 'Relative power'],
    ['/learn/electrical-transmission', 'Sending voltage', 'Received power'],
  ]) {
    assert.equal((await page.goto(base + route)).status(), 200)
    await page.getByText('Explore the formula', { exact: true }).click()
    const panel = page.locator('.formula-explorer')
    const output = panel.getByLabel(result, { exact: true })
    const before = await output.textContent()
    await panel.getByRole('slider', { name: slider, exact: true }).press('Home')
    assert.notEqual(await output.textContent(), before, route)
    const graph = panel.getByRole('img')
    await graph.press('ArrowRight')
    assert.ok(await panel.getByLabel('Inspected chart values').isVisible())
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), route)
  }
  console.log('Nine equations, known numerical values, shared model outcomes and responsive keyboard explorers passed')
} finally { await browser.close() }
