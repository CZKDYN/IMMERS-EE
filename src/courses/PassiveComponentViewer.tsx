import * as THREE from 'three'
import EquipmentViewer, { type EquipmentScene } from './EquipmentViewer'
import { partMesh } from './equipmentGeometry'
import { demoTime, stepRise } from './electronicsMath'
import { Frame, fmt } from './graphics'
import type { ActivityProps } from './types'

export type PassiveKind = 'resistor' | 'capacitor' | 'inductor'

function buildPassive(kind: PassiveKind): EquipmentScene<ActivityProps> {
  const model = new THREE.Group()
  const cylinder = (part: string, radius: number, length: number, color: number, x=0) => {
    const mesh = partMesh(model,part,new THREE.CylinderGeometry(radius,radius,length,30),color,x)
    mesh.rotation.z = Math.PI/2
    return mesh
  }
  for (const side of [-1,1]) {
    const x = { resistor: 1.24, capacitor: 0.88, inductor: 1.03 }[kind]
    const lead = cylinder('Leads',0.055,0.57,0xa9bfd6,side*x)
    if (kind === 'inductor') lead.position.y = side*0.39
  }

  if (kind === 'resistor') {
    cylinder('Resistive element',0.25,1.95,0xda995c)
    const shell = cylinder('Shell',0.47,1.96,0x476c99)
    const cutaway = partMesh(model,'Shell',
      new THREE.CylinderGeometry(0.47,0.47,1.96,30,1,true,Math.PI/2,Math.PI),0x476c99)
    cutaway.rotation.z=Math.PI/2
    cutaway.material.side=THREE.DoubleSide
    return {model,update({values:[crossSection]}){
      shell.visible=crossSection===0
      cutaway.visible=crossSection===1
    }}
  }
  if (kind === 'capacitor') {
    for (const x of [-0.6,0.6]) partMesh(model,'Plates',new THREE.BoxGeometry(0.09,1.34,0.86),0x778fb0,x)
    const dielectric = partMesh(model,'Dielectric',new THREE.BoxGeometry(0.29,1.21,0.81),0x498a7f)
    dielectric.material.transparent=true
    dielectric.material.opacity=0.58
    const dots = [-1,1].map(side=>Array.from({length:12},(_,i)=>{
      const dot = new THREE.Mesh(new THREE.SphereGeometry(0.041,12,8),
        new THREE.MeshBasicMaterial({color:side===-1?0x5caffe:0xffb35a}))
      dot.position.set(side*0.51,-0.48+Math.floor(i/3)*0.32,-0.28+(i%3)*0.28)
      model.add(dot)
      return dot
    }))
    return {model,update({values:[target],time}){
      const count=Math.round(4*stepRise(demoTime(time),target))
      dots.forEach(side=>side.forEach((dot,i)=>{dot.visible=i<count}))
    }}
  }
  cylinder('Core',0.23,1.8,0x788b9f)
  for(let i=0;i<10;i++){
    const turn=partMesh(model,'Coil',new THREE.TorusGeometry(0.39,0.047,9,30),0xd38d55,-0.75+i*0.166)
    turn.rotation.y=Math.PI/2
  }
  const loops = [0.55,0.67,0.78].map(radius=>{
    const loop = new THREE.Mesh(new THREE.TorusGeometry(radius,0.012,8,36),
      new THREE.MeshBasicMaterial({color:0x52e0c6,transparent:true}))
    loop.scale.x=1.65
    model.add(loop)
    return loop
  })
  return {model,update({values:[target],time}){
    const strength=stepRise(demoTime(time),target)/3
    loops.forEach((loop,index)=>{loop.material.opacity=Math.min(1,strength*(1.9-index*0.45))})
  }}
}

const parts = {
  resistor: {
    Shell:'The shell covers the resistive material. Cross-section view exposes the element.',
    'Resistive element':'The internal material accounts for the ideal voltage-to-current ratio.',
    Leads:'The leads connect the conceptual element to two nodes.',
  },
  capacitor: {
    Plates:'The conductive plates store equal and opposite charge in the ideal model.',
    Dielectric:'An insulating material separates the two plates.',
    Leads:'The outer leads represent the connections to each separate plate.',
  },
  inductor: {
    Coil:'Current in the coil produces magnetic flux.',
    Core:'The core illustrates a shared flux region. The model assumes a linear magnetic response.',
    Leads:'The leads represent the ends of the winding.',
  },
}
const names = {resistor:'Resistor',capacitor:'Capacitor',inductor:'Inductor'}

export default function PassiveComponentViewer({kind,...state}:ActivityProps & {kind:PassiveKind}) {
  const [choice] = state.values
  const value = stepRise(demoTime(state.time),choice)
  return <EquipmentViewer kind={kind} build={buildPassive} state={state} title={'Selectable '+names[kind].toLowerCase()+' components'}
    initialPart={Object.keys(parts[kind])[0]} descriptions={parts[kind]}
    diagram={selected=><Frame label={names[kind]+' labeled conceptual view'}
      summary={kind==='resistor' ? (choice?'The cutaway exposes the resistive material. The mathematical relationship uses the same ideal resistance.':'The shell surrounds the resistive material. The leads extend to the left and right.')
        : kind==='capacitor' ? 'The left plate holds +' + fmt(2*value) + ' normalized charge units and the right plate holds −' + fmt(2*value) + '. Matching symbols represent opposite signs and equal magnitudes.'
        : 'Current has reached '+fmt(value)+' normalized units. The field overlay brightens with current under the linear-core assumption.'}>
      <path d="M37 113H483" stroke="var(--muted)" strokeWidth="4"/>
      {kind==='resistor' ? <>
        <rect x="111" y="76" width="300" height="73" rx="28" fill="var(--surface)" stroke="var(--accent)" strokeWidth="4"/>
        {choice===1 && <path d="M133 113H387" stroke="#efaf76" strokeWidth="17"/>}
        <text x="259" y="51" textAnchor="middle">{choice?'Cross-section · resistive element':'Exterior · shell and leads'}</text>
      </> : kind==='capacitor' ? <>
        <path d="M253 56v114" stroke="var(--bg)" strokeWidth="152"/>
        <path d="M205 69v90m103 -90v90" stroke="var(--accent)" strokeWidth="8"/>
        <path d="M257 69v90" stroke="var(--teal)" opacity=".45" strokeWidth="25"/>
        {Array.from({length:Math.round(2*value)},(_,i)=><g key={i}>
          <text x="185" y={77+i*16} fill="#62b2ff">+</text><text x="319" y={77+i*16} fill="#ffb35a">−</text>
        </g>)}
        <text x="259" y="39" textAnchor="middle">Plate charge · ±{fmt(2*value)} normalized units</text>
      </> : <>
        <rect x="118" y="101" width="281" height="24" rx="6" fill="var(--muted)"/>
        {Array.from({length:8},(_,i)=><ellipse key={i} cx={126+i*37} cy="113" rx="8" ry="29" fill="none" stroke="#efaf76" strokeWidth="4"/>)}
        {[47,63].map(radius=><ellipse key={radius} cx="260" cy="113" rx="167" ry={radius} fill="none" stroke="var(--teal)" opacity={value/3} strokeWidth="3"/>)}
        <text x="260" y="35" textAnchor="middle">Illustrative field · current {fmt(value)} pu</text>
      </>}
      <text x="28" y="206">Selected · {selected}</text>
    </Frame>} />
}
