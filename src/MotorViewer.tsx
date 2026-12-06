import { useEffect, useRef, useState } from 'react'
import {
  Box, Crosshair, Expand, Grid3X3, Hand, Layers3, LoaderCircle, Minus, Mouse, Pause, Play,
  Plus, RotateCcw, ScanLine, Tags, TriangleAlert,
} from 'lucide-react'
import * as THREE from 'three'
import { OrbitControls } from 'three/addons/controls/OrbitControls.js'
import { configureStudioRenderer, lightStudio } from './studio'
import { createMotor, type MotorPartId } from './motorModel'
import './motorViewer.css'

type ViewState = {
  selected: MotorPartId
  cutaway: boolean
  exploded: boolean
  labels: boolean
  playing: boolean
  pan: boolean
  grid: boolean
}

type MotorViewerProps = {
  selected: MotorPartId
  onSelect: (part: MotorPartId) => void
}

const partNames: Record<MotorPartId, string> = {
  housing: 'Housing',
  stator: 'Stator',
  rotor: 'Rotor',
  shaft: 'Shaft',
  fan: 'Cooling fan',
}
const partIds = Object.keys(partNames) as MotorPartId[]
const homeDirection = new THREE.Vector3(3.30, 2.65, 6.2).normalize()

function MotorFallbackDiagram() {
  return (
    <svg
      className="motor-fallback-diagram"
      width="420"
      height="220"
      viewBox="0 0 420 220"
      role="img"
      aria-label="Side cutaway of the motor. The housing encloses the stator. The stationary stator surrounds the rotor. The cooling fan is at the rear of the shaft, and the shaft extends to the right to drive the load."
    >
      <rect x="78" y="49" width="250" height="119" rx="12" fill="#162b4d" stroke="#6ca8ff" strokeWidth="2" />
      <path d="M123 76h166v17H123zm0 47h166v17H123z" fill="#9c5129" stroke="#edb678" strokeWidth="2" />
      <rect x="132" y="98" width="143" height="20" rx="3" fill="#496683" stroke="#a4c9e8" strokeWidth="2" />
      <path d="M101 108h275" stroke="#e9f1fa" strokeWidth="5" />
      <path d="M103 109Q89 95 93 77q15 10 13 30m-3 2q15 16 9 31-14-10-12-30" fill="#6ca8ff" stroke="#99c8ff" strokeWidth="2" />
      <g fill="none" stroke="#7b9ebe" strokeWidth="1.3">
        <path d="M185 50V30h-19m87 45V31h18M96 126l-39 67h-9m157-75v65m147-73v52h12" />
      </g>
      <g fill="#dce9fa" fontFamily="inherit" fontSize="14">
        <text x="109" y="34">Housing</text>
        <text x="276" y="35">Stator</text>
        <text x="9" y="211">Cooling fan</text>
        <text x="186" y="202">Rotor</text>
        <text x="365" y="167">Shaft</text>
      </g>
    </svg>
  )
}

