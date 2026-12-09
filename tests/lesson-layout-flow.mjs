import assert from 'node:assert/strict'
import process from 'node:process'
import { chromium } from 'playwright-core'

const base = process.env.BASE_URL ?? 'http://127.0.0.1:5173'
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH ?? '/usr/bin/chromium',
  args: ['--no-sandbox', '--disable-webgl'] })
const representative = ['induction-motor', 'electrical-generator', 'oscilloscope',
  'protective-relays', 'electrical-substations', 'renewable-energy-conversion']

try {
  let lessonRoutes
  for (const width of [360, 390, 768, 1024, 1440, 1920]) {
    const page = await browser.newPage({ viewport: { width, height: 900 }, isMobile: width <= 390,
      hasTouch: width <= 390, reducedMotion: 'reduce' })
    const errors = []
    page.on('pageerror', error => errors.push(error.message))
    const theme = width % 3 === 0 ? 'light' : 'dark'
    await page.addInitScript(value => localStorage.setItem('immersee.theme', JSON.stringify(value)), theme)
    if (!lessonRoutes) {
      await page.goto(base + '/modules')
      await page.getByRole('link', { name: /Three-Phase Induction Motor/ }).first().waitFor()
      lessonRoutes = await page.locator('main a[href^="/learn/"]').evaluateAll(links =>
        [...new Set(links.map(link => link.getAttribute('href')).filter(url => !url.endsWith('/quiz')))])
      assert.equal(lessonRoutes.length, 40)
    }
    const routes = width === 390 || width === 1440 ? lessonRoutes : representative.map(id => '/learn/' + id)
    for (const route of routes) {
      await page.goto(base + route)
      await page.locator('.lesson-presentation h1').waitFor()
      assert.equal(await page.getByRole('navigation', { name: 'Breadcrumb' }).count(), 1)
      assert.equal(await page.getByRole('heading', { name: 'Learning objectives' }).count(), 1)
      assert.equal(await page.getByRole('link', { name: 'Take quiz' }).count(), 1)
      const bookmark = page.getByRole('button', { name: 'Bookmark', exact: true })
      const box = await page.locator('.lesson-presentation').evaluate(element => {
        const rect = element.getBoundingClientRect()
        const bookmark = element.querySelector('.lesson-save')
        const docked = element.closest('[data-dock="open"]')
        const scroller = docked && element.closest('.embedded-learning')
        const parent = scroller?.getBoundingClientRect()
        return { left: rect.left - (parent?.left ?? 0), right: (parent ? parent.left + scroller.clientWidth : document.documentElement.clientWidth) - rect.right, width: innerWidth,
          scrolling: document.documentElement.scrollWidth, theme: document.documentElement.dataset.theme,
          radius: parseFloat(getComputedStyle(bookmark).borderRadius), targets: bookmark.offsetHeight }
      })
      assert.ok(box.left >= (width >= 1200 ? 0 : 12) && Math.abs(box.left - box.right) < 2, `${route} is centered at ${width}`)
      assert.ok(box.scrolling <= box.width && box.radius > 0 && box.targets >= 40, JSON.stringify({ route, ...box }))
      assert.equal(box.theme, theme)
      if (route.endsWith('/induction-motor')) {
        const stage = page.locator('.lesson-steps button').first()
        assert.equal(await stage.evaluate(element => getComputedStyle(element).display), 'flex',
          'direct induction navigation loads its own stylesheet')
        await bookmark.focus()
        assert.equal(await bookmark.evaluate(element => getComputedStyle(element).outlineStyle), 'solid')
        await bookmark.press('Enter')
        await page.getByRole('button', { name: 'Bookmarked', exact: true }).waitFor()
        await page.reload()
        await page.getByRole('button', { name: 'Bookmarked', exact: true }).waitFor()
        await page.getByRole('button', { name: 'Bookmarked', exact: true }).click()
        await page.getByRole('link', { name: 'Take quiz' }).click()
        assert.match(page.url(), /\/quiz$/)
      }
    }
    assert.deepEqual(errors, [])
    console.log(`Lesson layout ${width}px, ${theme} theme, ${routes.length} routes passed`)
    await page.close()
  }
} finally { await browser.close() }
