import * as THREE from 'three'
import { OrbitControls } from 'three/addons/controls/OrbitControls.js'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { disposeMaterials, surfaceTexture } from '../modelDetails'
import { configureStudioRenderer, lightStudio } from '../studio'
import { createViewerQuality, type ViewerQuality } from '../viewerQuality'
import { installViewerTap, setViewerPageScroll } from '../viewerInput'
import { operationInPose, readTransformerModel, xrayParts, type Inspection, transformerAssetPath, type TransformerManifest, type TransformerPose } from './transformerAsset'
import { createTransformerCallouts } from './transformerCallouts'
import { projectedEquipment } from './viewerFraming'
import { mountInstrumentScreen, type InstrumentScreenMount, type InstrumentScreenReading } from './instrumentScreen'

export type ViewerLighting = 'studio' | 'dark'
export type Playback = 'idle' | 'playing' | 'paused'
export const transformerCameraActions = ['Orbit', 'Zoom in', 'Zoom out', 'Pan left', 'Pan right', 'Reset camera'] as const
type CameraAction = typeof transformerCameraActions[number]

export class TransformerWebGLError extends Error {}

function componentId(object: THREE.Object3D) {
  for (let node: THREE.Object3D | null = object; node; node = node.parent) {
    if (typeof node.userData.component_id === 'string') return node.userData.component_id as string
  }
  return undefined
}

function disposeModel(model: THREE.Group) {
  const materials = new Set<THREE.Material>()
  const geometries = new Set<THREE.BufferGeometry>()
  model.traverse(object => {
    if (!(object instanceof THREE.Mesh)) return
    geometries.add(object.geometry)
    for (const material of Array.isArray(object.material) ? object.material : [object.material]) materials.add(material)
  })
  for (const geometry of geometries) geometry.dispose()
  disposeMaterials(materials)
}

type Options = {
  host: HTMLDivElement
  labels: HTMLDivElement
  manifest: TransformerManifest
  signal: AbortSignal
  progress: (percent: number) => void
  select: (component: string) => void
  playback: (state: Playback) => void
  contextLost: () => void
  base?: string
  canvasLabel?: string
  screenMount?: InstrumentScreenMount
}

