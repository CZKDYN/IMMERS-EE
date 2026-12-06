import assert from 'node:assert/strict'
import process from 'node:process'
import { chromium } from 'playwright-core'

const base = process.env.BASE_URL || 'http://127.0.0.1:5173'
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || '/usr/bin/chromium',
  args: ['--no-sandbox', '--disable-webgl'] })

const cases = [
  ['introduction-to-power-systems', 'Stage', 'Output',
    ['Electrical energy', 'Supply at substations', 'Local supply to consumers', 'Useful work, light or heat']],
  ['power-generation', 'Energy source', 'Electrical output', ['60 units', '75 units', '25 units', '35 units']],
  ['electrical-distribution', 'Study branch', null, ['Homes', 'School', 'Workshops']],
  ['introduction-to-power-quality', 'Trace example', 'Example',
    ['Reference sine', 'Voltage dip', 'Third harmonic', 'Interruption']],
  ['fundamentals-of-electrical-protection', 'Study scenario', 'Branches supplied after response', ['1 of 2', '1 of 2', '0 of 2']],
  ['grounding-and-bonding-concepts', 'Purpose overlay', 'Compared regions', ['Two conductive cases', 'System and earth']],
  ['overcurrent-and-fault-concepts', 'Conceptual condition', 'Highlighted route', ['Intended path', 'Intended path', 'Unintended path']],
  ['protection-coordination-fundamentals', 'Observed outcome', 'Branches supplied', ['1 of 2', '0 of 2']],
]

try {
  for (const width of [1440, 390]) {
    const page = await browser.newPage({ viewport: { width, height: 900 }, reducedMotion: 'reduce',
      isMobile: width === 390, hasTouch: width === 390 })
    const errors = []
    const modelRequests = []
    page.on('pageerror', error => errors.push(error.message))
    page.on('request', request => {
      if (request.url().endsWith('.glb')) modelRequests.push(request.url())
    })
    const rows = page.locator('.system-study-readout')
    async function valueFor(label) {
      return await rows.locator(':scope > div').filter({
        has: page.locator('dt').filter({ hasText: new RegExp('^' + label + '$') }),
      }).locator('dd').textContent()
    }
    for (const [id, control, label, values] of cases) {
      await page.goto(base + '/learn/' + id)
      const selector = page.getByRole('combobox', { name: new RegExp('^' + control) })
      for (const [index, value] of values.entries()) {
        await selector.selectOption(String(index))
        if (label) {
          assert.equal(await valueFor(label), value)
        } else {
          assert.equal(await rows.locator('[data-emphasis] dt').textContent(), value)
          const shares = (await rows.locator('dd').allTextContents()).map(text => Number.parseInt(text, 10))
          assert.deepEqual(shares, [2, 3, 5])
          assert.equal(shares.reduce((sum, share) => sum + share, 0), 10)
        }
        if (id === 'power-generation') {
          const electrical = Number.parseInt(value, 10)
          assert.equal(await valueFor('Input energy'), '100 fictional units')
          assert.equal(await valueFor('Other energy forms'), `${100 - electrical} units`)
        }
        if (id === 'introduction-to-power-quality') {
          const bands = page.getByRole('img', { name: 'Power quality waveform comparison' }).locator('rect')
          assert.equal(await bands.count(), index === 1 || index === 3 ? 1 : 0)
          const [measured, reference] = await page.getByRole('img', { name: 'Power quality waveform comparison' })
            .locator('path[stroke-width="3"], path[stroke-dasharray="6 4"]').evaluateAll(paths => paths.map(path => path.getAttribute('d')))
          assert.equal(measured === reference, index === 0)
        }
        assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), id + ' width')
      }
    }
    await page.goto(base + '/learn/electrical-transmission')
    const voltage = page.getByRole('slider', { name: 'Normalized sending voltage' })
    for (const [v, current, loss, received] of [
      ['1', '1 pu', '0.6 pu', '0.4 pu'], ['2', '0.5 pu', '0.15 pu', '0.85 pu'], ['4', '0.25 pu', '0.037 pu', '0.963 pu'],
    ]) {
      await voltage.fill(v)
      assert.equal(await valueFor('Line current'), current)
      assert.equal(await valueFor('Resistive loss'), loss)
      assert.equal(await valueFor('Received power'), received)
    }
    const marker = page.getByRole('img', { name: 'Normalized line power and resistive dissipation' }).locator('circle')
    const position = await marker.getAttribute('cx')
    await page.getByRole('button', { name: 'Play', exact: true }).click()
    await page.waitForFunction(x => document.querySelector('figure circle')?.getAttribute('cx') !== x, position)
    await page.getByRole('button', { name: 'Pause', exact: true }).click()
    await page.getByRole('button', { name: 'Reset activity' }).click()
    assert.equal(await voltage.inputValue(), '2')
    assert.equal(await marker.getAttribute('cx'), position)
    assert.deepEqual(errors, [])
    assert.deepEqual(modelRequests, [], 'science diagrams do not download equipment models')
    console.log(`Nine simulations at ${width}px: all scenarios, plot comparison, power and energy balance, animation and reset passed`)
    await page.close()
  }
} finally {
  await browser.close()
}
