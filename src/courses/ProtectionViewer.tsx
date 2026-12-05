import * as THREE from 'three'
import EquipmentViewer, { type EquipmentScene } from './EquipmentViewer'
import { partMesh } from './equipmentGeometry'
import { Frame } from './graphics'
import type { ActivityProps } from './types'

type Kind = 'breaker' | 'fuse'

function buildProtection(kind: Kind): EquipmentScene<ActivityProps> {
  const model = new THREE.Group()
  const box = (part: string, size: [number,number,number], color: number, x=0,y=0,z=0) =>
    partMesh(model,part,new THREE.BoxGeometry(...size),color,x,y,z)
  if (kind === 'fuse') {
    const tube = (part: string, radius: number, length: number, color: number, x: number, arc = 2*Math.PI, startAngle = 0) => {
      const mesh = partMesh(model,part,new THREE.CylinderGeometry(radius,radius,length,32,1,true,startAngle,arc),color,x)
      mesh.rotation.z = Math.PI/2
      mesh.material.side = THREE.DoubleSide
      return mesh
    }
    tube('Housing',0.50,2.5,0x8daad0,0,Math.PI,Math.PI/2)
    for(const x of [-1.2,1.2]) {
      tube('End caps',0.52,0.24,0x7190b5,x)
      box('Element',[0.8,0.09,0.09],0xd89552,x*0.59)
    }
    const link = box('Element',[0.65,0.085,0.085],0xf4be71)
    return {model,update({values:[mode]}){link.visible=mode===0}}
  }
  box('Housing',[2.75,1.73,0.18],0x476589,0,0,-0.54)
  for (const x of [-1.29,1.29]) box('Housing',[0.15,1.76,1],0x476589,x)
  box('Fixed contact',[0.94,0.19,0.36],0xd79a5d,-0.63)
  box('Support',[0.59,0.53,0.52],0x526a85,0.72,-0.46)
  const contact=box('Moving contact',[1.09,0.17,0.36],0x80a5c5,0.49)
  const dot = new THREE.Mesh(new THREE.SphereGeometry(0.083,16,12),new THREE.MeshBasicMaterial({color:0x54edc8}))
  model.add(dot)
  return {model,update({values:[mode],time}){
    const gap = mode===1 ? 0.33+0.2*Math.min(time,1) : 0
    contact.position.y=gap
    contact.rotation.z=gap*-0.35
    dot.position.set(-1.1+(mode===1?0.91:2.2)*((time*0.8)%1),0,0.42)
  }}
}

const breakerParts = {
  Housing:'The enclosure represents the protective shell around the mechanism.',
  'Fixed contact':'The fixed contact provides one side of the conceptual current path.',
  'Moving contact':'In the protective state, separation interrupts the illustrated path.',
  Support:'The mechanism support holds the contact assembly in the illustrative model.',
}
const fuseParts = {
  Housing:'The body surrounds the element and physically separates it from the exterior.',
  'End caps':'The metal ends bound the element in this generic cutaway.',
  Element:'The link conducts in the intact state. In the interrupted state, the link has a gap.',
}

export default function ProtectionViewer({kind,...state}: ActivityProps & {kind:Kind}) {
  const fuse = kind==='fuse'
  const interrupted=state.values[0]===1
  const separation = fuse ? 0 : interrupted ? 43+18*Math.min(state.time,1):0
  return <EquipmentViewer kind={kind} state={state} build={buildProtection} title={fuse?'Selectable generic fuse':'Selectable generic circuit breaker'}
    initialPart={fuse?'Element':'Moving contact'} descriptions={fuse?fuseParts:breakerParts}
    diagram={selected=><Frame label={fuse?'Element continuity':'Contact position and continuity'}
      summary={fuse ? interrupted?'An interrupted element leaves a visible gap. The simple path no longer conducts.':'The intact element forms a continuous conductive path.'
        : interrupted?'The moving contact has separated from the fixed contact. The dot stops short of the gap.':'The contacts touch to form a continuous path. The dot represents conceptual flow.'}>
      <rect x="91" y="50" width="333" height="126" rx="10" fill="var(--surface)" stroke="var(--muted)"/>
      <path d="M32 113H249" stroke="#e5aa71" strokeWidth="8"/>
      <path d={fuse && interrupted?'M283 113H488':'M249 '+(113-separation)+'L431 113H488'} stroke="var(--accent)" strokeWidth="8" fill="none"/>
      {!fuse && <circle cx={42+(interrupted?171:430)*((state.time*0.8)%1)} cy="113" r="7" fill="var(--teal)"/>}
      <text x="28" y="26">{interrupted?'Interrupted path':'Continuous path'}</text>
      <text x="30" y="203">Selected · {selected}</text>
    </Frame>} />
}
