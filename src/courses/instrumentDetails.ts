import * as THREE from 'three'
import { decal, detailKit, surfaceTexture } from '../modelDetails'
import type { EquipmentScene } from './EquipmentViewer'
import { meterSample } from './instrumentData'
import { scopeTrace } from './scopeMath'
import type { ActivityProps } from './types'

const forward = new THREE.Euler(Math.PI / 2)
const dark = 0x242b32

export function buildHandheldMeter(): EquipmentScene<ActivityProps> {
  const model = new THREE.Group()
  const { box, mesh, repeat } = detailKit(model)
  box('Housing', [1.51, 2.61, 0.54], 'rubber', 0x2b3036, [0, 0, 0], 0.14)
  box('Housing', [1.36, 2.45, 0.31], 'plastic', 0xd99132, [0, 0, 0.17], 0.12)
  box('Housing', [1.17, 2.22, 0.10], 'plastic', dark, [0, 0.01, 0.32], 0.08)
  for (const x of [-0.738, 0.738]) {
    repeat('Housing', new THREE.BoxGeometry(0.037, 0.047, 0.25), 'rubber', 0x43515c,
      Array.from({ length: 7 }, (_, i) => [x, -0.50 + i * 0.113, 0.013]))
  }

  box('Display', [0.99, 0.58, 0.07], 'rubber', 0x10181b, [0, 0.69, 0.385], 0.063)
  box('Display', [0.86, 0.45, 0.035], 'glass', 0x8eaa96, [0, 0.69, 0.427], 0.045)
  const display = surfaceTexture(256, 128, () => {})
  decal(model, [0.78, 0.39], [0, 0.69, 0.447], display)
  const displayContext = (display.image as HTMLCanvasElement).getContext('2d')

  const dial = new THREE.Group()
  dial.position.set(0, -0.24, 0.41)
  model.add(dial)
  const dialCap = mesh('Mode dial', new THREE.CylinderGeometry(0.292, 0.315, 0.11, 32), 'plastic', 0x4a565f, [0, 0, 0.055], dial)
  dialCap.rotation.copy(forward)
  box('Mode dial', [0.11, 0.46, 0.12], 'rubber', 0x2b373f, [0, 0, 0.108], 0.049, dial)
  box('Mode dial', [0.025, 0.088, 0.01], 'plastic', 0xf1dfb0, [0, 0.142, 0.169], 0.006, dial)
  decal(model, [1.10, 0.92], [0, -0.20, 0.374], surfaceTexture(256, 216, context => {
    context.fillStyle = '#d9dfdc'
    context.textAlign = 'center'
    context.font = 'bold 23px sans-serif'
    context.fillText('V', 55, 51)
    context.fillText('A', 128, 31)
    context.fillText('Ω', 200, 51)
    context.fillStyle = '#a4b3b9'
    context.font = '15px sans-serif'
    context.fillText('D I G I T A L   M E T E R', 128, 204)
  }))
  for (const [x, color] of [[-0.33, 0x414951], [0, 0x925137], [0.33, 0x9d473e]]) {
    const socket = mesh('Housing', new THREE.TorusGeometry(0.081, 0.028, 8, 22), 'plastic', color, [x, -0.94, 0.386])
    socket.rotation.z = Math.PI / 6
    const insert = mesh('Housing', new THREE.CylinderGeometry(0.055, 0.055, 0.02, 20), 'rubber', 0x0c1319, [x, -0.94, 0.382])
    insert.rotation.copy(forward)
  }

  let previous = -1
  return { model, shadowKey: ({ values }) => values[0], update({ values: [index] }) {
    if (index === previous) return
    previous = index
    dial.rotation.z = (1 - index) * Math.PI * 0.24
    const sample = meterSample('multimeter', index)
    if (!displayContext) return
    displayContext.clearRect(0, 0, 256, 128)
    displayContext.fillStyle = '#132a24'
    displayContext.font = 'bold 25px monospace'
    displayContext.fillText('SIM', 12, 26)
    displayContext.font = 'bold 38px monospace'
    displayContext.fillText(sample.unit, 211, 100)
    displayContext.font = 'bold 72px monospace'
    displayContext.fillText(sample.value.toFixed(2), 10, 102)
    display.needsUpdate = true
  } }
}

