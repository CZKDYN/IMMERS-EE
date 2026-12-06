import assert from 'node:assert/strict'
import process from 'node:process'
import { chromium } from 'playwright-core'

const base = process.env.BASE_URL || 'http://127.0.0.1:5173'
const lesson = '/learn/three-phase-transformer'
const assetPath = '/models/transformer/'
const executablePath = process.env.CHROMIUM_PATH || '/usr/bin/chromium'
const browser = await chromium.launch({ executablePath, args: ['--no-sandbox', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] })

async function ready(page) {
  const viewer = page.getByRole('region', { name: 'Transformer viewer' })
  const canvas = viewer.getByRole('img', { name: 'Interactive three-phase oil-immersed transformer' })
  await viewer.scrollIntoViewIfNeeded()
  await canvas.waitFor({ timeout: 30000 })
  await canvas.scrollIntoViewIfNeeded()
  return { viewer, canvas, button: name => viewer.getByRole('button', { name, exact: true }) }
}

async function checkCallouts(viewer, compact) {
  await viewer.locator('.transformer-callout:visible').first().waitFor()
  const boxes = await viewer.locator('.transformer-callout:visible').evaluateAll(buttons => buttons.map(button => {
    const { left, top, right, bottom } = button.getBoundingClientRect()
    return { left, top, right, bottom }
  }))
  assert.ok(boxes.length >= 3 && boxes.length <= (compact ? 4 : 8), 'responsive callout priority and density')
  assert.equal(await viewer.locator('.transformer-leader:visible').count(), boxes.length)
  for (const [i, a] of boxes.entries()) {
    for (const b of boxes.slice(i + 1)) {
      assert.ok(a.right <= b.left || b.right <= a.left || a.bottom <= b.top || b.bottom <= a.top, 'callouts never overlap')
    }
  }
}

function projectedAnchors(viewer) {
  return viewer.locator('.transformer-leader:visible').evaluateAll(lines => lines.map(line => {
    const position = new DOMMatrixReadOnly(getComputedStyle(line).transform)
    return [line.offsetLeft + position.e, line.offsetTop + position.f].map(Math.round)
  }))
}

