import assert from 'node:assert/strict'
import process from 'node:process'
import { chromium } from 'playwright-core'

const base = process.env.BASE_URL || 'http://127.0.0.1:5173'
const path = '/learn/induction-motor'
const args = ['--no-sandbox', '--use-angle=swiftshader', '--enable-unsafe-swiftshader']
const executablePath = process.env.CHROMIUM_PATH || '/usr/bin/chromium'
const browser = await chromium.launch({ executablePath, args })
try {
  for (const width of [1440, 390]) {
    const page = await browser.newPage({ viewport: { width, height: 900 }, isMobile: width === 390,
      hasTouch: width === 390, reducedMotion: 'reduce' })
    const errors = []
    page.on('pageerror', error => errors.push(error.message))
    const assets = []
    page.on('response', response => { if (response.url().endsWith('/three-phase-induction-motor.glb')) assets.push(response.status()) })
    await page.goto(base+'/modules')
    await page.getByRole('link', { name: /Three-Phase Induction Motor/ }).first().waitFor()
    assert.deepEqual(assets, [])
    await page.goto(base+path)
    const viewer = page.getByRole('region', { name: 'Induction motor viewer' })
    const canvas = viewer.locator('canvas')
    const button = name => viewer.getByRole('button', { name, exact: true })
    await viewer.scrollIntoViewIfNeeded()
    await canvas.waitFor({ timeout: 30000 })
    assert.equal(assets[0], 200)
    await button('Cutaway').getAttribute('aria-pressed').then(value => assert.equal(value, 'true'))
    await viewer.getByLabel('Component', { exact: true }).selectOption('cage')
    await page.getByRole('heading', { name: 'Squirrel-cage rotor', exact: true }).waitFor()
    await button('Assembled').click()
    assert.equal(await button('Assembled').getAttribute('aria-pressed'), 'true')
    await page.locator('.lesson-directory').getByRole('button', { name: 'Stator', exact: true }).click()
    await viewer.getByLabel('Component', { exact: true }).locator('option:checked').filter({ hasText: 'Sectioned stator core' }).waitFor({ state: 'attached' })
    await button('Exploded').click()
    assert.equal(await button('Exploded').getAttribute('aria-pressed'), 'true')
    await button('Play operating animation').click()
    await button('Pause operating animation').waitFor()
    assert.equal(await button('Cutaway').getAttribute('aria-pressed'), 'true')
    await canvas.scrollIntoViewIfNeeded()
    const still = await canvas.screenshot()
    await page.waitForTimeout(600)
    assert.ok(!still.equals(await canvas.screenshot()), 'operating clip changes the model')
    await button('Pause operating animation').click()
    await button('Play operating animation').waitFor()
    await button('Labels').click()
    await viewer.locator('.transformer-callout:visible').first().waitFor({ state: 'hidden' })
    await button('Use dark viewer').click()
    assert.equal(await viewer.getAttribute('data-lighting'), 'dark')
    await button('Fullscreen').click()
    await button('Exit fullscreen').click()
    await button('Reset model controls and camera').click()
    assert.equal(await viewer.getAttribute('data-lighting'), 'studio')
    await button('Cutaway').getAttribute('aria-pressed').then(value => assert.equal(value, 'true'))
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth))
    assert.deepEqual(errors, [])
    console.log(`${width}px: lazy GLB, lesson panel sync, all three states, operating animation, labels, dark theme, fullscreen and reset`)
    await page.close()
  }
} finally {
  await browser.close()
}

const fallback = await chromium.launch({ executablePath, args: ['--no-sandbox', '--disable-webgl'] })
try {
  const page = await fallback.newPage({ viewport: { width: 390, height: 844 } })
  await page.goto(base+path)
  const viewer = page.getByRole('region', { name: 'Induction motor viewer' })
  await viewer.scrollIntoViewIfNeeded()
  await viewer.getByText('3D unavailable. Showing a studio preview.').waitFor()
  for (const key of ['Assembled', 'Exploded', 'Cutaway']) {
    await viewer.getByRole('button', { name: key, exact: true }).click()
    const image = viewer.getByRole('img', { name: `${key} view of the three-phase induction motor` })
    assert.ok(await image.evaluate(img => img.decode().then(() => img.naturalWidth > 0)))
  }
  console.log('WebGL-disabled: every motor view has a decoded fallback preview')
} finally {
  await fallback.close()
}
