import { useEffect, useRef, useState, type ReactNode } from 'react'
import * as THREE from 'three'
import { OrbitControls } from 'three/addons/controls/OrbitControls.js'

type CameraAction = 'Orbit' | 'Zoom in' | 'Zoom out' | 'Pan left' | 'Pan right' | 'Reset camera'
export type EquipmentScene<State> = { model: THREE.Group; update: (state: State) => void }

type ViewerProps<Kind, State> = {
  kind: Kind
  build: (kind: Kind) => EquipmentScene<State>
  state: State
  title: string
  initialPart: string
  descriptions: Record<string,string | undefined>
  diagram: (selected: string) => ReactNode
}

export default function EquipmentViewer<Kind, State>({
  kind, build, state, title, initialPart, descriptions, diagram,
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
      const context = canvas.getContext('webgl2', { antialias: true })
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
    scene.background = new THREE.Color(0x0b1726)
    const { model, update } = build(kind)
    scene.add(model, new THREE.HemisphereLight(0xd4e9ff, 0x385678, 2))
    const key = new THREE.DirectionalLight(0xffffff, 2.4)
    key.position.set(3, 5, 4)
    scene.add(key)
    const camera=new THREE.PerspectiveCamera(37,1,0.05,50)
    const controls=new OrbitControls(camera,canvas)
    controls.minDistance=3.2
    controls.maxDistance=12
    function render(){renderer.render(scene,camera)}
    controls.addEventListener('change',render)
    const resize=new ResizeObserver(()=>{
      const {clientWidth:w,clientHeight:h}=container
      if(!w||!h) return
      camera.aspect=w/h
      camera.updateProjectionMatrix()
      renderer.setSize(w,h,false)
      render()
    })
    resize.observe(container)
    function reset(){camera.position.set(2.1,1.8,5.8);controls.target.set(0,0,0);controls.update()}
    reset()
    cameraAction.current=(action)=>{
      const offset=camera.position.clone().sub(controls.target)
      if(action==='Reset camera') reset()
      else if(action==='Orbit') camera.position.copy(controls.target).add(offset.applyAxisAngle(new THREE.Vector3(0,1,0),0.25))
      else if(action.startsWith('Zoom')) camera.position.copy(controls.target).add(offset.setLength(THREE.MathUtils.clamp(offset.length()*(action==='Zoom in'?0.8:1.25),3.2,12)))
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
      const hit = ray.intersectObject(model, true).find(entry => entry.object.visible && typeof entry.object.userData.part === 'string')
      const part = hit?.object.userData.part
      if (typeof part === 'string') select(part)
    }
    canvas.addEventListener('pointerdown',press);canvas.addEventListener('pointerup',pick)
    draw.current = (nextState, part) => {
      update(nextState)
      model.traverse(object => {
        if (object instanceof THREE.Mesh && object.material instanceof THREE.MeshStandardMaterial) {
          object.material.emissive.setHex(object.userData.part === part ? 0x165f68 : 0)
        }
      })
      render()
    }
    const ready=requestAnimationFrame(()=>setAvailable(true))
    const lost=()=>{draw.current=null;setAvailable(false)}
    canvas.addEventListener('webglcontextlost',lost)
    return ()=>{
      cancelAnimationFrame(ready);resize.disconnect();controls.dispose()
      canvas.removeEventListener('pointerdown',press);canvas.removeEventListener('pointerup',pick);canvas.removeEventListener('webglcontextlost',lost)
      const materials=new Set<THREE.Material>()
      scene.traverse(obj=>{if(obj instanceof THREE.Mesh){obj.geometry.dispose();(Array.isArray(obj.material) ? obj.material : [obj.material]).forEach(material => materials.add(material))}})
      materials.forEach(m=>m.dispose());renderer.dispose();renderer.forceContextLoss();canvas.remove()
      draw.current=null;cameraAction.current=null
    }
  }, [build, kind, title])

  useEffect(() => { draw.current?.(state, selected) }, [state, selected, available])
  return <>
    <div className="machine-stage" ref={host} hidden={!available}/>
    {available && <div className="machine-tools">{(['Orbit','Zoom in','Zoom out','Pan left','Pan right','Reset camera'] as const).map(action=><button className="button secondary" key={action} onClick={()=>cameraAction.current?.(action)}>{action}</button>)}</div>}
    <label className="machine-part">Component <select aria-label="Component" value={selected} onChange={e=>select(e.target.value)}>{Object.keys(descriptions).map(p=><option key={p}>{p}</option>)}</select></label>
    <p>{descriptions[selected]}</p>
    {diagram(selected)}
  </>
}
