import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import process from 'node:process'
import { chromium } from 'playwright-core'

const status = await readFile(new URL('../DEVELOPMENT_STATUS.md', import.meta.url), 'utf8')
const documentedPaths = [...new Set(Array.from(status.matchAll(/`(\/learn\/[\w-]+)`/g), match => match[1]))].sort()
const base = process.env.BASE_URL || 'http://127.0.0.1:5173'
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || '/usr/bin/chromium',
  args: ['--no-sandbox', '--disable-webgl'] })
const page = await browser.newPage({ viewport: { width: 390, height: 844 }, reducedMotion: 'reduce' })
const errors = []
page.on('pageerror', error => errors.push(error.message))

try {
  await page.goto(base + '/modules')
  await page.getByRole('heading', { name: 'Learning library · 95 lessons' }).waitFor()
  const lessons = await page.locator('.course-list a[href^="/learn/"]').evaluateAll(links => links.map(link =>
    ({ path: link.getAttribute('href'), title: link.firstChild.textContent, mode: link.querySelector('small').textContent })))
  assert.equal(lessons.length, 95)
  assert.deepEqual(lessons.map(item => item.path).sort(), documentedPaths)
  assert.equal(lessons.filter(item => item.mode === '3D lesson').length, 42)
  assert.equal(lessons.filter(item => item.mode === 'VIS lesson').length, 53)
  await page.keyboard.press('Tab')
  assert.equal(await page.evaluate(() => document.activeElement.textContent.trim()), 'Skip to content')
  await page.keyboard.press('Enter')
  assert.equal(await page.evaluate(() => document.activeElement.id), 'main-content')

  const dialog = page.getByRole('dialog')
  const search = dialog.getByRole('searchbox')
  await page.keyboard.press('/')
  assert.equal(await search.evaluate(input => document.activeElement === input), true)
  for (const item of lessons) {
    await search.fill(item.title)
    await dialog.locator('a[href="' + item.path + '"]').waitFor()
  }
  await search.fill('unrelated-nonexistent-topic')
  await dialog.getByRole('status').waitFor()
  await page.keyboard.press('Escape')
  await dialog.waitFor({ state: 'hidden' })
  await page.keyboard.press('/')
  await search.fill('PID controller fundamentals')
  await dialog.locator('a[href="/learn/pid-controller-fundamentals"]').focus()
  await page.keyboard.press('Enter')
  await page.getByRole('heading', { name: 'PID controller fundamentals' }).waitFor()

  const categoryPaths = ['/explore/fundamentals', '/explore/circuits', '/explore/machines', '/explore/power',
    '/explore/protection', '/explore/electronics', '/explore/renewables', '/explore/automation',
    '/explore/instrumentation', '/explore/magnetism', '/explore/design', '/explore/control']
  const categorized = []
  for (const path of categoryPaths) {
    assert.equal((await page.goto(base + path)).status(), 200)
    await page.locator('.course-list a[href^="/learn/"]').first().waitFor()
    categorized.push(...await page.locator('.course-list a[href^="/learn/"]').evaluateAll(links =>
      links.map(link => link.getAttribute('href'))))
  }
  assert.deepEqual(categorized.sort(), documentedPaths)

  await page.goto(base + '/activities/circuit')
  const circuit = page.getByRole('img', { name: /closed switch/ })
  await circuit.waitFor()
  assert.equal(await circuit.locator('.learning-circuit-current path').first()
    .evaluate(path => getComputedStyle(path).animationName), 'none')
  await page.getByRole('switch', { name: 'Circuit switch' }).click()
  await page.getByRole('img', { name: /open switch/ }).waitFor()

  for (const [path, heading] of [
    ['/learn/pid-controller-fundamentals', 'PID controller fundamentals'],
    ['/learn/leds/quiz', 'LEDs'],
    ['/calculators', 'EE Calculators'],
    ['/my-learning', 'My Learning'],
    ['/unknown', 'Page not found'],
  ]) {
    assert.equal((await page.goto(base + path)).status(), 200)
    await page.getByRole('heading', { name: heading, exact: true }).waitFor()
    await page.reload()
    await page.getByRole('heading', { name: heading, exact: true }).waitFor()
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth), path + ' mobile fit')
  }
  assert.deepEqual(errors, [])
  console.log('Curriculum: 95 documented paths, 42 3D, 53 VIS, search, categories, mobile width, keyboard, reduced motion and deep links passed')
} finally {
  await browser.close()
}