export async function createTransformerScene(options: Options) {
  const { host, labels, manifest, signal, progress, select, playback, contextLost, base = transformerAssetPath,
    canvasLabel = 'Interactive three-phase oil-immersed transformer', screenMount } = options
  signal.throwIfAborted()
  const canvas = document.createElement('canvas')
  const context = canvas.getContext('webgl2', { alpha: true, antialias: true, powerPreference: 'low-power' })
  if (!context) throw new TransformerWebGLError('WebGL 2 is unavailable')
  const transfer = new AbortController()
  const cancelTransfer = () => transfer.abort()
  signal.addEventListener('abort', cancelTransfer, { once: true })
  const modelBytes = readTransformerModel(manifest, transfer.signal, progress, base)
    .finally(() => signal.removeEventListener('abort', cancelTransfer))
  let renderer: THREE.WebGLRenderer
  try {
    renderer = new THREE.WebGLRenderer({ canvas, context, alpha: true, antialias: true })
  } catch {
    transfer.abort()
    void modelBytes.catch(() => {})
    context.getExtension('WEBGL_lose_context')?.loseContext()
    throw new TransformerWebGLError('WebGL initialization failed')
  }

  let gltf: Awaited<ReturnType<GLTFLoader['parseAsync']>>
  try {
    const bytes = await modelBytes
    signal.throwIfAborted()
    gltf = await new GLTFLoader().parseAsync(bytes, new URL(base, document.baseURI).href)
  } catch (error) {
    renderer.dispose()
    renderer.forceContextLoss()
    throw error
  }
  const model = gltf.scene
  const nodes = new Map<string, THREE.Object3D>()
  const meshes = new Map<string, THREE.Mesh[]>()
  model.traverse(object => {
    const own = object.userData.component_id
    if (typeof own === 'string') nodes.set(own, object)
    if (object instanceof THREE.Mesh) {
      const id = componentId(object)
      if (!id) return
      const group = meshes.get(id) ?? []
      group.push(object)
      meshes.set(id, group)
    }
  })
  const assemblyClip = THREE.AnimationClip.findByName(gltf.animations, manifest.states.exploded.glb.clip ?? '')
  const tracks = assemblyClip?.tracks.filter(track => track.name.endsWith('.position')) ?? []
  if (signal.aborted || !assemblyClip || !tracks.length ||
      manifest.components.some(part => !nodes.has(part.componentId) || !meshes.has(part.componentId))) {
    disposeModel(model)
    renderer.dispose()
    renderer.forceContextLoss()
    signal.throwIfAborted()
    throw new Error('Transformer model and component metadata do not match')
  }

  canvas.setAttribute('role', 'img')
  canvas.setAttribute('aria-label', canvasLabel)
  canvas.tabIndex = 0
  host.append(canvas)
  const scene = new THREE.Scene()
  scene.add(model)
  configureStudioRenderer(renderer)
  const lighting = lightStudio(renderer, scene, model)
  lighting.key.shadow.intensity = 0.38
  lighting.key.shadow.radius = 6
  lighting.key.position.y += lighting.radius * 1.4
  lighting.floor.material.opacity = 0.25
  const contactTexture = surfaceTexture(128, 128, ctx => {
    const gradient = ctx.createRadialGradient(64, 64, 0, 64, 64, 64)
    gradient.addColorStop(0, '#172b42cc')
    gradient.addColorStop(0.47, '#172b4273')
    gradient.addColorStop(1, '#172b4200')
    ctx.fillStyle = gradient
    ctx.fillRect(0, 0, 128, 128)
  })
  const modelSize = lighting.box.getSize(new THREE.Vector3())
  const contact = new THREE.Mesh(new THREE.PlaneGeometry(modelSize.x * 1.36, modelSize.z * 2.0),
    new THREE.MeshBasicMaterial({ map: contactTexture, opacity: 0.44, transparent: true, depthWrite: false }))
  contact.rotation.x = -Math.PI / 2
  contact.position.copy(lighting.floor.position)
  contact.position.y += 0.008
  scene.add(contact)
  const camera = new THREE.OrthographicCamera(-4, 4, 4, -4, 0.05, 150)
  const controls = new OrbitControls(camera, canvas)
  controls.minZoom = 0.5
  controls.maxZoom = 3.25
  controls.maxPolarAngle = Math.PI * 0.94
  controls.touches.ONE = THREE.TOUCH.ROTATE
  controls.touches.TWO = THREE.TOUCH.DOLLY_PAN
  model.updateMatrixWorld(true)
  const footprint = projectedEquipment(nodes, new Set(manifest.operation?.visibility))
  const overlay = createTransformerCallouts(labels, manifest, nodes, select, footprint, screenMount)
  const screenPart = screenMount && nodes.get(screenMount.part)
  const updateScreen = screenMount && screenPart && mountInstrumentScreen(screenPart, screenMount)
  const selector = screenMount?.selectorPart && nodes.get(screenMount.selectorPart)

  // The asset includes discrete scale tracks for generic glTF players. Here the
  // manifest drives visibility, keeping omitted parts out of rendering and picking.
  const clip = new THREE.AnimationClip(assemblyClip.name, assemblyClip.duration, tracks)
  const mixer = new THREE.AnimationMixer(model)
  const action = mixer.clipAction(clip)
  action.setLoop(THREE.LoopOnce, 1)
  action.clampWhenFinished = true
  action.play()
  action.paused = true
  const duration = Math.min(clip.duration, manifest.states.exploded.glb.sampleTimeSeconds)
  const sourceOperation = manifest.operation && THREE.AnimationClip.findByName(gltf.animations, manifest.operation.clip)
  const operator = sourceOperation ? mixer.clipAction(new THREE.AnimationClip(sourceOperation.name, sourceOperation.duration,
    sourceOperation.tracks.filter(track => /\.(position|quaternion|scale)$/.test(track.name)))) : null

  let pose: TransformerPose = 'assembled'
  let selected = 'main_tank'
  let inspection: Inspection = 'normal'
  const enclosure = new Set(xrayParts(manifest))
  let labelVisibility: 'all' | 'selected' | 'off' = 'all'
  let playable = false
  let operating = false
  let operatingVisible = false
  let operatingTime = 0
  let teachingIds: readonly string[] | undefined
  let time = 0
  let goal = 0
  let previousFrame = 0
  let lastShadow = 0
  let shadowDirty = true
  let atHome = true
  let onscreen = true
  let disposed = false
  let frame = 0
  let width = 0
  let height = 0
  let pixelRatio = 0
  let viewSpan = manifest.states.assembled.cameraHint.verticalSpan
  let framingDirty = true
  let visibleMeshes: THREE.Mesh[] = []
  const quality = createViewerQuality(host.clientWidth)
  const cameraPosition = new THREE.Vector3()
  const cameraTarget = new THREE.Vector3()
  const nextPosition = new THREE.Vector3()
  const nextTarget = new THREE.Vector3()
  const worldUp = new THREE.Vector3(0, 1, 0)
  const shaftAxis = new THREE.Vector3(1, 0, 0)

  function fitProjection(correction = 1) {
    const aspect = width / height || 1
    const span = viewSpan * Math.max(1, 1.17 / aspect) * correction
    camera.top = span * 0.5
    camera.bottom = -camera.top
    camera.right = camera.top * aspect
    camera.left = -camera.right
    camera.updateProjectionMatrix()
  }

  function frameCamera() {
    const first = manifest.states[pose === 'cutaway' ? 'cutaway' : 'assembled'].cameraHint
    const last = manifest.states.exploded.cameraHint
    const blend = pose === 'cutaway' ? 0 : THREE.MathUtils.smoothstep(time / duration, 0.07, 0.86)
    viewSpan = THREE.MathUtils.lerp(first.verticalSpan, last.verticalSpan, blend)
    cameraPosition.fromArray(first.position).lerp(nextPosition.fromArray(last.position), blend)
    cameraTarget.fromArray(first.target).lerp(nextTarget.fromArray(last.target), blend)
    camera.position.copy(cameraPosition)
    controls.target.copy(cameraTarget)
    camera.zoom = 1
    fitProjection()
    camera.lookAt(controls.target)
    framingDirty = true
  }

  function invalidate() {
    if (!frame && !disposed && onscreen && !document.hidden) frame = requestAnimationFrame(draw)
  }

  function setPlaying(state: Playback) {
    if (playable && state !== 'playing') shadowDirty = true
    playable = state === 'playing'
    previousFrame = 0
    playback(state)
    invalidate()
  }

  function sample() {
    action.time = time
    mixer.update(0)
    if (atHome) frameCamera()
  }

  function sizeRenderer() {
    const w = host.clientWidth
    const h = host.clientHeight
    if (!w || !h) return false
    const profile = quality.profile()
    const density = Math.min(window.devicePixelRatio, playable || operating ? profile.movingDensity : profile.density)
    if (w !== width || h !== height || density !== pixelRatio) {
      const resized = w !== width || h !== height
      width = w
      height = h
      pixelRatio = density
      renderer.setDrawingBufferSize(w, h, density)
      if (resized) {
        fitProjection()
        framingDirty = true
      }
    }
    return true
  }

  function draw(now: number) {
    frame = 0
    if (!sizeRenderer()) return
    const elapsed = previousFrame ? (now - previousFrame) / 1000 : 0
    if (playable || operating) previousFrame = now
    if (playable) {
      const remaining = goal - time
      time = Math.abs(remaining) <= elapsed ? goal : time + Math.sign(remaining) * elapsed
      sample()
      if (time === goal) {
        shadowDirty = true
        setPlaying('idle')
      }
    }
    if (operating && operator && sourceOperation) {
      operatingTime = (operatingTime + elapsed) % sourceOperation.duration
      operator.time = operatingTime
      mixer.update(0)
    }
    const profile = quality.profile()
    if (lighting.key.shadow.mapSize.x !== profile.shadowSize) {
      lighting.key.shadow.mapSize.setScalar(profile.shadowSize)
      lighting.key.shadow.map?.dispose()
      lighting.key.shadow.map = null
      shadowDirty = true
    }
    if (shadowDirty || ((playable || operating) && now - lastShadow > profile.shadowInterval)) {
      renderer.shadowMap.needsUpdate = true
      lastShadow = now
      shadowDirty = false
    }
    if (atHome && !playable && framingDirty) {
      model.updateMatrixWorld(true)
      camera.updateMatrixWorld()
      const rect = footprint(camera, 2, 2)
      if (rect) {
        const extent = Math.max(1 - rect.left, rect.right - 1, 1 - rect.top, rect.bottom - 1)
        // Allow extra space around tall, narrow screens for the component callouts.
        const fill = host.clientWidth < 580 ? .84 : .88
        fitProjection(THREE.MathUtils.clamp(extent / fill, .88, 1.45))
      }
      framingDirty = false
    }
    const started = performance.now()
    renderer.render(scene, camera)
    if (quality.record(performance.now() - started)) invalidate()
    overlay.draw(camera, pose, selected, inspection === 'isolated' && labelVisibility !== 'off' ? 'selected' : labelVisibility)
    if (playable || operating) invalidate()
  }

  function applyVisibility(next: TransformerPose) {
    const visible = new Set(manifest.states[next].visibleComponentIds)
    const operation = manifest.operation
    if (operatingVisible && operationInPose(operation, next)) {
      for (const id of teachingIds ?? operation.visibility) visible.add(id)
    }
    visibleMeshes = []
    for (const part of manifest.components) {
      const node = nodes.get(part.componentId)!
      node.visible = visible.has(part.componentId) && (inspection !== 'isolated' || part.componentId === selected)
      node.scale.setScalar(1)
      if (node.visible && !(inspection === 'xray' && enclosure.has(part.componentId))) visibleMeshes.push(...meshes.get(part.componentId)!)
      if (next === 'cutaway') node.position.fromArray(part.translations.cutaway)
    }
    shadowDirty = true
  }

  function setPose(next: TransformerPose, animate: boolean) {
    if (pose === next) return
    if (pose === 'cutaway') time = 0
    pose = next
    atHome = true
    goal = next === 'exploded' ? duration : 0
    if (next === 'cutaway') {
      action.stop()
      time = 0
      applyVisibility(next)
      frameCamera()
      setPlaying('idle')
      return
    }
    applyVisibility(next)
    action.play()
    action.paused = true
    if (!animate) time = goal
    sample()
    setPlaying(time === goal ? 'idle' : 'playing')
  }

  function setOperating(state: 'off' | 'playing' | 'paused') {
    if (!operator) return
    operating = state === 'playing'
    teachingIds = undefined
    operatingVisible = state !== 'off'
    previousFrame = 0
    if (operatingVisible) {
      operator.play()
      operator.paused = true
    } else {
      operatingTime = 0
      operator.stop()
    }
    applyVisibility(pose)
    invalidate()
  }

  function sampleOperation(seconds: number, visible: readonly string[], rotationsX?: Readonly<Record<string, number>>) {
    if (!operator || !sourceOperation) return
    const maskChanged = !operatingVisible || visible.length !== teachingIds?.length ||
      visible.some((id, i) => id !== teachingIds?.[i])
    operatingVisible = true
    teachingIds = visible
    if (maskChanged) applyVisibility(pose)
    operator.play()
    operator.paused = true
    operator.time = THREE.MathUtils.euclideanModulo(seconds, sourceOperation.duration)
    mixer.update(0)
    if (rotationsX) {
      for (const [id, radians] of Object.entries(rotationsX)) {
        nodes.get(id)?.quaternion.setFromAxisAngle(shaftAxis, radians)
      }
    }
    invalidate()
  }

  const originalMaterials = new Map<THREE.Mesh, THREE.Material | THREE.Material[]>()
  const highlightMaterials = new Map<THREE.Material, THREE.Material>()
  const transparentMaterials = new Map<THREE.Material, THREE.Material>()
  function clearHighlight() {
    for (const [mesh, material] of originalMaterials) mesh.material = material
    originalMaterials.clear()
    // Highlight clones reference the original textures.
    for (const material of highlightMaterials.values()) material.dispose()
    highlightMaterials.clear()
    for (const material of transparentMaterials.values()) material.dispose()
    transparentMaterials.clear()
  }
  function highlight(material: THREE.Material) {
    const cached = highlightMaterials.get(material)
    if (cached) return cached
    const copy = material.clone()
    if (copy instanceof THREE.MeshStandardMaterial) {
      copy.emissive.setHex(0x187b71)
      copy.emissiveIntensity = 0.38
      copy.color.lerp(new THREE.Color(0x52e0c6), 0.12)
    }
    highlightMaterials.set(material, copy)
    return copy
  }
  function translucent(material: THREE.Material) {
    const existing = transparentMaterials.get(material)
    if (existing) return existing
    const copy = material.clone()
    copy.transparent = true
    copy.opacity = 0.17
    copy.depthWrite = false
    transparentMaterials.set(material, copy)
    return copy
  }

  function applyInspection() {
    clearHighlight()
    for (const [id, group] of meshes) {
      const ghost = inspection === 'xray' && enclosure.has(id)
      if (id !== selected && !ghost) continue
      const appearance = (material: THREE.Material) => {
        const base = ghost ? translucent(material) : material
        return id === selected ? highlight(base) : base
      }
      for (const mesh of group) {
        originalMaterials.set(mesh, mesh.material)
        mesh.material = Array.isArray(mesh.material) ? mesh.material.map(appearance) : appearance(mesh.material)
      }
    }
    applyVisibility(pose)
    invalidate()
  }

  function setSelected(next: string) {
    if (selected === next && originalMaterials.size) return
    selected = next
    applyInspection()
  }

  function setInspection(next: Inspection) {
    if (inspection === next) return
    inspection = next
    applyInspection()
  }

  const leaveHome = () => { atHome = false }
  controls.addEventListener('change', invalidate)
  controls.addEventListener('start', leaveHome)
  function focusPart(id: string) {
    const node = nodes.get(id)
    if (!node || !node.visible) return
    const box = new THREE.Box3().setFromObject(node)
    if (box.isEmpty()) return
    const center = box.getCenter(new THREE.Vector3())
    const diameter = box.getSize(new THREE.Vector3()).length()
    leaveHome()
    camera.position.add(center.clone().sub(controls.target))
    controls.target.copy(center)
    camera.zoom = THREE.MathUtils.clamp(0.76 * Math.min(camera.right - camera.left, camera.top - camera.bottom) /
      Math.max(0.001, diameter), controls.minZoom, controls.maxZoom)
    camera.updateProjectionMatrix()
    controls.update()
    invalidate()
  }

  function moveCamera(command: CameraAction) {
    if (command === 'Reset camera') {
      atHome = true
      frameCamera()
    } else {
      leaveHome()
      if (command === 'Orbit') {
        camera.position.sub(controls.target).applyAxisAngle(worldUp, 0.25).add(controls.target)
      } else if (command === 'Zoom in' || command === 'Zoom out') {
        camera.zoom = THREE.MathUtils.clamp(camera.zoom * (command === 'Zoom in' ? 1.22 : 1 / 1.22), controls.minZoom, controls.maxZoom)
        camera.updateProjectionMatrix()
      } else {
        const shift = new THREE.Vector3().setFromMatrixColumn(camera.matrixWorld, 0)
          .multiplyScalar(viewSpan * (command === 'Pan right' ? 0.085 : -0.085) / camera.zoom)
        controls.target.add(shift)
        camera.position.add(shift)
      }
    }
    controls.update()
    invalidate()
  }

  const ray = new THREE.Raycaster()
  const pointer = new THREE.Vector2()
  function pick(event: PointerEvent) {
    const rect = canvas.getBoundingClientRect()
    pointer.set(2 * (event.clientX - rect.left) / rect.width - 1, 1 - 2 * (event.clientY - rect.top) / rect.height)
    ray.setFromCamera(pointer, camera)
    const nearest = ray.intersectObjects(visibleMeshes, false)[0]
    const id = nearest && componentId(nearest.object)
    if (id) select(id)
  }

  function keyboardOrbit(event: KeyboardEvent) {
    if (event.key !== 'ArrowRight' && event.key !== 'ArrowLeft') return
    event.preventDefault()
    leaveHome()
    camera.position.sub(controls.target).applyAxisAngle(worldUp, event.key === 'ArrowRight' ? 0.18 : -0.18).add(controls.target)
    controls.update()
    invalidate()
  }
  const resize = new ResizeObserver(invalidate)
  resize.observe(host)
  const intersection = new IntersectionObserver(entries => {
    // Rapid scrolling can queue both exit and re-entry for this single host.
    onscreen = entries[entries.length - 1].isIntersecting
    previousFrame = 0
    if (!onscreen) { cancelAnimationFrame(frame); frame = 0 }
    else invalidate()
  })
  intersection.observe(host)
  function visibility() {
    previousFrame = 0
    if (document.hidden) { cancelAnimationFrame(frame); frame = 0 }
    else invalidate()
  }

  function lost(event: Event) {
    event.preventDefault()
    dispose()
    contextLost()
  }
  document.addEventListener('visibilitychange', visibility)
  const removeTap = installViewerTap(canvas, pick, () => moveCamera('Reset camera'))
  canvas.addEventListener('keydown', keyboardOrbit)
  canvas.addEventListener('webglcontextlost', lost)
  applyVisibility(pose)
  sample()
  invalidate()

  function dispose() {
    if (disposed) return
    disposed = true
    cancelAnimationFrame(frame)
    resize.disconnect()
    intersection.disconnect()
    document.removeEventListener('visibilitychange', visibility)
    removeTap()
    canvas.removeEventListener('keydown', keyboardOrbit)
    canvas.removeEventListener('webglcontextlost', lost)
    controls.dispose()
    mixer.stopAllAction()
    mixer.uncacheRoot(model)
    overlay.dispose()
    clearHighlight()
    disposeModel(model)
    lighting.dispose()
    contactTexture.dispose()
    contact.geometry.dispose()
    contact.material.dispose()
    renderer.dispose()
    renderer.forceContextLoss()
    canvas.remove()
  }

  return {
    dispose, moveCamera, focusPart, setPose, setSelected, setInspection, setOperating, sampleOperation,
    setQuality(value: ViewerQuality) {
      if (disposed || !quality.set(value)) return
      sizeRenderer()
      invalidate()
    },
    setPageScroll(scroll: boolean) { setViewerPageScroll(canvas, controls, scroll) },
    setScreen(reading: InstrumentScreenReading) {
      if (selector && reading.selectorAngle !== undefined && selector.rotation.z !== reading.selectorAngle) {
        selector.rotation.z = reading.selectorAngle
        shadowDirty = true
      }
      if (updateScreen && updateScreen(reading)) invalidate()
    },
    setLabels(show: 'all' | 'selected' | 'off') { labelVisibility = show; invalidate() },
    setLighting(preset: ViewerLighting) {
      renderer.toneMappingExposure = preset === 'studio' ? 1.12 : 0.95
      scene.environmentIntensity = preset === 'studio' ? 0.78 : 0.58
      invalidate()
    },
    pause() { if (playable) setPlaying('paused') },
    resume() { if (time !== goal) setPlaying('playing') },
    replay() {
      if (pose !== 'exploded') return
      time = 0
      atHome = true
      sample()
      setPlaying('playing')
    },
  }
}

export type TransformerScene = Awaited<ReturnType<typeof createTransformerScene>>
