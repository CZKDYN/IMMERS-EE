import * as THREE from 'three'
import EquipmentViewer, { type EquipmentScene } from './EquipmentViewer'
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

function buildMachine(kind: Construction): EquipmentScene<MachineState> {
  const { model, rotating } = assembly(kind)
  const fieldLayer = new THREE.Group()
  model.add(fieldLayer)
    const arrows=[0,1,2].map(()=>{
      const arrow=new THREE.Group()
      const mat=new THREE.MeshBasicMaterial({color:0x51e6c9})
      const stem=new THREE.Mesh(new THREE.CylinderGeometry(0.025,0.025,1,10),mat)
      stem.position.y=0.5
      const tip=new THREE.Mesh(new THREE.ConeGeometry(0.08,0.22,12),mat)
      tip.position.y=1.05
      arrow.add(stem,tip)
      arrow.position.z=1.1
      fieldLayer.add(arrow)
      return {arrow,mat}
    })
  return {
    model,
    update({ angle, fields }) {
      rotating.rotation.z = angle
      arrows.forEach(({arrow,mat},i)=>{
        const field=fields[i]
        arrow.visible=!!field && field.magnitude>0.01
        if(field){arrow.rotation.z=field.angle-Math.PI/2;arrow.scale.set(1,field.magnitude,1);mat.color.set(field.color)}
      })
    },
  }
}

export default function MachineLab(props: MachineState) {
  return <EquipmentViewer kind={props.construction} build={buildMachine} state={props}
    title="Selectable cutaway machine model" initialPart="Rotor" descriptions={props.descriptions}
    diagram={selected =>
    <Frame label="End view of shaft, rotor and field vectors" summary={props.summary}>
      <circle cx="156" cy="110" r="84" stroke="var(--muted)" fill="none" strokeWidth="5"/>
      <circle cx="156" cy="110" r="45" stroke="var(--accent)" fill="var(--surface)" strokeWidth="3"/>
      <path d={'M156 110l'+42*Math.cos(props.angle)+' '+(-42*Math.sin(props.angle))} stroke="var(--accent)" strokeWidth="4"/>
      {props.fields.map((f,i)=><g key={i} transform={'translate(156 110) rotate('+(-f.angle*180/Math.PI)+') scale('+f.magnitude+' 1)'} fill={f.color}><path d="M0 -2H64V-6L77 0 64 6V2H0Z"/></g>)}
      <text x="269" y="65">Outer ring · stator region</text><text x="269" y="91">Blue line · rotor angle</text><text x="269" y="120">{fmt((props.angle*180/Math.PI)%360)}° mechanical</text>
      <text x="269" y="149">Arrows · field vectors</text><text x="269" y="179">Selected · {selected}</text>
    </Frame>
    } />
}
