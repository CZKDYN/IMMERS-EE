import * as THREE from 'three'
import EquipmentViewer, {type EquipmentScene} from './EquipmentViewer'
import { solids } from './solidGeometry'
import { fieldArrow } from './fieldArrow'
import { Frame, fmt } from './graphics'
import { inductionFlux, inductionPhase, inducedResponse, radians } from './fieldMath'
import type { ActivityProps } from './types'

type Kind='electric'|'magnetic'|'induction'
const descriptions={
  electric:{Source:'A point-source symbol carries the indicated sign.', 'Test marker':'A positive virtual test marker samples the direction and relative strength.'},
  magnetic:{'North pole':'Exterior arrows emerge from the north end.', 'South pole':'Exterior arrows enter the south end.', Support:'The base marks the orientation of the conceptual model.'},
  induction:{Magnet:'The magnet moves back and forth relative to the stationary coil.', Coil:'The coil represents an area where changing magnetic flux gives an induced response.'},
}
const labels={electric:'Electric field',magnetic:'Magnetic field',induction:'Electromagnetic induction'}

function buildField(kind:Kind):EquipmentScene<ActivityProps>{
  const {model,box,cylinder,glow}=solids()
  const findArrow=fieldArrow(model,0x58eec9)
  if(kind==='electric'){
    const source=cylinder('Source',0xefaa6d,0.22,0.31,-0.52)
    source.rotation.x=Math.PI/2
    const marker=cylinder('Test marker',0x6ca6e0,0.115,0.22)
    marker.rotation.x=Math.PI/2
    return {model,update({values:[distance,angle,sign]}){
      const a=radians(angle)
      const radial=new THREE.Vector3(Math.cos(a),Math.sin(a),0)
      source.material.color.setHex(sign?0x598fc8:0xefaa6d)
      marker.position.copy(radial).multiplyScalar(distance).add(new THREE.Vector3(-0.52,0,0))
      findArrow(marker.position,radial.multiplyScalar(sign?-1:1),0.21+0.34/(distance**2+0.48))
    }}
  }
  if(kind==='magnetic'){
    box('North pole',0xbf735f,[0.92,0.49,0.52],0.46)
    box('South pole',0x487cd0,[0.92,0.49,0.52],-0.46)
    box('Support',0x38516b,[2.11,0.10,0.70],0,-0.33)
    const paths=[0.66,0.88,1.12].flatMap((radius,index)=>[0,Math.PI/2,Math.PI,3*Math.PI/2].map(azimuth=>{
      const points=Array.from({length:21},(_,i)=>{
        const t=i*Math.PI/20
        return new THREE.Vector3(0.99*Math.cos(t),radius*Math.sin(t)*Math.cos(azimuth),radius*Math.sin(t)*Math.sin(azimuth))
      })
      const curve=new THREE.CatmullRomCurve3(points)
      const line=new THREE.Mesh(new THREE.TubeGeometry(curve,32,0.012,5),new THREE.MeshBasicMaterial({color:0x6396b1}))
      model.add(line)
      return {line,curve,index,arrow:fieldArrow(model,0x58eec9)}
    }))
    return {model,update({values:[density,direction]}){
      paths.forEach(({line,curve,index,arrow})=>{
        line.visible=index===0||density===1
        arrow(curve.getPoint(0.48),curve.getTangent(0.48),line.visible&&direction===1?0.19:0)
      })
    }}
  }
  const magnet=box('Magnet',0xcf876c,[0.84,0.37,0.43])
  for(let i=0;i<8;i++){
    const ring=new THREE.Mesh(new THREE.TorusGeometry(0.46,0.046,8,32),new THREE.MeshStandardMaterial({color:0xb97e48}))
    ring.userData.part='Coil'
    ring.rotation.y=Math.PI/2
    ring.position.x=0.45+i*0.085
    model.add(ring)
  }
  const response=glow(0x61f6cc,0.08)
  return {model,update({values:[amplitude],time}){
    magnet.position.x=-0.91+0.55*amplitude*Math.cos(inductionPhase(time))
    const emf=inducedResponse(amplitude,time)
    response.position.set(0.73,0.56,0.26)
    response.scale.setScalar(Math.abs(emf)*1.6)
    findArrow(response.position,new THREE.Vector3(0,Math.sign(emf),0),0.45*Math.abs(emf))
  }}
}

