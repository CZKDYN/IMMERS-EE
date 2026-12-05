import * as THREE from 'three'
import { detailKit } from '../modelDetails'
import type { EquipmentScene } from './EquipmentViewer'

const phaseColors = [0x64a5ff, 0x52e0c6, 0xf4ac58]

export function buildTransformer(kind: 'single' | 'three'): EquipmentScene<number[]> {
  const model = new THREE.Group()
  const { box, mesh, repeat } = detailKit(model)
  const single = kind === 'single'
  const positions = single ? [-0.88, 0.88] : [-1.12, 0, 1.12]
  const width = single ? 2.12 : 2.6
  const steel = 0x45515d
  for (const sign of [-1, 1]) {
    const y = sign * 0.84
    box('Core', [width, 0.25, 0.44], 'steel', steel, [0, y, 0])
    repeat('Core', new THREE.BoxGeometry(width + 0.008, 0.253, 0.012), 'steel', 0x77818c,
      Array.from({ length: 11 }, (_, i) => [0, y, (i - 5) * 0.04]))
    for (const z of [-0.29, 0.29]) {
      box('Core', [width + 0.16, 0.15, 0.13], 'paint', 0x506279, [0, y, z])
      repeat('Core', new THREE.CylinderGeometry(0.055, 0.055, 0.052, 6), 'steel', 0xb9bec4,
        positions.map(x => [x, y + 0.095, z]))
    }
  }
  for (const x of [positions[0], positions[positions.length - 1]]) {
    box('Core', [0.51, 0.11, 0.85], 'paint', 0x506279, [x, -0.99, 0])
  }
  positions.forEach((x, index) => {
    box('Core', [0.29, 1.48, 0.44], 'steel', steel, [x, 0, 0])
    repeat('Core', new THREE.BoxGeometry(0.302, 1.44, 0.013), 'steel', 0x77818c,
      Array.from({ length: 11 }, (_, i) => [x, 0, (i - 5) * 0.04]))
    if (single && index === 1) return
    const phase = 'Phase ' + ['A', 'B', 'C'][index]
    for (const [part, center, color] of [
      [single ? 'Primary' : phase, -0.33, 0xbe7245],
      [single ? 'Secondary' : phase, 0.33, 0xe9a166],
    ] as const) {
      const insulator = single && part === 'Secondary' ? 0x945530 : phaseColors[index]
      mesh(part, new THREE.CylinderGeometry(0.37, 0.37, 0.53, 32), 'plastic', 0x685040, [x, center, 0])
      repeat(part, new THREE.TorusGeometry(0.39, 0.025, 6, 32), 'copper', color,
        Array.from({ length: 10 }, (_, turn) => [x, center + (turn - 4.5) * 0.047, 0]),
        new THREE.Euler(Math.PI / 2))
      for (const y of [center - 0.258, center + 0.258]) {
        mesh(part, new THREE.CylinderGeometry(0.458, 0.458, 0.038, 32), 'ceramic', insulator, [x, y, 0])
      }
      box(part, [0.072, 0.39, 0.038], 'plastic', insulator, [x + 0.24, center, 0.344], 0.012)
      const post = mesh(part, new THREE.CylinderGeometry(0.053, 0.064, 0.1, 12), 'steel', 0xc7bd9e, [x + 0.24, center + 0.15, 0.377])
      post.rotation.x = Math.PI / 2
    }
  })

  const markerPositions = single ? [positions[0]] : positions
  const markers = markerPositions.map((x, index) => {
    const marker = new THREE.Group()
    marker.position.set(x, 0, 0.52)
    const material = new THREE.MeshBasicMaterial({ color: phaseColors[index], toneMapped: false })
    const body = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.5, 8), material)
    const tip = new THREE.Mesh(new THREE.ConeGeometry(0.052, 0.13, 10), material)
    body.position.y = 0.25
    tip.position.y = 0.55
    marker.add(body, tip)
    model.add(marker)
    return marker
  })
  return {
    model,
    update(flux) {
      markers.forEach((marker, i) => {
        marker.rotation.z = flux[i] < 0 ? Math.PI : 0
        marker.scale.y = Math.max(0.001, Math.abs(flux[i]))
        marker.visible = Math.abs(flux[i]) > 0.001
      })
    },
  }
}
