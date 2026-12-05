import * as THREE from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { bevelBox, decal, disposeMaterials, surfaceTexture } from './modelDetails'

export type MotorPartId = 'housing' | 'stator' | 'rotor' | 'shaft' | 'fan'

interface MotorView {
  exploded: boolean
  cutaway: boolean
  selected: MotorPartId | null
  phase: number
}

const TAU = Math.PI * 2
const CUT_START = -0.31
const CUT_END = 1.7

function radialPoint(x: number, radius: number, angle: number) {
  return new THREE.Vector3(x, radius * Math.cos(angle), radius * Math.sin(angle))
}

function surface(color: string, metalness = 0.45, roughness = 0.38) {
  return new THREE.MeshStandardMaterial({ color, metalness, roughness, side: THREE.DoubleSide })
}

function mesh(parent: THREE.Group, geometry: THREE.BufferGeometry, material: THREE.Material, position?: THREE.Vector3) {
  const object = new THREE.Mesh(geometry, material)
  if (position) object.position.copy(position)
  parent.add(object)
  return object
}

function block(parent: THREE.Group, material: THREE.Material, size: [number, number, number], position: [number, number, number]) {
  return mesh(parent, bevelBox(size, 0.026), material, new THREE.Vector3(...position))
}

function cylinder(parent: THREE.Group, material: THREE.Material, radius: number, from: number, to: number, segments = 48, endRadius = radius) {
  const object = mesh(parent, new THREE.CylinderGeometry(endRadius, radius, to - from, segments), material)
  object.rotation.z = -Math.PI / 2
  object.position.x = (from + to) / 2
  return object
}

function ringGeometry(from: number, to: number, inner: number, outer: number, start: number, length: number) {
  const bevel = Math.min(0.035, (outer - inner) / 4, (to - from) / 4)
  const corners = [
    [inner, from + bevel], [inner, to - bevel], [inner + bevel, to],
    [outer - bevel, to], [outer, to - bevel], [outer, from + bevel],
    [outer - bevel, from], [inner + bevel, from], [inner, from + bevel],
  ]
  const geometry = new THREE.LatheGeometry(
    corners.map(([radius, x]) => new THREE.Vector2(radius, x)),
    Math.max(8, Math.ceil(72 * length / TAU)),
    start - Math.PI / 2,
    length,
  )
  geometry.rotateZ(-Math.PI / 2)
  return geometry
}

function ring(
  parent: THREE.Group,
  material: THREE.Material,
  from: number,
  to: number,
  inner: number,
  outer: number,
  start = 0,
  length = TAU,
) {
  return mesh(parent, ringGeometry(from, to, inner, outer, start, length), material)
}

function splitRing(
  base: THREE.Group,
  insert: THREE.Group,
  material: THREE.Material,
  sectionMaterial: THREE.Material,
  from: number,
  to: number,
  inner: number,
  outer: number,
) {
  ring(base, material, from, to, inner, outer, CUT_END, TAU - (CUT_END - CUT_START))
  ring(insert, material, from, to, inner, outer, CUT_START, CUT_END - CUT_START)
  for (const angle of [CUT_START, CUT_END]) {
    const cap = block(base, sectionMaterial, [to - from - 0.012, outer - inner - 0.012, 0.014], [
      (to + from) / 2,
      (inner + outer) / 2 * Math.cos(angle),
      (inner + outer) / 2 * Math.sin(angle),
    ])
    cap.rotation.x = angle
  }
}

function tubular(parent: THREE.Group, material: THREE.Material, points: THREE.Vector3[], radius: number, segments = 12) {
  const path = new THREE.CatmullRomCurve3(points)
  return mesh(parent, new THREE.TubeGeometry(path, segments, radius, 6), material)
}

function inCut(angle: number) {
  return angle < CUT_END || angle > TAU + CUT_START
}

