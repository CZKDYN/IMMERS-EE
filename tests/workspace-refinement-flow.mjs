import assert from 'node:assert/strict'
import process from 'node:process'
import { chromium } from 'playwright-core'

const base = process.env.BASE_URL ?? 'http://127.0.0.1:5173'
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH ?? '/usr/bin/chromium',
  args: ['--no-sandbox', '--disable-webgl'] })
try {
  for (const width of [320, 390, 820, 1440]) {
    const page = await browser.newPage({ viewport: { width, height: 840 }, hasTouch: width < 900, reducedMotion: 'reduce' })
    const errors = []
    page.on('pageerror', error => errors.push(error.message))
    for (const lesson of ['induction-motor', 'electrical-transmission']) {
      await page.goto(base + '/learn/' + lesson)
      const links = page.getByRole('navigation', { name: 'Lesson sections' })
      const equipment = lesson === 'induction-motor'
      const control = equipment ? page.getByLabel('Component', { exact: true })
        : page.getByRole('slider', { name: 'Normalized sending voltage', exact: true })
      if (equipment) await control.selectOption('cage')
      else await control.fill('3')
      const value = await control.inputValue()
      assert.equal(value, equipment ? 'cage' : '3')
      const handle = await control.elementHandle()
      for (const mode of ['Focus activity', 'Exit focus']) {
        await links.getByRole('button', { name: mode, exact: true }).click()
        await links.locator('[aria-pressed="' + (mode === 'Focus activity') + '"]').first().waitFor()
        assert.ok(await handle.evaluate(node => node.isConnected))
        assert.equal(await control.inputValue(), value)
        assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1))
      }
      if (lesson === 'induction-motor') {
        await links.getByRole('link', { name: 'Formula', exact: true }).click()
        await page.locator('#formula-explorer[open]').waitFor()
      }
      await links.getByRole('link', { name: 'Study notes' }).click()
      await page.waitForURL('**#lesson-notes')
      assert.equal(await control.inputValue(), value)
    }
    assert.deepEqual(errors, [])
    await page.close()
    console.log('Workspace state, sections and focus passed at', width)
  }
} finally {
  await browser.close()
}
