import assert from 'node:assert/strict'
import process from 'node:process'
import { chromium } from 'playwright-core'

const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || '/usr/bin/chromium',
  args: ['--no-sandbox'] })
const page = await browser.newPage({ viewport: { width: 390, height: 844 } })
const errors = []
page.on('pageerror', error => errors.push(error.message))
const result = page.locator('.ee-calc-value')
const input = page.locator('.ee-calc-form input')
const calculate = page.getByRole('button', { name: 'Calculate', exact: true })
const alert = page.getByRole('alert')
const examples = [
  ['Ohm’s Law', 2, 'A'],
  ['Electrical Power', 24, 'W'],
  ['Electrical Energy', 1.2, 'kWh'],
  ['Series Resistance', 300, 'Ω'],
  ['Parallel Resistance', 200/3, 'Ω'],
  ['Capacitance', 5, 'μF'],
  ['Inductance', 3, 'mH'],
  ['Three-Phase Power', Math.sqrt(3)*3.4, 'kW'],
  ['Transformer Ratio', 12, 'V'],
  ['Power Factor', 0.8, ''],
  ['Frequency & Wavelength', 299792458/1e8, 'm'],
  ['Electrical Unit Conversion', 12000, 'mV'],
  ['Capacitive Reactance', 100/(Math.PI), 'Ω', [100, 0.0001], 50/Math.PI],
  ['Inductive Reactance', 2*Math.PI, 'Ω', [100, 0.02], 4*Math.PI],
  ['Impedance', 5, 'Ω', [6, 5, 13], 10],
  ['Resonant Frequency', 1/(2*Math.PI*Math.sqrt(0.02*0.0001)), 'Hz', [0.08, 0.0001], 1/(2*Math.PI*Math.sqrt(0.08*0.0001))],
  ['RC Time Constant', 0.02, 's', [160, 0.0001], 0.016],
  ['RL Time Constant', 0.0001, 's', [0.04, 200], 0.0002],
  ['Synchronous Speed', 1500, 'rpm', [50, 2], 3000],
  ['Slip', 4, '%', [1500, 1470], 2],
  ['Efficiency', 80, '%', [50, 45], 90],
  ['Apparent Power', 20, 'VA', [15, 2], 30],
  ['Reactive Power', 60, 'var', [100, 0.6], 80],
  ['RMS and Peak Conversion', 10/Math.SQRT2, 'V', [20], 20/Math.SQRT2],
]
async function expectResult(value, unit) {
  const [actual, actualUnit = ''] = (await result.innerText()).trim().split(/\s+/)
  const number = Number(actual.replaceAll(',', ''))
  assert.ok(Math.abs(number - value) <= Math.max(1e-9, Math.abs(value) * 1e-8), `Expected ${value}, got ${actual}`)
  assert.equal(actualUnit, unit)
  assert.equal(await page.locator('.ee-calc-steps ol li').count(), 3)
}
async function choose(name) {
  await page.getByRole('button', { name, exact: true }).click()
  await page.getByRole('heading', { name, exact: true }).waitFor()
}
try {
  await page.goto((process.env.BASE_URL || 'http://127.0.0.1:5173') + '/calculators')
  await page.getByRole('heading', { name: 'EE Calculators' }).waitFor()
  assert.equal(await page.getByRole('complementary', { name: 'Choose a calculator' }).getByRole('button').count(), 24)
  for (const [name, value, unit, values, answer] of examples) {
    await choose(name)
    await expectResult(value, unit)
    const help = page.locator('.study-help')
    await help.locator('summary').click()
    await help.getByRole('table', { name: 'Model snapshot' }).waitFor()
    await help.getByRole('button', {name:'Save calculator baseline'}).click()
    const comparison = help.getByRole('table', { name: 'Before and after' })
    await comparison.waitFor()
    const baseline = await comparison.locator('tbody tr').last().locator('td').first().innerText()
    if (values) {
      for (const [index, entry] of values.entries()) await input.nth(index).fill(String(entry))
      await calculate.click()
      await expectResult(answer, unit)
      if (!await help.evaluate(el=>el.open)) await help.locator('summary').click()
      const pair = comparison.locator('tbody tr').last().locator('td')
      assert.equal(await pair.first().innerText(),baseline)
      assert.notEqual(await pair.last().innerText(),baseline)
      await page.getByRole('button', { name: 'Reset', exact: true }).click()
      await expectResult(value, unit)
    }
    console.log('Passed', name)
  }
  await page.getByLabel('Convert to').selectOption('1')
  await expectResult(10*Math.SQRT2, 'V')
  for (const [name, index, value, message] of [
    ['Capacitive Reactance', 0, '0', 'greater than zero'],
    ['Inductive Reactance', 0, '', 'Enter a number'],
    ['Synchronous Speed', 1, '3', 'even whole number'],
    ['Slip', 1, '1600', 'at most synchronous speed'],
    ['Efficiency', 1, '51', 'at most input power'],
    ['Reactive Power', 1, '1.2', 'between 0 and 1'],
    ['Apparent Power', 0, '1e309', 'Enter a number'],
    ['Ohm’s Law', 1, '0', 'greater than zero'],
    ['Transformer Ratio', 1, '2.5', 'whole number of turns'],
  ]) {
    await choose(name)
    await input.nth(index).fill(value)
    await calculate.click()
    assert.ok((await alert.innerText()).includes(message))
    assert.equal(await result.count(), 0)
  }
  await choose('Ohm’s Law')
  await page.getByLabel('Solve for').selectOption('1')
  await expectResult(12, 'V')
  await page.getByLabel('Solve for').selectOption('2')
  await expectResult(6, 'Ω')
  await choose('Frequency & Wavelength')
  await page.getByLabel('Solve for').selectOption('1')
  await expectResult(299792458/3/1e6, 'MHz')
  await choose('Electrical Unit Conversion')
  await page.getByLabel('Measurement').selectOption('4')
  await page.getByLabel('From').selectOption('2')
  await calculate.click()
  await expectResult(43200000, 'J')
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth)
  assert.equal(overflow, false)
  assert.deepEqual(errors, [])
  console.log('24 tools, both RMS conversions, alternate legacy methods, validation, mobile width and reset passed')
} finally {
  await browser.close()
}
