import { useEffect, useRef, useState, type ReactNode } from 'react'
import * as THREE from 'three'
import { OrbitControls } from 'three/addons/controls/OrbitControls.js'
import { disposeMaterials } from '../modelDetails'
import { configureStudioRenderer, lightStudio } from '../studio'

type CameraAction = 'Orbit' | 'Zoom in' | 'Zoom out' | 'Pan left' | 'Pan right' | 'Reset camera'
export type EquipmentScene<State> = { model: THREE.Group; update: (state: State) => void; shadowKey?: (state: State) => number }

type ViewerProps<Kind, State> = {
  kind: Kind
  studio?: boolean
  build: (kind: Kind) => EquipmentScene<State>
  state: State
  title: string
  initialPart: string
  descriptions: Record<string,string | undefined>
  diagram: (selected: string) => ReactNode
}

export default function EquipmentViewer<Kind, State>({
  kind, build, state, title, initialPart, descriptions, diagram, studio = false,
}: ViewerProps<Kind, State>) {
  const host = useRef<HTMLDivElement>(null)
  const [selected, select] = useState(initialPart)
  const [available, setAvailable] = useState(false)
  const draw = useRef<((state: State, selected: string) => void) | null>(null)
  const cameraAction = useRef<((action: CameraAction) => void) | null>(null)

  useEffect(() => {
    const container = host.current
    if (!container) return
    const canvas = document.createElement('canvas')
    let renderer: THREE.WebGLRenderer
    try {
      const context = canvas.getContext('webgl2', { alpha: studio, antialias: true, powerPreference: 'low-power' })
      if (!context) return
      renderer = new THREE.WebGLRenderer({ canvas, context, antialias: true })
    } catch {
      return
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.6))
    container.append(canvas)
    canvas.setAttribute('role', 'img')
    canvas.setAttribute('aria-label', title)
    const scene = new THREE.Scene()
    const { model, update, shadowKey } = build(kind)
    scene.add(model)
    let lighting: ReturnType<typeof lightStudio> | undefined
    if (studio) {
      configureStudioRenderer(renderer)
      lighting = lightStudio(renderer, scene, model)
    } else {
      scene.background = new THREE.Color(0x0b1726)
      const key = new THREE.DirectionalLight(0xffffff, 2.4)
      key.position.set(3, 5, 4)
      scene.add(key, new THREE.HemisphereLight(0xd4e9ff, 0x385678, 2))
    }
    const camera=new THREE.PerspectiveCamera(37,1,0.05,50)
    const controls=new OrbitControls(camera,canvas)
    controls.minDistance=3.2
    controls.maxDistance=12
    if (studio) controls.maxPolarAngle = Math.PI * 0.87
    const direction = new THREE.Vector3(0.42, 0.34, 1).normalize()
    let atHome = true
    let renderFrame = 0
    let failed = false
    function render() {
      if (renderFrame || failed) return
      renderFrame = requestAnimationFrame(() => {
        renderFrame = 0
        renderer.render(scene, camera)
      })
    }
    controls.addEventListener('change',render)
    const resize=new ResizeObserver(()=>{
      const {clientWidth:w,clientHeight:h}=container
      if(!w||!h) return
      camera.aspect=w/h
      camera.updateProjectionMatrix()
      renderer.setSize(w,h,false)
      if (lighting && atHome) reset()
      else render()
    })
    resize.observe(container)
    function reset() {
      atHome = true
      if (lighting) {
        const { box, center, radius } = lighting
        const right = new THREE.Vector3().crossVectors(camera.up, direction).normalize()
        const up = new THREE.Vector3().crossVectors(direction, right)
        const tangent = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2))
        let distance = 0
        for (const x of [box.min.x, box.max.x]) {
          for (const y of [box.min.y, box.max.y]) {
            for (const z of [box.min.z, box.max.z]) {
              const corner = new THREE.Vector3(x, y, z).sub(center)
              const projection = Math.max(Math.abs(corner.dot(right)) / camera.aspect, Math.abs(corner.dot(up)))
              distance = Math.max(distance, corner.dot(direction) + projection / (0.78 * tangent))
            }
          }
        }
        controls.minDistance = radius * 1.15
        controls.maxDistance = Math.max(12, distance * 2)
        controls.target.copy(center)
        camera.position.copy(center).addScaledVector(direction, distance)
      } else {
        camera.position.set(2.1, 1.8, 5.8)
        controls.target.set(0, 0, 0)
      }
      controls.update()
      render()
    }
    const leaveHome = () => { atHome = false }
    controls.addEventListener('start', leaveHome)
    reset()
    cameraAction.current=(action)=>{
      const offset=camera.position.clone().sub(controls.target)
      if(action==='Reset camera') { reset(); return }
      leaveHome()
      if(action==='Orbit') camera.position.copy(controls.target).add(offset.applyAxisAngle(new THREE.Vector3(0,1,0),0.25))
      else if(action.startsWith('Zoom')) camera.position.copy(controls.target).add(offset.setLength(THREE.MathUtils.clamp(offset.length()*(action==='Zoom in'?0.8:1.25),controls.minDistance,controls.maxDistance)))
      else {
        const shift=new THREE.Vector3().setFromMatrixColumn(camera.matrixWorld,0).multiplyScalar(action==='Pan right'?0.25:-0.25)
        controls.target.add(shift);camera.position.add(shift)
      }
      controls.update();render()
    }
    const ray=new THREE.Raycaster()
    let down=[0,0]
    const press=(e:PointerEvent)=>{down=[e.clientX,e.clientY]}
    const pick=(e:PointerEvent)=>{
      if(Math.hypot(e.clientX-down[0],e.clientY-down[1])>5) return
      const rect=canvas.getBoundingClientRect()
      ray.setFromCamera(new THREE.Vector2(2*(e.clientX-rect.left)/rect.width-1,1-2*(e.clientY-rect.top)/rect.height),camera)
      const hit = ray.intersectObject(model, true).find(({object}) => {
        if (typeof object.userData.part !== 'string') return false
        for (let target: THREE.Object3D | null = object; target && target !== model; target = target.parent)
          if (!target.visible) return false
        return true
      })
      const part = hit?.object.userData.part
      if (typeof part === 'string') select(part)
    }
    canvas.addEventListener('pointerdown',press);canvas.addEventListener('pointerup',pick)
    let highlighted: string | undefined
    let previousState: State | undefined
    draw.current = (nextState, part) => {
      if (nextState !== previousState) {
        update(nextState)
        if (lighting && shadowKey && (previousState === undefined || shadowKey(nextState) !== shadowKey(previousState))) {
          renderer.shadowMap.needsUpdate = true
        }
        previousState = nextState
      }
      if (part !== highlighted) {
        model.traverse(object => {
          if (object instanceof THREE.Mesh && object.material instanceof THREE.MeshStandardMaterial) {
            object.material.emissive.setHex(object.userData.part === part ? 0x165f68 : 0)
            if (studio) object.material.emissiveIntensity = 0.48
          }
        })
        highlighted = part
      }
      render()
    }
    const ready=requestAnimationFrame(()=>setAvailable(true))
    const lost = () => {
      failed = true
      cancelAnimationFrame(renderFrame)
      cancelAnimationFrame(ready)
      draw.current = null
      setAvailable(false)
    }
    canvas.addEventListener('webglcontextlost',lost)
    return ()=>{
      cancelAnimationFrame(ready);cancelAnimationFrame(renderFrame);resize.disconnect();controls.dispose()
      canvas.removeEventListener('pointerdown',press);canvas.removeEventListener('pointerup',pick);canvas.removeEventListener('webglcontextlost',lost)
      const materials = new Set<THREE.Material>()
      const geometries = new Set<THREE.BufferGeometry>()
      model.traverse(object => {
        if (object instanceof THREE.InstancedMesh) object.dispose()
        if (!(object instanceof THREE.Mesh || object instanceof THREE.Line)) return
        geometries.add(object.geometry)
        const surfaces = Array.isArray(object.material) ? object.material : [object.material]
        for (const material of surfaces) materials.add(material)
      })
      for (const geometry of geometries) geometry.dispose()
      disposeMaterials(materials)
      lighting?.dispose()
      renderer.dispose();renderer.forceContextLoss();canvas.remove()
      draw.current=null;cameraAction.current=null
    }
  }, [build, kind, title, studio])

  useEffect(() => { draw.current?.(state, selected) }, [state, selected, available])
  return <>
    <div className={studio ? 'machine-stage equipment-studio' : 'machine-stage'} ref={host} hidden={!available}/>
    {available && <div className="machine-tools">{(['Orbit','Zoom in','Zoom out','Pan left','Pan right','Reset camera'] as const).map(action=><button className="button secondary" key={action} onClick={()=>cameraAction.current?.(action)}>{action}</button>)}</div>}
    <label className="machine-part">Component <select aria-label="Component" value={selected} onChange={e=>select(e.target.value)}>{Object.keys(descriptions).map(p=><option key={p}>{p}</option>)}</select></label>
    <p>{descriptions[selected]}</p>
    {diagram(selected)}
  </>
}