export default function FieldViewer({kind,...state}:ActivityProps&{kind:Kind}){
  const [first,second=0,third=0]=state.values
  const angle=radians(second)
  const x=160+75*first*Math.cos(angle), y=116-47*first*Math.sin(angle)
  const sign=third?-1:1
  const summary=kind==='electric'
    ? 'Relative strength '+fmt(1/first**2)+' at distance '+first+'. A positive test marker points '+(third?'toward the negative source.':'away from the positive source.')+' Arrow length is compressed for display.'
    : kind==='magnetic'
      ? (first?'More':'Fewer')+' conceptual field curves. '+(second?'Arrowheads point from N to S outside the magnet.':'Direction arrows are hidden.')+' The drawn spacing is illustrative.'
      : 'At this moment normalized flux is '+fmt(inductionFlux(first,state.time))+' and the induced response is '+fmt(inducedResponse(first,state.time))+'. The curve uses the same clock as the magnet.'
  return <EquipmentViewer kind={kind} state={state} build={buildField}
    title={'Selectable '+labels[kind].toLowerCase()+' model'} initialPart={Object.keys(descriptions[kind])[0]} descriptions={descriptions[kind]}
    diagram={selected=><Frame label={labels[kind]+' diagram'} summary={summary}>
      {kind==='electric'?<>
        <circle cx="160" cy="116" r="18" fill={third?'#4c7eb2':'#b57748'}/><text x="160" y="122" textAnchor="middle">{third?'−':'+'}</text>
        <circle cx={x} cy={y} r="9" fill="var(--accent)"/>
        <g transform={'translate('+x+' '+y+') rotate('+(-second+(sign<0?180:0))+')'}>
          <path d="M9 0H40" stroke="var(--teal)" strokeWidth="4"/><path d="M35 -6l10 6-10 6Z" fill="var(--teal)"/>
        </g>
        <text x="281" y="94">Distance · {first}</text><text x="281" y="124">Relative strength · {fmt(1/first**2)}</text>
        <text x="281" y="154">Field · {third?'inward ←':'outward →'}</text>
      </>:kind==='magnetic'?<>
        <rect x="133" y="100" width="244" height="38" rx="5" fill="var(--surface)" stroke="var(--accent)"/>
        <text x="157" y="124">S</text><text x="351" y="124">N</text>
        {(first?[26,48,71]:[47]).map(d=><g key={d}>
          <path d={'M377 116Q255 '+(116-d*1.8)+' 133 116 M377 120Q255 '+(120+d*1.6)+' 133 120'} stroke="var(--accent)" fill="none"/>
          {second===1&&<text x="252" y={109-d*.91} fill="var(--teal)">←</text>}
        </g>)}
        <text x="29" y="185">{first?'Dense overlay':'Sparse overlay'} · {second?'outside N → S':'direction hidden'}</text>
      </>:<>
        <rect x={94+65*first*Math.cos(inductionPhase(state.time))} y="94" width="105" height="35" rx="6" fill="#ad6955"/>
        <path d="M301 92v42m17 -42v42m17 -42v42m17 -42v42m17 -42v42" stroke="#d99e61" strokeWidth="7"/>
        <text x="52" y="51">Moving magnet → ←</text><text x="305" y="51">Fixed coil</text>
        <text x="28" y="180">Flux · {fmt(inductionFlux(first,state.time))} ··· Response · {fmt(inducedResponse(first,state.time))}</text>
      </>}
      <text x="30" y="207">Selected · {selected}</text>
    </Frame>}/>
}
