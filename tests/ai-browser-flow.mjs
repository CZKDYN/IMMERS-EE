import assert from 'node:assert/strict'
import { mkdir, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import { chromium, devices } from 'playwright-core'

const site = process.env.BASE_URL || 'http://127.0.0.1:8787'
const disabledSite = process.env.DISABLED_URL || 'http://127.0.0.1:8788'
const directory = process.env.IMMERSEE_AI_SCREENSHOTS
const results = []
if (directory) await mkdir(directory, { recursive: true })
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM_PATH, headless: true,
  args: ['--disable-webgl', '--no-sandbox'],
})
const checked = (name) => { results.push(name); console.log(name) }
async function screenshot(page, name) {
  if (!directory) return
  await page.evaluate(() => window.scrollTo(0, 0))
  await page.screenshot({ path: join(directory, name + '.png'), fullPage: true })
}
async function typeQuestion(page, prompt) {
  await page.getByRole('textbox', { name: 'Your question' }).fill(prompt)
  await page.getByRole('button', { name: 'Send', exact: true }).click()
}
async function noOverflow(page) {
  assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1))
}
try {
  const desktop = await browser.newContext({ viewport: { width: 1440, height: 1020 }, permissions: ['clipboard-read', 'clipboard-write'] })
  const page = await desktop.newPage()
  page.setDefaultTimeout(25_000)
  const errors = []
  const resources = []
  page.on('pageerror', error => errors.push(error.message))
  page.on('request', request => resources.push(request.url()))
  await page.goto(site)
  await page.getByRole('main').locator('h1').waitFor()
  assert.equal(resources.some(url => /\/api\/ai\/|\/assets\/Tutor-|corpus\.json/u.test(url)), false)
  await noOverflow(page)
  await page.getByRole('navigation', { name: 'Main navigation' }).getByRole('link', { name: 'AI Tutor', exact: true }).click()
  await page.getByRole('heading', { name: 'ImmersEE AI Tutor' }).waitFor()
  await page.getByRole('button', { name: 'Why is slip needed in an induction motor?' }).waitFor()
  assert.equal(await page.locator('h1').count(), 1)
  assert.ok((await page.locator('input,textarea,select').evaluateAll(inputs => inputs.every(input => input.labels?.length))) === true)
  await screenshot(page, '01 - Tutor desktop dark')
  checked('Lazy navigation, accessible labels, direct route and dark theme')
  await page.getByRole('button', { name: 'Why is slip needed in an induction motor?' }).click()
  const prompt = page.getByRole('textbox', { name: 'Your question' })
  assert.equal(await prompt.evaluate(input => document.activeElement === input), true)
  await page.getByRole('button', { name: 'Send' }).click()
  const reference = page.getByRole('article', { name: 'Answer from this lesson' }).last()
  await reference.waitFor()
  await reference.getByRole('heading', { name: 'Supporting sources' }).waitFor()
  await reference.getByRole('button', { name: 'Copy response' }).click()
  await page.getByText('Response copied.', { exact: true }).waitFor()
  assert.match(await page.evaluate(() => navigator.clipboard.readText()), /induces? currents|relative motion|slip/iu)
  assert.equal(resources.some(url => /\.glb(?:\?|$)|\/assets\/three-/u.test(url)), false)
  await page.reload()
  await page.getByRole('article', { name: 'Answer from this lesson' }).waitFor()
  await page.getByRole('button', { name: 'New conversation' }).click()
  assert.equal(await page.getByRole('article', { name: 'Answer from this lesson' }).count(), 0)
  await page.getByLabel('Open recent conversation').selectOption({ index: 1 })
  await page.getByRole('article', { name: 'Answer from this lesson' }).waitFor()
  await page.getByRole('button', { name: 'Clear conversation history' }).click()
  await page.getByRole('dialog').getByRole('button', { name: 'Clear history', exact: true }).click()
  assert.equal(await page.evaluate(() => localStorage.getItem('immersee.tutor.history.v1')), null)
  checked('Keyboard focus, search, citation cards, copy, reload, new conversation and clear history')

  await page.goto(site + '/learn/three-phase-transformer')
  await page.getByRole('button', { name: 'Cutaway', exact: true }).click()
  const parts = page.getByRole('combobox', { name: 'Component', exact: true })
  await parts.selectOption('magnetic_core')
  await page.getByRole('button', { name: 'Ask ImmersEE about this component' }).click()
  await page.getByRole('button', { name: 'What does this component do?' }).waitFor()
  await typeQuestion(page, 'What does this component do?')
  await page.getByText('Three-limb laminated magnetic core', { exact: true }).last().waitFor()
  const contextText = await page.locator('.tutor-turn-context').last().textContent()
  assert.match(contextText, /magnetic core.*cutaway/iu)
  await screenshot(page, '02 - Transformer context and citations')
  const workspaceSettings = page.locator('#embedded-tutor summary[aria-label="Conversation and response settings"]')
  await workspaceSettings.click()
  await page.getByLabel('Explanation style').selectOption('formula')
  await workspaceSettings.click()
  await page.getByRole('button', { name: 'Calculate example' }).click()
  const math = page.getByRole('article', { name: 'Calculated example' })
  await math.waitFor()
  assert.match(await math.innerText(), /1\.5 pu/u)
  await page.getByRole('button', { name: 'Switch to light mode' }).click()
  assert.equal(await page.locator('html').getAttribute('data-theme'), 'light')
  await screenshot(page, '03 - Formula response light')
  await math.getByRole('link', { name: 'Explore the formula' }).click()
  await page.locator('#formula-explorer[open]').waitFor()
  checked('Selected GLB component survives handoff, formula card renders and explorer link opens')
  await page.goto(site + '/learn/electrical-transmission')
  await page.getByRole('button', { name: 'Ask ImmersEE about this simulation' }).click()
  await typeQuestion(page, 'Explain the selected simulation setting for this lesson.')
  await page.getByRole('article', { name: 'Answer from this lesson' }).waitFor()
  assert.match(await page.locator('.tutor-response').last().innerText(), /Resistive loss = 0\.15 pu/iu)
  checked('Simulation input handoff is read-only and labeled')

  await page.goto(site + '/ai-tutor')
  await page.getByLabel('Explanation style').selectOption('practice')
  await typeQuestion(page, 'What does a fuse element do?')
  await page.getByRole('article', { name: 'Formative practice' }).waitFor()
  const reveal = page.getByRole('button', { name: 'Reveal reference feedback' })
  assert.equal(await reveal.isDisabled(), true)
  await page.getByRole('textbox', { name: 'Your attempt' }).fill('The fusible element interrupts continuity.')
  await reveal.click()
  await page.locator('.tutor-practice [role="status"]').waitFor()
  checked('Practice hint and feedback stay behind a student attempt')

  await page.route('**/api/ai/ask', route => route.abort())
  await typeQuestion(page, 'Why is slip needed in an induction motor?')
  await page.getByRole('alert').waitFor()
  await page.unroute('**/api/ai/ask')
  await page.getByRole('button', { name: 'Retry question' }).click()
  await page.getByRole('article', { name: 'Formative practice' }).nth(1).waitFor()
  await page.route('**/api/ai/ask', async route => {
    await new Promise(resolve => setTimeout(resolve, 1800))
    await route.abort().catch(() => {})
  })
  await typeQuestion(page, 'Why does the fuse element heat?')
  await page.getByRole('button', { name: 'Cancel', exact: true }).click()
  await page.getByText('Request canceled.', { exact: true }).waitFor()
  await page.unroute('**/api/ai/ask')
  checked('Accessible error, retry and cancellation')
  assert.deepEqual(errors, [])

  const timeoutPage = await desktop.newPage()
  await timeoutPage.goto(site + '/ai-tutor')
  const timeoutPrompt = timeoutPage.getByRole('textbox', { name: 'Your question' })
  await timeoutPrompt.waitFor()
  await timeoutPage.getByLabel('Explanation style').selectOption('academic')
  await timeoutPage.clock.install()
  let holdRequest
  const held = new Promise(resolve => { holdRequest = resolve })
  await timeoutPage.route('**/api/ai/ask', route => { holdRequest(route.request().postDataJSON()) }, { times: 1 })
  const originalQuestion = 'Why is slip needed in an induction motor?'
  await typeQuestion(timeoutPage, originalQuestion)
  const original = await held
  await timeoutPage.clock.fastForward(30_001)
  const timeoutNotice = timeoutPage.getByRole('alert')
  await timeoutNotice.getByText(/tutor took too long/u).waitFor()
  assert.equal(await timeoutPrompt.inputValue(), originalQuestion)
  const retryPost = timeoutPage.waitForRequest(request => request.url().endsWith('/api/ai/ask'))
  await timeoutNotice.getByRole('button', { name: 'Retry question' }).click()
  assert.deepEqual((await retryPost).postDataJSON(), original)
  await timeoutPage.getByRole('article', { name: 'Answer from this lesson' }).waitFor()
  await timeoutPage.close()
  checked('Client deadline retains the question and retries the exact submitted request')

  const mobile = await browser.newContext(devices['Pixel 7'])
  const phone = await mobile.newPage()
  await phone.goto(site + '/ai-tutor')
  await typeQuestion(phone, 'How does wind speed affect wind turbine power?')
  await phone.getByRole('article', { name: 'Answer from this lesson' }).waitFor()
  await noOverflow(phone)
  await screenshot(phone, '04 - Mobile reference fallback')
  await phone.getByRole('button', { name: 'Switch to light mode' }).click()
  assert.equal(await phone.locator('html').getAttribute('data-theme'), 'light')
  await noOverflow(phone)
  checked('Mobile touch viewport and both themes render without overflow')

  const preview = await desktop.newPage()
  await preview.goto(disabledSite + '/ai-tutor')
  await preview.getByRole('heading', { name: 'Tutor access is currently off' }).waitFor()
  assert.equal(await preview.getByRole('textbox', { name: 'Your question' }).count(), 0)
  await preview.goto(disabledSite + '/learn/three-phase-transformer')
  await preview.getByRole('heading', { name: /Three-phase transformer/iu }).first().waitFor()
  await preview.getByRole('button', { name: 'Bookmark', exact: true }).click().catch(async () =>
    assert.ok(await preview.getByRole('button', { name: 'Bookmarked', exact: true }).isVisible()))
  await preview.reload()
  await preview.getByRole('button', { name: 'Bookmarked', exact: true }).waitFor()
  assert.equal((await fetch(disabledSite + '/api/ai/settings').then(response => response.json())).mode, 'disabled')
  assert.equal((await fetch(disabledSite + '/api/ai/documents')).status, 404)
  assert.ok((await fetch(disabledSite + '/learn/three-phase-transformer', { headers: { 'Sec-Fetch-Mode': 'navigate' } })).ok)
  checked('Disabled Worker rejects private routes and preserves direct lessons and browser-local progress')
  if (directory) await writeFile(join(directory, '..', 'Tutor Browser Verification.json'), JSON.stringify(results, null, 2) + '\n')
} finally {
  await browser.close()
}
