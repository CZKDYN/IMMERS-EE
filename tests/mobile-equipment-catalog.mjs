import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { chromium } from 'playwright-core'

const base = process.env.BASE_URL ?? 'http://127.0.0.1:4861'
const assets = JSON.parse(await readFile('docs/phase-7-4-1/progress.json', 'utf8'))
  .filter(asset => asset.glb.startsWith('public/models/'))
const studies = new Map([
  ['current-transformer', 'Current transformer'],
  ['voltage-transformer', 'Voltage transformer'],
  ['disconnect-switch', 'Disconnect switch'],
])
assert.equal(assets.length, 29)
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH, args: ['--enable-unsafe-swiftshader'] })
try {
  const page = await browser.newPage({
    viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, reducedMotion: 'reduce',
  })
  const errors = []
  page.on('pageerror', error => errors.push(error.message))
  for (const asset of assets) {
    const filename = asset.glb.split('/').pop()
    const modelResponse = page.waitForResponse(response => response.url().endsWith('/' + filename), { timeout: 60_000 })
    await page.goto(base + '/learn/' + asset.lesson)
    if (studies.has(asset.id)) await page.getByLabel('Equipment study').selectOption({ label: studies.get(asset.id) })
    const viewer = studies.has(asset.id) ? page.getByRole('region', { name: studies.get(asset.id) + ' viewer', exact: true })
      : page.locator('.transformer-inspector').first()
    await viewer.scrollIntoViewIfNeeded()
    const button = name => viewer.getByRole('button', { name, exact: true })
    await button('Orbit').and(viewer.locator('button:enabled')).waitFor({ timeout: 45_000 })
    assert.equal((await modelResponse).status(), 200)
    await viewer.getByLabel('Graphics quality').selectOption('low')
    for (const pose of ['Assembled', 'Exploded', 'Cutaway']) {
      await button(pose).click()
      assert.equal(await button(pose).getAttribute('aria-pressed'), 'true')
    }
    const select = viewer.getByRole('combobox', { name: 'Component', exact: true })
    await select.selectOption({ index: 1 })
    await button('Isolate component').click()
    assert.equal(await button('Isolate component').getAttribute('aria-pressed'), 'true')
    await button('Isolate component').click()
    await button('Reset camera').click()
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), true)
    console.log(asset.id + ' passed')
  }
  assert.deepEqual(errors, [])
} finally {
  await browser.close()
}
