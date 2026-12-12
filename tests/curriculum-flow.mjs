import assert from 'node:assert/strict'
import process from 'node:process'
import { chromium } from 'playwright-core'
import { createServer } from 'vite'

const vite = await createServer({ server: { middlewareMode: true, watch: null, ws: false } })
const { availableCurriculum, curriculum, courses } = await vite.ssrLoadModule('/src/courses/registry.ts')
const { activeCategories, upcomingCategories } = await vite.ssrLoadModule('/src/catalog.ts')
await vite.close()

const base = process.env.BASE_URL || 'http://127.0.0.1:5173'
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || '/usr/bin/chromium',
  args: ['--no-sandbox', '--disable-webgl'] })
const page = await browser.newPage({ viewport: { width: 390, height: 844 }, reducedMotion: 'reduce' })
const errors = []
page.on('pageerror', error => errors.push(error.message))
const links = scope => scope.locator('.course-list a[href^="/learn/"]').evaluateAll(items =>
  items.map(link => ({ path: link.getAttribute('href'), mode: link.querySelector('small').dataset.level })))

try {
  await page.goto(base + '/modules')
  await page.getByRole('heading', { name: `Learning library · ${availableCurriculum.length} lessons` }).waitFor()
  const expected = availableCurriculum.map(item => ({ path: item.path, mode: item.level }))
  assert.deepEqual(await links(page), expected)
  assert.equal(await page.locator('a[href="/activities/circuit"]').count(), 0)

  await page.keyboard.press('Tab')
  assert.equal(await page.evaluate(() => document.activeElement.textContent.trim()), 'Skip to content')
  await page.keyboard.press('Enter')
  assert.equal(await page.evaluate(() => document.activeElement.id), 'main-content')

  const dialog = page.getByRole('dialog')
  const search = dialog.getByRole('searchbox')
  await page.keyboard.press('/')
  assert.equal(await search.evaluate(input => document.activeElement === input), true)
  for (const item of availableCurriculum) {
    await search.fill(item.title)
    await dialog.locator('a[href="' + item.path + '"]').waitFor()
  }
  await search.fill('PID controller fundamentals')
  assert.equal(await dialog.locator('a[href="/learn/pid-controller-fundamentals"]').count(), 0)
  await search.fill('Control Systems')
  await dialog.locator('a[href="/explore/control"]').getByText('Category · Coming soon').waitFor()
  await page.keyboard.press('Escape')
  await dialog.waitFor({ state: 'hidden' })

  await page.goto(base + '/')
  await page.locator('.home-category-link').first().waitFor()
  assert.equal(await page.locator('.home-category-link').count(), activeCategories.length)
  assert.equal(await page.locator('a[href="/activities/circuit"]').count(), 0)

  await page.goto(base + '/explore')
  await page.getByRole('button', { name: 'Available now' }).click()
  assert.equal(await page.locator('.category-card').count(), activeCategories.length)
  await page.getByRole('button', { name: /Coming soon/i }).click()
  assert.equal(await page.locator('.category-card.category-upcoming').count(), upcomingCategories.length)
  for (const item of activeCategories) {
    assert.equal((await page.goto(base + '/explore/' + item.id)).status(), 200)
    await page.getByRole('heading', { name: item.title, exact: true }).waitFor()
    assert.deepEqual(await links(page), availableCurriculum.filter(topic => topic.category === item.id)
      .map(topic => ({ path: topic.path, mode: topic.level })))
  }
  for (const item of upcomingCategories) {
    for (const url of ['/explore/' + item.id, courses.find(course => course.category === item.id)?.id]
      .filter(Boolean).map(value => value.startsWith('/') ? value : '/learn/' + value + '/quiz')) {
      assert.equal((await page.goto(base + url)).status(), 200)
      await page.getByRole('heading', { name: item.title, exact: true }).waitFor()
      await page.getByText('Coming Soon', { exact: true }).waitFor()
      assert.equal((await links(page)).length, 0)
      assert.equal(await page.locator('[data-activity]').count(), 0)
    }
  }
  assert.ok(curriculum.length > availableCurriculum.length, 'The full registry retains archived lessons')

  for (const [url, heading] of [
    ['/learn/electrical-generator', 'Electrical generator'],
    ['/learn/alternator/quiz', 'Alternator'],
    ['/activities/circuit', 'Electrical Circuits'],
    ['/calculators', 'EE Calculators'],
    ['/my-learning', 'My Learning'],
    ['/unknown', 'Page not found'],
  ]) {
    assert.equal((await page.goto(base + url)).status(), 200)
    await page.getByRole('heading', { name: heading, exact: true }).waitFor()
    await page.reload()
    await page.getByRole('heading', { name: heading, exact: true }).waitFor()
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth), url + ' mobile fit')
  }

  const archived = { visited: true, bookmarked: true, result: { score: 4, total: 5 }, attempts: [{ score: 4, total: 5, at: 10 }] }
  await page.evaluate(entry => localStorage.setItem('immersee.progress.v2', JSON.stringify({
    version: 2, lessons: { 'ohms-law': entry }, motorSections: { step: 0, viewed: [0] },
  })), archived)
  await page.goto(base + '/my-learning')
  await page.getByRole('progressbar', { name: 'Lessons completed' }).waitFor()
  assert.equal(await page.getByRole('progressbar', { name: 'Lessons completed' }).getAttribute('max'),
    String(availableCurriculum.length))
  assert.equal(await page.locator('a[href^="/learn/ohms-law"]').count(), 0)
  assert.equal(await page.getByRole('progressbar', { name: 'Electrical Fundamentals completed' }).count(), 0)
  const downloading = page.waitForEvent('download')
  await page.getByRole('button', { name: 'Export progress' }).click()
  const stream = await (await downloading).createReadStream()
  const buffers = []
  for await (const chunk of stream) buffers.push(chunk)
  assert.deepEqual(JSON.parse(Buffer.concat(buffers)).lessons['ohms-law'], archived)
  assert.deepEqual(errors, [])
  console.log(`Curriculum: ${availableCurriculum.length} active lessons, ${activeCategories.length} active categories, ${upcomingCategories.length} archived categories, navigation and progress export verified`)
} finally {
  await browser.close()
}
