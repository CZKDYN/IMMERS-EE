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

async function geometry(page) {
  return page.evaluate(() => {
    const panel = document.getElementById('embedded-tutor').getBoundingClientRect()
    const header = document.querySelector('.site-header').getBoundingClientRect()
    const learning = document.querySelector('.embedded-learning').getBoundingClientRect()
    const composer = document.querySelector('#embedded-tutor .tutor-composer').getBoundingClientRect()
    const root = document.documentElement
    return {
      insetRight: root.clientWidth - panel.right, insetTop: panel.top - header.bottom,
      insetBottom: innerHeight - panel.bottom, divider: panel.left - learning.right, lessonInset: learning.left,
      width: panel.width, height: panel.height, composerBottom: composer.bottom, documentScroll: root.scrollHeight - innerHeight,
    }
  })
}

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
      const frame = await geometry(page)

      if (width >= 1200) {
        for (const amount of [frame.insetRight, frame.insetTop, frame.insetBottom, frame.lessonInset, frame.documentScroll]) {
          assert.ok(Math.abs(amount) <= 1, JSON.stringify(frame))
        }
        assert.equal(frame.divider, 1)
        assert.ok(frame.width >= 400 && frame.width <= 480)
        if (width === 1920) {
          const nav = page.locator('.site-header .nav-shell')
          await nav.evaluate(element => { element.style.height = '108px' })
          await page.waitForFunction(height => document.getElementById('embedded-tutor').getBoundingClientRect().height < height, frame.height)
          const taller = await geometry(page)
          assert.ok(Math.abs(taller.insetTop) <= 1 && Math.abs(taller.insetBottom) <= 1)
          await nav.evaluate(element => { element.style.removeProperty('height') })
        }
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
      if (width === 1440) {
        await page.getByRole('region', { name: 'Learning content' }).evaluate(element => { element.scrollTop = 0 })
      }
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
      if (width === 1440) {
        const learning = page.getByRole('region', { name: 'Learning content' })
        const thread = pane.getByRole('tabpanel', { name: 'Chat' })
        assert.equal(await page.getByRole('navigation', { name: 'Footer', exact: true }).count(), 1)
        assert.equal(await learning.getByRole('link', { name: 'Support ImmersEE' }).count(), 1)
        await learning.focus()
        await learning.press('PageDown')
        await page.waitForFunction(() => document.querySelector('.embedded-learning').scrollTop > 100)
        assert.equal(await page.evaluate(() => scrollY), 0)
        assert.ok(Math.abs((await geometry(page)).composerBottom - frame.composerBottom) <= 1)
        await learning.evaluate(element => { element.scrollTop = 300 })
        let expectedTurns = 1
        for (const question of ['Explain the operating principle for this lesson.', 'What formula is related to this?']) {
          await input.fill(question)
          await pane.getByRole('button', { name: 'Send', exact: true }).click()
          await page.waitForFunction(count => document.querySelectorAll('.tutor-thread > li').length === count, ++expectedTurns)
        }
        const composerBefore = (await geometry(page)).composerBottom
        await thread.evaluate(element => { element.scrollTop = 0 })
        const threadBox = await thread.boundingBox()
        await page.mouse.move(threadBox.x + threadBox.width / 2, threadBox.y + threadBox.height / 2)
        await page.mouse.wheel(0, 400)
        await page.waitForFunction(() => document.querySelector('.embedded-scroll:not([hidden])').scrollTop > 0)
        assert.equal(await learning.evaluate(element => element.scrollTop), 300)
        assert.ok(Math.abs((await geometry(page)).composerBottom - composerBefore) <= 1)

        const widthPreference = (await pane.boundingBox()).width
        await pane.getByRole('button', { name: 'Widen Ask ImmersEE' }).click()
        await page.waitForFunction(width => document.getElementById('embedded-tutor').getBoundingClientRect().width > width, widthPreference)
        assert.equal(await learning.evaluate(element => element.scrollTop), 300)
        await pane.getByRole('button', { name: 'Narrow Ask ImmersEE' }).click()
        await page.waitForFunction(width => Math.abs(document.getElementById('embedded-tutor').getBoundingClientRect().width - width) < 1, widthPreference)
        assert.equal(await learning.evaluate(element => element.scrollTop), 300)
        await pane.getByRole('button', { name: 'Minimize Ask ImmersEE' }).click()
        await pane.waitFor({ state: 'hidden' })
        assert.equal(await learning.count(), 0)
        assert.ok((await page.locator('.lesson-presentation').boundingBox()).width < width)
        assert.equal(await page.evaluate(() => scrollY), 300)
        await page.locator('.embedded-trigger').click()
        await pane.waitFor()
        assert.equal(await learning.evaluate(element => element.scrollTop), 300)
        assert.equal(await answer.count(), 3)
        await page.getByRole('button', { name: 'Switch to light mode' }).click()
        if (out) await page.screenshot({ path: join(out, 'docked-scrolling-light.png') })
        await page.reload()
        await pane.waitFor()
        await page.waitForFunction(width => Math.abs(document.getElementById('embedded-tutor').getBoundingClientRect().width - width) < 1, widthPreference)
      }
      results.push({ width, height, readyMs, responseMs, posts, frame, decodedJavaScript: await page.evaluate(() =>
        performance.getEntriesByType('resource').filter(entry => entry.name.endsWith('.js'))
          .reduce((total, entry) => total + entry.decodedBodySize, 0)) })
      console.log('Workspace verified at ' + width + ' px')
    } finally { await page.close() }
  }
} finally {
  await browser.close()
  if (out) await writeFile(join(out, 'after-workspace-samples.json'), JSON.stringify(results, null, 2) + '\n')
}
