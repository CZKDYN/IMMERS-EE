import assert from 'node:assert/strict'
import process from 'node:process'
import { chromium } from 'playwright-core'

const base = process.env.BASE_URL || 'http://127.0.0.1:4173'
const executablePath = process.env.CHROMIUM_PATH || '/usr/bin/chromium'
const assets = {
  'single-phase-induction-motor': { name: 'Single-phase induction motor', slug: 'single-phase-induction-motor',
    component: 'section_winding_main', slider: 'Initial field phase', alternate: 'Counter-rotating components' },
  'dc-motor': { name: 'DC motor', slug: 'dc-motor', component: 'commutator', slider: 'Initial rotor angle', signedCurrent: true },
  'synchronous-motor': { name: 'Synchronous motor', slug: 'synchronous-motor', component: 'section_phase_b', slider: 'Rotor lag' },
  'electrical-generator': { name: 'Electrical generator', slug: 'electrical-generator', component: 'slip_rings', slider: 'Initial loop angle', outputCircuit: true },
  'alternator': { name: 'Alternator', slug: 'alternator', component: 'section_phase_c', slider: 'Initial rotor angle' },
  'single-phase-transformer': { name: 'Single-phase transformer', slug: 'single-phase-transformer',
    component: 'secondary', slider: 'Initial phase', fluxTest: true },
  'distribution-transformers': { name: 'Distribution transformer', slug: 'distribution-transformer',
    component: 'oil', housingControl: true },
  'circuit-breakers': { name: 'Circuit breaker', slug: 'circuit-breaker',
    component: 'fixed_contact', breakerControl: true },
  'fuses': { name: 'Fuse', slug: 'fuse', component: 'element', fuseControl: true },
  'protective-relays': { name: 'Protective relay', slug: 'protective-relay',
    component: 'decision', relayControl: true },
  'current-transformer': { name: 'Current transformer', slug: 'current-transformer',
    component: 'secondary', route: 'electrical-substations', study: 'Current transformer',
    stageControl: 'Current transformer study stage', stageParts: ['primary', 'core', 'leads'] },
  'voltage-transformer': { name: 'Voltage transformer', slug: 'voltage-transformer',
    component: 'secondary', route: 'electrical-substations', study: 'Voltage transformer',
    stageControl: 'Voltage transformer study stage', stageParts: ['feed', 'core', 'secondary'] },
  'disconnect-switch': { name: 'Disconnect switch', slug: 'disconnect-switch',
    component: 'link', route: 'electrical-substations', study: 'Disconnect switch', disconnectControl: true },
  'electrical-substations': { name: 'Electrical substation', slug: 'electrical-substation',
    component: 'secondary', energyPathControl: true },
  'transmission-towers-and-insulators': { name: 'Transmission tower', slug: 'transmission-tower',
    component: 'section_insulator', towerOverlay: true },
  'surge-protection-devices': { name: 'Surge protection device', slug: 'surge-protection-device',
    component: 'discs', surgeControl: true },
  'solar-photovoltaic-systems': { name: 'Solar photovoltaic module', slug: 'solar-photovoltaic-systems',
    component: 'cells', slider: 'Relative light', solarPanel: true },
  'solar-cell-operating-principles': { name: 'Solar cell', slug: 'solar-cell-operating-principles',
    component: 'junction', slider: 'Incident light', solarCell: true },
  'wind-energy-systems': { name: 'Wind turbine', slug: 'wind-energy-systems',
    component: 'gearset', slider: 'Relative wind speed', windControl: true },
  'hydroelectric-energy': { name: 'Hydroelectric teaching unit', slug: 'hydroelectric-energy',
    component: 'runner', slider: 'Relative water flow', hydroControl: true },
  'battery-energy-storage-concepts': { name: 'Battery storage cabinet', slug: 'battery-energy-storage-concepts',
    component: 'cells', storageControl: true },
  voltmeter: { name: 'Voltmeter', slug: 'voltmeter', component: 'digitizer',
    reading: { control: 'Synthetic voltage sample', values: ['1.50 V', '2.80 V', '4.20 V', '5.10 V'] } },
  ammeter: { name: 'Ammeter', slug: 'ammeter', component: 'shunt',
    reading: { control: 'Synthetic current sample', values: ['0.20 A', '0.60 A', '0.90 A', '1.30 A'] } },
  ohmmeter: { name: 'Ohmmeter', slug: 'ohmmeter', component: 'reference',
    reading: { control: 'Synthetic resistance sample', values: ['2.40 Ω', '4.70 Ω', '6.80 Ω', '8.20 Ω'] } },
  'digital-multimeter': { name: 'Digital multimeter', slug: 'digital-multimeter', component: 'sensing',
    reading: { control: 'Simulated display example', values: ['1.50 V', '0.60 A', '6.80 Ω'] } },
  oscilloscope: { name: 'Oscilloscope', slug: 'oscilloscope', component: 'timebase', scopeControl: true },
  wattmeter: { name: 'Wattmeter', slug: 'wattmeter', component: 'compute',
    reading: { control: 'Synthetic RMS dataset', values: ['2.00 W', '1.00 W', '1.50 W'], apparent: ['2 VA', '2 VA', '3 VA'] } },
}
const [id] = process.argv.slice(2)
assert.ok(assets[id], 'Provide a registered asset lesson ID')
const asset = assets[id]
const url = `${base}/learn/${asset.route ?? id}`

