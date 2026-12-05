import * as THREE from 'three'

export function fieldArrow(parent:THREE.Group,color:number) {
  const arrow=new THREE.Group()
  arrow.visible=false
  const material=new THREE.MeshBasicMaterial({color})
  const stem=new THREE.Mesh(new THREE.CylinderGeometry(0.024,0.024,0.76,10),material)
  stem.position.y=0.38
  const tip=new THREE.Mesh(new THREE.ConeGeometry(0.071,0.26,12),material)
  tip.position.y=0.86
  arrow.add(stem,tip)
  parent.add(arrow)
  const vertical=new THREE.Vector3(0,1,0)
  return (origin:THREE.Vector3,vector:THREE.Vector3,length:number)=>{
    arrow.visible=length>0.001
    if(!arrow.visible) return
    arrow.position.copy(origin)
    arrow.quaternion.setFromUnitVectors(vertical,vector.clone().normalize())
    arrow.scale.set(1,length,1)
  }
}
