import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import process from 'node:process'
import { chromium } from 'playwright-core'
import { createServer } from 'vite'

const vite = await createServer({ server: { middlewareMode: true, watch: null, ws: false } })
const { availableCurriculum } = await vite.ssrLoadModule('/src/courses/registry.ts')
await vite.close()
const total = availableCurriculum.length

const base = process.env.BASE_URL || 'http://127.0.0.1:5173'
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || '/usr/bin/chromium',
  args: ['--no-sandbox', '--disable-webgl'] })
const page = await browser.newPage({ viewport: { width: 390, height: 844 }, acceptDownloads: true })
const errors = []
page.on('pageerror', error => errors.push(error.message))
const id = 'synchronous-motor'
const data = () => page.evaluate(() => JSON.parse(localStorage.getItem('immersee.progress.v2')))
const button = (name) => page.getByRole('button', { name, exact: true })
const status = (name) => page.getByText(name, { exact: true })
try {
  await page.goto(base + '/unknown')
  await page.evaluate(id => {
    localStorage.removeItem('immersee.progress.v2')
    localStorage.setItem('immersee.courses.v1', JSON.stringify({ [id]: { visited: true, bookmarked: true, result: { score: 3, total: 5 } } }))
    localStorage.setItem('immersee.motor.visited', 'true')
    localStorage.setItem('immersee.motor.bookmarked', 'true')
    localStorage.setItem('immersee.motor.quiz', '{"score":4,"total":5}')
    localStorage.setItem('immersee.motor.progress', '{"step":1,"viewed":[0,1]}')
  }, id)
  await page.goto(base + '/my-learning')
  await page.getByText(`2 / ${total}`, { exact: true }).waitFor()
  await button('Remove bookmark for Synchronous motor').waitFor()
  assert.equal(await page.getByRole('progressbar', { name: 'Electrical Machines completed' }).getAttribute('value'), '2')
  assert.deepEqual((await data()).motorSections, { step: 1, viewed: [0, 1] })
  assert.equal((await data()).lessons[id].attempts[0].score, 3)
  await page.goto(base + '/learn/induction-motor')
  await page.getByRole('heading', { name: /Parts and construction/ }).waitFor()

  for (let attempt = 0; attempt < 2; attempt++) {
    await page.goto(base + '/learn/' + id + '/quiz')
    for (let q = 0; q < 5; q++) {
      await page.getByRole('radio').first().check()
      await button('Check answer').click()
      await button(q === 4 ? 'See results' : 'Next question').click()
    }
    await page.getByRole('heading', { name: /Assessment complete/ }).waitFor()
  }
  await page.goto(base + '/my-learning')
  await page.getByRole('heading', { name: 'Quiz history' }).waitFor()
  assert.equal(await page.getByRole('region', { name: 'Quiz history' }).getByRole('listitem').count(), 4)
  assert.equal((await data()).lessons[id].attempts.length, 3)
  assert.ok((await data()).lessons[id].attempts[2].at > 0)
  await button('Remove bookmark for Synchronous motor').click()
  await page.reload()
  await button('Export progress').waitFor()
  assert.equal(await button('Remove bookmark for Synchronous motor').count(), 0)

  const exportEvent = page.waitForEvent('download')
  await button('Export progress').click()
  const exported = await exportEvent
  assert.equal(exported.suggestedFilename(), 'immersee-progress.json')
  const contents = await readFile(await exported.path())
  const snapshot = JSON.parse(contents)
  assert.equal(snapshot.lessons[id].attempts.length, 3)

  const fileInput = page.getByLabel('Import a progress file')
  await fileInput.setInputFiles({ name: 'wrong.json', mimeType: 'application/json', buffer: Buffer.from('{') })
  await status('This file is not valid JSON.').waitFor()
  await fileInput.setInputFiles({ name: 'wrong.json', mimeType: 'application/json', buffer: Buffer.from('{}') })
  await status('Choose an ImmersEE progress export.').waitFor()
  assert.equal((await data()).lessons[id].attempts.length, 3)

  await button('Reset progress').click()
  await button('Cancel reset').click()
  assert.equal((await data()).lessons[id].attempts.length, 3)
  await button('Reset progress').click()
  await button('Clear saved progress').click()
  await status('Progress cleared.').waitFor()
  await page.reload()
  await page.getByText(`0 / ${total}`, { exact: true }).waitFor()
  await fileInput.setInputFiles({ name: 'progress.json', mimeType: 'application/json', buffer: contents })
  await button('Cancel import').click()
  assert.deepEqual((await data()).lessons, {})
  await fileInput.setInputFiles({ name: 'progress.json', mimeType: 'application/json', buffer: contents })
  await button('Replace progress').click()
  await status('Progress imported.').waitFor()
  await page.reload()
  await page.getByText(`2 / ${total}`, { exact: true }).waitFor()
  assert.equal((await data()).lessons[id].attempts.length, 3)

  await page.goto(base + '/feedback')
  await button('Save feedback').click()
  await status('Add at least one response before saving.').waitFor()
  await page.getByLabel('What would you improve?').fill('An explanation for the second graph.')
  await button('Save feedback').click()
  await status('Feedback saved in this browser. Download a copy if you’d like to share it.').waitFor()
  await page.reload()
  assert.equal(await page.getByLabel('What would you improve?').inputValue(), 'An explanation for the second graph.')
  const feedbackEvent = page.waitForEvent('download')
  await button('Download saved feedback').click()
  assert.deepEqual(JSON.parse(await readFile(await (await feedbackEvent).path())), { improvements: 'An explanation for the second graph.' })
  await button('Clear saved feedback').click()
  await status('Saved feedback cleared.').waitFor()
  assert.equal(await page.getByLabel('What would you improve?').inputValue(), '')
  assert.equal(await page.evaluate(() => localStorage.getItem('immersee.survey.v1')), null)
  assert.deepEqual(errors, [])
  console.log('Legacy migration, category counts, bookmark removal, repeated quiz attempts, exports, import, reset and feedback passed')
} finally {
  await browser.close()
}
