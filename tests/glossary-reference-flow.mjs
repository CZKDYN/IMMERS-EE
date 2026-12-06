import assert from 'node:assert/strict'
import { chromium } from 'playwright-core'
import { createServer } from 'vite'

const discovery = await createServer({ optimizeDeps: { noDiscovery: true, include: [] },
  server: { middlewareMode: true, watch: null, ws: false } })
try {
  const { availableCurriculum } = await discovery.ssrLoadModule('/src/courses/registry.ts')
  const { referencesByLesson } = await discovery.ssrLoadModule('/src/education/sources.ts')
  const { glossary } = await discovery.ssrLoadModule('/src/education/glossaryCatalog.ts')
  const lessons = new Set(availableCurriculum.map(lesson => lesson.id))
  assert.deepEqual(new Set(Object.keys(referencesByLesson)), lessons)
  assert.equal(new Set(glossary.map(term => term.id)).size, 30)
  assert.equal(new Set(glossary.map(term => term.category)).size, 5)
  assert.ok(glossary.every(term => term.lessons.every(id => lessons.has(id))))
  assert.ok(Object.values(referencesByLesson).flat().every(item =>
    item.section && item.concept && item.organization && new URL(item.url).protocol === 'https:'))
} finally { await discovery.close() }

const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || '/usr/bin/chromium',
  args: ['--no-sandbox', '--disable-webgl'] })
try {
  const base = process.env.BASE_URL ?? 'http://127.0.0.1:5173'
  const page = await browser.newPage({ viewport: { width: 360, height: 800 }, reducedMotion: 'reduce' })
  await page.goto(base)
  await page.getByRole('contentinfo').getByRole('link', { name: 'Glossary' }).click()
  await page.getByRole('heading', { name: 'Electrical Engineering Glossary' }).waitFor()
  assert.equal(await page.locator('.glossary-entry').count(), 30)
  const category = page.getByLabel('Category', { exact: true })
  await category.selectOption('protection')
  await page.getByRole('status').filter({ hasText: /^6 terms$/ }).waitFor()
  assert.equal(await page.locator('.glossary-entry').count(), 6)
  const search = page.getByRole('searchbox', { name: 'Search terms' })
  await search.fill('nonsense')
  await page.getByText('No matching terms. Try a different search or category.').waitFor()
  await category.selectOption('')
  await search.fill('rms')
  await page.getByRole('heading', { name: 'Root mean square (RMS)', exact: true }).waitFor()
  await page.reload()
  assert.equal(await search.inputValue(), 'rms')
  await page.getByRole('article').filter({ has: page.getByRole('heading', { name: 'Root mean square (RMS)' }) })
    .getByRole('link', { name: 'Oscilloscope', exact: true }).click()
  await page.getByRole('heading', { name: 'Educational references' }).waitFor()
  const term = page.locator('.lesson-terms summary').filter({ hasText: /^Period$/ })
  await term.press('Enter')
  await page.getByText('The time for one full cycle.', { exact: false }).waitFor()
  await term.locator('..').getByRole('link', { name: 'Find related lessons' }).click()
  await page.getByRole('heading', { name: 'Electrical Engineering Glossary' }).waitFor()
  assert.equal(await search.inputValue(), 'Period')
  assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth))
  console.log('Thirty glossary terms, active-category filters, persistent search and forty lesson source mappings verified')
} finally { await browser.close() }