function outline(parent: THREE.Group, geometry: THREE.BufferGeometry) {
  const object = new THREE.LineSegments(
    new THREE.EdgesGeometry(geometry, 27),
    new THREE.LineBasicMaterial({ color: 0x5eead4, transparent: true, opacity: 0.7 }),
  )
  parent.add(object)
  object.visible = false
  geometry.dispose()
  return object
}

// These frames are static apart from their part or rotor transforms. Batching
// the small metalwork pieces keeps the viewer responsive on integrated graphics.
function batch(group: THREE.Group) {
  const byMaterial = new Map<string, THREE.Mesh[]>()
  for (const child of group.children) {
    if (child instanceof THREE.Group) batch(child)
    if (!(child instanceof THREE.Mesh) || Array.isArray(child.material)) continue
    const key = child.material.uuid + (child.geometry.index ? ':indexed' : ':unindexed')
    const meshes = byMaterial.get(key) ?? []
    meshes.push(child)
    byMaterial.set(key, meshes)
  }
  for (const meshes of byMaterial.values()) {
    const material = meshes[0].material
    if (meshes.length < 2 || Array.isArray(material)) continue
    const geometries = meshes.map((object) => {
      object.updateMatrix()
      return object.geometry.clone().applyMatrix4(object.matrix)
    })
    const geometry = mergeGeometries(geometries)
    geometries.forEach((part) => part.dispose())
    if (!geometry) continue
    for (const object of meshes) {
      group.remove(object)
      object.geometry.dispose()
    }
    mesh(group, geometry, material)
  }
}

