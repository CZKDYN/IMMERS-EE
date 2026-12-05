import * as THREE from 'three'
import { partMesh } from './equipmentGeometry'

export function solids() {
  const model = new THREE.Group()
  function box(part: string, color: number, size: [number, number, number], x=0, y=0, z=0) {
    return partMesh(model, part, new THREE.BoxGeometry(...size), color, x,y,z)
  }
  function cylinder(part: string, color: number, radius: number, height: number, x=0,y=0,z=0) {
    return partMesh(model, part, new THREE.CylinderGeometry(radius,radius,height,30), color, x,y,z)
  }
  function glow(color: number, radius: number) {
    const marker = new THREE.Mesh(new THREE.SphereGeometry(radius,14,10), new THREE.MeshBasicMaterial({color}))
    model.add(marker)
    return marker
  }
  return {model,box,cylinder,glow}
}
