import * as THREE from 'three'
import EquipmentViewer, {type EquipmentScene} from './EquipmentViewer'
import { solids } from './solidGeometry'
import { fieldArrow } from './fieldArrow'
import { radians } from './fieldMath'
import { Frame, fmt } from './graphics'
import type { ActivityProps } from './types'

const parts={
  Particle:'A conceptual positive test charge sits at the origin of the three vectors.',
  'Reference plane':'The platform marks the x direction and a plane parallel to the input vectors.',
}
const vector=(angle:number)=>new THREE.Vector3(Math.cos(radians(angle)),Math.sin(radians(angle)),0)
function buildForce():EquipmentScene<ActivityProps>{
  const {model,box,cylinder}=solids()
  cylinder('Particle',0xb59666,0.13,0.18)
  box('Reference plane',0x416084,[2.61,0.055,1.8],0,-0.88)
  const motion=fieldArrow(model,0x80afff)
  const field=fieldArrow(model,0x5bdcc3)
  const force=fieldArrow(model,0xf5a45e)
  return {model,update({values:[motionAngle,fieldAngle]}){
    const origin=new THREE.Vector3()
    const v=vector(motionAngle)
    const b=vector(fieldAngle)
    const crossed=v.clone().cross(b)
    motion(origin,v,1)
    field(origin,b,1)
    force(origin,crossed,1.05*crossed.length())
  }}
}
const svgArrow=(degrees:number,color:string)=><g transform={'translate(142 110) rotate('+(-degrees)+')'}>
  <path d="M0 0H53" stroke={color} strokeWidth="6"/>
  <path d="M49 -7L61 0 49 7Z" fill={color}/>
</g>

export default function ForceViewer(props:ActivityProps){
  const [motion,field]=props.values
  const signed=Math.sin(radians(field-motion))
  const direction=Math.abs(signed)<0.001?'Zero force':signed>0?'Out of the plane':'Into the plane'
  return <EquipmentViewer kind="force" build={buildForce} state={props} title="Selectable conceptual magnetic force scene"
    initialPart="Particle" descriptions={parts}
    diagram={selected=><Frame label="Cross product force for a positive moving test charge"
      summary={'Motion '+motion+'°, field '+field+'°. The signed normal response is '+fmt(signed)+
        ' pu. '+direction+'. The model keeps charge, speed and field magnitudes fixed.'}>
      <path d="M78 110H211M142 40V182" stroke="var(--muted)" fill="none"/>
      {svgArrow(motion,'#80afff')}{svgArrow(field,'#5bdcc3')}
      <text x="243" y="63">Blue · motion · {motion}°</text>
      <text x="243" y="92">Teal · magnetic field · {field}°</text>
      <text x="243" y="122">Amber · force · {fmt(signed)} pu</text>
      <text x="243" y="154">{direction}</text>
      <text x="29" y="208">Selected · {selected}</text>
    </Frame>}/>
}
