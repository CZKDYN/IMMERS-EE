import assert from 'node:assert/strict'
import { mkdir } from 'node:fs/promises'
import { join } from 'node:path'
import { chromium } from 'playwright-core'

const base = process.env.BASE_URL || 'http://127.0.0.1:8787'
const out = process.env.IMMERSEE_AI_SCREENSHOTS
const config = { executablePath: process.env.CHROMIUM_PATH || '/usr/bin/chromium' }
const browser = await chromium.launch({ ...config, args: ['--no-sandbox', '--disable-webgl'] })
const ids = [
  'induction-motor', 'single-phase-induction-motor', 'dc-motor', 'three-phase-transformer', 'distribution-transformers',
  'circuit-breakers', 'electrical-generator', 'oscilloscope', 'solar-photovoltaic-systems', 'wind-energy-systems',
]
const post = path => path.endsWith('/api/ai/ask')
const question = 'What does this component do?'
if (out) await mkdir(out, { recursive: true })
const label = page => page.locator('.tutor-answer-label')
const pane = page => page.locator('#embedded-tutor')
const preview = page => page.getByRole('button', { name: 'Ask ImmersEE about this component', exact: true }).first()
const send = page => pane(page).getByRole('button', { name: 'Send', exact: true }).click()
const dropdown = page => page.getByRole('combobox', { name: 'Component', exact: true }).first()
const messages = page => page.locator('.tutor-thread > li')
const capture = async (page, name) => {
  if (out) await page.screenshot({ path: join(out, name + '.png'), animations: 'disabled' })
}
async function prepare(page) {
  await preview(page).click()
  assert.equal(await pane(page).getByRole('textbox', { name: 'Your question' }).inputValue(), question)
}
async function ask(page) {
  const wait = page.waitForResponse(response => post(response.url()) && response.request().method() === 'POST')
  await send(page)
  const response = await wait
  assert.equal(response.status(), 200)
  return { request: response.request().postDataJSON(), answer: await response.json() }
}

try {
  const page = await browser.newPage({ viewport: { width: 1440, height: 950 }, reducedMotion: 'reduce' })
  const errors = []
  page.on('pageerror', error => errors.push(error.message))
  for (const lesson of ids) {
    await page.goto(base + '/learn/' + lesson)
    await dropdown(page).waitFor()
    for (const pose of ['Assembled', 'Exploded', 'Cutaway']) {
      const button = page.getByRole('group', { name: 'Visualization state' }).first().getByRole('button', { name: pose, exact: true })
      await button.click()
      const value = await dropdown(page).inputValue()
      const selected = await dropdown(page).locator('option:checked').innerText()
      await prepare(page)
      const { request, answer } = await ask(page)
      assert.equal(request.context.lesson, lesson)
      assert.equal(request.context.component, value)
      assert.equal(request.context.pose, pose.toLowerCase())
      assert.equal(answer.context.componentId, value)
      assert.equal(answer.answerLabel, selected)
      assert.equal(answer.citations[0].id, 'asset:' + request.context.asset + ':' + value)
      await label(page).last().getByText(selected, { exact: true }).waitFor()
    }
    console.log(lesson + ': direct answers and approved citations in all three poses')
  }

  await page.goto(base + '/learn/induction-motor')
  await dropdown(page).waitFor()
  const settings = pane(page).locator('summary[aria-label="Conversation and response settings"]')
  await settings.click()
  await pane(page).getByRole('checkbox', { name: 'Include up to two recent questions as context' }).check()
  await settings.click()
  await page.getByRole('button', { name: 'Cutaway', exact: true }).click()
  await dropdown(page).selectOption('section_stator')
  await prepare(page)
  const first = await ask(page)
  await label(page).last().getByText("Sectioned stator core", { exact: true }).waitFor()
  const initialCount = await messages(page).count()
  assert.equal(first.answer.context.component, 'Sectioned stator core')
  await prepare(page)
  await dropdown(page).selectOption('rotor')
  await dropdown(page).selectOption('section_stator')
  await dropdown(page).selectOption('rotor')

  let resume
  const hold = new Promise(resolve => { resume = resolve })
  await page.route('**/api/ai/ask', async route => {
    await hold
    await route.continue()
  }, { times: 1 })
  const requestEvent = page.waitForRequest(request => post(request.url()))
  await send(page)
  const pending = (await requestEvent).postDataJSON()
  assert.equal(pending.context.component, 'rotor', 'prepared question uses the latest selected part')
  assert.deepEqual(pending.history, [], 'previous component prompt stays out of the new component request')
  await dropdown(page).selectOption('section_stator')
  resume()
  await messages(page).nth(initialCount).waitFor()
  assert.equal(await messages(page).nth(initialCount).locator('.tutor-turn-context').getAttribute('data-component'), 'rotor')
  assert.equal(await messages(page).nth(initialCount - 1).locator('.tutor-turn-context').getAttribute('data-component'), 'section_stator')
  assert.match(await messages(page).nth(initialCount).innerText(), /Laminated rotor core.*cage/isu)
  const last = messages(page).nth(initialCount)
  await last.getByRole('button', { name: 'Show source 1' }).press('Enter')
  const source = pane(page).getByRole('tabpanel', { name: 'Sources' }).locator('.tutor-source-card[data-selected]')
  await source.getByRole('link', { name: 'Open source in ImmersEE', exact: true }).waitFor()
  assert.ok(await source.evaluate(element => document.activeElement === element))
  await pane(page).getByRole('tab', { name: 'Chat' }).click()
  await page.evaluate(() => window.scrollTo(0, 0))
  await capture(page, 'after-rotor-context')

  await dropdown(page).selectOption('rotor')
  await prepare(page)
  await page.route('**/api/ai/ask', route => route.abort(), { times: 1 })
  await send(page)
  await pane(page).getByRole('alert').waitFor()
  await dropdown(page).selectOption('section_stator')
  const retry = page.waitForRequest(request => post(request.url()))
  await pane(page).getByRole('button', { name: 'Retry question' }).click()
  assert.equal((await retry).postDataJSON().context.component, 'rotor')
  await messages(page).nth(initialCount + 1).waitFor()
  await page.reload()
  await messages(page).nth(initialCount + 1).waitFor()
  assert.equal(await messages(page).nth(initialCount + 1).locator('.tutor-turn-context').getAttribute('data-component'), 'rotor')
  assert.deepEqual(errors, [])
  console.log('Rapid selection, pending snapshots, retry, scoped history, persisted context and keyboard citation opening passed')
} finally {
  await browser.close()
}

const gl = await chromium.launch({ ...config, args: ['--no-sandbox', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] })
try {
  const page = await gl.newPage({ viewport: { width: 1440, height: 950 } })
  await page.goto(base + '/learn/induction-motor')
  await page.locator('.transformer-canvas canvas').first().waitFor()
  await page.getByRole('button', { name: 'Assembled', exact: true }).click()
  await page.getByRole('button', { name: 'Play assembly animation', exact: true }).click()
  await dropdown(page).waitFor()
  await dropdown(page).selectOption('rotor')
  await prepare(page)
  const result = await ask(page)
  assert.equal(result.request.context.pose, 'exploded')
  assert.equal(result.request.context.component, 'rotor')
  assert.equal(result.answer.citations[0].id, 'asset:three-phase-induction-motor:rotor')
  console.log('Software WebGL assembly animation kept the selected rotor context')
} finally {
  await gl.close()
}
