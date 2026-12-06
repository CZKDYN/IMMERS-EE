import assert from 'node:assert/strict'
import process from 'node:process'
import { chromium } from 'playwright-core'

const base = process.env.BASE_URL || 'http://127.0.0.1:5173'
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || '/usr/bin/chromium',
  args: ['--no-sandbox', '--disable-webgl'] })

try {
  for (const width of [1440, 390]) {
    const page = await browser.newPage({ viewport: { width, height: 900 },
      isMobile: width === 390, hasTouch: width === 390, reducedMotion: 'reduce' })
    const errors = []
    const models = []
    page.on('pageerror', error => errors.push(error.message))
    page.on('request', request => { if (request.url().endsWith('.glb')) models.push(request.url()) })
    const open = async id => {
      await page.goto(base + '/learn/' + id)
      await page.locator('.system-study-readout').waitFor()
      assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), id + ' stays within viewport')
    }
    const select = (name, index) => page.getByRole('combobox', { name, exact: true }).selectOption(String(index))
    const slider = name => page.getByRole('slider', { name })
    const valueFor = label => page.locator('.system-study-readout > div').filter({
      has: page.locator('dt').and(page.getByText(label, { exact: true })),
    }).locator('dd').textContent()
    const expectValue = async (label, expected) => assert.equal(await valueFor(label), expected, label)
    const numberFor = async label => Number.parseFloat(await valueFor(label))

    async function moves(selector) {
      const before = await page.locator(selector).getAttribute('cx')
      await page.getByRole('button', { name: 'Play', exact: true }).click()
      await page.waitForFunction(({ selector, before }) => document.querySelector(selector)?.getAttribute('cx') !== before,
        { selector, before })
      await page.getByRole('button', { name: 'Pause', exact: true }).click()
    }

    await open('geothermal-energy')
    const stages = ['Heat source', 'Heat transfer', 'Useful output']
    const outputs = ['Thermal energy stored in Earth', 'Thermal energy in transit', 'Useful heat or input to a heat engine']
    for (const [index, label] of stages.entries()) {
      await select('Focus', index)
      await expectValue('Selected stage', label)
      await expectValue('Energy at this stage', outputs[index])
      await moves('[data-heat-marker]')
    }
    await page.getByRole('button', { name: 'Reset activity' }).click()
    await expectValue('Selected stage', 'Heat source')

    await open('renewable-energy-conversion')
    await slider('Fictional input energy').press('End')
    for (const [index, [name, out, left, fraction]] of [
      ['Electric output', 6, 14, '30%'], ['Electric output', 10, 10, '50%'], ['Useful heat', 12, 8, '60%'],
    ].entries()) {
      await select('Source scenario', index)
      await expectValue('Input energy', '20 units')
      await expectValue(name, out + ' units')
      await expectValue('Other forms', left + ' units')
      await expectValue('Output fraction', fraction)
      assert.equal(await numberFor(name) + await numberFor('Other forms'), await numberFor('Input energy'))
    }
    await moves('[data-flow-marker]')

    await open('introduction-to-inverters')
    await expectValue('Displayed trace', 'Steady DC')
    const waveform = page.getByRole('img', { name: 'DC input and ideal AC representation' })
    const path = waveform.locator('path[stroke-width="3"]')
    const dc = await path.getAttribute('d')
    await select('Waveform view', 1)
    await expectValue('Displayed trace', 'Ideal AC')
    await expectValue('DC input', '+0.7 pu')
    await expectValue('Trace range', '−0.8 to +0.8 pu')
    assert.equal(await waveform.locator('path[stroke-dasharray="6 4"]').getAttribute('d'), dc)
    const ys = [...(await path.getAttribute('d')).matchAll(/[ML][\d.]+ ([\d.]+)/g)].map(match => Number(match[1]))
    assert.ok(Math.abs(Math.min(...ys)-60.6) < .1 && Math.abs(Math.max(...ys)-161.4) < .1)
    await moves('svg[aria-label="DC input and ideal AC representation"] circle')

    await open('electrical-measurement-fundamentals')
    for (const [quantity, values] of [
      ['Potential difference', ['1.5 V','2.8 V','4.2 V','5.1 V']],
      ['Current', ['0.2 A','0.6 A','0.9 A','1.3 A']],
      ['Resistance', ['2.4 Ω','4.7 Ω','6.8 Ω','8.2 Ω']],
    ].entries()) {
      await select('Quantity', quantity)
      await expectValue('Quantity', values[0])
      for (const [index, reading] of values[1].entries()) {
        await select('Synthetic sample', index)
        await expectValue('Selected sample', 'Sample ' + (index+1))
        await expectValue('Reading', reading)
      }
    }

    await open('measurement-accuracy-and-uncertainty')
    await slider('Sample count').press('End')
    await slider('Noise scale').press('Home')
    const spreadLow = await numberFor('Sample spread s')
    await slider('Noise scale').press('End')
    const spreadHigh = await numberFor('Sample spread s')
    assert.ok(spreadHigh > spreadLow * 6)
    assert.equal(await page.locator('[data-measurement-sample]').count(), 16)
    assert.equal(await page.locator('[data-measurement-bin]').evaluateAll(bins =>
      bins.reduce((sum, bin) => sum + Number(bin.dataset.measurementBin), 0)), 16)
    const mean = await numberFor('Sample mean')
    const se = await numberFor('Illustrative s/√n')
    assert.ok(Math.abs(se - spreadHigh / 4) < .001)
    await slider('Added offset').press('End')
    assert.ok(Math.abs(await numberFor('Sample mean') - mean - 1) < .001)
    assert.equal(await numberFor('Illustrative s/√n'), se)
    await slider('Sample count').press('Home')
    assert.equal(await page.locator('[data-measurement-sample]').count(), 4)
    await expectValue('Reference', '10 units')
    await page.getByRole('button', { name: 'Reset activity' }).click()
    await expectValue('Sample count', '8')
    assert.deepEqual(models, [], 'scientific views should not request an equipment model')
    assert.deepEqual(errors, [])
    await page.close()
    console.log(`Phase 3 science at ${width}px: stage motion, energy balance, waveforms, measurement values and uncertainty passed`)
  }
} finally {
  await browser.close()
}
