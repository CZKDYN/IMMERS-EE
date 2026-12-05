import * as THREE from 'three'
import type { EquipmentScene } from './EquipmentViewer'
import { partMesh } from './equipmentGeometry'

const phaseColors = [0x64a5ff, 0x52e0c6, 0xf4ac58]

export function buildTransformer(kind: 'single' | 'three'): EquipmentScene<number[]> {
  const model = new THREE.Group()
  const positions = kind === 'single' ? [-0.94, 0.94] : [-1.3, 0, 1.3]
  for (const y of [-0.86, 0.86]) {
    partMesh(model, 'Core', new THREE.BoxGeometry(kind === 'single' ? 2.15 : 2.9, 0.24, 0.4), 0x7f91a6, 0, y)
  }
  positions.forEach((x, index) => {
    partMesh(model, 'Core', new THREE.BoxGeometry(0.27, 1.7, 0.39), 0x7f91a6, x)
    if (kind === 'single' && index === 1) return
    const phase = 'Phase ' + ['A', 'B', 'C'][index]
    for (let turn = 0; turn < 6; turn++) {
      const primary = partMesh(model, kind === 'single' ? 'Primary' : phase,
        new THREE.TorusGeometry(0.43, 0.042, 8, 28), phaseColors[index], x, -0.47 + turn*0.075)
      const secondary = partMesh(model, kind === 'single' ? 'Secondary' : phase,
        new THREE.TorusGeometry(0.43, 0.042, 8, 28), 0xc98042, x, 0.07 + turn*0.075)
      primary.rotation.x = secondary.rotation.x = Math.PI / 2
    }
  })

  const markerPositions = kind === 'single' ? [positions[0]] : positions
  const markers = markerPositions.map((x, index) => {
    const marker = new THREE.Group()
    marker.position.set(x, 0, 0.59)
    const material = new THREE.MeshBasicMaterial({ color: phaseColors[index] })
    const body = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.6, 10), material)
    const tip = new THREE.Mesh(new THREE.ConeGeometry(0.075, 0.16, 12), material)
    body.position.y = 0.3
    tip.position.y = 0.66
    marker.add(body, tip)
    model.add(marker)
    return marker
  })
  return {
    model,
    update(flux) {
      markers.forEach((marker, i) => {
        marker.rotation.z = flux[i] < 0 ? Math.PI : 0
        marker.scale.y = Math.abs(flux[i])
      })
    },
  }
}
