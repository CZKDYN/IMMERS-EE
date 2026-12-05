import * as THREE from 'three'
import { decal, detailKit, surfaceTexture } from '../modelDetails'
import type { EquipmentScene } from './EquipmentViewer'
import type { ActivityProps } from './types'

export function buildBreaker(): EquipmentScene<ActivityProps> {
  const model = new THREE.Group()
  const section = new THREE.Group()
  section.rotation.z = Math.PI / 2
  model.add(section)
  const { box, mesh, repeat } = detailKit(section)
  const caseColor = 0xd3d8da
  const dark = 0x303e48

  box('Housing', [2.84, 1.53, 0.16], 'plastic', caseColor, [0, 0, -0.48], 0.095)
  for (const y of [-0.68, 0.68]) {
    box('Housing', [2.67, 0.14, 0.73], 'plastic', caseColor, [0, y, -0.11], 0.053)
    box('Housing', [2.55, 0.054, 0.06], 'plastic', dark, [0, y * 0.86, 0.25], 0.012)
  }
  for (const x of [-1.20, 1.2]) {
    box('Housing', [0.50, 1.39, 0.71], 'plastic', caseColor, [x, 0, -0.12], 0.072)
    const contact = x < 0 ? 'Fixed contact' : 'Support'
    const recess = mesh(contact, new THREE.CylinderGeometry(0.196, 0.196, 0.018, 24), 'rubber', 0x1d272f, [x, 0.027, 0.245])
    recess.rotation.x = Math.PI / 2
    const screw = mesh(contact, new THREE.CylinderGeometry(0.123, 0.123, 0.029, 20), 'steel', 0xbebfc0, [x, 0.027, 0.262])
    screw.rotation.x = Math.PI / 2
    box(contact, [0.16, 0.024, 0.011], 'plastic', dark, [x, 0.027, 0.28], 0.003)
  }

  box('Fixed contact', [0.78, 0.11, 0.24], 'copper', 0xbe794d, [-0.49, -0.072, 0.023], 0.018)
  box('Fixed contact', [0.14, 0.13, 0.23], 'steel', 0xc7c9c3, [-0.132, -0.065, 0.031], 0.021)
  box('Support', [0.59, 0.6, 0.17], 'steel', 0x7d909d, [0.49, -0.05, -0.31])
  const pin = mesh('Support', new THREE.CylinderGeometry(0.093, 0.093, 0.40, 18), 'steel', 0xabb5ba, [0.64, 0, -0.05])
  pin.rotation.x = Math.PI / 2

  const hinge = new THREE.Group()
  hinge.position.set(0.64, 0, 0.04)
  section.add(hinge)
  box('Moving contact', [0.72, 0.10, 0.22], 'copper', 0xc78b57, [-0.33, 0, 0], 0.02, hinge)
  box('Moving contact', [0.15, 0.12, 0.235], 'steel', 0xd7d8d3, [-0.679, 0, 0], 0.02, hinge)

  box('Arc chamber', [0.52, 0.36, 0.26], 'ceramic', 0x54545a, [-0.33, 0.39, -0.12], 0.03)
  repeat('Arc chamber', new THREE.BoxGeometry(0.025, 0.26, 0.17), 'steel', 0xa0adb5,
    Array.from({ length: 7 }, (_, i) => [-0.54 + i * 0.07, 0.39, 0.05]))
  box('Support', [0.42, 0.35, 0.13], 'plastic', 0x374951, [0.46, 0.43, 0.12], 0.042)
  box('Support', [0.24, 0.22, 0.17], 'plastic', 0x8a4536, [0.46, 0.44, 0.235], 0.045)
  const labelTexture = surfaceTexture(128, 64, context => {
    context.fillStyle = '#2e3f49'
    context.fillRect(0, 0, 128, 64)
    context.fillStyle = '#e0e9e9'
    context.font = 'bold 20px sans-serif'
    context.fillText('CUTAWAY', 10, 29)
    context.font = '14px sans-serif'
    context.fillText('CONTACTS', 10, 48)
  })
  const label = decal(section, [0.43, 0.21], [-1.18, -0.38, 0.238], labelTexture)
  label.rotation.z = -Math.PI / 2

  const dot = new THREE.Mesh(new THREE.SphereGeometry(0.05, 12, 8),
    new THREE.MeshBasicMaterial({ color: 0x53efc9, toneMapped: false }))
  section.add(dot)
  return { model, shadowKey: ({ values: [mode], time }) => mode ? 1 + Math.min(time, 1) : 0, update({ values: [mode], time }) {
    hinge.rotation.z = mode === 1 ? -0.49 - 0.27 * Math.min(time, 1) : 0
    dot.position.set(-1.08 + (mode === 1 ? 0.94 : 2.14) * ((time * 0.8) % 1), -0.064, 0.37)
  } }
}
