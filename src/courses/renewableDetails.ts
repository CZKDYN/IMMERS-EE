import * as THREE from 'three'
import { detailKit, surfaceTexture } from '../modelDetails'

export function buildPanel(model: THREE.Group) {
  const stack = new THREE.Group()
  stack.rotation.x = Math.PI * 0.15
  stack.position.y = -0.16
  model.add(stack)
  const { box } = detailKit(stack)
  const backing = box('Backing', [2.97, 0.088, 1.82], 'plastic', 0x3c4852, [0, -0.04, 0])
  const junction = box('Backing', [0.43, 0.14, 0.27], 'plastic', 0x212c35, [0, -0.14, -0.47])
  const face = box('Cell array', [2.82, 0.018, 1.68], 'glass', 0xffffff, [0, 0.014, 0], 0.003)
  face.material.map = surfaceTexture(512, 256, context => {
    context.fillStyle = '#212939'
    context.fillRect(0, 0, 512, 256)
    for (let row = 0; row < 6; row++) {
      for (let column = 0; column < 10; column++) {
        const x = 5 + column * 50.5
        const y = 4 + row * 41.6
        context.fillStyle = ['#163a65', '#183960', '#1c416e'][(column * 2 + row) % 3]
        context.beginPath()
        context.moveTo(x + 3, y)
        context.lineTo(x + 45, y)
        context.lineTo(x + 48, y + 3)
        context.lineTo(x + 48, y + 35)
        context.lineTo(x + 45, y + 38)
        context.lineTo(x + 3, y + 38)
        context.lineTo(x, y + 35)
        context.lineTo(x, y + 3)
        context.closePath()
        context.fill()
        context.fillStyle = 'rgba(179,207,236,0.36)'
        for (let finger = 1; finger < 12; finger++) context.fillRect(x + 2, y + finger * 3, 44, 0.64)
        context.fillStyle = '#98aabc'
        for (const bus of [12, 24, 36]) context.fillRect(x + bus, y, 0.8, 39.5)
      }
    }
  })
  face.material.map.anisotropy = 4
  const glass = box('Front layer', [2.85, 0.012, 1.71], 'glass', 0x97c6ef, [0, 0.030, 0], 0.003)
  glass.material.transparent = true
  glass.material.opacity = 0.18
  glass.material.depthWrite = false
  for (const x of [-1.475, 1.475]) box('Frame', [0.08, 0.12, 1.82], 'steel', 0xb5c4d0, [x, 0, 0])
  for (const z of [-0.91, 0.91]) box('Frame', [3.02, 0.12, 0.076], 'steel', 0xb5c4d0, [0, 0, z])
  return (exploded: boolean) => {
    backing.position.y = exploded ? -0.29 : -0.04
    junction.position.y = exploded ? -0.39 : -0.14
    face.position.y = exploded ? 0.13 : 0.014
    glass.position.y = exploded ? 0.35 : 0.03
  }
}

function windBlade() {
  const sections = [
    [0.115, 0.125, 0.073, 25, 0],
    [0.31, 0.215, 0.048, 20, 0.014],
    [0.65, 0.146, 0.031, 12, 0.047],
    [0.94, 0.092, 0.019, 6, 0.08],
    [1.19, 0.047, 0.013, 2, 0.112],
    [1.27, 0.011, 0.006, 1, 0.13],
  ]
  const sides = 12
  const vertices: number[] = []
  const indices: number[] = []
  sections.forEach(([radius, chord, thickness, pitch, sweep], row) => {
    const twist = THREE.MathUtils.degToRad(pitch)
    for (let i = 0; i < sides; i++) {
      const angle = i * 2 * Math.PI / sides
      const across = (Math.cos(angle) - 0.16) * chord / 2
      const deep = Math.sin(angle) * thickness * (0.52 - 0.19 * Math.cos(angle))
      vertices.push(sweep + across * Math.cos(twist) - deep * Math.sin(twist),
        radius, across * Math.sin(twist) + deep * Math.cos(twist))
      if (row === 0) continue
      const a = (row - 1) * sides + i
      const b = (row - 1) * sides + (i + 1) % sides
      indices.push(a, a + sides, b, b, a + sides, b + sides)
    }
  })
  const tip = (sections.length - 1) * sides
  for (let i = 1; i < sides - 1; i++) indices.push(0, i, i + 1, tip, tip + i + 1, tip + i)
  const geometry = new THREE.BufferGeometry()
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(vertices, 3))
  geometry.setIndex(indices)
  geometry.computeVertexNormals()
  return geometry
}

export function buildWindStructure(model: THREE.Group) {
  const { box, mesh, repeat } = detailKit(model)
  const white = 0xe1e7ed
  box('Tower', [0.95, 0.16, 0.95], 'ceramic', 0x8994a0, [0, -1.51, -0.23])
  mesh('Tower', new THREE.CylinderGeometry(0.14, 0.31, 0.17, 28), 'steel', 0xa6afb8, [0, -1.345, -0.23])
  mesh('Tower', new THREE.CylinderGeometry(0.112, 0.214, 1.86, 36), 'paint', white, [0, -0.38, -0.23])
  for (const [height, radius] of [[-0.68, 0.182], [-0.04, 0.147]]) {
    mesh('Tower', new THREE.CylinderGeometry(radius, radius, 0.022, 28), 'paint', 0xaab7c0, [0, height, -0.23])
  }
  box('Tower', [0.11, 0.24, 0.025], 'paint', 0x7b909f, [0, -1.13, -0.038], 0.015)
  mesh('Nacelle', new THREE.CylinderGeometry(0.19, 0.13, 0.16, 26), 'steel', 0xb4bfcb, [0, 0.60, -0.23])
  box('Nacelle', [0.54, 0.42, 1.05], 'paint', white, [0, 0.82, -0.23], 0.14)
  box('Nacelle', [0.49, 0.31, 0.26], 'paint', 0xb8cbd7, [0, 0.815, 0.22], 0.1)
  for (const x of [-0.274, 0.274]) {
    repeat('Nacelle', new THREE.BoxGeometry(0.017, 0.088, 0.03), 'plastic', 0x465c6b,
      Array.from({ length: 6 }, (_, i) => [x, 0.84, -0.54 + i * 0.06]))
  }
  const rotor = new THREE.Group()
  rotor.position.set(0, 0.82, 0.45)
  model.add(rotor)
  const spinner = mesh('Blades', new THREE.SphereGeometry(0.208, 28, 16), 'paint', 0xf2f4f5, [0, 0, 0], rotor)
  spinner.scale.set(0.92, 0.92, 1.36)
  const blade = windBlade()
  for (let i = 0; i < 3; i++) {
    mesh('Blades', blade, 'paint', white, [0, 0, 0], rotor).rotation.z = i * 2 * Math.PI / 3
  }
  return rotor
}
