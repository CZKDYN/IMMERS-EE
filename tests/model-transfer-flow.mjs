import assert from 'node:assert/strict'
import { readFile, readdir } from 'node:fs/promises'
import { join } from 'node:path'
import { gunzipSync } from 'node:zlib'
import { chromium } from 'playwright-core'

const base = process.env.BASE_URL || 'http://127.0.0.1:4850'
const dist = process.env.IMMERSEE_DIST || 'dist'

// Check the entire release catalog, including byte-level animation and material fidelity.
const outputs = (await readdir(dist, { recursive: true })).map(path => path.replaceAll('\\', '/'))
const packed = outputs.filter(path => /\/packed\/[a-f0-9]{16}\/[^/]+\.glb$/.test(path))
const originals = outputs.filter(path => path.endsWith('.glb') && !path.includes('/packed/'))
assert.ok(originals.length > 0)
assert.equal(packed.length, originals.length)
let originalBytes = 0
let packedBytes = 0
for (const path of packed) {
  const encoded = await readFile(join(dist, path))
  const original = await readFile(join(dist, path.replace(/\/packed\/[a-f0-9]{16}/, '')))
  assert.deepEqual(gunzipSync(encoded), original, path)
  originalBytes += original.length
  packedBytes += encoded.length
}
console.log(JSON.stringify({ assets: packed.length, originalBytes, packedBytes }))

const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM_PATH,
  args: ['--enable-unsafe-swiftshader'],
})
try {
  for (const scenario of ['packed', 'missing packed file', 'corrupt packed file', 'older browser', 'no WebGL']) {
    const page = await browser.newPage({ viewport: { width: 390, height: 844 }, hasTouch: true })
    const errors = []
    const requests = []
    page.on('pageerror', error => errors.push(error.message))
    page.on('request', request => {
      if (request.url().endsWith('.glb')) requests.push(new URL(request.url()).pathname)
    })
    if (scenario === 'older browser') await page.addInitScript(() => { window.DecompressionStream = undefined })
    if (scenario === 'no WebGL') {
      await page.addInitScript(() => {
        const getContext = HTMLCanvasElement.prototype.getContext
        HTMLCanvasElement.prototype.getContext = function (type, ...args) {
          return /^webgl/.test(type) ? null : getContext.call(this, type, ...args)
        }
      })
    }
    if (scenario === 'missing packed file' || scenario === 'corrupt packed file') {
      await page.route('**/packed/**/*.glb', route => route.fulfill({
        status: scenario === 'missing packed file' ? 404 : 200,
        body: 'Invalid model payload',
      }))
    }
    await page.goto(base + '/modules')
    assert.deepEqual(requests, [])
    await page.goto(base + '/learn/dc-motor')
    const viewer = page.locator('.transformer-inspector').first()
    await viewer.scrollIntoViewIfNeeded()
    if (scenario === 'no WebGL') {
      await viewer.locator('.transformer-preview img').waitFor()
      assert.deepEqual(requests, [])
    } else {
      await viewer.getByRole('button', { name: 'Orbit', exact: true }).and(viewer.locator('button:enabled')).waitFor()
      await viewer.getByRole('button', { name: 'Cutaway', exact: true }).click()
      await viewer.getByRole('combobox', { name: 'Component', exact: true }).selectOption('commutator')
      assert.deepEqual(requests.map(path => path.includes('/packed/')),
        scenario === 'packed' ? [true] : scenario === 'older browser' ? [false] : [true, false])
    }
    assert.deepEqual(errors, [])
    console.log(scenario + ' passed')
    await page.close()
  }
} finally {
  await browser.close()
}
