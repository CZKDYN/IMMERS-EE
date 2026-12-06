import * as THREE from 'three'
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js'

export function configureStudioRenderer(renderer: THREE.WebGLRenderer) {
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, window.matchMedia('(pointer: coarse)').matches ? 1.35 : 1.65))
  renderer.outputColorSpace = THREE.SRGBColorSpace
  renderer.toneMapping = THREE.ACESFilmicToneMapping
  renderer.toneMappingExposure = 1.12
  renderer.shadowMap.enabled = true
  renderer.shadowMap.autoUpdate = false
}

export function lightStudio(renderer: THREE.WebGLRenderer, scene: THREE.Scene, model: THREE.Group) {
  const box = new THREE.Box3().setFromObject(model)
  const center = box.getCenter(new THREE.Vector3())
  const radius = box.getSize(new THREE.Vector3()).length() / 2
  const room = new RoomEnvironment()
  const pmrem = new THREE.PMREMGenerator(renderer)
  const environment = pmrem.fromScene(room, 0.07, 0.1, 100, { size: 128 })
  room.dispose()
  pmrem.dispose()
  scene.environment = environment.texture
  scene.environmentIntensity = 0.78

  const key = new THREE.DirectionalLight(0xffefd9, 2.25)
  key.position.copy(center).addScaledVector(new THREE.Vector3(-1.5, 4.4, 2.1), radius)
  key.target.position.copy(center)
  key.castShadow = true
  key.shadow.mapSize.set(512, 512)
  key.shadow.camera.left = key.shadow.camera.bottom = -radius * 1.8
  key.shadow.camera.right = key.shadow.camera.top = radius * 1.8
  key.shadow.camera.near = radius
  key.shadow.camera.far = radius * 9
  key.shadow.normalBias = 0.014
  key.shadow.bias = -0.00015
  key.shadow.radius = 4
  key.shadow.intensity = 0.56
  const rim = new THREE.DirectionalLight(0x95c4ff, 1.55)
  rim.position.set(2.8, 3.1, -4)
  scene.add(key, key.target, rim, new THREE.HemisphereLight(0xcddfff, 0x525d6d, 0.8))

  model.traverse(object => {
    if (object instanceof THREE.Mesh && object.material instanceof THREE.MeshStandardMaterial) {
      object.castShadow = !object.material.transparent
      object.receiveShadow = !object.material.transparent
    }
  })

  const floor = new THREE.Mesh(new THREE.PlaneGeometry(radius * 10, radius * 9),
    new THREE.ShadowMaterial({ color: 0x00050d, opacity: 0.57, depthWrite: false }))
  floor.rotation.x = -Math.PI / 2
  floor.position.set(center.x, box.min.y - 0.035, center.z)
  floor.receiveShadow = true
  scene.add(floor)
  renderer.shadowMap.needsUpdate = true

  function dispose() {
    key.shadow.dispose()
    environment.dispose()
    floor.geometry.dispose()
    floor.material.dispose()
  }

  return { box, center, radius, key, floor, dispose }
}
