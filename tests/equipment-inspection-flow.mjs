import assert from 'node:assert/strict'
import { chromium } from 'playwright-core'

const base = process.env.BASE_URL || 'http://127.0.0.1:8787'
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM_PATH,
  args: ['--enable-unsafe-swiftshader'],
})
try {
  for (const width of [1440, 390]) {
    const page = await browser.newPage({ viewport: { width, height: 920 }, reducedMotion: 'reduce' })
    await page.goto(base + '/learn/dc-motor')
    const viewer = page.locator('.transformer-inspector').first()
    await viewer.scrollIntoViewIfNeeded()
    const button = name => viewer.getByRole('button', { name, exact: true })
    await button('Assembled').click()
    const xray = button('X-ray enclosure')
    await xray.waitFor()
    const canvas = viewer.locator('canvas')
    const original = await canvas.screenshot()
    await xray.click()
    assert.equal(await xray.getAttribute('aria-pressed'), 'true')
    assert.ok(!original.equals(await canvas.screenshot()), 'transparency changes the assembled render')
    const selector = viewer.getByLabel('Component', { exact: true })
    await selector.selectOption('commutator')
    assert.equal(await button('Assembled').getAttribute('aria-pressed'), 'true')
    const xrayPixels = await canvas.screenshot()
    const isolate = button('Isolate component')
    await isolate.click()
    assert.equal(await xray.getAttribute('aria-pressed'), 'false')
    assert.ok(!xrayPixels.equals(await canvas.screenshot()), 'isolation changes the scene')
    assert.equal(await viewer.locator('.transformer-callout:visible').count(), 1)
    await viewer.getByRole('button', { name: 'Ask ImmersEE about this component' }).click()
    const pane = page.locator('#embedded-tutor')
    const response = page.waitForResponse(r => r.url().endsWith('/api/ai/ask') && r.request().method() === 'POST')
    await pane.getByRole('button', { name: 'Send', exact: true }).click()
    const reply = await response
    assert.equal(reply.status(), 200)
    assert.equal(reply.request().postDataJSON().context.inspection, 'isolated')
    const answer = await reply.json()
    assert.equal(answer.context.componentId, 'commutator')
    assert.equal(answer.context.visualization, 'assembled · component isolated')
    assert.ok(answer.citations.some(citation => citation.id === 'asset:dc-motor:commutator'))
    await page.goto(base + '/learn/dc-motor')
    await viewer.scrollIntoViewIfNeeded()
    await button('Cutaway').click()
    await isolate.waitFor()
    assert.equal(await isolate.getAttribute('aria-pressed'), 'false')
    assert.equal(await xray.count(), 0)
    console.log('Component inspection and grounded Tutor context passed at', width)
    await page.close()
  }
} finally {
  await browser.close()
}
