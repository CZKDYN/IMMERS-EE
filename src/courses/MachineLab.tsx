import { useEffect, useRef, useState } from 'react'
import * as THREE from 'three'
import { OrbitControls } from 'three/addons/controls/OrbitControls.js'
import { Frame, fmt } from './graphics'

export type Part = 'Housing' | 'Stator' | 'Rotor' | 'Shaft' | 'Commutator' | 'Phase A' | 'Phase B' | 'Phase C'
export type Construction = 'cage' | 'armature' | 'synchronous' | 'loop-generator' | 'alternator'
export type MachineState = {
  construction: Construction
  angle: number
  fields: {angle:number; magnitude:number; color:string}[]
  summary: string
  descriptions: Partial<Record<Part,string>>
}

function assembly(kind:Construction) {
  const model = new THREE.Group()
  const rotating = new THREE.Group()
  model.add(rotating)
  function add(part:Part, parent:THREE.Group, geometry:THREE.BufferGeometry,color:number,x=0,y=0,z=0) {
    const mesh=new THREE.Mesh(geometry,new THREE.MeshStandardMaterial({color,metalness:0.4,roughness:0.38}))
    mesh.userData.part=part
    mesh.position.set(x,y,z)
    parent.add(mesh)
    return mesh
  }
  const shell = (part:Part,size:number,depth:number,color:number,z:number) => {
    const arc=add(part,model,new THREE.TorusGeometry(size,depth,12,44,Math.PI*1.4),color,0,0,z)
    arc.rotation.z=Math.PI*0.8
  }
  for (const z of [-0.48,-0.24,0,0.24]) shell('Housing',1.29,0.075,0x295886,z)
  add('Housing',model,new THREE.BoxGeometry(2.4,0.18,1.4),0x285078,0,-1.38)
  const hasPhaseWindings = kind === 'synchronous' || kind === 'alternator'
  if (hasPhaseWindings) {
    const phases = ['Phase A', 'Phase B', 'Phase C'] as const
    const colors = [0x65a1ff, 0x53e0ce, 0xef9b5c]
    phases.forEach((part, index) => {
      // One diametrically opposed pair per phase for a two-pole model.
      for (const offset of [0, Math.PI]) {
        const angle = index * 2 * Math.PI / 3 + offset
        const pole = new THREE.Group()
        pole.rotation.z = angle
        model.add(pole)
        add('Stator', pole, new THREE.BoxGeometry(0.46, 0.34, 0.62), 0x667b91, 1.04)
        for (let i = 0; i < 5; i++) {
          const turn = add(part, pole, new THREE.TorusGeometry(0.35, 0.028, 8, 28), colors[index], 0.93 + i*0.055)
          turn.rotation.y = Math.PI/2
        }
      }
    })
  } else {
    for(const side of [-1,1]){
      add('Stator',model,new THREE.BoxGeometry(0.32,0.8,0.8),side===1?0xb46d46:0x397eb0,side*1.02)
      for(let i=0;i<6;i++) {
        const turn=add('Stator',model,new THREE.TorusGeometry(0.39,0.037,8,28),0xb97039,side*(0.94+i*0.046))
        turn.rotation.y=Math.PI/2
      }
    }
  }
  const cylinder=(part:Part,r:number,length:number,color:number,z:number,parent=rotating)=>{
    const mesh=add(part,parent,new THREE.CylinderGeometry(r,r,length,36),color,0,0,z)
    mesh.rotation.x=Math.PI/2
    return mesh
  }
  if (hasPhaseWindings) {
    cylinder('Rotor', 0.46, 0.74, 0x8193a9, 0)
    for (const side of [-1, 1]) {
      add('Rotor', rotating, new THREE.BoxGeometry(0.32, 0.48, 0.8),
        side === 1 ? 0xc66743 : 0x3875ab, side * 0.44)
    }
  } else if (kind === 'loop-generator') {
    // The loop lies in the yz plane at zero angle, with its area normal along +x.
    for (const side of [-1, 1]) {
      add('Rotor', rotating, new THREE.BoxGeometry(0.07, 0.07, 1.10), 0xcb8649, 0, side * 0.57)
      add('Rotor', rotating, new THREE.BoxGeometry(0.07, 1.20, 0.07), 0xcb8649, 0, 0, side * 0.55)
    }
  } else {
    cylinder('Rotor',0.60,0.86,0x788d9e,0)
    const bars=kind==='cage'?14:6
    for(let i=0;i<bars;i++) {
      const a=i*2*Math.PI/bars
      const bar=add('Rotor',rotating,new THREE.BoxGeometry(0.07,0.10,0.90),0xd89345,0.59*Math.cos(a),0.59*Math.sin(a))
      bar.rotation.z=a
    }
    if(kind==='cage') for(const z of [-0.47,0.47]) add('Rotor',rotating,new THREE.TorusGeometry(0.59,0.046,8,36),0xca8d56,0,0,z)
    if(kind==='armature') for(const start of [0,Math.PI]){
      const segment=add('Commutator',rotating,new THREE.CylinderGeometry(0.25,0.25,0.38,24,1,false,start+0.05,Math.PI-0.10),0xd88953,0,0,0.78)
      segment.rotation.x=Math.PI/2
    }
  }
  cylinder('Shaft',0.115,2.9,0xbacdd9,0.15)
  return {model,rotating}
}

