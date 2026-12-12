import assert from 'node:assert/strict'
import { mkdir, readFile } from 'node:fs/promises'
import { join } from 'node:path'
import { chromium } from 'playwright-core'

const site = process.env.BASE_URL || 'http://127.0.0.1:8787'
const screenshots = process.env.IMMERSEE_AI_SCREENSHOTS
const corpus = JSON.parse(await readFile(new URL('../worker/tutor/corpus.json', import.meta.url)))
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || '/usr/bin/chromium',
  args: ['--no-sandbox', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] })
if (screenshots) await mkdir(screenshots, { recursive: true })
const capture = async (page, file) => {
  if (screenshots) await page.screenshot({ path: join(screenshots, file + '.png'), animations: 'disabled' })
}
const pane = page => page.locator('#embedded-tutor')
const prompt = page => pane(page).getByRole('textbox', { name: 'Your question' })
const answer = (page, name = 'Answer from this lesson') => pane(page).getByRole('article', { name }).last()
const settings = page => pane(page).locator('summary[aria-label="Conversation and response settings"]')
const history = page => pane(page).locator('summary[aria-label="Conversation history"]')
const overflow = async page => assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), page.url())
async function send(page, question, label = 'Send') {
  if (question) await prompt(page).fill(question)
  await pane(page).getByRole('button', { name: label, exact: true }).click()
}
async function openFormula(page) {
  await page.locator('summary').filter({ hasText: 'Explore the formula' }).click()
  const box = page.locator('[data-formula]')
  await box.waitFor()
  return box
}
try {
  const context = await browser.newContext({ viewport: { width: 1460, height: 1020 }, permissions: ['clipboard-read', 'clipboard-write'] })
  const page = await context.newPage()
  page.setDefaultTimeout(20_000)
  const posts = []
  const errors = []
  const models = []
  page.on('pageerror', error => errors.push(error.message))
  page.on('request', request => {
    if (request.method() === 'POST' && request.url().endsWith('/api/ai/ask')) posts.push(request.postDataJSON())
    if (request.url().endsWith('.glb')) models.push(request.url())
  })
  await page.goto(site + '/learn/three-phase-transformer')
  await prompt(page).waitFor()
  const board = page.locator('.transformer-canvas canvas')
  await board.waitFor()
  await page.getByRole('button', { name: 'Cutaway', exact: true }).click()
  const parts = page.getByRole('combobox', { name: 'Component', exact: true })
  await parts.selectOption('magnetic_core')
  await pane(page).getByText('Selected component').waitFor()
  const initialCanvas = await board.evaluate(canvas => canvas.width)
  const resizeHandle = page.getByRole('separator', { name: 'Resize Tutor workspace' })
  await resizeHandle.press('End')
  await page.waitForFunction(initial => {
    const canvas = document.querySelector('.transformer-canvas canvas')
    return canvas.width !== initial && canvas.width === canvas.parentElement.clientWidth
  }, initialCanvas)
  const resizedCanvas = await board.evaluate(canvas => canvas.width)
  const callout = page.locator('.transformer-callout[aria-pressed="true"]:visible').first()
  await callout.waitFor()
  const labelBox = await callout.boundingBox()
  const canvasBox = await board.boundingBox()
  assert.ok(labelBox.x >= canvasBox.x && labelBox.x + labelBox.width <= canvasBox.x + canvasBox.width + 1)
  console.log('WebGL drawing buffer ' + initialCanvas + ' → ' + resizedCanvas + ' px, with the selected callout inside the model frame')
  const dockWidth = (await pane(page).boundingBox()).width
  await pane(page).getByRole('button', { name: 'Widen Ask ImmersEE' }).click()
  assert.ok((await pane(page).boundingBox()).width > dockWidth)
  const docked = (await board.boundingBox()).width
  const canvasHandle = await board.elementHandle()
  const modelCount = models.length
  await pane(page).getByRole('button', { name: 'Minimize Ask ImmersEE' }).click()
  await pane(page).waitFor({ state: 'hidden' })
  assert.ok((await board.boundingBox()).width > docked)
  await page.getByRole('button', { name: 'Ask ImmersEE', exact: true }).click()
  assert.equal(await canvasHandle.evaluate(el => el.isConnected), true)
  assert.equal(models.length, modelCount)
  assert.equal(await parts.inputValue(), 'magnetic_core')
  await page.getByRole('button', { name: 'Ask ImmersEE about this component' }).click()
  assert.match(await prompt(page).inputValue(), /component/)
  assert.equal(posts.length, 0)
  await send(page)
  await answer(page).waitFor()
  assert.equal(posts[0].context.component, 'magnetic_core')
  assert.equal(posts[0].context.pose, 'cutaway')
  assert.equal(posts[0].consent, false)
  await answer(page).getByRole('button', { name: 'Copy response' }).click()
  assert.match(await page.evaluate(() => navigator.clipboard.readText()), /core/iu)
  await answer(page).getByRole('button', { name: 'Show source 1' }).press('Enter')
  const source = pane(page).getByRole('tabpanel', { name: 'Sources' }).locator('.tutor-source-card').first()
  await source.waitFor()
  assert.match(await source.getByRole('link').getAttribute('href'), /\/learn\/three-phase-transformer/)
  assert.ok(await source.evaluate(element => document.activeElement === element))
  await capture(page, 'desktop-sources')
  await pane(page).getByRole('tab', { name: 'Chat' }).click()
  await pane(page).locator('.tutor-thread > li').last().evaluate(turn => {
    const scroll = turn.closest('.embedded-scroll')
    scroll.scrollTop += turn.getBoundingClientRect().top - scroll.getBoundingClientRect().top
  })
  await page.locator('.embedded-learning').evaluate(element => { element.scrollTop = 0 })
  await capture(page, 'desktop-transformer')
  await page.getByRole('button', { name: 'Fullscreen', exact: true }).click()
  await page.waitForFunction(() => Boolean(document.fullscreenElement))
  await page.getByRole('button', { name: 'Exit fullscreen', exact: true }).click()
  await page.waitForFunction(() => !document.fullscreenElement)
  await overflow(page)
  console.log('Equipment context, citation expansion, copied answer, resize, fullscreen and GLB retention passed')

  await page.goto(site + '/learn/electrical-transmission')
  await prompt(page).waitFor()
  assert.equal(await answer(page).count(), 0)
  await page.getByRole('slider', { name: 'Normalized sending voltage' }).fill('3')
  const chart = page.getByRole('img', { name: 'Normalized line power and resistive dissipation' })
  const small = (await chart.boundingBox()).width
  await pane(page).getByRole('button', { name: 'Minimize Ask ImmersEE' }).click()
  assert.ok((await chart.boundingBox()).width > small)
  await page.getByRole('button', { name: 'Ask ImmersEE about this simulation' }).click()
  assert.equal(posts.length, 1)
  await send(page)
  await answer(page).waitFor()
  assert.equal(posts.at(-1).context.state[0], 3)
  assert.match(await answer(page).innerText(), /Resistive loss = 0\.0667 pu/)
  await page.getByRole('button', { name: 'Switch to light mode' }).click()
  assert.equal(await page.locator('html').getAttribute('data-theme'), 'light')
  await page.evaluate(() => window.scrollTo(0, 0))
  await capture(page, 'desktop-simulation-light')
  const formula = await openFormula(page)
  await formula.getByRole('slider').first().press('End')
  await formula.getByRole('button', { name: 'Ask ImmersEE about this formula' }).click()
  await send(page, undefined, 'Calculate and explain')
  await answer(page, 'Calculated example').waitFor()
  assert.equal(posts.at(-1).calculation.id, 'line-energy-balance')
  const output = await formula.locator('.formula-substitution output').innerText()
  assert.ok((await answer(page, 'Calculated example').innerText()).includes(output.trim()))
  await capture(page, 'desktop-formula-light')
  console.log('Simulation input, deterministic reading, chart resize and matching formula output passed')

  await page.goto(site + '/laboratory/induction-motor-speed')
  await page.getByRole('button', { name: 'Next step' }).click()
  const privateDraft = 'Private draft text must stay in the laboratory.'
  await page.locator('.guided-step textarea').fill(privateDraft)
  await page.getByRole('button', { name: 'Next step' }).click()
  await page.getByRole('button', { name: 'Next step' }).click()
  await page.getByRole('slider', { name: 'Slip' }).fill('8')
  await page.getByRole('button', { name: 'Ask ImmersEE about this step' }).click()
  await send(page)
  await answer(page).waitFor()
  assert.deepEqual(posts.at(-1).context.laboratory, { id: 'induction-motor-speed', step: 3 })
  assert.match(await answer(page).innerText(), /Rotor speed = 1380 rpm/)
  assert.ok(!JSON.stringify(posts.at(-1)).includes(privateDraft))
  await capture(page, 'desktop-laboratory')
  await page.goto(site + '/learn/three-phase-transformer')
  await answer(page).waitFor()
  await pane(page).locator('.workspace-tools > button').click()
  assert.equal(await answer(page).count(), 0)
  await history(page).click()
  await pane(page).getByLabel('Open recent conversation').selectOption({ index: 1 })
  await answer(page).waitFor()
  await pane(page).getByRole('button', { name: 'Clear conversation history' }).click()
  await page.getByRole('button', { name: 'Clear history', exact: true }).click()
  assert.equal(await answer(page).count(), 0)
  await page.goto(site + '/learn/electrical-transmission')
  await answer(page, 'Calculated example').waitFor()
  console.log('Laboratory step, synthetic reading, draft isolation and per-module history passed')
  assert.deepEqual(errors, [])
  await context.close()

  for (const [name, width, height] of [['tablet', 768, 1024], ['mobile', 390, 844]]) {
    const device = await browser.newContext({ viewport: { width, height }, isMobile: true, hasTouch: true, reducedMotion: 'reduce' })
    const touch = await device.newPage()
    const requests = []
    touch.on('request', request => requests.push(request.url()))
    await touch.goto(site + '/learn/electrical-transmission')
    const voltage = touch.getByRole('slider', { name: 'Normalized sending voltage' })
    await voltage.fill('4')
    assert.ok(!requests.some(url => url.includes('/api/ai/') || url.includes('/assets/EmbeddedConversation-')))
    const trigger = touch.getByRole('button', { name: 'Ask ImmersEE', exact: true })
    // Filling a below-fold slider can scroll the inline launcher out of view.
    // Compare against the position at the actual tap, after Playwright brings it back.
    await trigger.scrollIntoViewIfNeeded()
    const initialScroll = await touch.evaluate(() => scrollY)
    await trigger.tap()
    await prompt(touch).waitFor()
    assert.equal(await pane(touch).evaluate(el => el.matches(':modal')), true)
    await send(touch, 'What do the current simulation settings show?')
    await answer(touch).waitFor()
    const composer = pane(touch).locator('.tutor-composer')
    const bounds = await composer.boundingBox()
    assert.ok(bounds.y + bounds.height <= height + 1)
    await overflow(touch)
    await capture(touch, name + '-drawer')
    const conversation = pane(touch).getByRole('tabpanel', { name: 'Chat' })
    await send(touch, 'Explain the operating principle for this lesson.')
    await pane(touch).getByRole('article', { name: 'Answer from this lesson' }).nth(1).waitFor()
    assert.ok(await conversation.evaluate(box => {
      box.scrollTop = box.scrollHeight
      return box.scrollTop > 0
    }))
    assert.equal((await composer.boundingBox()).y, bounds.y)
    await touch.keyboard.press('Escape')
    await pane(touch).waitFor({ state: 'hidden' })
    assert.equal(await voltage.inputValue(), '4')
    assert.equal(await touch.evaluate(() => scrollY), initialScroll)
    await trigger.tap()
    await answer(touch).waitFor()
    await answer(touch).getByRole('link', { name: 'Explore the formula' }).tap()
    await pane(touch).waitFor({ state: 'hidden' })
    await touch.locator('#formula-explorer[open]').waitFor()
    await trigger.tap()
    await pane(touch).getByRole('button', { name: 'Close Ask ImmersEE' }).tap()
    await pane(touch).waitFor({ state: 'hidden' })
    await device.close()
  }
  console.log('Tablet and mobile drawer, pinned composer, escape, touch and preserved lesson state passed')

  for (const [name, viewport] of [
    ['desktop', { width: 1440, height: 850 }], ['phone', { width: 390, height: 844 }],
  ]) {
    const keyboard = await browser.newPage({ viewport, hasTouch: name === 'phone', reducedMotion: 'reduce' })
    try {
      await keyboard.goto(site + '/learn/electrical-transmission')
      if (name === 'desktop') await pane(keyboard).getByRole('button', { name: 'Minimize Ask ImmersEE' }).click()
      const launcher = keyboard.getByRole('button', { name: 'Ask ImmersEE', exact: true })
      await launcher.press('Enter')
      await keyboard.waitForFunction(() => document.activeElement?.id === 'tutor-question', null, { timeout: 8_000 })
      let submitted = 0
      await keyboard.route('**/api/ai/ask', async route => {
        submitted++
        await route.continue()
      })
      await prompt(keyboard).fill('What is the line current at these settings?')
      await prompt(keyboard).press('Control+Enter')
      await answer(keyboard).getByText(/Line current = 0\.5 pu/u).waitFor()
      assert.equal(submitted, 1)
      await history(keyboard).click()
      const clear = pane(keyboard).getByRole('button', { name: 'Clear conversation history' })
      await clear.press('Enter')
      const confirmation = pane(keyboard).getByRole('dialog', { name: 'Clear conversation history?' })
      await confirmation.getByRole('button', { name: 'Keep history' }).waitFor()
      assert.ok(await confirmation.evaluate(dialog => dialog.matches(':modal')))
      await keyboard.keyboard.press('Escape')
      await confirmation.waitFor({ state: 'hidden' })
      assert.ok(await pane(keyboard).isVisible())
      assert.ok(await clear.evaluate(button => document.activeElement === button))
      await keyboard.keyboard.press('Escape')
      assert.ok(await pane(keyboard).isVisible())
      await keyboard.keyboard.press('Escape')
      await pane(keyboard).waitFor({ state: 'hidden' })
      await launcher.waitFor()
      await keyboard.waitForFunction(() => document.activeElement?.textContent?.trim() === 'Ask ImmersEE')
    } catch (error) {
      throw new Error(name + ' keyboard flow failed', { cause: error })
    } finally { await keyboard.close() }
  }
  console.log('First-open composer focus, keyboard submission and nested Escape order passed on desktop and phone')

  const long = await browser.newPage({ viewport: { width: 1440, height: 850 }, reducedMotion: 'reduce' })
  try {
    await long.goto(site + '/learn/electrical-transmission')
    const posts = () => pane(long).locator('.tutor-turn-context')
    const note = 'What do the current simulation settings show?'
    for (let turn = 0; turn < 12; turn++) {
      const previousTurn = await posts().last().elementHandles().then(items => items[0] ?? null)
      let response
      try {
        response = long.waitForResponse(result => result.url().endsWith('/api/ai/ask') && result.request().method() === 'POST')
        await send(long, note)
        assert.equal((await response).status(), 200)
        await long.waitForFunction(({ previous, count }) => {
          const list = document.querySelectorAll('#embedded-tutor .tutor-turn-context')
          return list.length === count && list[list.length - 1] !== previous
        }, { previous: previousTurn, count: Math.min(turn + 1, 10) })
      } finally { await previousTurn?.dispose() }
      await long.waitForFunction(() => {
        const box = document.querySelector('#embedded-tutor .embedded-scroll')?.getBoundingClientRect()
        const lead = document.querySelector('#embedded-tutor .tutor-thread > li:last-child .tutor-response p')?.getBoundingClientRect()
        return box && lead && lead.top >= box.top - 1 && lead.top < box.bottom
      })
    }
    await long.reload()
    await answer(long).waitFor()
    assert.equal(await posts().count(), 10)
  } finally { await long.close() }
  console.log('New answer leads remain visible after the tenth turn and the retained thread survives reload')

  const compactPhone = await browser.newPage({ viewport: { width: 320, height: 568 }, hasTouch: true, reducedMotion: 'reduce' })
  try {
    await compactPhone.goto(site + '/learn/electrical-transmission')
    await compactPhone.getByRole('button', { name: 'Ask ImmersEE', exact: true }).tap()
    await settings(compactPhone).click()
    await pane(compactPhone).getByLabel('Explanation style').selectOption('formula')
    await settings(compactPhone).click()
    await prompt(compactPhone).fill('Explain what the current transmission settings show. '.repeat(12).slice(0, 590))
    const submit = pane(compactPhone).getByRole('button', { name: 'Send', exact: true })
    assert.ok(await submit.evaluate(button => {
      const box = button.getBoundingClientRect()
      return box.bottom <= innerHeight && button.contains(document.elementFromPoint(box.x + box.width / 2, box.y + box.height / 2))
    }))
    await pane(compactPhone).getByRole('button', { name: 'Calculate example' }).tap()
    await answer(compactPhone, 'Calculated example').getByRole('button', { name: /Supporting sources/ }).waitFor()
    await overflow(compactPhone)
  } finally { await compactPhone.close() }
  console.log('Formula tools remain usable and Send reachable with a long draft at 320 × 568')

  const coverage = await browser.newContext({ viewport: { width: 1280, height: 900 }, reducedMotion: 'reduce' })
  const audit = await coverage.newPage()
  let postsObserved = 0
  audit.on('request', request => { if (request.url().endsWith('/api/ai/ask')) postsObserved++ })
  await audit.addInitScript(() => {
    const get = HTMLCanvasElement.prototype.getContext
    HTMLCanvasElement.prototype.getContext = function (name, ...args) {
      if (name.startsWith('webgl')) return null
      return get.call(this, name, ...args)
    }
  })
  const lessons = Object.values(corpus.contexts)
  const labs = lessons.flatMap(lesson => lesson.labs)
  const formulaIds = new Set()
  let expectedPosts = 0
  for (const lesson of lessons) {
    await audit.goto(site + lesson.path)
    await prompt(audit).waitFor()
    assert.equal(await audit.locator('[data-tutor-module]').getAttribute('data-tutor-module'), lesson.id)
    assert.equal(postsObserved, expectedPosts)
    await send(audit, 'Explain the operating principle for this lesson.')
    await answer(audit).getByRole('button', { name: /Supporting sources/ }).waitFor()
    expectedPosts++
    if (lesson.formula) {
      const formula = await openFormula(audit)
      formulaIds.add(await formula.getAttribute('data-formula'))
      await formula.getByRole('button', { name: 'Ask ImmersEE about this formula' }).click()
      await send(audit, undefined, 'Calculate and explain')
      await answer(audit, 'Calculated example').getByRole('button', { name: /Supporting sources/ }).waitFor()
      expectedPosts++
    }
  }
  for (const lab of labs) {
    await audit.goto(site + lab.url)
    await prompt(audit).waitFor()
    await pane(audit).getByText('Laboratory step', { exact: true }).waitFor()
    assert.equal(postsObserved, expectedPosts)
    await send(audit, 'Give me a conceptual hint for this laboratory step.')
    await answer(audit).getByRole('button', { name: /Supporting sources/ }).waitFor()
    expectedPosts++
  }
  assert.equal(lessons.length, 40)
  assert.equal(lessons.filter(lesson => lesson.level === '3D lesson').length, 26)
  assert.equal(labs.length, 10)
  assert.equal(formulaIds.size, 9)
  assert.equal(postsObserved, expectedPosts)
  console.log('Reference answers passed on all 40 lessons and 10 labs, with deterministic answers for 9 unique formula explorers')
} finally {
  await browser.close()
}
