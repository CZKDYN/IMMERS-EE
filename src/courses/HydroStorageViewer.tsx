import * as THREE from 'three'
import EquipmentViewer, {type EquipmentScene} from './EquipmentViewer'
import { solids } from './solidGeometry'
import { partMesh } from './equipmentGeometry'
import { Frame, fmt } from './graphics'
import { storageFraction } from './energyStorageMath'
import type { ActivityProps } from './types'

type Kind='hydro'|'storage'
const descriptions={
  hydro:{Water:'The blue region represents moving water with energy available for conversion.',Runner:'The wheel represents conversion of water energy into rotation.',Generator:'The generator represents conversion from shaft motion to electrical output.'},
  storage:{Housing:'The enclosure represents the system boundary.',Layers:'The simple layer stack represents a conceptual cell.',Indicator:'The rising or falling marker represents stored energy in the system, not an internal liquid level.'},
}

function build(kind:Kind):EquipmentScene<ActivityProps>{
  const {model,box,glow}=solids()
  if(kind==='storage'){
    box('Housing',0x506580,[2.56,0.14,1.42],0,-0.81)
    box('Housing',0x506580,[2.56,1.48,0.12],0,0,-0.6)
    for (let i=0;i<5;i++) box('Layers',i%2===0?0x486fa2:0xa27199,[0.84,0.14,0.88],-0.58,-0.53+i*0.24,0.0)
    const tank=box('Indicator',0x59d6b7,[0.65,1.24,0.71],0.63,0,0.1)
    return {model,update({values:[mode],time}){
      const fraction=storageFraction(mode,time)
      tank.scale.y=fraction
      tank.position.y=-0.68+0.62*fraction
    }}
  }
  const stream=box('Water',0x478ed0,[1.44,0.13,0.59],-0.96,0.65,0.37)
  stream.rotation.z=-0.38
  box('Generator',0x657b93,[0.82,0.65,0.8],0.92,-0.16,-0.21)
  const wheel=new THREE.Group()
  wheel.position.set(-0.07,-0.11,0.36)
  model.add(wheel)
  partMesh(wheel,'Runner',new THREE.SphereGeometry(0.17,18,12),0xe1b069)
  for(let i=0;i<7;i++){
    const angle=i*2*Math.PI/7
    const vane=partMesh(wheel,'Runner',new THREE.BoxGeometry(0.14,0.52,0.31),0xae875f,-Math.sin(angle)*0.34,Math.cos(angle)*0.34,0)
    vane.rotation.z=angle
  }
  const dots=Array.from({length:8},()=>glow(0x81c9ff,0.06))
  return {model,update({values:[flow],time}){
    wheel.rotation.z=-time*flow*3
    dots.forEach((dot,i)=>{
      const t=(i/8+time*0.5)%1
      dot.visible=i<Math.ceil(flow*8)
      dot.position.set(-1.52+t*2.69,0.87-t*0.82,0.65)
    })
  }}
}

export default function HydroStorageViewer({kind,...state}:ActivityProps&{kind:Kind}){
  const input=state.values[0]
  const fraction=kind==='storage'?storageFraction(input,state.time):0
  return <EquipmentViewer kind={kind} state={state} build={build}
    title={kind==='hydro'?'Selectable water-to-rotation model':'Selectable abstract storage cell'}
    initialPart={kind==='hydro'?'Runner':'Layers'} descriptions={descriptions[kind]}
    diagram={selected=><Frame label={kind==='hydro'?'Hydro conversion sketch':'Stored-energy diagram'}
      summary={kind==='hydro'?'At '+fmt(input)+' pu illustrative water flow the model gives '+fmt(input*0.7)+' pu electrical output at fixed head and efficiency. The marker motion is qualitative.'
        :'The fictional energy balance shows '+fmt(fraction*100)+'% stored energy. Playback repeats the same sampled interval.'}>
      {kind==='hydro'?<>
        <text x="30" y="36">Water motion → rotation → electrical output</text>
        <path d="M53 78H139L230 128H465" stroke="var(--accent)" strokeWidth="5" fill="none"/>
        <circle cx="236" cy="128" r="38" fill="var(--panel)" stroke="var(--muted)" strokeWidth="3"/>
        <path d="M236 92v72m-36 -36h72" stroke="var(--teal)" strokeWidth="5"
          transform={'rotate('+fmt(state.time*170*input)+' 236 128)'}/>
        {Array.from({length:Math.ceil(input*5)},(_,i)=><circle key={i} cx={53+160*((state.time*.63+i/5)%1)} cy={85+44*((state.time*.63+i/5)%1)} r="5" fill="var(--accent)"/>)}
        <text x="335" y="100">Output · {fmt(input*0.7)} pu</text>
      </>:<>
        <text x="26" y="39">{['Balanced interval','Net inward energy','Net outward energy'][input]}</text>
        <rect x="45" y="65" width="426" height="64" rx="7" fill="var(--surface)" stroke="var(--accent)"/>
        <rect x="45" y="65" width={426*fraction} height="64" rx="7" fill="var(--teal)"/>
        <text x="44" y="157">{fmt(fraction*100)}% of the reference energy</text>
      </>}
      <text x="28" y="205">Selected · {selected}</text>
    </Frame>}/>
}