type CameraAction = 'Orbit'|'Zoom in'|'Zoom out'|'Pan left'|'Pan right'|'Reset camera'
export default function MachineLab(props:MachineState) {
  const host=useRef<HTMLDivElement>(null)
  const [selected,select]=useState<Part>('Rotor')
  const [available,setAvailable]=useState(false)
  const draw=useRef<((s:MachineState, p:Part)=>void)|null>(null)
  const cameraAction=useRef<((action:CameraAction)=>void)|null>(null)
  const {construction}=props
  useEffect(()=>{
    const container=host.current
    if(!container) return
    const canvas=document.createElement('canvas')
    const gl=canvas.getContext('webgl2',{antialias:true})
    if(!gl) return
    const renderer=new THREE.WebGLRenderer({canvas,context:gl,antialias:true})
    renderer.setPixelRatio(Math.min(devicePixelRatio,1.6))
    container.append(canvas)
    canvas.setAttribute('role','img')
    canvas.setAttribute('aria-label','Selectable cutaway machine model')
    const scene=new THREE.Scene()
    scene.background=new THREE.Color(0x0b1726)
    const {model,rotating}=assembly(construction)
    scene.add(model,new THREE.HemisphereLight(0xd4e9ff,0x385678,2))
    const key=new THREE.DirectionalLight(0xffffff,2.4)
    key.position.set(3,5,4)
    scene.add(key)
    const arrows=[0,1,2].map(()=>{
      const arrow=new THREE.Group()
      const mat=new THREE.MeshBasicMaterial({color:0x51e6c9})
      const stem=new THREE.Mesh(new THREE.CylinderGeometry(0.025,0.025,1,10),mat)
      stem.position.y=0.5
      const tip=new THREE.Mesh(new THREE.ConeGeometry(0.08,0.22,12),mat)
      tip.position.y=1.05
      arrow.add(stem,tip)
      arrow.position.z=1.1
      scene.add(arrow)
      return {arrow,mat}
    })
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
      const hit=ray.intersectObject(model,true)[0]
      if(hit) select(hit.object.userData.part)
    }
    canvas.addEventListener('pointerdown',press);canvas.addEventListener('pointerup',pick)
    draw.current=(s,p)=>{
      rotating.rotation.z=s.angle
      arrows.forEach(({arrow,mat},i)=>{
        const field=s.fields[i]
        arrow.visible=!!field && field.magnitude>0.01
        if(field){arrow.rotation.z=field.angle-Math.PI/2;arrow.scale.set(1,field.magnitude,1);mat.color.set(field.color)}
      })
      model.traverse(obj=>{if(obj instanceof THREE.Mesh) obj.material.emissive.setHex(obj.userData.part===p?0x165f68:0)})
      render()
    }
    const ready=requestAnimationFrame(()=>setAvailable(true))
    const lost=()=>{draw.current=null;setAvailable(false)}
    canvas.addEventListener('webglcontextlost',lost)
    return ()=>{
      cancelAnimationFrame(ready);resize.disconnect();controls.dispose()
      canvas.removeEventListener('pointerdown',press);canvas.removeEventListener('pointerup',pick);canvas.removeEventListener('webglcontextlost',lost)
      const materials=new Set<THREE.Material>()
      scene.traverse(obj=>{if(obj instanceof THREE.Mesh){obj.geometry.dispose();materials.add(obj.material)}})
      materials.forEach(m=>m.dispose());renderer.dispose();renderer.forceContextLoss();canvas.remove()
      draw.current=null;cameraAction.current=null
    }
  },[construction])
  useEffect(()=>{draw.current?.(props,selected)},[props,selected,available])
  return <>
    <div className="machine-stage" ref={host} hidden={!available}/>
    {available && <div className="machine-tools">{(['Orbit','Zoom in','Zoom out','Pan left','Pan right','Reset camera'] as const).map(action=><button className="button secondary" key={action} onClick={()=>cameraAction.current?.(action)}>{action}</button>)}</div>}
    <label className="machine-part">Component <select aria-label="Component" value={selected} onChange={e=>select(e.target.value as Part)}>{Object.keys(props.descriptions).map(p=><option key={p}>{p}</option>)}</select></label>
    <p>{props.descriptions[selected]}</p>
    <Frame label="End view of shaft, rotor and field vectors" summary={props.summary}>
      <circle cx="156" cy="110" r="84" stroke="var(--muted)" fill="none" strokeWidth="5"/>
      <circle cx="156" cy="110" r="45" stroke="var(--accent)" fill="var(--surface)" strokeWidth="3"/>
      <path d={'M156 110l'+42*Math.cos(props.angle)+' '+(-42*Math.sin(props.angle))} stroke="var(--accent)" strokeWidth="4"/>
      {props.fields.map((f,i)=><g key={i} transform={'translate(156 110) rotate('+(-f.angle*180/Math.PI)+') scale('+f.magnitude+' 1)'} fill={f.color}><path d="M0 -2H64V-6L77 0 64 6V2H0Z"/></g>)}
      <text x="269" y="65">Outer ring · stator region</text><text x="269" y="91">Blue line · rotor angle</text><text x="269" y="120">{fmt((props.angle*180/Math.PI)%360)}° mechanical</text>
      <text x="269" y="149">Arrows · field vectors</text><text x="269" y="179">Selected · {selected}</text>
    </Frame>
  </>
}
