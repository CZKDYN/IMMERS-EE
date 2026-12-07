import assert from 'node:assert/strict'
import { mkdir, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import { chromium } from 'playwright-core'

const base = process.env.BASE_URL || 'http://127.0.0.1:8803'
const out = process.env.IMMERSEE_AI_SCREENSHOTS
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || '/usr/bin/chromium',
  args: ['--no-sandbox', '--disable-webgl'] })
const results = []
if (out) await mkdir(out, { recursive: true })

try {
  for (const width of [360, 390, 768, 1024, 1280, 1440, 1920]) {
    const height = width < 600 ? 844 : 1000
    const page = await browser.newPage({ viewport: { width, height }, hasTouch: width < 1200, reducedMotion: 'reduce' })
    let posts = 0
    let modelLoads = 0
    page.on('request', request => {
      if (request.url().endsWith('/api/ai/ask')) posts++
      if (request.url().endsWith('.glb')) modelLoads++
    })
    try {
      const start = performance.now()
      await page.goto(base + '/learn/induction-motor')
      const pane = page.locator('#embedded-tutor')
      await page.getByRole('button', { name: 'Cutaway', exact: true }).click()
      await page.getByRole('combobox', { name: 'Component', exact: true }).selectOption('rotor')
      await page.getByRole('button', { name: 'Ask ImmersEE about this component', exact: true }).click()
      const input = pane.getByRole('textbox', { name: 'Your question' })
      await input.waitFor()
      const readyMs = Math.round(performance.now() - start)
      assert.equal(await pane.evaluate(element => element.matches(':modal')), width < 1200)
      assert.ok(await input.evaluate(element => element.getBoundingClientRect().bottom <= innerHeight))
      assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1))
      assert.equal(posts, 0)

      if (width >= 1200) {
        const divider = page.getByRole('separator', { name: 'Resize Tutor workspace' })
        const box = await divider.boundingBox()
        const waitForPaneWidth = (target, direction = 'equal') => page.waitForFunction(({ target, direction }) => {
          const actual = document.getElementById('embedded-tutor')?.getBoundingClientRect().width
          if (actual === undefined) return false
          if (direction === 'smaller') return actual < target
          if (direction === 'larger') return actual > target
          return Math.abs(actual - target) < 1
        }, { target, direction })
        const minimum = Number(await divider.getAttribute('aria-valuemin'))
        const maximum = Number(await divider.getAttribute('aria-valuemax'))
        await divider.press('Home')
        await waitForPaneWidth(minimum)
        await divider.press('End')
        await waitForPaneWidth(maximum)
        if (width === 1440) {
          const handle = await divider.boundingBox()
          await page.mouse.move(handle.x + handle.width / 2, box.y + 100)
          await page.mouse.down()
          await page.mouse.move(handle.x + handle.width / 2 + 50, box.y + 100, { steps: 4 })
          await page.mouse.up()
          await waitForPaneWidth(maximum, 'smaller')
        }
        await pane.getByRole('button', { name: 'Widen Ask ImmersEE' }).click()
        await waitForPaneWidth(maximum, 'larger')
        await pane.getByRole('button', { name: 'Narrow Ask ImmersEE' }).click()
      }
      const chat = pane.getByRole('tab', { name: 'Chat', exact: true })
      const sources = pane.getByRole('tab', { name: 'Sources', exact: true })
      await chat.press('ArrowRight')
      await pane.getByText('Ask a question to see its supporting sources here.').waitFor()
      await sources.press('ArrowLeft')
      const sent = performance.now()
      await pane.getByRole('button', { name: 'Send', exact: true }).click()
      const answer = pane.getByRole('article', { name: 'Answer from this lesson' })
      await answer.getByText(/produces torque/u).waitFor()
      const responseMs = Math.round(performance.now() - sent)
      assert.equal(posts, 1)
      if (out && [390, 768, 1440].includes(width)) await page.screenshot({ path: join(out, 'after-' + width + '-chat.png') })
      await answer.getByRole('button', { name: 'Show source 2' }).press('Enter')
      const evidence = pane.getByRole('tabpanel', { name: 'Sources' }).locator('article[data-selected]')
      await evidence.getByText('lesson:induction-motor:0', { exact: true }).waitFor()
      assert.ok(await evidence.evaluate(element => document.activeElement === element))
      assert.equal(posts, 1)
      assert.equal(modelLoads, 0, 'WebGL fallback should not request a hidden model')
      if (out && [390, 768, 1440].includes(width)) await page.screenshot({ path: join(out, 'after-' + width + '-sources.png') })
      await chat.click()
      if (width === 390) {
        await input.focus()
        await page.setViewportSize({ width, height: 460 })
        await page.waitForFunction(() => {
          const composer = document.querySelector('#embedded-tutor .tutor-composer')
          return !!composer && composer.getBoundingClientRect().bottom <= innerHeight + 1
        })
        assert.equal(await input.evaluate(element => document.activeElement === element), true)
      }
      if (out && width === 1440) {
        await page.getByRole('button', { name: 'Switch to light mode' }).click()
        await page.screenshot({ path: join(out, 'after-1440-light.png') })
      }
      results.push({ width, height, readyMs, responseMs, posts, decodedJavaScript: await page.evaluate(() =>
        performance.getEntriesByType('resource').filter(entry => entry.name.endsWith('.js'))
          .reduce((total, entry) => total + entry.decodedBodySize, 0)) })
      console.log('Workspace verified at ' + width + ' px')
    } finally { await page.close() }
  }
} finally {
  await browser.close()
  if (out) await writeFile(join(out, 'after-workspace-samples.json'), JSON.stringify(results, null, 2) + '\n')
}
