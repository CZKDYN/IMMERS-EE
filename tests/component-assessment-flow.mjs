import assert from 'node:assert/strict'
import fs from 'node:fs'
import { chromium } from 'playwright-core'
import { createServer } from 'vite'

const discovery = await createServer({ optimizeDeps: { noDiscovery: true, include: [] },
  server: { middlewareMode: true, watch: null, ws: false } })
const { laboratories } = await discovery.ssrLoadModule('/src/labs/catalog.ts')
const { additionalAssessments } = await discovery.ssrLoadModule('/src/labs/additionalAssessments.ts')
const { assessmentPathForLesson } = await discovery.ssrLoadModule('/src/labs/assessmentLinks.ts')
const { availableCurriculum } = await discovery.ssrLoadModule('/src/courses/registry.ts')
await discovery.close()
const routes = [
  ...laboratories.map(lab => ({ path: '/laboratory/' + lab.id + '/assessment', id: lab.id, study: lab.component })),
  ...Object.entries(additionalAssessments).map(([id, study]) => ({ path: '/components/' + id, id: 'components-' + id, study })),
]
const equipment = availableCurriculum.filter(lesson => lesson.level === '3D lesson')
assert.equal(equipment.length, 26)
assert.equal(new Set(equipment.map(lesson => assessmentPathForLesson(lesson.id))).size, routes.length)
assert.ok(equipment.every(lesson => routes.some(route => route.path === assessmentPathForLesson(lesson.id))))
const base = process.env.BASE_URL ?? 'http://127.0.0.1:5173'
const executablePath = process.env.CHROMIUM_PATH || '/usr/bin/chromium'
const fallback = await chromium.launch({ executablePath, args: ['--no-sandbox', '--disable-webgl'] })
try {
  const page = await fallback.newPage({ viewport: { width: 390, height: 850 } })
  const button = name => page.getByRole('button', { name, exact: true })
  for (const { path, id, study } of routes) {
    const manifest = JSON.parse(fs.readFileSync(`public/models/${study.slug}/${study.slug}-components.json`))
    for (const question of study.questions) {
      assert.ok(manifest.states[question.pose ?? study.pose].visibleComponentIds.includes(question.accepts[0]), path)
      assert.ok(question.accepts.every(answer => manifest.components.some(component => component.componentId === answer)), path)
    }
    assert.equal((await page.goto(base + path)).status(), 200)
    const viewer = page.getByRole('region', { name: 'Equipment identification viewer' })
    await viewer.scrollIntoViewIfNeeded()
    await viewer.getByText('3D unavailable. Showing a studio preview.').waitFor()
    const choice = viewer.getByLabel('Component', { exact: true })
    for (const [index, question] of study.questions.entries()) {
      await page.locator('.transformer-inspector[data-pose="' + (question.pose ?? study.pose) + '"]').waitFor()
      assert.equal(await button('Check component').isDisabled(), true)
      assert.equal(await viewer.locator('.transformer-callout:visible').count(), 0)
      const available = await choice.locator('option').evaluateAll(options => options.map(option => option.value).filter(Boolean))
      const correct = question.accepts.find(answer => available.includes(answer))
      const wrong = available.find(answer => !question.accepts.includes(answer))
      assert.ok(correct && wrong, path)
      await choice.selectOption(index === 0 ? wrong : correct)
      await button('Check component').click()
      await page.getByText(index === 0 ? 'Different component expected' : 'Correct component', { exact: true }).waitFor()
      await page.getByText(question.explanation, { exact: true }).waitFor()
      assert.equal(await choice.isDisabled(), true)
      await button(index + 1 === study.questions.length ? 'See results' : 'Next question').click()
    }
    await page.getByRole('heading', { name: 'Component assessment complete' }).waitFor()
    const result = await page.evaluate(id => JSON.parse(localStorage.getItem('immersee.progress.v2')).labs[id].component, id)
    assert.deepEqual([result.score, result.total], [study.questions.length - 1, study.questions.length])
    await button('Retry assessment').click()
    await button('Check component').waitFor()
    console.log('Metadata, fallback and feedback passed', id)
  }
  await page.goto(base + '/my-learning')
  await page.getByRole('heading', { name: 'Component assessment results' }).waitFor()
  assert.equal(await page.locator('.phase-five-dashboard a[href*="/assessment"], .phase-five-dashboard a[href^="/components/"]').count(), routes.length)
} finally { await fallback.close() }

const webgl = await chromium.launch({ executablePath, args: ['--no-sandbox', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] })
try {
  const page = await webgl.newPage({ viewport: { width: 1440, height: 960 }, reducedMotion: 'reduce' })
  const homeModels = []
  page.on('response', response => { if (new URL(response.url()).pathname.endsWith('.glb')) homeModels.push(response.url()) })
  await page.goto(base)
  await page.getByRole('button', { name: 'Inspect in 3D' }).click()
  const homeDemo = page.getByRole('dialog', { name: 'Three-Phase Induction Motor' })
  await homeDemo.locator('canvas').waitFor()
  assert.equal(homeModels.length, 1)
  assert.ok(homeModels[0].endsWith('/three-phase-induction-motor.glb'))
  await homeDemo.getByRole('button', { name: 'Close equipment preview' }).click()
  await homeDemo.waitFor({ state: 'hidden' })
  await page.goto(base + routes[0].path)
  const viewer = page.getByRole('region', { name: 'Equipment identification viewer' })
  const canvas = viewer.locator('canvas')
  await viewer.scrollIntoViewIfNeeded()
  await canvas.waitFor()
  await viewer.getByRole('button', { name: 'Orbit', exact: true }).click()
  await viewer.getByRole('button', { name: 'Reset camera', exact: true }).click()
  const box = await canvas.boundingBox()
  const choice = viewer.getByLabel('Component', { exact: true })
  for (const [x, y] of [[.5,.54],[.57,.56],[.42,.6],[.55,.65]]) {
    await page.mouse.click(box.x + box.width * x, box.y + box.height * y)
    if (await choice.inputValue()) break
  }
  assert.ok(await choice.inputValue(), 'raycasting selects a component by ID in the assessment')
  assert.equal(await viewer.locator('.transformer-callout:visible').count(), 0)
  await page.getByRole('button', { name: 'Check component', exact: true }).click()
  await viewer.getByText('Expected component', { exact: true }).waitFor()
  console.log('WebGL camera and raycast assessment passed')
} finally { await webgl.close() }
