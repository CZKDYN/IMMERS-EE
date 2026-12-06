import assert from 'node:assert/strict'
import { chromium } from 'playwright-core'

const base = process.env.BASE_URL ?? 'http://127.0.0.1:5173'
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || '/usr/bin/chromium',
  args: ['--no-sandbox', '--disable-webgl'] })
try {
  const page = await browser.newPage({ viewport: { width: 390, height: 850 }, acceptDownloads: true })
  await page.goto(base)
  await page.getByRole('button', { name: 'Take a quick tour' }).click()
  assert.equal(await page.getByRole('dialog', { name: 'Find your way around ImmersEE' }).isVisible(), true)
  await page.keyboard.press('Escape')
  await page.getByRole('button', { name: 'Switch to light mode' }).click()
  await page.goto(base + '/pathways')
  await page.getByRole('heading', { name: 'Choose a learning pathway' }).waitFor()
  assert.equal(await page.locator('.lab-index-link').count(), 5)
  for (const key of ['machines', 'power', 'protection', 'instrumentation', 'renewables']) {
    await page.goto(base + '/pathways/' + key)
    await page.getByRole('heading', { name: 'Recommended lesson sequence' }).waitFor()
    assert.equal(await page.locator('.pathway-order li').count(), 8)
    assert.equal(await page.locator('.pathway-experiment').count(), 2)
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth))
  }
  await page.evaluate(() => {
    localStorage.setItem('immersee.progress.v2', JSON.stringify({
      version: 2, lessons: { 'induction-motor': { visited: true, bookmarked: true, result: {score: 4,total: 5} } },
      motorSections: { step: 1, viewed: [0, 1] }, labs: {
        'transformer-voltage': { result: { score: 1, total: 1, at: 42 }, component: { score: 2, total: 2, at: 43 } },
        'components-three-phase-transformer': { component: { score: 2, total: 2, at: 44 } },
      },
    }))
  })
  await page.goto(base + '/my-learning')
  await page.getByRole('heading', { name: 'Achievements' }).waitFor()
  assert.equal(await page.locator('.learning-achievements li').filter({ hasText: 'Earned' }).count(), 3)
  await page.getByRole('button', { name: 'Remove bookmark for Three-Phase Induction Motor' }).waitFor()
  const download = page.waitForEvent('download')
  await page.getByRole('button', { name: 'Download learning summary' }).click()
  assert.equal((await download).suggestedFilename(), 'immersee-learning-summary.txt')
  const exportEvent = page.waitForEvent('download')
  await page.getByRole('button', { name: 'Export progress' }).click()
  const exported = await exportEvent
  await page.getByLabel('Import a progress file').setInputFiles(await exported.path())
  await page.getByRole('button', { name: 'Replace progress' }).click()
  await page.reload()
  await page.getByRole('heading', { name: 'Achievements' }).waitFor()
  assert.equal(await page.locator('.learning-achievements li').filter({ hasText: 'Earned' }).count(), 3)
  assert.equal(await page.locator('html').getAttribute('data-theme'), 'light')
  console.log('Five pathways, achievement thresholds, tour, progress export/import and light theme verified')
} finally { await browser.close() }
