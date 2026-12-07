import assert from 'node:assert/strict'
import { mkdir, readFile } from 'node:fs/promises'
import { join } from 'node:path'
import { chromium } from 'playwright-core'

const base = process.env.BASE_URL ?? 'http://127.0.0.1:5173'
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || '/usr/bin/chromium',
  args: ['--no-sandbox', '--disable-webgl'] })
try {
  const output = process.env.LAB_REPORT_OUTPUT
  const page = await browser.newPage({ viewport: { width: 360, height: 800 }, acceptDownloads: true })
  await page.goto(base + '/laboratory/transformer-voltage/report')
  await page.getByRole('heading', { name: 'Laboratory report unavailable' }).waitFor()
  await page.evaluate(() => {
    const attempt = {
      draft: {
        workflow: 2, step: 7, values: [0, 2], prediction: 'Doubling the turns ratio will double the secondary peak.',
        analysis: 'With initial phase held at zero, the secondary peak was 1 pu in trial 1 and 2 pu in trial 2.',
        reflection: 'The shared flux induces a voltage per turn. This idealized model holds the primary peak fixed and excludes losses.',
        samples: [[0, 1], [0, 2]], interpretation: 1,
      },
      result: { score: 1, total: 1, at: Date.UTC(2026, 11, 7, 5, 15) },
    }
    const earlier = { ...attempt, result: { ...attempt.result, at: attempt.result.at - 60000 } }
    localStorage.setItem('immersee.progress.v2', JSON.stringify({
      version: 2, lessons: {}, motorSections: { step: 0, viewed: [0] },
      labs: { 'transformer-voltage': { result: attempt.result, draft: attempt.draft, attempts: [earlier, attempt] } },
    }))
  })
  await page.goto(base + '/laboratory/transformer-voltage')
  await page.getByRole('link', { name: 'Open laboratory report', exact: true }).click()
  await page.getByRole('heading', { name: 'Educational limitations', exact: true }).waitFor()
  const report = page.locator('.lab-report')
  assert.equal(await report.locator('tbody tr').count(), 2)
  assert.ok(await report.getByText('Secondary peak (pu) by trial', { exact: true }).isVisible())
  assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth))
  await page.getByRole('textbox', { name: /Student name/ }).fill('Sample learner')
  await report.getByText('Student · Sample learner').waitFor()
  const download = page.waitForEvent('download')
  await page.getByRole('button', { name: 'Download observation CSV', exact: true }).click()
  const file = await download
  assert.equal(file.suggestedFilename(), 'immersee-transformer-voltage-observations.csv')
  const csv = await readFile(await file.path(), 'utf8')
  assert.match(csv, /"Virtual trial".*"Secondary peak \(pu\)"/)
  assert.match(csv, /"2","0","2","2","Synthetic simulation"/)
  assert.doesNotMatch(csv, /Sample learner/)
  await page.evaluate(() => { window.print = () => { document.body.dataset.reportPrinted = 'yes' } })
  await page.getByRole('button', { name: 'Print or save PDF', exact: true }).click()
  assert.equal(await page.locator('body').getAttribute('data-report-printed'), 'yes')
  const saved = await page.evaluate(() => localStorage.getItem('immersee.progress.v2'))
  assert.doesNotMatch(saved, /Sample learner/)
  assert.ok(JSON.parse(saved).labs['transformer-voltage'].attempts[1].reportedAt)
  await page.emulateMedia({ media: 'print' })
  assert.equal(await page.locator('.site-header').isVisible(), false)
  assert.equal(await page.getByRole('button', { name: 'Print or save PDF', exact: true }).isVisible(), false)
  assert.equal(await page.locator('.lab-report-page').evaluate(element => getComputedStyle(element).paddingBlockStart), '0px')
  assert.equal(await report.evaluate(element => getComputedStyle(element).borderTopWidth), '0px')
  if (output) {
    await mkdir(output, { recursive: true })
    await file.saveAs(join(output, file.suggestedFilename()))
    await page.pdf({ path: join(output, 'immersee-transformer-voltage-report.pdf'), preferCSSPageSize: true })
  }
  await page.emulateMedia({ media: 'screen' })
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.goto(base + '/laboratory/transformer-voltage/report?attempt=' + (Date.UTC(2026, 11, 7, 5, 15) - 60000))
  await report.getByText('1 of 1 correct').waitFor()
  assert.equal(await report.getByText('Student · Sample learner').count(), 0)
  console.log('Report route, historical attempts, CSV, print layout and local-only student name verified')
} finally { await browser.close() }