export function buildScope(): EquipmentScene<ActivityProps> {
  const model = new THREE.Group()
  const { box, mesh, repeat } = detailKit(model)
  box('Enclosure', [3.40, 1.85, 1.00], 'plastic', 0x495762, [0, 0, -0.12], 0.14)
  box('Enclosure', [3.37, 1.81, 0.22], 'plastic', 0xb9c5c7, [0, 0, 0.43], 0.10)
  const feet: [number, number, number][] = [[-1.19, -0.935, 0.23], [1.19, -0.935, 0.23], [-1.19, -0.935, -0.45], [1.19, -0.935, -0.45]]
  repeat('Enclosure', new THREE.BoxGeometry(0.37, 0.13, 0.23), 'rubber', dark, feet)
  repeat('Enclosure', new THREE.BoxGeometry(0.021, 0.034, 0.42), 'rubber', dark,
    Array.from({ length: 10 }, (_, i) => [-1.693, -0.46 + i * 0.099, -0.13]))
  box('Screen', [2.24, 1.51, 0.1], 'rubber', 0x172631, [-0.43, 0.045, 0.56], 0.076)
  box('Screen', [2.09, 1.29, 0.03], 'glass', 0x122b37, [-0.43, 0.045, 0.618], 0.035)

  const glass = surfaceTexture(512, 256, context => {
    context.fillStyle = '#112834'
    context.fillRect(0, 0, 512, 256)
    for (let y = 0; y <= 8; y++) {
      context.fillStyle = (y === 4 ? '#536d79' : '#2c4753')
      context.fillRect(18, 16 + 28 * y, 476, 1.5)
    }
    for (let x = 0; x <= 10; x++) {
      context.fillStyle = (x === 5 ? '#536d79' : '#2c4753')
      context.fillRect(18 + 47.6 * x, 16, 1.5, 224)
    }
  })
  decal(model, [2.00, 1.17], [-0.43, 0.045, 0.637], glass)

  box('Illustrated controls', [0.84, 1.39, 0.085], 'plastic', 0x465864, [1.13, 0.055, 0.568], 0.046)
  for (const [y, radius, color] of [[0.35, 0.15, 0x5d6c76], [-0.02, 0.11, 0x677a82], [-0.31, 0.095, 0x516777]]) {
    const dial = mesh('Illustrated controls', new THREE.CylinderGeometry(radius * 0.92, radius, 0.11, 32), 'plastic', color, [1.03, y, 0.67])
    dial.rotation.copy(forward)
    box('Illustrated controls', [0.025, 0.065, 0.005], 'plastic', 0xe2ebea, [1.03, y + radius * 0.45, 0.729], 0.006)
  }
  repeat('Illustrated controls', new THREE.BoxGeometry(0.12, 0.072, 0.059), 'rubber', dark,
    Array.from({ length: 5 }, (_, i) => [1.36, 0.53 - i * 0.145, 0.63]))
  for (const x of [1.01, 1.35]) {
    const connector = mesh('Illustrated controls', new THREE.CylinderGeometry(0.073, 0.089, 0.08, 16), 'steel', 0xb9c9cd, [x, -0.57, 0.64])
    connector.rotation.copy(forward)
    const opening = mesh('Illustrated controls', new THREE.CylinderGeometry(0.039, 0.039, 0.009, 16), 'rubber', dark, [x, -0.57, 0.683])
    opening.rotation.copy(forward)
  }
  decal(model, [0.8, 0.12], [0.99, 0.80, 0.545], surfaceTexture(192, 32, context => {
    context.fillStyle = '#274050'
    context.font = 'bold 21px sans-serif'
    context.fillText('SIGNAL DISPLAY', 6, 24)
  }))

  const count = 129
  const trace = new THREE.BufferGeometry()
  const points = new THREE.BufferAttribute(new Float32Array(count * 3), 3).setUsage(THREE.DynamicDrawUsage)
  trace.setAttribute('position', points)
  const line = new THREE.Line(trace, new THREE.LineBasicMaterial({ color: 0x6bf2b4, toneMapped: false }))
  line.frustumCulled = false
  model.add(line)
  return { model, update({ values: [amplitude, frequency], time }) {
    for (let i = 0; i < count; i++) {
      const progress = i / (count - 1)
      points.setXYZ(i, -1.35 + 1.84 * progress, 0.045 + 0.51 * scopeTrace(amplitude, frequency, progress * 2, time), 0.644)
    }
    points.needsUpdate = true
  } }
}
