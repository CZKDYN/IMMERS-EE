import * as THREE from 'three'
import EquipmentViewer, {type EquipmentScene} from './EquipmentViewer'
import { solids } from './solidGeometry'
import { partMesh } from './equipmentGeometry'
import { Frame, fmt } from './graphics'
import type { ActivityProps } from './types'

export type RenewableModel = 'panel' | 'cell' | 'wind'

function solar(kind: 'panel'|'cell'): EquipmentScene<ActivityProps> {
  const {model,box,glow}=solids()
  box('Backing',0x506e92,[2.9,0.22,1.75],0,-0.64)
  if(kind==='panel'){
    for(let row=0;row<3;row++) for(let col=0;col<5;col++){
      box('Cell array',0x306ab6,[0.50,0.06,0.47],(col-2)*0.55,-0.25,(row-1)*0.53)
    }
  }else{
    box('Active layer',0x863ea2,[2.72,0.19,1.6],0,-0.38)
    box('Collection layer',0x3569a0,[2.72,0.07,1.6],0,-0.26)
  }
  const face=box('Front layer',0xaacaf1,[2.83,0.09,1.68],0,-0.13)
  face.material.transparent=true
  face.material.opacity=0.44
  const rays=Array.from({length:8},()=>glow(0xffbd62,0.066))
  const carriers=kind==='cell'?Array.from({length:8},()=>glow(0x69f3ce,0.062)):[]
  return {model,update({values:[light],time}){
    rays.forEach((dot,i)=>{
      dot.visible=i<Math.round(light*8)
      dot.position.set(-1.22+i*0.35,1.06-((time*0.8+i/8)%1)*1.12,0.19*Math.sin(i))
    })
    carriers.forEach((dot,i)=>{
      const progress=(time*0.8+i/8)%1
      dot.visible=i<Math.round(light*8)&&progress>0.47
      const direction=i%2===0?1:-1
      dot.position.set(direction*1.3*(progress-0.47)/0.53,-0.19,i<4?-0.4:0.45)
    })
  }}
}

function buildRenewable(kind: RenewableModel): EquipmentScene<ActivityProps> {
  if(kind!=='wind') return solar(kind)
  const {model,box,cylinder,glow}=solids()
  const mast=cylinder('Tower',0x7192b5,0.119,1.78,0,-0.42)
  mast.scale.z=1.14
  cylinder('Tower',0x506b8b,0.44,0.11,0,-1.35)
  box('Nacelle',0x579ac4,[0.5,0.38,0.86],0,0.48,-0.19)
  const rotor=new THREE.Group()
  rotor.position.set(0,0.48,0.46)
  model.add(rotor)
  partMesh(rotor,'Blades',new THREE.SphereGeometry(0.18,16,12),0xd0dce6)
  for(let i=0;i<3;i++){
    const angle=i*2*Math.PI/3
    const blade=partMesh(rotor,'Blades',new THREE.BoxGeometry(0.14,0.96,0.077),0xe1e7ee,-0.58*Math.sin(angle),0.58*Math.cos(angle),0)
    blade.rotation.z=angle
  }
  const dot=glow(0x58efd1,0.14)
  dot.position.set(0.42,0.48,-0.11)
  return {model,update({values:[wind],time}){
    rotor.rotation.z=-time*2.5*wind
    dot.scale.setScalar(0.45+1.6*wind**3)
  }}
}

const parts = {
  panel:{Backing:'Supports and protects the panel stack.', 'Cell array':'The repeating cells convert part of the incoming light into electrical output.', 'Front layer':'Represents a light-transmitting protective surface.'},
  cell:{Backing:'Supports the conceptual material stack.', 'Active layer':'Absorbed photons can excite charge carriers in this region.', 'Collection layer':'A built-in field and collection structures help separate and collect carriers.', 'Front layer':'The incoming light reaches the active region through the upper surface.'},
  wind:{Tower:'Raises and supports the rotor assembly.',Nacelle:'The enclosure represents the conversion machinery. The teal marker represents relative output.',Blades:'Moving air transfers energy to the rotor and produces rotation.'},
}
const labels={panel:'Solar panel',cell:'Solar cell',wind:'Wind turbine'}

export default function RenewableViewer({kind,...state}:ActivityProps & {kind:RenewableModel}) {
  const input=state.values[0]
  const output=kind==='wind'?input**3:input
  const summary=kind==='wind'?'Wind '+fmt(input)+' pu gives '+fmt(output)+' pu of relative power with fixed conversion efficiency in this illustrative model. Blade motion is qualitative.'
    :'At '+fmt(input)+' pu light, the ideal fixed-condition model gives '+fmt(output)+' pu relative output. Marker spacing and travel are illustrative.'
  return <EquipmentViewer kind={kind} state={state} build={buildRenewable} title={'Selectable '+labels[kind].toLowerCase()}
    initialPart={kind==='wind'?'Blades':kind==='cell'?'Active layer':'Cell array'} descriptions={parts[kind]}
    diagram={selected=><Frame label={labels[kind]+' energy conversion diagram'} summary={summary}>
      {kind==='wind'?<>
        <path d="M154 166V91H185" fill="none" stroke="var(--muted)" strokeWidth="7"/>
        <g transform={'translate(154 91) rotate('+fmt(state.time*115*input)+')'}>
          {[0,120,240].map(angle=><path key={angle} transform={'rotate('+angle+')'} d="M0 0v-55" stroke="var(--accent)" strokeWidth="7"/>)}
          <circle r="9" fill="var(--teal)"/>
        </g>
        <text x="28" y="41">Moving air → rotation</text>
      </>:<>
        <path d="M37 139H223m-186 12h186m-186 12h186" stroke="var(--accent)" strokeWidth="5"/>
        {Array.from({length:Math.round(input*8)},(_,i)=><circle cx={42+22*i} cy={39+86*((state.time*0.8+i/8)%1)} r="5" key={i} fill="#ffc46f"/>)}
        {kind==='cell'&&input>0&&[-1,1].map(sign=><circle key={sign} cx={130+sign*89*(state.time%1)} cy="149" r="5" fill="var(--teal)"/>)}
        <text x="28" y="26">{kind==='cell'?'Photons → separated carriers':'Light → the cell array'}</text>
      </>}
      <text x="275" y="89">Relative output · {fmt(output)} pu</text>
      <rect x="275" y="105" width="200" height="21" rx="4" fill="var(--surface)" stroke="var(--muted)"/>
      <rect x="275" y="105" width={200*output} height="21" rx="4" fill="var(--teal)"/>
      <text x="29" y="206">Selected · {selected}</text>
    </Frame>}/>
}
