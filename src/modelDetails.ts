import * as THREE from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'

type Size = [number, number, number]
type Finish = 'paint' | 'steel' | 'copper' | 'plastic' | 'rubber' | 'glass' | 'ceramic'

const finishes: Record<Finish, [metalness: number, roughness: number]> = {
  paint: [0.12, 0.38],
  steel: [0.82, 0.32],
  copper: [0.75, 0.29],
  plastic: [0.02, 0.54],
  rubber: [0, 0.85],
  glass: [0.08, 0.19],
  ceramic: [0, 0.28],
}

export function bevelBox(size: Size, radius = 0.04) {
  return new RoundedBoxGeometry(...size, 1, Math.min(radius, ...size.map(dimension => dimension * 0.4)))
}

export function surfaceTexture(width: number, height: number, draw: (context: CanvasRenderingContext2D) => void) {
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  const context = canvas.getContext('2d')
  if (context) draw(context)
  const texture = new THREE.CanvasTexture(canvas)
  texture.colorSpace = THREE.SRGBColorSpace
  return texture
}

export function decal(parent: THREE.Group, size: [number, number], position: Size, texture: THREE.Texture) {
  const panel = new THREE.Mesh(new THREE.PlaneGeometry(...size),
    new THREE.MeshBasicMaterial({ map: texture, transparent: true, alphaTest: 0.1, depthWrite: false }))
  panel.position.set(...position)
  parent.add(panel)
  return panel
}

export function detailKit(model: THREE.Group) {
  // Materials are shared within a labeled part, so they highlight together.
  const surfaces = new Map<string, THREE.MeshStandardMaterial>()
  function surface(part: string, finish: Finish, color: number) {
    const id = [part, finish, color].join('/')
    let material = surfaces.get(id)
    if (!material) {
      const [metalness, roughness] = finishes[finish]
      material = new THREE.MeshStandardMaterial({ color, roughness, metalness })
      surfaces.set(id, material)
    }
    return material
  }
  function mesh(part: string, geometry: THREE.BufferGeometry, finish: Finish, color: number, position: Size = [0, 0, 0], parent = model) {
    const result = new THREE.Mesh(geometry, surface(part, finish, color))
    result.position.set(...position)
    result.userData.part = part
    parent.add(result)
    return result
  }
  function box(part: string, size: Size, finish: Finish, color: number, position?: Size, radius?: number, parent?: THREE.Group) {
    return mesh(part, bevelBox(size, radius), finish, color, position, parent)
  }
  function repeat(part: string, geometry: THREE.BufferGeometry, finish: Finish, color: number, positions: Size[], rotation?: THREE.Euler, parent = model) {
    const group = new THREE.InstancedMesh(geometry, surface(part, finish, color), positions.length)
    const transform = new THREE.Object3D()
    if (rotation) transform.rotation.copy(rotation)
    positions.forEach((position, index) => {
      transform.position.set(...position)
      transform.updateMatrix()
      group.setMatrixAt(index, transform.matrix)
    })
    group.userData.part = part
    parent.add(group)
    return group
  }
  return { mesh, box, repeat }
}

export function disposeMaterials(materials: Set<THREE.Material>) {
  const textures = new Set<THREE.Texture>()
  for (const material of materials) {
    for (const value of Object.values(material)) {
      if (value instanceof THREE.Texture) textures.add(value)
    }
    material.dispose()
  }
  for (const texture of textures) texture.dispose()
}
