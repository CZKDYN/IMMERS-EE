import * as THREE from 'three'

export function partMesh(
  model: THREE.Group, part: string, geometry: THREE.BufferGeometry, color: number,
  x = 0, y = 0, z = 0,
) {
  const mesh = new THREE.Mesh(geometry, new THREE.MeshStandardMaterial({ color, roughness: 0.45 }))
  mesh.position.set(x, y, z)
  mesh.userData.part = part
  model.add(mesh)
  return mesh
}
