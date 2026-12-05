import * as THREE from 'three'
import EquipmentViewer, {type EquipmentScene} from './EquipmentViewer'
import { solids } from './solidGeometry'
import { partMesh } from './equipmentGeometry'
import { Frame, fmt } from './graphics'
import type { ActivityProps } from './types'

type Kind='actuator'|'relay'|'drive'
const names={actuator:'Actuator',relay:'Relay and contactor',drive:'Variable frequency drive'}
const position=(command:number,time:number)=>command*(1-Math.exp(-(0.5+time%3)))
const partDescriptions={
  actuator:{Housing:'This enclosure holds the motion parts in the conceptual actuator.',Shaft:'The fictional output shaft translates along one axis.',Flag:'The flag makes the displacement easier to see.'},
  relay:{Housing:'The enclosure surrounds the illustrated control and contact parts.',Coil:'The block represents a magnetic control function in both models.',Contacts:'The moving contact changes the continuity of the conceptual path.'},
  drive:{Housing:'The enclosure supports the three functional blocks.',Input:'This block represents conversion from the input supply.',Link:'The center block represents an intermediate DC energy link.',Output:'The final block represents an ideal waveform supplied to the motion model.'},
}

function build(kind:Kind):EquipmentScene<ActivityProps> {
  const {model,box,cylinder,glow}=solids()
  if(kind==='actuator'){
    box('Housing',0x5179a5,[1.45,0.91,0.84],-0.68,0)
    const shaft=cylinder('Shaft',0xb8cbdc,0.114,1.54)
    shaft.rotation.z=Math.PI/2
    const flag=box('Flag',0x55d7ba,[0.13,0.56,0.29])
    return {model,update({values:[command],time}){
      const travel=position(command,time)
      shaft.position.x=0.03+0.86*travel
      flag.position.x=0.82+0.86*travel
    }}
  }
  box('Housing',0x4b6586,[3.1,1.65,0.17],0,0,-0.57)
  box('Housing',0x4b6586,[3.1,0.13,1.28],0,-0.8,-0.03)
  if(kind==='relay'){
    const coil=cylinder('Coil',0x8a70ad,0.29,0.45,0,-0.35,-0.05)
    coil.rotation.z=Math.PI/2
    const moving=box('Contacts',0xd4a16e,[1.13,0.15,0.34],0.47,0.18,0.13)
    box('Contacts',0xd4a16e,[1.07,0.15,0.34],-0.59,0.18,0.13)
    const signal=glow(0x66eaca,0.065)
    return {model,update({values:[closed,device],time}){
      moving.position.y=closed?0.18:0.51
      moving.rotation.z=closed?0:-0.25
      model.scale.z=device?1.27:1
      signal.position.set(-1.32+(closed?2.55:0.97)*((time*0.8)%1),0.22,0.45)
    }}
  }
  const stageLabels=['Input','Link','Output']
  for(let index=0;index<3;index++) box(stageLabels[index],[0x6793b9,0x9d78ab,0x429e8f][index],[0.82,0.78,0.66],(index-1)*0.96,-0.18)
  const rotor=new THREE.Group()
  rotor.position.set(1.15,0.60,0.36)
  model.add(rotor)
  partMesh(rotor,'Output',new THREE.BoxGeometry(0.88,0.10,0.12),0x8ee4cc)
  partMesh(rotor,'Output',new THREE.BoxGeometry(0.10,0.88,0.12),0x8ee4cc)
  const marker=glow(0xf1c37d,0.083)
  marker.position.set(-1.02,0.38,0.34)
  return {model,update({values:[frequency],time}){
    rotor.rotation.z=frequency*2.4*time
    marker.position.x=-1.38+2.35*((frequency*time)%1)
    marker.scale.setScalar(0.52+frequency)
  }}
}

export default function DriveViewer({kind,...state}:ActivityProps&{kind:Kind}){
  const [input,device]=state.values
  const travel=position(input,state.time)
  const rotation=fmt(state.time*135*input)
  const part=kind==='actuator'?'Shaft':kind==='relay'?'Contacts':'Output'
  const currentSummary=kind==='actuator'?'Virtual request '+fmt(input)+' gives displacement '+fmt(travel)+' pu during the repeated response.'
    :kind==='relay'?(device?'The contactor comparison. ':'The signal relay comparison. ')+(input?'The contacts touch and the dot crosses the path.':'The contacts separate and the moving dot stops before the gap.')
    :'Relative frequency '+input+' pu corresponds to '+input+' pu relative rotating-field speed at a fixed pole count. Rotor motion is illustrative.'
  return <EquipmentViewer kind={kind} build={build} state={state} title={'Selectable '+names[kind].toLowerCase()}
    initialPart={part} descriptions={partDescriptions[kind]}
    diagram={selected=><Frame label={names[kind]+' conceptual state'} summary={currentSummary}>
      {kind==='actuator'?<>
        <rect x="34" y="56" width="193" height="102" rx="11" fill="var(--surface)" stroke="var(--accent)" strokeWidth="3"/>
        <path d={'M179 107H'+(290+170*travel)} stroke="var(--muted)" strokeWidth="13"/>
        <rect x={285+170*travel} y="82" width="12" height="50" fill="var(--teal)"/>
        <text x="258" y="171">Virtual displacement · {fmt(travel)} pu</text>
      </>:kind==='relay'?<>
        <text x="31" y="44">{device?'Contactor comparison':'Signal relay comparison'} · {input?'Continuous':'Interrupted'} path</text>
        <path d="M34 107H248 M295 107H487" stroke="var(--accent)" strokeWidth="5"/>
        <path d={input?'M244 107H300':'M299 107L255 74'} stroke="#efaf72" strokeWidth="5"/>
        <circle cx={36+(input?450:194)*((state.time*0.8)%1)} cy="107" r="7" fill="var(--teal)"/>
      </>:<>
        <path d="M41 107H408" stroke="var(--accent)" strokeWidth="4"/>
        {['Input','DC link','Output'].map((label,i)=><g key={label}>
          <rect x={27+i*119} y="78" width="105" height="60" rx="8" fill="var(--surface)" stroke="var(--accent)"/>
          <text x={79+i*119} y="113" textAnchor="middle">{label}</text>
        </g>)}
        <path d="M432 72v68m-34 -34h68" stroke="var(--teal)" strokeWidth="4" transform={'rotate('+rotation+' 432 106)'}/>
        <text x="31" y="166">Relative frequency · {input} pu</text>
      </>}
      <text x="27" y="204">Selected · {selected}</text>
    </Frame>}/>
}