async function canvasChanges(canvas, pausedFrame) {
  const deadline = Date.now() + 8000
  do {
    if (!pausedFrame.equals(await canvas.screenshot())) return true
    await canvas.page().waitForTimeout(110)
  } while (Date.now() < deadline)
  return false
}

const browser = await chromium.launch({ executablePath, args: ['--no-sandbox', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] })
try {
  for (const width of [1440, 390]) {
    const page = await browser.newPage({ viewport: { width, height: 900 }, isMobile: width === 390,
      hasTouch: width === 390, reducedMotion: 'reduce' })
    const errors = []
    page.on('pageerror', error => errors.push(error.message))
    const isModel = value => value.endsWith(`/${asset.slug}.glb`)
    let resumeModel
    if (id === 'oscilloscope' && width === 390) {
      const paused = new Promise(resolve => { resumeModel = resolve })
      await page.route(`**/${asset.slug}.glb`, async route => {
        await paused
        await route.continue()
      })
    }
    const requests = []
    page.on('request', request => { if (isModel(request.url())) requests.push(request.url()) })
    const load = page.waitForResponse(r => isModel(r.url()), { timeout: 60_000 })
    await page.goto(url)
    if (asset.study) {
      await page.getByLabel('Energy path segment').waitFor()
      assert.deepEqual(requests, [], 'the overview does not download study equipment')
      await page.getByLabel('Equipment study').selectOption({ label: asset.study })
    }
    const viewer = page.getByRole('region', { name: asset.name + ' viewer', exact: true })
    await viewer.scrollIntoViewIfNeeded()
    const button = name => viewer.getByRole('button', { name, exact: true })
    const measureLayout = () => viewer.evaluate(element => {
      const top = element.getBoundingClientRect().top
      return ['.transformer-stage', '.transformer-camera-tools', '.transformer-info'].map(selector => {
        const { y, height } = element.querySelector(selector).getBoundingClientRect()
        return [Math.round(y - top), Math.round(height)]
      })
    })
    let loadingLayout
    if (resumeModel) {
      try {
        await viewer.getByLabel('Component', { exact: true }).waitFor()
        assert.equal(await button('Orbit').isDisabled(), true, 'camera controls reserve their space during loading')
        loadingLayout = await measureLayout()
      } finally {
        resumeModel()
      }
    }
    const canvas = viewer.locator('canvas')
    await canvas.waitFor()
    assert.equal((await load).status(), 200)
    if (loadingLayout) {
      await button('Orbit').and(viewer.locator('button:enabled')).waitFor()
      assert.deepEqual(await measureLayout(), loadingLayout, 'the layout stays stable when the model becomes interactive')
    }
    await button('Cutaway').click()
    const options = viewer.getByLabel('Component', { exact: true })
    await options.selectOption(asset.component)
    assert.equal(await options.inputValue(), asset.component)
    const part = await viewer.locator('.transformer-description strong').textContent()
    assert.ok(part?.length > 3)
    await canvas.scrollIntoViewIfNeeded()
    const before = await canvas.screenshot()
    let observedFrame
    const slider = asset.slider ? page.getByRole('slider', { name: asset.slider }) : null
    if (slider) {
      await slider.press(asset.windControl || asset.hydroControl ? 'Home' : 'End')
    } else if (asset.breakerControl) {
      await page.getByLabel('Observed state').selectOption('1')
      await page.getByText('Continuity = 0', { exact: true }).waitFor()
    } else if (asset.fuseControl) {
      await page.getByLabel('Observed element').selectOption('1')
      await options.locator('option[value="opened_bridge"]').waitFor({ state: 'attached' })
      assert.equal(await options.locator('option[value="intact_bridge"]').count(), 0)
    } else if (asset.relayControl) {
      await page.getByLabel('Observed signal').selectOption('1')
      await page.getByText('Abnormal event recognized', { exact: true }).waitFor()
      await page.getByRole('button', { name: 'Play', exact: true }).click()
    } else if (asset.housingControl) {
      await page.getByLabel('Housing view').selectOption('1')
      await viewer.locator('button[aria-pressed="true"]').filter({ hasText: 'Assembled' }).waitFor()
    } else if (asset.disconnectControl) {
      await page.getByLabel('Observed contact geometry').selectOption('1')
      await page.getByText('The contacts are separated by a visible air gap. This illustrates isolation.').waitFor()
      assert.equal(await options.inputValue(), 'link', 'the selected linkage remains selected when the contact geometry changes')
      await canvas.scrollIntoViewIfNeeded()
      const pausedGap = await canvas.screenshot()
      await page.getByRole('button', { name: 'Play', exact: true }).click()
      await canvas.scrollIntoViewIfNeeded()
      assert.ok(await canvasChanges(canvas, pausedGap), 'playback rotates the arms')
    } else if (asset.energyPathControl) {
      const stage = page.getByLabel('Energy path segment')
      for (const [value, part] of [[1, 'section_transformer'], [2, 'departure_bus'], [0, 'arrival_bus'], [1, 'section_transformer']]) {
        await stage.selectOption(String(value))
        await page.waitForFunction(id => document.querySelector('.transformer-inspector select')?.value === id, part)
      }
      await canvas.scrollIntoViewIfNeeded()
      const pausedStage = await canvas.screenshot()
      await page.getByRole('button', { name: 'Play', exact: true }).click()
      await canvas.scrollIntoViewIfNeeded()
      assert.ok(await canvasChanges(canvas, pausedStage), 'playback moves the energy marker')
    } else if (asset.towerOverlay) {
      await page.getByLabel('Overlay').selectOption('1')
      await options.locator('option[value="field_curves"]').waitFor({ state: 'attached' })
      await canvas.scrollIntoViewIfNeeded()
      const pausedField = await canvas.screenshot()
      await page.getByRole('button', { name: 'Play', exact: true }).click()
      await canvas.scrollIntoViewIfNeeded()
      assert.ok(await canvasChanges(canvas, pausedField), 'playback moves the field tracer')
    } else if (asset.surgeControl) {
      const pulse = page.getByLabel('Trace scenario')
      assert.equal(await options.locator('option[value="shunt_path"]').count(), 0)
      await pulse.selectOption('1')
      await options.locator('option[value="shunt_path"]').waitFor({ state: 'attached' })
      await canvas.scrollIntoViewIfNeeded()
      const pausedPulse = await canvas.screenshot()
      observedFrame = pausedPulse
      await page.getByRole('button', { name: 'Play', exact: true }).click()
      await canvas.scrollIntoViewIfNeeded()
      assert.ok(await canvasChanges(canvas, pausedPulse), 'the waveform cursor advances the model tracer')
    } else if (asset.storageControl) {
      const scenario = page.getByLabel('Fictional energy balance')
      const balance = page.getByRole('img', { name: 'Stored energy and synthetic transfer balance' })
      await balance.getByText('Stored energy · 50%', { exact: true }).waitFor()
      await scenario.selectOption('2')
      await balance.getByText('Stored energy · 44%', { exact: true }).waitFor()
      await options.locator('option[value="outward"]').waitFor({ state: 'attached' })
      assert.equal(await options.locator('option[value="inward"]').count(), 0)
      await scenario.selectOption('1')
      await balance.getByText('Stored energy · 56%', { exact: true }).waitFor()
      await options.locator('option[value="inward"]').waitFor({ state: 'attached' })
      await canvas.scrollIntoViewIfNeeded()
      const pausedBalance = await canvas.screenshot()
      await page.getByRole('button', { name: 'Play', exact: true }).click()
      await balance.getByText('Stored energy · 56%', { exact: true }).waitFor({ state: 'hidden' })
      await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))))
      assert.ok(!pausedBalance.equals(await canvas.screenshot()), 'the energy indicator changes during replay')
      await page.getByRole('button', { name: 'Pause', exact: true }).click()
    } else if (asset.scopeControl) {
      const plot = page.getByRole('img', { name: 'Normalized oscilloscope trace' })
      const trace = plot.locator('path[stroke-width="3"]')
      const readout = page.getByRole('region', { name: 'Oscilloscope timebase' })
      await button('Assembled').click()
      await options.selectOption('display')
      await canvas.scrollIntoViewIfNeeded()
      const still = await canvas.screenshot()
      const initialPath = await trace.getAttribute('d')
      await page.getByRole('slider', { name: 'Peak amplitude' }).press('End')
      await readout.getByText('1 pu', { exact: true }).waitFor()
      const amplitudePath = await trace.getAttribute('d')
      assert.notEqual(initialPath, amplitudePath)
      await page.getByRole('slider', { name: 'Frequency' }).press('End')
      await readout.getByText('2 cycles / unit', { exact: true }).waitFor()
      await readout.getByText('0.5 time units', { exact: true }).waitFor()
      const frequencyPath = await trace.getAttribute('d')
      assert.notEqual(amplitudePath, frequencyPath)
      await canvas.scrollIntoViewIfNeeded()
      await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))))
      observedFrame = await canvas.screenshot()
      assert.ok(!still.equals(observedFrame), 'amplitude and frequency update the rendered waveform')
      await page.getByRole('button', { name: 'Play', exact: true }).click()
      await page.waitForFunction(path =>
        document.querySelector('svg[aria-label="Normalized oscilloscope trace"] path[stroke-width="3"]')?.getAttribute('d') !== path,
      frequencyPath)
      await page.getByRole('button', { name: 'Pause', exact: true }).click()
      await button('Play operating animation').click()
      assert.equal(await button('Cutaway').getAttribute('aria-pressed'), 'true')
      await options.locator('option[value="signal_marker"]').waitFor({ state: 'attached' })
      await button('Pause operating animation').click()
    } else if (asset.reading) {
      const readout = page.getByRole('img', { name: asset.name + ' synthetic reading' })
      await button('Assembled').click()
      await options.selectOption('display')
      await readout.getByText(asset.reading.values[0], { exact: true }).waitFor()
      await canvas.scrollIntoViewIfNeeded()
      const initialReadout = await canvas.screenshot()
      for (const [index, reading] of asset.reading.values.entries()) {
        await page.getByLabel(asset.reading.control).selectOption(String(index))
        await readout.getByText(reading, { exact: true }).waitFor()
        if (asset.reading.apparent) await readout.getByText(asset.reading.apparent[index], { exact: true }).waitFor()
      }
      await canvas.scrollIntoViewIfNeeded()
      // Mobile scrolling can resume the viewer after the sample's DOM update.
      for (let frame = 0; frame < 8; frame++) {
        await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))))
        observedFrame = await canvas.screenshot()
        if (!initialReadout.equals(observedFrame)) break
      }
      assert.ok(!initialReadout.equals(observedFrame), 'the mounted instrument screen changes with the selected sample')
      await button('Play operating animation').click()
      await options.locator('option[value="signal_marker"]').waitFor({ state: 'attached' })
      assert.equal(await button('Cutaway').getAttribute('aria-pressed'), 'true')
      await button('Pause operating animation').click()
    } else if (asset.stageParts) {
      const stage = page.getByLabel(asset.stageControl)
      for (const value of [1, 2, 0, 1]) {
        await stage.selectOption(String(value))
        await page.waitForFunction(id => document.querySelector('.transformer-inspector select')?.value === id,
          asset.stageParts[value])
      }
      await canvas.scrollIntoViewIfNeeded()
      const pausedStudy = await canvas.screenshot()
      await page.getByRole('button', { name: 'Play', exact: true }).click()
      await canvas.scrollIntoViewIfNeeded()
      // The activity clock and the visible WebGL render can start on different frames.
      const deadline = Date.now() + 5000
      do {
        await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))))
        observedFrame = await canvas.screenshot()
      } while (pausedStudy.equals(observedFrame) && Date.now() < deadline)
      assert.ok(!pausedStudy.equals(observedFrame), 'the instrument study animation moves its marker')
    }
    await canvas.scrollIntoViewIfNeeded()
    assert.ok(!before.equals(observedFrame ?? await canvas.screenshot()), 'the scenario changes the model')
    if (asset.relayControl || asset.study || asset.energyPathControl || asset.towerOverlay || asset.surgeControl)
      await page.getByRole('button', { name: 'Pause', exact: true }).click()
    if (asset.solarPanel) {
      await options.locator('option[value="light_4"]').waitFor({ state: 'attached' })
      await page.getByText('1 pu', { exact: true }).last().waitFor()
      await slider.press('Home')
      assert.equal(await options.locator('option[value^="light_"]').count(), 0)
      await page.getByLabel('Panel view').selectOption('1')
      await button('Exploded').waitFor()
      await page.waitForFunction(() => document.querySelector('.transformer-inspector')?.dataset.pose === 'exploded')
      await button('Cutaway').click()
      assert.equal(await page.getByLabel('Panel view').inputValue(), '2')
      await slider.press('End')
      await canvas.scrollIntoViewIfNeeded()
      const rest = await canvas.screenshot()
      await page.getByRole('button', { name: 'Play', exact: true }).click()
      assert.ok(!rest.equals(await canvas.screenshot()), 'incident-light arrows move during playback')
      await page.getByRole('button', { name: 'Pause', exact: true }).click()
    }
    if (asset.solarCell) {
      await options.locator('option[value="electron"]').waitFor({ state: 'attached' })
      await options.locator('option[value="hole"]').waitFor({ state: 'attached' })
      await slider.press('Home')
      assert.equal(await options.locator('option[value="electron"], option[value="hole"]').count(), 0)
      await slider.press('End')
      await canvas.scrollIntoViewIfNeeded()
      const carriers = await canvas.screenshot()
      const marker = page.getByRole('img', { name: 'Solar cell carrier separation and normalized output' }).locator('circle').first()
      const restingX = await marker.getAttribute('cx')
      await page.getByRole('button', { name: 'Play', exact: true }).click()
      await page.waitForFunction(x => document.querySelector('svg[aria-label="Solar cell carrier separation and normalized output"] circle')
        ?.getAttribute('cx') !== x, restingX)
      await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))))
      assert.ok(!carriers.equals(await canvas.screenshot()), 'the carrier traces move during playback')
      await page.getByRole('button', { name: 'Pause', exact: true }).click()
    }
    if (asset.windControl) {
      const output = page.getByRole('img', { name: 'Wind turbine rotor and relative output' })
      await output.getByText('Relative output · 0 pu', { exact: true }).waitFor()
      assert.equal(await options.locator('option[value="output_marker"]').count(), 0)
      await slider.fill('0.5')
      await output.getByText('Relative output · 0.125 pu', { exact: true }).waitFor()
      await slider.press('End')
      await output.getByText('Relative output · 1 pu', { exact: true }).waitFor()
      await button('Assembled').click()
      await canvas.scrollIntoViewIfNeeded()
      const rest = await canvas.screenshot()
      const transform = await output.locator('g').getAttribute('transform')
      await page.getByRole('button', { name: 'Play', exact: true }).click()
      await page.waitForFunction(still => document.querySelector('svg[aria-label="Wind turbine rotor and relative output"] g')
        ?.getAttribute('transform') !== still, transform)
      await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))))
      assert.ok(!rest.equals(await canvas.screenshot()), 'rotor blades turn during playback')
      await page.getByRole('button', { name: 'Pause', exact: true }).click()
    }
    if (asset.hydroControl) {
      const diagram = page.getByRole('img', { name: 'Hydroelectric conversion path and relative output' })
      await diagram.getByText('Output · 0 pu', { exact: true }).waitFor()
      assert.equal(await options.locator('option[value="water_marker"]').count(), 0)
      await slider.fill('0.5')
      await diagram.getByText('Output · 0.35 pu', { exact: true }).waitFor()
      await options.locator('option[value="water_marker"]').waitFor({ state: 'attached' })
      await slider.press('End')
      await diagram.getByText('Output · 0.7 pu', { exact: true }).waitFor()
      await canvas.scrollIntoViewIfNeeded()
      const rest = await canvas.screenshot()
      const turn = await diagram.locator('path[transform]').getAttribute('transform')
      await page.getByRole('button', { name: 'Play', exact: true }).click()
      await page.waitForFunction(still => document.querySelector('svg[aria-label="Hydroelectric conversion path and relative output"] path[transform]')
        ?.getAttribute('transform') !== still, turn)
      await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))))
      assert.ok(!rest.equals(await canvas.screenshot()), 'water markers and runner move during playback')
      await page.getByRole('button', { name: 'Pause', exact: true }).click()
    }
    if (asset.alternate) {
      await options.selectOption('field_resultant')
      await page.getByLabel('Field representation').selectOption({ label: asset.alternate })
      await page.getByText(/equal counter-rotating components/).waitFor()
      assert.equal(await options.inputValue(), 'rotor', 'switching representations maps a hidden field selection to the rotor')
    }
    if (asset.signedCurrent) {
      assert.ok(await options.locator('option[value="torque_positive"]').count())
      await page.getByRole('slider', { name: /Signed current/ }).press('Home')
      assert.ok(await options.locator('option[value="torque_negative"]').count())
      assert.equal(await options.locator('option[value="torque_positive"]').count(), 0)
    }
    if (asset.outputCircuit) {
      assert.equal(await options.locator('option[value="output_negative"]').count(), 0)
      await page.getByLabel('Output circuit').selectOption('1')
      await options.locator('option[value="output_negative"]').waitFor({ state: 'attached' })
      await slider.fill('90')
      await options.locator('option[value="output_positive"]').waitFor({ state: 'attached' })
      assert.equal(await options.locator('option[value="output_negative"]').count(), 0)
    }
    if (asset.fluxTest) {
      await slider.fill('180')
      await options.locator('option[value="flux_negative"]').waitFor({ state: 'attached' })
      await slider.fill('90')
      assert.equal(await options.locator('option[value^="flux_"]').count(), 0)
      await slider.fill('0')
      await options.locator('option[value="flux_positive"]').waitFor({ state: 'attached' })
    }
    if (asset.housingControl) {
      await options.locator('option[value="energy_marker"]').waitFor({ state: 'attached' })
      const still = await canvas.screenshot()
      const marker = page.getByRole('img', { name: 'Energy transfer through a distribution transformer' }).locator('circle[r="7"]')
      const initialPosition = await marker.getAttribute('cx')
      await page.getByRole('button', { name: 'Play', exact: true }).click()
      await canvas.scrollIntoViewIfNeeded()
      await page.waitForFunction(initial => {
        const position = document.querySelector('svg[aria-label="Energy transfer through a distribution transformer"] circle[r="7"]')?.getAttribute('cx')
        return position && position !== initial
      }, initialPosition)
      let movement = false
      for (let attempt = 0; attempt < 6 && !movement; attempt++) {
        await canvas.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))))
        movement = !still.equals(await canvas.screenshot())
      }
      assert.ok(movement, 'the operating clip moves the energy marker')
      await page.getByRole('button', { name: 'Pause', exact: true }).click()
      await button('Cutaway').click()
      assert.equal(await page.getByLabel('Housing view').inputValue(), '0')
    }
    for (const state of ['Assembled', 'Exploded', 'Cutaway']) {
      await button(state).click()
      assert.equal(await button(state).getAttribute('aria-pressed'), 'true')
    }
    await button('Orbit').click()
    await button('Zoom in').click()
    await button('Pan left').click()
    await button('Reset camera').click()
    const visibleCallouts = viewer.locator('button.transformer-callout:visible')
    await visibleCallouts.first().waitFor()
    assert.ok(await visibleCallouts.evaluateAll(labels => labels.every(label =>
      !getComputedStyle(label).transitionProperty.split(/,\s*/).some(property =>
        ['all', 'left', 'top', 'inset', 'transform', 'translate'].includes(property)))),
    'the browser applies callout positions in the same frame as the equipment pose')
    const collisions = await viewer.locator('button.transformer-callout').evaluateAll(labels => {
      const visible = labels.filter(label => label.getClientRects().length)
        .map(label => ({ id: label.dataset.componentId, rect: label.getBoundingClientRect().toJSON(), style: label.style.cssText }))
      return visible.flatMap((label, index) => visible.slice(index + 1)
        .filter(({ rect: b }) => label.rect.right > b.left && label.rect.left < b.right &&
          label.rect.bottom > b.top && label.rect.top < b.bottom)
        .map(other => [label, other]))
    })
    assert.deepEqual(collisions, [], 'visible component callouts do not overlap')
    assert.ok(await viewer.locator('.transformer-leader:visible').evaluateAll(lines =>
      lines.every(line => parseFloat(line.style.width) <= 190.1)), 'leader lines stay close to the equipment')
    await button('Selected label only').click()
    await page.waitForFunction(() => {
      const labels = [...document.querySelectorAll('.transformer-callout')].filter(label => label.getClientRects().length)
      return labels.length === 1 && labels[0].getAttribute('aria-pressed') === 'true'
    })
    await button('Labels').click()
    await viewer.locator('button.transformer-callout:visible').first().waitFor({ state: 'hidden' })
    await button('Use dark viewer').click()
    assert.equal(await viewer.getAttribute('data-lighting'), 'dark')
    await button('Fullscreen').click()
    await button('Exit fullscreen').click()
    await button('Reset model controls and camera').click()
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth))
    assert.deepEqual(errors, [])
    console.log(`${id} at ${width}px: asset, scene modes, lesson-driven motion, camera, labels, theme and fullscreen passed`)
    await page.close()
  }
} finally { await browser.close() }

const fallback = await chromium.launch({ executablePath, args: ['--no-sandbox', '--disable-webgl'] })
try {
  const page = await fallback.newPage({ viewport: { width: 390, height: 844 } })
  await page.goto(url)
  if (asset.study) await page.getByLabel('Equipment study').selectOption({ label: asset.study })
  const viewer = page.getByRole('region', { name: asset.name + ' viewer', exact: true })
  await viewer.scrollIntoViewIfNeeded()
  await viewer.getByText('3D unavailable. Showing a studio preview.').waitFor()
  for (const state of ['Assembled', 'Exploded', 'Cutaway']) {
    await viewer.getByRole('button', { name: state, exact: true }).click()
    const preview = viewer.getByRole('img', { name: `${state} view of the ${asset.name.toLowerCase()}` })
    assert.ok(await preview.evaluate(img => img.decode().then(() => img.naturalWidth > 0)))
  }
  console.log(`${id}: three WebGL fallback images decoded`)
} finally { await fallback.close() }