try {
  const page = await browser.newPage({ viewport: { width: 1360, height: 960 }, reducedMotion: 'reduce' })
  await page.addInitScript(() => {
    window.transformerDraws = 0
    for (const name of ['drawElements', 'drawArrays', 'drawElementsInstanced', 'drawArraysInstanced']) {
      const original = WebGL2RenderingContext.prototype[name]
      WebGL2RenderingContext.prototype[name] = function (...args) {
        window.transformerDraws++
        return original.apply(this, args)
      }
    }
  })
  const errors = []
  page.on('pageerror', error => errors.push(error.message))
  const requests = []
  page.on('request', request => { if (new URL(request.url()).pathname.startsWith(assetPath)) requests.push(request.url()) })
  await page.goto(base + '/learn/single-phase-transformer')
  await page.locator('.machine-stage canvas').waitFor()
  assert.deepEqual(requests, [], 'unrelated lesson never requests transformer assets')

  // Hold the GLB so the loading state is exercised even with a fast local connection.
  let release
  const gate = new Promise(resolve => { release = resolve })
  await page.route('**/immersee-transformer.glb', async route => { await gate; await route.continue() })
  await page.goto(base + lesson)
  await page.getByRole('progressbar', { name: 'Model loading progress' }).waitFor()
  release()
  const { viewer, canvas, button } = await ready(page)
  await page.unroute('**/immersee-transformer.glb')
  assert.equal(requests.filter(url => url.endsWith('.glb')).length, 1)
  assert.equal(requests.filter(url => url.endsWith('.webp')).length, 0, 'no fallback images downloaded with WebGL available')
  assert.equal(await button('Assembled').getAttribute('aria-pressed'), 'true')
  const snap = async () => {
    await canvas.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))))
    return canvas.screenshot({ timeout: 25000 })
  }
  await checkCallouts(viewer, false)
  await button('Labels').click()
  await viewer.locator('.transformer-callout:visible').first().waitFor({ state: 'hidden' })
  assert.equal(await viewer.locator('.transformer-callout:visible').count(), 0)
  await button('Labels').click()
  await checkCallouts(viewer, false)

  const baseShot = await snap()
  const component = viewer.getByLabel('Component', { exact: true })
  await viewer.getByRole('button', { name: 'High-voltage bushing, Phase B', exact: true }).click()
  assert.equal(await component.inputValue(), 'hv_bushing_b')
  await viewer.getByText(/electrically insulating it from the enclosure/).waitFor()
  assert.ok(!baseShot.equals(await snap()), 'selected component changes WebGL highlight')
  const rect = await canvas.boundingBox()
  await page.mouse.click(rect.x + rect.width * 0.49, rect.y + rect.height * 0.62)
  assert.notEqual(await component.inputValue(), 'hv_bushing_b', 'canvas raycast selects a different component')

  await component.selectOption('secondary_winding_b')
  assert.equal(await button('Cutaway').getAttribute('aria-pressed'), 'true')
  assert.equal(await component.inputValue(), 'section_secondary_winding_b')
  await viewer.getByText(/inner winding layer adjacent to the center core limb/).waitFor()
  const cutaway = await snap()
  assert.ok(!baseShot.equals(cutaway), 'cutaway changes visible geometry')
  await checkCallouts(viewer, false)
  const cutawayAnchors = await projectedAnchors(viewer)
  assert.equal(new Set(cutawayAnchors.map(anchor => anchor.join(','))).size, cutawayAnchors.length,
    'cutaway callouts point to distinct equipment surfaces')
  await component.selectOption('secondary_winding_c')
  assert.equal(await button('Exploded').getAttribute('aria-pressed'), 'true')
  assert.equal(await component.inputValue(), 'secondary_winding_c')
  const exploded = await snap()
  assert.ok(!cutaway.equals(exploded), 'exploded view moves internal parts')

  // Pause on the first animation frame so a slow software renderer cannot reach the end before the test clicks.
  const beganPlaying = await button('Play assembly animation').evaluate(control => new Promise(resolve => {
    control.click()
    requestAnimationFrame(() => {
      const playing = control.textContent.includes('Pause assembly animation')
      if (playing) control.click()
      resolve(playing)
    })
  }))
  assert.equal(beganPlaying, true)
  await button('Play assembly animation').waitFor()
  const paused = await snap()
  assert.ok(!exploded.equals(paused), 'the paused assembly animation is short of the exploded pose')
  const labelsAtRest = await viewer.locator('.transformer-leader:visible').evaluateAll(lines => lines.map(line => line.style.cssText))
  const drawsAtRest = await page.evaluate(() => window.transformerDraws)
  await page.waitForTimeout(350)
  assert.deepEqual(await viewer.locator('.transformer-leader:visible').evaluateAll(lines => lines.map(line => line.style.cssText)),
    labelsAtRest, 'pausing holds projected anchors and geometry')
  assert.equal(await page.evaluate(() => window.transformerDraws), drawsAtRest, 'no idle GPU draws')
  await button('Play assembly animation').evaluate(control => control.click())
  await button('Pause assembly animation').waitFor()
  await button('Play assembly animation').waitFor({ timeout: 20000 })
  assert.ok(!paused.equals(await snap()), 'animation resumes and reaches the exploded pose')

  await button('Assembled').click()
  await button('Reset camera').click()
  const home = await snap()
  const homeAnchors = await projectedAnchors(viewer)
  let previous = home
  for (const action of ['Orbit', 'Zoom in', 'Zoom out', 'Pan left', 'Pan right']) {
    await button(action).click()
    const current = await snap()
    assert.ok(!previous.equals(current), `${action} changes the projection`)
    previous = current
  }
  await button('Reset camera').click()
  assert.ok(!previous.equals(await snap()), 'reset changes the view from the panned pose')
  assert.deepEqual(await projectedAnchors(viewer), homeAnchors, 'reset restores isometric framing')
  await button('Use dark viewer').click()
  assert.equal(await viewer.getAttribute('data-lighting'), 'dark')
  await button('Use studio viewer').click()
  assert.equal(await viewer.getAttribute('data-lighting'), 'studio')
  await button('Fullscreen').click()
  await button('Exit fullscreen').waitFor()
  assert.ok((await viewer.boundingBox()).width >= 0.98 * (await page.evaluate(() => innerWidth)), 'fullscreen expands the viewport')
  await button('Exit fullscreen').click()
  await button('Fullscreen').waitFor()
  assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'desktop layout fits')
  await page.reload()
  await ready(page)
  assert.equal(new URL(page.url()).pathname, lesson)
  assert.deepEqual(errors, [])
  console.log('Desktop: loading, lazy isolation, all poses, playback, idle draws, picking, highlighting, labels, camera, theme, fullscreen and refresh passed')

  const mobile = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true,
    hasTouch: true, deviceScaleFactor: 2, reducedMotion: 'reduce' })
  const mobilePage = await mobile.newPage()
  await mobilePage.goto(base + lesson)
  const mobileViewer = await ready(mobilePage)
  await checkCallouts(mobileViewer.viewer, true)
  const fit = await mobileViewer.canvas.evaluate(c => ({ width: c.clientWidth, density: c.width / c.clientWidth,
    noOverflow: document.documentElement.scrollWidth <= innerWidth }))
  assert.ok(fit.width > 265 && fit.density <= 1.3 && fit.noOverflow, 'mobile layout and DPR adapt')
  const cdp = await mobile.newCDPSession(mobilePage)
  const box = await mobileViewer.canvas.boundingBox()
  const x = Math.round(box.x + box.width * 0.43)
  const y = Math.round(box.y + box.height * 0.52)
  const beforeTouch = await mobileViewer.canvas.screenshot()
  const phoneHome = await projectedAnchors(mobileViewer.viewer)
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y }] })
  for (const delta of [16, 32, 54]) {
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: x + delta, y: y + 14 }] })
  }
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] })
  assert.ok(!beforeTouch.equals(await mobileViewer.canvas.screenshot()), 'touch orbit changes the model')
  await mobileViewer.button('Reset camera').tap()
  await mobileViewer.canvas.scrollIntoViewIfNeeded()
  await mobileViewer.canvas.screenshot()
  assert.deepEqual(await projectedAnchors(mobileViewer.viewer), phoneHome, 'mobile framing reset')
  const centered = await mobileViewer.canvas.boundingBox()
  const pinchY = Math.round(centered.y + centered.height * 0.52)
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: x - 27, y: pinchY }, { x: x + 27, y: pinchY }] })
  for (const delta of [35, 44, 55]) {
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: x - delta + 8, y: pinchY + 12 }, { x: x + delta + 8, y: pinchY + 12 }] })
  }
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] })
  assert.ok(!beforeTouch.equals(await mobileViewer.canvas.screenshot()), 'two-finger gesture zooms and pans')
  console.log('Mobile: responsive controls and collision-free labels, touch orbit, two-finger zoom/pan and reset passed')
} finally {
  await browser.close()
}

