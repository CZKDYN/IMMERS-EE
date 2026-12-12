import assert from 'node:assert/strict'
import { chromium } from 'playwright-core'

const base = process.env.BASE_URL || 'http://127.0.0.1:4930'
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH, args: ['--disable-webgl'] })
try {
  for (const width of [1440, 820, 390]) {
    const page = await browser.newPage({ viewport: { width, height: 900 }, reducedMotion: 'reduce' })
    const models = []
    page.on('request', request => {
      if (/\.glb($|\?)|\/three-[\w-]+\.js/.test(request.url())) models.push(request.url())
    })
    const role = (type, name) => page.getByRole(type, { name, exact: true })
    await page.goto(base)
    await role('button', 'Inspect in 3D').waitFor()
    assert.deepEqual(models, [])
    assert.equal(await page.locator('canvas').count(), 0)
    const hero = page.locator('.motor-plate img')
    await hero.evaluate(img => img.decode())
    assert.ok(await hero.evaluate(img => img.currentSrc.endsWith('.avif') && img.naturalWidth === 1380))
    assert.equal(await role('link', 'Try AI Tutor').getAttribute('href'), '/ai-tutor')
    const picker = role('group', 'Preview a lesson').getByRole('button')
    assert.equal(await picker.count(), 5)
    const previews = new Set()
    for (const choice of await picker.all()) {
      await choice.click()
      assert.equal(await choice.getAttribute('aria-pressed'), 'true')
      const image = page.locator('#featured-preview img')
      await image.evaluate(img => { img.loading = 'eager'; return img.decode() })
      previews.add(await page.locator('#featured-preview a').getAttribute('href'))
    }
    assert.equal(previews.size, 5)
    assert.deepEqual(models, [])
    if (width === 1440) {
      const menu = role('button', 'Learn')
      await menu.press('Enter')
      await page.keyboard.press('Tab')
      assert.ok(await role('link', 'All categories').evaluate(e => document.activeElement === e))
      await page.keyboard.press('Escape')
      assert.ok(await menu.evaluate(e => document.activeElement === e && e.ariaExpanded === 'false'))
      const tools = role('button', 'Tools')
      await tools.press('Space')
      await page.keyboard.press('Tab')
      const firstTool = page.locator('.nav-directory a').first()
      assert.equal(await firstTool.getAttribute('href'), '/calculators')
      assert.ok(await firstTool.evaluate(e => document.activeElement === e))
      await page.keyboard.press('Escape')
      assert.ok(await tools.evaluate(e => document.activeElement === e && e.ariaExpanded === 'false'))
    } else {
      const toggle = role('button', 'Open navigation')
      await toggle.click()
      const mobile = role('navigation', 'Mobile navigation')
      await mobile.getByRole('link').last().focus()
      await page.keyboard.press('Tab')
      await mobile.waitFor({ state: 'hidden' })
      await toggle.click()
      await page.locator('.home-facts').click()
      await mobile.waitFor({ state: 'hidden' })
    }
    await role('button', 'Switch to light mode').click()
    await page.goto(base + '/modules')
    const cards = page.locator('.course-list a')
    await cards.first().waitFor()
    assert.equal(await page.locator('html').getAttribute('data-theme'), 'light')
    assert.equal(await cards.count(), 40)
    await cards.locator('img').evaluateAll(images => Promise.all(images.map(img => {
      img.loading = 'eager'
      return img.decode()
    })))
    await role('combobox', 'Lesson format').selectOption('VIS lesson')
    assert.equal(await cards.count(), 14)
    await role('combobox', 'Lesson format').selectOption('3D lesson')
    assert.equal(await cards.count(), 26)
    await role('combobox', 'Lesson category').selectOption('machines')
    await role('searchbox', 'Search lessons').fill('DC motor')
    assert.equal(await cards.count(), 1)
    await cards.first().click()
    await role('button', 'Bookmark').click()
    await page.goto(base + '/modules')
    assert.equal(await role('link', 'Resume lesson').getAttribute('href'), '/learn/dc-motor')
    await role('combobox', 'Lesson progress').selectOption('started')
    assert.equal(await cards.count(), 1)
    await role('combobox', 'Lesson progress').selectOption('saved')
    assert.equal(await cards.count(), 1)
    assert.equal(await cards.first().getAttribute('href'), '/learn/dc-motor')
    await role('button', 'Clear filters').click()
    assert.equal(await cards.count(), 40)
    await page.goto(base + '/calculators')
    await role('searchbox', 'Find a calculator').fill('Energy')
    const options = page.locator('.calc-options button')
    assert.ok(await options.count() > 0 && await options.count() < 24)
    await options.first().click()
    assert.equal(await options.first().getAttribute('aria-pressed'), 'true')
    if (width === 390) {
      await page.goto(base + '/ai-tutor')
      await role('button', 'Go to question').click()
      assert.equal(await page.evaluate(() => document.activeElement.id), 'tutor-question')
    }
    await page.close()
    console.log('Verified Phase 10 controls at', width)
  }
} finally {
  await browser.close()
}
