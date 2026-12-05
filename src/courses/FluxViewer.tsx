import * as THREE from 'three'
import EquipmentViewer, {type EquipmentScene} from './EquipmentViewer'
import { solids } from './solidGeometry'
import { fieldArrow } from './fieldArrow'
import { radians } from './fieldMath'
import { Frame, fmt } from './graphics'
import type { ActivityProps } from './types'

const parts={
  Surface:'The blue sheet represents a fixed area. Its normal rotates with the sheet.',
  Projection:'The teal sheet represents the magnitude of area projected perpendicular to the field.',
  Reference:'The base supports the scene and defines the reference plane.',
}
function buildFlux():EquipmentScene<ActivityProps>{
  const {model,box}=solids()
  const sheet=box('Surface',0x477cb5,[1.33,0.065,1.15],-0.49,0.04)
  const projection=box('Projection',0x47bcaa,[1.33,0.048,1.15],0.87,-0.69)
  box('Reference',0x425b7a,[2.88,0.11,1.67],0.17,-0.8)
  const normalArrow=fieldArrow(model,0xf5ad6e)
  const field=fieldArrow(model,0x65d7c5)
  return {model,update({values:[degrees,strength]}){
    const angle=radians(degrees)
    sheet.rotation.z=angle
    projection.scale.x=Math.max(0.012,Math.abs(Math.cos(angle)))
    normalArrow(sheet.position,new THREE.Vector3(-Math.sin(angle),Math.cos(angle),0),0.73)
    field(new THREE.Vector3(1.18,-0.21,0.2),new THREE.Vector3(0,1,0),0.84*strength)
  }}
}

export default function FluxViewer(props:ActivityProps){
  const [angle,strength]=props.values
  const cosine=Math.cos(radians(angle))
  const projected=Math.abs(cosine)
  return <EquipmentViewer kind="flux" build={buildFlux} state={props} title="Selectable area and magnetic flux model"
    initialPart="Surface" descriptions={parts}
    diagram={selected=><Frame label="Surface angle, projected area and signed flux"
      summary={'Angle from the normal to the field '+angle+'°. Projected area magnitude '+fmt(projected)+'. With field '+strength+
        ' pu and area 1, the signed flux is '+fmt(strength*cosine)+' pu.'}>
      <text x="22" y="28">Amber · surface normal ··· Teal · field</text>
      <path d="M70 107H239" transform={'rotate('+(-angle)+' 154.5 107)'} stroke="var(--accent)" strokeWidth="7"/>
      <g transform={'rotate('+(-angle)+' 154.5 107)'}>
        <path d="M154.5 107v-41" stroke="#f4ac68" strokeWidth="4"/><path d="M148 69l6.5 -10 6.5 10Z" fill="#f4ac68"/>
      </g>
      <path d="M263 133v-49" stroke="var(--teal)" strokeWidth="4"/><path d="M257 89l6 -10 6 10Z" fill="var(--teal)"/>
      <text x="286" y="83">Projected area · {fmt(projected)}</text>
      <rect x="286" y="99" width="196" height="15" rx="3" fill="var(--surface)" stroke="var(--muted)"/>
      <rect x="286" y="99" width={196*projected} height="15" rx="3" fill="var(--teal)"/>
      <text x="286" y="145">Signed flux · {fmt(strength*cosine)} pu</text>
      <text x="27" y="201">Selected · {selected}</text>
    </Frame>}/>
}