export function createMotor() {
  const model = new THREE.Group()
  const parts = {
    housing: new THREE.Group(),
    stator: new THREE.Group(),
    rotor: new THREE.Group(),
    shaft: new THREE.Group(),
    fan: new THREE.Group(),
  }
  const labels = {
    housing: new THREE.Vector3(-0.54, -0.65, 1.02),
    stator: new THREE.Vector3(0.51, 0.78, 0.57),
    rotor: new THREE.Vector3(0.24, 0.3, 0.59),
    shaft: new THREE.Vector3(2.25, 0.16, 0),
    fan: new THREE.Vector3(-2.05, 0.59, 0.51),
  }
  const partIds = Object.keys(parts) as MotorPartId[]
  for (const id of partIds) {
    parts[id].userData.partId = id
    model.add(parts[id])
  }

  const housing = parts.housing
  const housingInsert = new THREE.Group()
  housing.add(housingInsert)
  const frame = surface('#215483', 0.14, 0.52)
  const fin = surface('#28618e', 0.13, 0.46)
  const finish = surfaceTexture(64, 64, context => {
    const data = context.createImageData(64, 64)
    let noise = 8103
    for (let i = 0; i < data.data.length; i += 4) {
      noise = (Math.imul(1664525, noise) + 1013904223) >>> 0
      const grain = 178 + (noise >>> 27)
      data.data.set([grain, grain, grain, 255], i)
    }
    context.putImageData(data, 0, 0)
  })
  finish.colorSpace = THREE.NoColorSpace
  finish.wrapS = finish.wrapT = THREE.RepeatWrapping
  finish.repeat.set(4, 3)
  frame.roughnessMap = fin.roughnessMap = finish
  const frameDark = surface('#112d49', 0.35, 0.46)
  const frameSection = surface('#a0beda', 0.57, 0.32)
  const hardware = surface('#7c91a1', 0.52, 0.32)
  const engraved = surface('#0b1a25', 0.3, 0.55)

  splitRing(housing, housingInsert, frame, frameSection, -1.13, 1.13, 1.001, 1.155)
  splitRing(housing, housingInsert, fin, frameSection, -1.27, -1.1, 0.99, 1.2)
  splitRing(housing, housingInsert, fin, frameSection, 1.1, 1.26, 0.99, 1.2)

  for (let index = 0; index < 38; index++) {
    const angle = (index + 0.5) * TAU / 38
    const owner = inCut(angle) ? housingInsert : housing
    const rib = mesh(owner, bevelBox([1.99, 0.135, 0.038], 0.013), fin, radialPoint(0, 1.193, angle))
    rib.rotation.x = angle
    for (const x of [-0.79, 0.79]) {
      const ribBrace = mesh(owner, new THREE.BoxGeometry(0.095, 0.147, 0.064), frame, radialPoint(x, 1.192, angle))
      ribBrace.rotation.x = angle
    }
  }

  for (const side of [-1, 1]) {
    const inner = side > 0 ? 1.25 : -1.46
    const outer = side > 0 ? 1.46 : -1.25
    splitRing(housing, housingInsert, frame, frameSection, inner, outer, 0.38, 1.1)
    splitRing(housing, housingInsert, fin, frameSection, inner + 0.035, outer - 0.035, 1.075, 1.183)
    splitRing(housing, housingInsert, frameDark, frameSection, inner - 0.018, outer + 0.012, 0.34, 0.405)
    for (let index = 0; index < 8; index++) {
      const angle = (index + 0.25) * TAU / 8
      const owner = inCut(angle) ? housingInsert : housing
      const boltFrom = side > 0 ? 1.455 : -1.515
      const boltTo = side > 0 ? 1.515 : -1.455
      const seat = cylinder(owner, frameDark, 0.1, boltFrom, boltTo, 14)
      const bolt = cylinder(owner, hardware, 0.065, boltFrom - 0.014, boltTo + 0.014, 6)
      for (const item of [seat, bolt]) {
        const point = radialPoint(0, 1.045, angle)
        item.position.y = point.y
        item.position.z = point.z
      }
      const web = mesh(owner, new THREE.BoxGeometry(0.075, 0.52, 0.085), fin, radialPoint(side * 1.475, 0.67, angle))
      web.rotation.x = angle
    }
  }

  for (const z of [-0.86, 0.86]) {
    block(housing, frame, [1.91, 0.13, 0.39], [0, -1.31, z])
    block(housing, fin, [1.93, 0.043, 0.39], [0, -1.382, z])
    block(housing, frameDark, [1.49, 0.25, 0.23], [0, -1.15, z * 0.93])
    for (const x of [-0.76, 0.76]) {
      const recess = mesh(housing, new THREE.CylinderGeometry(0.066, 0.066, 0.012, 16), engraved)
      recess.position.set(x, -1.239, z)
    }
  }

  block(housing, frameDark, [0.61, 0.19, 0.56], [-0.47, 1.147, -0.45])
  block(housing, frame, [0.79, 0.36, 0.62], [-0.47, 1.38, -0.45])
  block(housing, engraved, [0.815, 0.036, 0.648], [-0.47, 1.578, -0.45])
  block(housing, fin, [0.845, 0.078, 0.675], [-0.47, 1.635, -0.45])
  const plate = surfaceTexture(256, 128, context => {
    context.fillStyle = '#9eabb6'
    context.fillRect(0, 0, 256, 128)
    context.strokeStyle = '#3e505f'
    context.lineWidth = 4
    context.strokeRect(7, 7, 242, 114)
    context.fillStyle = '#172b3b'
    context.font = 'bold 26px sans-serif'
    context.fillText('INDUCTION', 21, 47)
    context.font = '20px sans-serif'
    context.fillText('3-PHASE  •  MODEL', 21, 77)
    context.fillRect(21, 92, 153, 3)
  })
  const nameplate = decal(housing, [0.51, 0.29], [-0.47, 1.679, -0.45], plate)
  nameplate.rotation.x = -Math.PI / 2
  for (const x of [-0.796, -0.146]) {
    for (const z of [-0.7, -0.2]) {
      const bolt = mesh(housing, new THREE.CylinderGeometry(0.035, 0.041, 0.027, 6), hardware)
      bolt.position.set(x, 1.687, z)
    }
  }
  const gland = cylinder(housing, engraved, 0.105, -1.025, -0.849, 10)
  gland.position.y = 1.374
  gland.position.z = -0.46

  const stator = parts.stator
  const statorInsert = new THREE.Group()
  stator.add(statorInsert)
  const laminations = surface('#394651', 0.7, 0.39)
  const laminationLines = surface('#55646f', 0.55, 0.41)
  const brightSection = surface('#a09a90', 0.68, 0.38)
  const winding = surface('#be6233', 0.77, 0.28)
  const windingLight = surface('#e08b50', 0.72, 0.27)
  const slotInsulation = surface('#382d2d', 0.29, 0.54)

  splitRing(stator, statorInsert, laminations, brightSection, -0.99, 0.99, 0.816, 0.998)
  for (let slot = 0; slot < 15; slot++) {
    const x = -0.91 + slot * 0.13
    ring(stator, laminationLines, x, x + 0.012, 0.809, 0.912, CUT_END, TAU - (CUT_END - CUT_START))
    ring(statorInsert, laminationLines, x, x + 0.012, 0.81, 0.912, CUT_START, CUT_END - CUT_START)
  }

  for (let index = 0; index < 24; index++) {
    const angle = (index + 0.55) * TAU / 24
    const owner = inCut(angle) ? statorInsert : stator
    const tooth = mesh(owner, new THREE.BoxGeometry(1.97, 0.08, 0.089), laminations, radialPoint(0, 0.794, angle - 0.116))
    tooth.rotation.x = angle - 0.116
    const slotLiner = mesh(owner, new THREE.BoxGeometry(1.98, 0.034, 0.105), slotInsulation, radialPoint(0, 0.807, angle))
    slotLiner.rotation.x = angle

    for (let turn = 0; turn < 3; turn++) {
      const turnAngle = angle - 0.033 + turn * 0.03
      const radius = 0.793 - turn * 0.019
      const material = turn === 1 ? windingLight : winding
      tubular(owner, material, [
        radialPoint(-1.088, radius + 0.064, turnAngle - 0.065),
        radialPoint(-0.94, radius, turnAngle),
        radialPoint(0, radius, turnAngle),
        radialPoint(0.94, radius, turnAngle),
        radialPoint(1.09, radius + 0.064, turnAngle + 0.065),
      ], 0.018)
      for (const end of [-1, 1]) {
        tubular(owner, material, [
          radialPoint(end * 0.92, radius, turnAngle),
          radialPoint(end * (1.107 + turn * 0.033), radius + 0.063, turnAngle + end * 0.06),
          radialPoint(end * (1.177 + turn * 0.022), radius + 0.093, turnAngle + end * 0.15),
          radialPoint(end * 1.074, radius + 0.099, turnAngle + end * 0.251),
          radialPoint(end * 0.95, radius + 0.078, turnAngle + end * 0.297),
        ], 0.019)
      }
    }
  }

  const rotor = new THREE.Group()
  parts.rotor.add(rotor)
  const rotorSteel = surface('#425760', 0.66, 0.35)
  const rotorLine = surface('#607684', 0.66, 0.4)
  const rotorBars = surface('#aa7752', 0.7, 0.33)
  const rotorEnds = surface('#a8b5b9', 0.66, 0.3)
  cylinder(rotor, rotorSteel, 0.626, -0.978, 0.978)
  for (let layer = 0; layer < 36; layer++) {
    const x = -0.945 + layer * 0.054
    ring(rotor, rotorLine, x, x + 0.009, 0.611, 0.634)
  }
  for (let index = 0; index < 22; index++) {
    const angle = index * TAU / 22
    tubular(rotor, rotorBars, [
      radialPoint(-0.987, 0.631, angle),
      radialPoint(0, 0.639, angle + 0.086),
      radialPoint(0.987, 0.631, angle + 0.172),
    ], 0.021, 8)
  }
  for (const x of [-1.008, 1.008]) {
    ring(rotor, rotorBars, x - 0.05, x + 0.05, 0.49, 0.657)
    ring(rotor, rotorEnds, x - 0.075, x + 0.075, 0.245, 0.512)
  }

  const shaft = parts.shaft
  const shaftSteel = surface('#a5b3bc', 0.69, 0.24)
  const shaftLight = surface('#d2dfe6', 0.59, 0.26)
  const bearingSteel = surface('#657a87', 0.6, 0.32)
  const bearingSeal = surface('#1e2e38', 0.4, 0.47)
  cylinder(shaft, shaftSteel, 0.166, -2.01, 2.32)
  cylinder(shaft, shaftLight, 0.166, 2.32, 2.37, 48, 0.14)
  cylinder(shaft, shaftSteel, 0.204, 1.02, 1.70)
  cylinder(shaft, shaftLight, 0.204, 1.70, 1.75, 48, 0.166)
  block(shaft, bearingSteel, [0.51, 0.033, 0.075], [2.007, 0.166, 0.001])
  block(shaft, shaftLight, [0.485, 0.025, 0.065], [2.003, 0.187, 0.001])
  for (const x of [-1.375, 1.375]) {
    ring(shaft, bearingSteel, x - 0.125, x + 0.125, 0.17, 0.317)
    ring(shaft, bearingSeal, x - 0.132, x + 0.132, 0.202, 0.285)
    ring(shaft, shaftLight, x - 0.142, x + 0.142, 0.289, 0.326)
    ring(shaft, shaftLight, x - 0.142, x + 0.142, 0.166, 0.21)
  }

  const fan = parts.fan
  const fanBlades = new THREE.Group()
  const fanInsert = new THREE.Group()
  fan.add(fanBlades, fanInsert)
  const fanGuard = surface('#204a75', 0.44, 0.48)
  const grille = surface('#3671a7', 0.4, 0.46)
  const fanMetal = surface('#77929d', 0.44, 0.38)
  const fanHub = surface('#293d4a', 0.45, 0.43)
  splitRing(fan, fanInsert, fanGuard, grille, -2.098, -1.47, 1.027, 1.103)
  splitRing(fan, fanInsert, grille, fanGuard, -2.126, -2.047, 0.96, 1.111)
  ring(fanInsert, fanGuard, -2.145, -2.11, 0.25, 0.331)
  for (let index = 0; index < 16; index++) {
    const angle = index * TAU / 16
    const spindle = mesh(fanInsert, new THREE.BoxGeometry(0.045, 0.69, 0.045), grille, radialPoint(-2.119, 0.65, angle))
    spindle.rotation.x = angle
  }
  for (const radius of [0.4, 0.56, 0.72, 0.87]) {
    ring(fanInsert, fanGuard, -2.14, -2.101, radius, radius + 0.026)
  }

  for (const angle of [0.55, 2.12, 3.69, 5.26]) {
    const screw = cylinder(fanInsert, hardware, 0.041, -2.166, -2.127, 6)
    screw.position.copy(radialPoint(screw.position.x, 1.024, angle))
  }

  cylinder(fanBlades, fanHub, 0.306, -2.018, -1.644)
  cylinder(fanBlades, fanMetal, 0.204, -2.064, -1.608)
  for (let index = 0; index < 8; index++) {
    const angle = index * TAU / 8
    const shape = new THREE.Shape()
    shape.moveTo(0.24, -0.11)
    shape.bezierCurveTo(0.49, -0.17, 0.74, -0.055, 0.936, 0.055)
    shape.quadraticCurveTo(1.016, 0.112, 0.893, 0.2)
    shape.quadraticCurveTo(0.627, 0.23, 0.24, 0.102)
    shape.closePath()
    const blade = new THREE.ExtrudeGeometry(shape, {
      depth: 0.13, bevelEnabled: true, bevelSize: 0.014, bevelThickness: 0.013, bevelSegments: 2, steps: 1,
    })
    // Shape X becomes radial Y, shape Y becomes tangential Z, depth becomes X.
    blade.applyMatrix4(new THREE.Matrix4().makeBasis(
      new THREE.Vector3(0, 1, 0),
      new THREE.Vector3(0, 0, 1),
      new THREE.Vector3(1, 0, 0),
    ))
    const object = mesh(fanBlades, blade, fanMetal)
    object.position.x = -1.951
    object.rotation.x = angle
  }

  batch(model)
  const outlines = {
    housing: outline(housing, ringGeometry(-1.27, 1.26, 1.013, 1.258, CUT_END, TAU - CUT_END + CUT_START)),
    stator: outline(stator, ringGeometry(-0.99, 0.99, 0.772, 0.999, CUT_END, TAU - CUT_END + CUT_START)),
    rotor: outline(rotor, ringGeometry(-1.065, 1.065, 0.49, 0.658, 0, TAU)),
    shaft: outline(shaft, ringGeometry(1.75, 2.365, 0.145, 0.17, 0, TAU)),
    fan: outline(fan, ringGeometry(-2.141, -1.47, 1.02, 1.112, CUT_END, TAU - CUT_END + CUT_START)),
  }
  const materials = {} as Record<MotorPartId, Set<THREE.MeshStandardMaterial>>
  for (const id of partIds) {
    materials[id] = new Set()
    parts[id].traverse((object) => {
      if (object instanceof THREE.Mesh && object.material instanceof THREE.MeshStandardMaterial) {
        materials[id].add(object.material)
      }
    })
  }

  // Field direction in a plane perpendicular to the shaft. Its illustrative
  // rotation leads the cage in the motoring example (8% slip).
  const field = new THREE.Group()
  const indicator = new THREE.MeshBasicMaterial({ color: 0x55e0ca })
  const line = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 1.05, 10), indicator)
  line.position.y = 0.525
  const head = new THREE.Mesh(new THREE.ConeGeometry(0.10, 0.23, 12), indicator)
  head.position.y = 1.13
  field.add(line, head)
  field.position.x = 1.38
  model.add(field)

  const explodedPositions: Record<MotorPartId, number> = { housing: 0, stator: -1.63, rotor: 1.52, shaft: 1.95, fan: -2.34 }
  let lastSelected: MotorPartId | null = null
  function updateView({ exploded, cutaway, selected, phase }: MotorView) {
    housingInsert.visible = !cutaway
    statorInsert.visible = !cutaway
    fanInsert.visible = !cutaway
    field.rotation.x = phase / 0.92
    rotor.rotation.x = phase
    fanBlades.rotation.x = phase
    let moving = false
    for (const id of partIds) {
      const target = exploded ? explodedPositions[id] : 0
      const current = parts[id].position.x
      if (Math.abs(target - current) < 0.002) {
        parts[id].position.x = target
      } else {
        parts[id].position.x = THREE.MathUtils.lerp(current, target, 0.13)
        moving = true
      }
    }
    if (selected !== lastSelected) {
      for (const id of partIds) {
        outlines[id].visible = id === selected
        for (const material of materials[id]) {
          material.emissive.setHex(id === selected ? 0x195c62 : 0x000000)
          material.emissiveIntensity = 0.48
        }
      }
      lastSelected = selected
    }
    return moving
  }

  function dispose() {
    const disposedMaterials = new Set<THREE.Material>()
    model.traverse((object) => {
      if (!(object instanceof THREE.Mesh || object instanceof THREE.LineSegments)) return
      object.geometry.dispose()
      const material = object.material as THREE.Material
      if (disposedMaterials.has(material)) return
      disposedMaterials.add(material)
    })
    disposeMaterials(disposedMaterials)
  }

  return { model, parts, rotor, labels, updateView, dispose }
}