const fallback = await chromium.launch({ executablePath, args: ['--no-sandbox', '--disable-webgl'] })
try {
  const page = await fallback.newPage({ viewport: { width: 390, height: 844 } })
  const requests = []
  page.on('request', request => requests.push(request.url()))
  await page.goto(base + lesson)
  const viewer = page.getByRole('region', { name: 'Transformer viewer' })
  await viewer.scrollIntoViewIfNeeded()
  await viewer.getByText('3D unavailable. Showing a studio preview.', { exact: true }).waitFor()
  for (const pose of ['Assembled', 'Exploded', 'Cutaway']) {
    await viewer.getByRole('button', { name: pose, exact: true }).click()
    const preview = viewer.getByRole('img', { name: `${pose} view of the transformer` })
    assert.ok(await preview.evaluate(image => image.decode().then(() => image.naturalWidth > 0)), 'fallback preview decodes')
  }
  await viewer.getByLabel('Component', { exact: true }).selectOption('magnetic_core')
  await viewer.getByText(/Thin steel laminations reduce eddy-current losses/).waitFor()
  assert.equal(await viewer.getByRole('button', { name: 'Orbit', exact: true }).count(), 0)
  assert.equal(requests.some(url => url.endsWith('.glb')), false, 'disabled WebGL never downloads the GLB')
  console.log('WebGL fallback: all three previews and interactive component explanations passed')
} finally {
  await fallback.close()
}
