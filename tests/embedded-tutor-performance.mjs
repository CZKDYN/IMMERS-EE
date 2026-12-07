import assert from 'node:assert/strict'
import { chromium } from 'playwright-core'

const baseline = process.env.BASELINE_URL || 'http://127.0.0.1:4196'
const current = process.env.BASE_URL || 'http://127.0.0.1:8791'
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || '/usr/bin/chromium',
  args: ['--no-sandbox', '--disable-webgl'] })
const median = values => values.slice().sort((a, b) => a - b)[Math.floor(values.length / 2)]

async function sample(base, width, path, embedded) {
  const page = await browser.newPage({ viewport: { width, height: 900 }, reducedMotion: 'reduce' })
  try {
    const started = Date.now()
    await page.goto(base + path)
    await page.locator('main h1').waitFor()
    const readyMs = Date.now() - started
    if (embedded && width >= 1200 && path.startsWith('/learn/'))
      await page.locator('#embedded-tutor textarea').waitFor()
    const data = await page.evaluate(() => {
      const resources = performance.getEntriesByType('resource')
      return {
        jsBytes: resources.filter(entry => new URL(entry.name).pathname.endsWith('.js'))
          .reduce((sum, entry) => sum + entry.decodedBodySize, 0),
        settings: resources.filter(entry => entry.name.endsWith('/api/ai/settings')).length,
        prompts: resources.filter(entry => entry.name.endsWith('/api/ai/ask')).length,
        modelFetches: resources.filter(entry => entry.name.endsWith('.glb')).length,
      }
    })
    assert.equal(data.prompts, 0)
    assert.equal(data.modelFetches, 0)
    return { readyMs, ...data }
  } finally {
    await page.close()
  }
}

try {
  for (const [width, path] of [[1440, '/'], [390, '/learn/electrical-transmission'], [1440, '/learn/electrical-transmission']]) {
    const before = []
    const after = []
    for (let i = 0; i < 3; i++) {
      before.push(await sample(baseline, width, path, false))
      after.push(await sample(current, width, path, true))
    }
    assert.equal(after[0].settings, width >= 1200 && path.startsWith('/learn/') ? 1 : 0)
    const summarize = samples => ({ ...samples[0], readyMs: median(samples.map(item => item.readyMs)) })
    console.log(JSON.stringify({ width, path, before: summarize(before), after: summarize(after) }))
  }
} finally {
  await browser.close()
}
