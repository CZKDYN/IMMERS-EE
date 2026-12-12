import assert from 'node:assert/strict'
import process from 'node:process'
import { chromium } from 'playwright-core'

const base = process.env.BASE_URL ?? 'http://127.0.0.1:5173'
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH, args: ['--disable-webgl'] })
try {
  for (const width of [320, 430, 1440]) {
    const page = await browser.newPage({ viewport: { width, height: 850 }, hasTouch: width < 900, reducedMotion: 'reduce' })
    const errors = []
    page.on('pageerror', error => errors.push(error.message))
    page.on('request', request => {
      if (/\.glb|\/assets\/three-|\/api\/ai\/ask/.test(request.url())) errors.push(request.url())
    })
    await page.goto(base + '/calculators')
    const topic = page.getByRole('combobox', { name: 'Topic', exact: true })
    await topic.waitFor()
    const search = page.getByRole('searchbox', { name: 'Find a calculator' })
    const input = page.locator('.ee-calc-form input').first()
    await input.fill('18')
    const menu = page.locator('.calc-options button')
    const all = await menu.allTextContents()
    assert.equal(all.length, 24)
    const filtered = []
    for (let index = 1; index <= 5; index++) {
      await topic.selectOption({ index })
      const names = await menu.allTextContents()
      assert.ok(names.length > 0)
      filtered.push(...names)
    }
    assert.deepEqual(filtered.sort(), all.sort())
    await search.fill('ohms law')
    await page.getByRole('button', { name: 'Clear filters' }).click()
    assert.equal(await input.inputValue(), '18')
    await search.fill("Ohm's law")
    assert.equal(await menu.count(), 1)
    await page.getByRole('button', { name: 'Calculate', exact: true }).click()
    assert.match(await page.locator('.ee-calc-value').innerText(), /^3\b/)
    await page.goto(base + '/my-learning')
    for (const id of ['saved-topics', 'quiz-history-heading', 'lab-history', 'saved-reports', 'learning-records', 'resume-study']) {
      await page.locator('.study-index a[href="#' + id + '"]').click()
      await page.locator('#' + id + ':target').waitFor()
    }
    await page.getByRole('link', { name: 'Educational scope', exact: true }).click()
    await page.locator('#educational-scope:focus').waitFor()
    await page.goto(base + '/pathways/machines')
    await page.locator('.pathway-order [aria-current=step]').waitFor()
    await page.goto(base + '/glossary?q=nonexistent')
    await page.getByRole('button', { name: 'Clear filters' }).click()
    await page.getByRole('article').first().waitFor()
    assert.equal(await page.getByRole('article').count(), 30)
    assert.ok(await page.locator('#search-terms').evaluate(el => document.activeElement === el))
    assert.deepEqual(errors, [])
    console.log('Topic coverage, input retention, calculation, dashboard links, scope, next step, glossary and lazy isolation passed at', width)
    await page.close()
  }
} finally {
  await browser.close()
}