export default function MotorViewer({ selected, onSelect }: MotorViewerProps) {
  const [cutaway, setCutaway] = useState(true)
  const [exploded, setExploded] = useState(false)
  const [labels, setLabels] = useState(true)
  const [playing, setPlaying] = useState(false)
  const [pan, setPan] = useState(false)
  const [grid, setGrid] = useState(true)
  const [status, setStatus] = useState<'loading' | 'ready' | 'unavailable'>('loading')
  const ready = status === 'ready'
  const [fullscreen, setFullscreen] = useState(false)
  const [message, setMessage] = useState('')
  const viewerRef = useRef<HTMLDivElement>(null)
  const sceneRef = useRef<HTMLDivElement>(null)
  const labelRefs = useRef<Partial<Record<MotorPartId, HTMLButtonElement | null>>>({})
  const selectRef = useRef(onSelect)
  const viewRef = useRef<ViewState>({ selected, cutaway, exploded, labels, playing, pan, grid })
  const wake = useRef<(() => void) | null>(null)
  const actionRef = useRef<{ reset: () => void; rewind: () => void; zoom: (factor: number) => void } | null>(null)

  useEffect(() => {
    selectRef.current = onSelect
    viewRef.current = { selected, cutaway, exploded, labels, playing, pan, grid }
    wake.current?.()
  }, [onSelect, selected, cutaway, exploded, labels, playing, pan, grid, ready])

  useEffect(() => {
    const container = sceneRef.current
    if (!container) return

    let renderer: THREE.WebGLRenderer
    try {
      const canvas = document.createElement('canvas')
      const attributes = { alpha: true, antialias: true, powerPreference: 'low-power' } as const
      const context = canvas.getContext('webgl2', attributes)
      if (!(context instanceof WebGL2RenderingContext)) throw new Error('WebGL 2 is unavailable')
      renderer = new THREE.WebGLRenderer({ canvas, context, ...attributes })
    } catch {
      const fallbackFrame = requestAnimationFrame(() => setStatus('unavailable'))
      return () => cancelAnimationFrame(fallbackFrame)
    }

    configureStudioRenderer(renderer)
    renderer.domElement.tabIndex = 0
    renderer.domElement.setAttribute('role', 'img')
    renderer.domElement.setAttribute('aria-label', 'Interactive 3D induction motor. Use arrow keys to rotate.')
    container.prepend(renderer.domElement)

    const scene = new THREE.Scene()
    const grid = new THREE.GridHelper(30, 60, 0x385674, 0x243e59)
    grid.position.y = -1.438
    grid.material.transparent = true
    grid.material.opacity = 0.31
    scene.add(grid)
    scene.fog = new THREE.Fog(0x0a1524, 9, 22)

    const motor = createMotor()
    scene.add(motor.model)
    const studio = lightStudio(renderer, scene, motor.model)

    const camera = new THREE.PerspectiveCamera(37, 1, 0.05, 75)
    const controls = new OrbitControls(camera, renderer.domElement)
    controls.enableDamping = true
    controls.dampingFactor = 0.10
    controls.minDistance = 3
    controls.maxDistance = 22
    controls.maxPolarAngle = Math.PI * 0.87
    controls.zoomSpeed = 0.9

    let needsRender = true
    let frame = 0
    let failed = false
    function invalidate() {
      needsRender = true
      if (!frame && !failed) frame = requestAnimationFrame(animate)
    }
    wake.current = invalidate
    controls.addEventListener('change', invalidate)
    const offset = new THREE.Vector3()
    const orbit = new THREE.Spherical()
    const homeDistance = () => {
      const distance = viewRef.current.exploded ? 12.7 : 8.85
      return distance * Math.max(1, 1.22 / camera.aspect)
    }
    function reset() {
      // Consume pending orbit damping before restoring the home pose.
      const damping = controls.enableDamping
      controls.enableDamping = false
      controls.update()
      controls.target.set(0, 0.02, 0)
      camera.position.copy(homeDirection).multiplyScalar(homeDistance()).add(controls.target)
      controls.update()
      controls.enableDamping = damping
      invalidate()
    }
    function zoom(factor: number) {
      offset.copy(camera.position).sub(controls.target)
      offset.setLength(THREE.MathUtils.clamp(offset.length() * factor, controls.minDistance, controls.maxDistance))
      camera.position.copy(controls.target).add(offset)
      controls.update()
    }
    function keyboardRotate(event: KeyboardEvent) {
      orbit.setFromVector3(offset.copy(camera.position).sub(controls.target))
      const increment = Math.PI / 18
      switch (event.key) {
        case 'ArrowLeft': orbit.theta -= increment; break
        case 'ArrowRight': orbit.theta += increment; break
        case 'ArrowUp': orbit.phi -= increment; break
        case 'ArrowDown': orbit.phi += increment; break
        default: return
      }
      event.preventDefault()
      orbit.phi = THREE.MathUtils.clamp(orbit.phi, 0.02, controls.maxPolarAngle)
      camera.position.copy(offset.setFromSpherical(orbit)).add(controls.target)
      controls.update()
    }
    actionRef.current = { reset, zoom, rewind: () => { phase = 0; invalidate() } }

    let viewportWidth = 0
    let viewportHeight = 0
    const observer = new ResizeObserver(() => {
      const width = container.clientWidth
      const height = container.clientHeight
      if (!width || !height) return
      const firstSize = viewportWidth === 0
      viewportWidth = width
      viewportHeight = height
      camera.aspect = width / height
      camera.updateProjectionMatrix()
      renderer.setSize(width, height, false)
      invalidate()
      if (firstSize) reset()
    })
    observer.observe(container)
    reset()

    const pointer = new THREE.Vector2()
    const raycaster = new THREE.Raycaster()
    let pressed: { x: number; y: number } | null = null
    function pointerDown(event: PointerEvent) {
      if (event.isPrimary && event.button === 0) pressed = { x: event.clientX, y: event.clientY }
    }
    function pointerUp(event: PointerEvent) {
      if (!pressed || !event.isPrimary || event.button !== 0) return
      const distance = Math.hypot(event.clientX - pressed.x, event.clientY - pressed.y)
      pressed = null
      if (distance > 5) return
      const { left, top, width, height } = renderer.domElement.getBoundingClientRect()
      pointer.set((event.clientX - left) / width * 2 - 1, -(event.clientY - top) / height * 2 + 1)
      raycaster.setFromCamera(pointer, camera)
      const hits = raycaster.intersectObject(motor.model, true)
      for (const hit of hits) {
        let target: THREE.Object3D | null = hit.object
        let id: MotorPartId | undefined
        let visible = true
        while (target && target !== motor.model) {
          if (!target.visible) visible = false
          if (target.userData.partId) id = target.userData.partId as MotorPartId
          target = target.parent
        }
        if (visible && id) {
          selectRef.current(id)
          return
        }
      }
    }
    renderer.domElement.addEventListener('pointerdown', pointerDown)
    renderer.domElement.addEventListener('pointerup', pointerUp)
    renderer.domElement.addEventListener('keydown', keyboardRotate)

    let lastTime = 0
    let phase = 0
    let previousView: ViewState | null = null
    let modelMoving = false
    function showFallback() {
      failed = true
      cancelAnimationFrame(frame)
      renderer.domElement.style.visibility = 'hidden'
      renderer.domElement.tabIndex = -1
      renderer.domElement.setAttribute('aria-hidden', 'true')
      setStatus('unavailable')
    }
    renderer.domElement.addEventListener('webglcontextlost', showFallback)
    const projected = new THREE.Vector3()
    function animate(time: number) {
      frame = 0
      const view = viewRef.current
      if (view.playing && lastTime) phase += Math.min((time - lastTime) / 1000, 0.05) * 2.3
      lastTime = view.playing ? time : 0

      if (view.exploded && !previousView?.exploded) {
        const distance = camera.position.distanceTo(controls.target)
        if (distance < homeDistance()) zoom(homeDistance() / distance)
      }
      controls.mouseButtons.LEFT = view.pan ? THREE.MOUSE.PAN : THREE.MOUSE.ROTATE
      controls.touches.ONE = view.pan ? THREE.TOUCH.PAN : THREE.TOUCH.ROTATE
      controls.update()
      if (!needsRender && !modelMoving && !view.playing && view === previousView) return

      needsRender = false
      const firstFrame = previousView === null
      const cutChanged = previousView?.cutaway !== view.cutaway || previousView?.exploded !== view.exploded
      previousView = view
      modelMoving = motor.updateView({ ...view, phase })
      grid.visible = view.grid
      if (firstFrame || modelMoving || cutChanged) renderer.shadowMap.needsUpdate = true
      renderer.render(scene, camera)
      if (modelMoving || view.playing) invalidate()
      if (firstFrame) {
        setStatus('ready')
      }

      if (!view.labels) return
      const placedLabels: { x: number; y: number; halfWidth: number; halfHeight: number }[] = []
      for (const id of [view.selected, ...partIds.filter((part) => part !== view.selected)]) {
        const button = labelRefs.current[id]
        if (!button) continue
        projected.copy(motor.labels[id])
        motor.parts[id].localToWorld(projected)
        projected.project(camera)
        const x = (projected.x + 1) * viewportWidth / 2
        const y = (1 - projected.y) * viewportHeight / 2
        const halfWidth = button.offsetWidth / 2
        const halfHeight = button.offsetHeight / 2
        const overlaps = placedLabels.some((label) => (
          Math.abs(x - label.x) < halfWidth + label.halfWidth + 2 &&
          Math.abs(y - label.y) < halfHeight + label.halfHeight + 2
        ))
        const outside = x < halfWidth || x > viewportWidth - halfWidth
          || y - halfHeight < 33 || y + halfHeight > viewportHeight - 22
        const hitsControls = x + halfWidth > viewportWidth - 49 && y - halfHeight < 237
        const hidden = outside || overlaps || hitsControls || projected.z > 1
          || (!view.cutaway && !view.exploded && (id === 'stator' || id === 'rotor'))
        button.style.visibility = hidden ? 'hidden' : 'visible'
        if (hidden) continue
        placedLabels.push({ x, y, halfWidth, halfHeight })
        button.style.left = `${x}px`
        button.style.top = `${y}px`
      }
    }
    invalidate()

    return () => {
      cancelAnimationFrame(frame)
      observer.disconnect()
      renderer.domElement.removeEventListener('pointerdown', pointerDown)
      renderer.domElement.removeEventListener('pointerup', pointerUp)
      renderer.domElement.removeEventListener('keydown', keyboardRotate)
      renderer.domElement.removeEventListener('webglcontextlost', showFallback)
      controls.removeEventListener('change', invalidate)
      controls.dispose()
      motor.dispose()
      grid.geometry.dispose()
      grid.material.dispose()
      studio.dispose()
      renderer.dispose()
      renderer.domElement.remove()
      actionRef.current = null
      wake.current = null
    }
  }, [])

  useEffect(() => {
    function syncFullscreen() {
      setFullscreen(document.fullscreenElement === viewerRef.current)
    }
    document.addEventListener('fullscreenchange', syncFullscreen)
    return () => document.removeEventListener('fullscreenchange', syncFullscreen)
  }, [])

  async function toggleFullscreen() {
    try {
      if (document.fullscreenElement === viewerRef.current) await document.exitFullscreen()
      else if (viewerRef.current?.requestFullscreen) await viewerRef.current.requestFullscreen()
      else setMessage('Fullscreen is unavailable in this browser.')
    } catch {
      setMessage('Fullscreen is unavailable in this browser.')
    }
  }

  return (
    <div className="motor-viewer" ref={viewerRef}>
      <div className="motor-viewport" ref={sceneRef} data-grid={grid}>
        <div className="motor-viewer-heading">
          <span><Box size={15} /> MODEL VIEWER</span>
          {ready && <span className="motor-live"><i /> {playing ? 'SIMULATION RUNNING' : 'INTERACTIVE'}</span>}
        </div>
        {ready && labels && (
          <div className="motor-labels">
            {partIds.map((id) => (
              <button
                key={id}
                type="button"
                ref={(button) => { labelRefs.current[id] = button }}
                className={`motor-label motor-label-${id} ${id === selected ? 'is-selected' : ''}`}
                onClick={() => onSelect(id)}
                aria-pressed={id === selected}
              >
                {partNames[id]}
              </button>
            ))}
          </div>
        )}
        {ready && (
          <div className="motor-camera-controls" aria-label="Camera controls">
            <button type="button" onClick={() => actionRef.current?.zoom(0.82)} aria-label="Zoom in" title="Zoom in"><Plus size={17} /></button>
            <button type="button" onClick={() => actionRef.current?.zoom(1.22)} aria-label="Zoom out" title="Zoom out"><Minus size={17} /></button>
            <button type="button" onClick={() => setPan(!pan)} aria-label="Pan mode" title="Pan mode" aria-pressed={pan}><Hand size={16} /></button>
            <button type="button" onClick={() => actionRef.current?.reset()} aria-label="Reset camera" title="Reset camera"><Crosshair size={17} /></button>
            <button type="button" onClick={() => void toggleFullscreen()} aria-label={fullscreen ? 'Exit fullscreen' : 'Fullscreen'} title={fullscreen ? 'Exit fullscreen' : 'Fullscreen'}><Expand size={16} /></button>
          </div>
        )}
        {status === 'loading' && (
          <div className="motor-loading" role="status"><LoaderCircle size={24} aria-hidden="true" /> Loading motor model…</div>
        )}
        {status === 'unavailable' && (
          <div className="motor-fallback" role="status">
            <TriangleAlert size={24} aria-hidden="true" />
            <strong>3D viewing is unavailable on this device</strong>
            <MotorFallbackDiagram />
            <span>Explore the labeled cross-section and component directory.</span>
          </div>
        )}
        <div className="motor-viewer-caption">
          {ready && <><Mouse size={13} /> {pan ? 'Drag to pan' : 'Drag or use arrows to rotate'} <span>·</span> Scroll to zoom</>}
        </div>
      </div>
      <div className="motor-toolbar" aria-label="Model controls">
        <button type="button" disabled={!ready} onClick={() => setExploded(!exploded)} aria-pressed={exploded}><Layers3 size={17} /> Exploded</button>
        <button type="button" disabled={!ready} onClick={() => setCutaway(!cutaway)} aria-pressed={cutaway}><ScanLine size={16} /> Cutaway</button>
        <button type="button" disabled={!ready} onClick={() => setLabels(!labels)} aria-pressed={labels}><Tags size={16} /> Labels</button>
        <button type="button" disabled={!ready} onClick={() => setGrid(!grid)} aria-pressed={grid}><Grid3X3 size={16} /> Grid</button>
        <button type="button" disabled={!ready} onClick={() => setPlaying(!playing)} aria-pressed={playing}>{playing ? <Pause size={16} /> : <Play size={16} />} {playing ? 'Pause' : 'Animate'}</button>
        <button
          className="motor-reset"
          type="button"
          disabled={!ready}
          aria-label="Reset model controls and camera"
          title="Reset model controls and camera"
          onClick={() => {
            setExploded(false)
            setCutaway(true)
            setLabels(true)
            setGrid(true)
            setPlaying(false)
            setPan(false)
            actionRef.current?.rewind()
            viewRef.current.exploded = false
            actionRef.current?.reset()
          }}
        >
          <RotateCcw size={16} />
        </button>
      </div>
      {message && <p className="motor-message" role="status">{message}</p>}
    </div>
  )
}
