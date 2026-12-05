import EquipmentViewer, { type EquipmentScene } from './EquipmentViewer'
import { solids } from './solidGeometry'
import { Frame, fmt } from './graphics'
import type { ActivityProps } from './types'

export type Junction = 'diode' | 'transistor' | 'led'
const colors = { n: 0x5e9cde, p: 0xb06f9f, junction: 0xe1a875, casing: 0x526c8a }
const names = {diode:'Diode',transistor:'Transistor',led:'LED'}

function buildJunction(kind: Junction): EquipmentScene<ActivityProps> {
  const {model,box,glow}=solids()
  box('Substrate',colors.casing,[2.9,0.18,1.45],0,-0.65)
  if(kind==='transistor'){
    box('Emitter',colors.n,[0.95,0.93,1.13],-0.89,-0.06)
    box('Base',colors.p,[0.24,0.93,1.13],-0.28,-0.06)
    box('Collector',colors.n,[1.38,0.93,1.13],0.55,-0.06)
    const carriers=Array.from({length:7},()=>glow(0x64f8d9,0.067))
    return {model,update({values:[signal]}){
      carriers.forEach((dot,i)=>{
        dot.position.set(-1.15+i*0.38,0.56,0.3)
        dot.visible=i<Math.round(signal*7)
      })
    }}
  }
  box('P region',colors.p,[1.1,0.93,1.13],-0.75,-0.06)
  box('N region',colors.n,[1.1,0.93,1.13],0.75,-0.06)
  const center=box('Junction',colors.junction,[0.4,0.93,1.13],0,-0.06)
  if(kind==='diode') return {model,update({values:[bias]}){center.scale.y=1-bias*0.24}}
  const lens=box('Optical layer',0x8db9cb,[2.62,0.14,1.28],0,0.59)
  lens.material.transparent=true
  lens.material.opacity=0.63
  const photons=Array.from({length:8},()=>glow(0xffc15c,0.08))
  return {model,update({values:[input],time}){
    photons.forEach((photon,i)=>{
      const rise=(i*0.14+time*0.8)%1
      photon.visible=i<Math.round(input*8)
      photon.position.set(Math.cos(i*2.4)*rise,0.72+rise*0.72,Math.sin(i*2.4)*rise*0.54)
    })
  }}
}

const common = {Substrate:'The support layer holds the conceptual semiconductor regions.'}
const parts = {
  diode:{...common,'P region':'Positive holes are the majority carriers here.','N region':'Electrons are the majority carriers here.',Junction:'The junction region presents a barrier that changes with the applied polarity.'},
  transistor:{...common,Emitter:'This region supplies carriers in the illustrated bipolar model.',Base:'A thin control region influences how many carriers reach the collector.',Collector:'This region receives carriers and represents the response side.'},
  led:{...common,'P region':'This region supplies holes.','N region':'This region supplies electrons.',Junction:'Carrier recombination can release energy as photons.','Optical layer':'The optical surface illustrates how light leaves the active region.'},
}

export default function JunctionViewer({kind,...state}:ActivityProps & {kind:Junction}) {
  const input=state.values[0]
  const regions=kind==='transistor'?['Emitter','Base','Collector']:['P region','Junction','N region']
  const summary=kind==='diode' ? 'At '+fmt(input)+' normalized bias, the amber region represents the junction barrier. Positive bias lowers the illustrated barrier.'
    : kind==='transistor' ? 'The abstract input is '+fmt(input)+'. More teal markers represent a larger output response.'
    : 'At '+fmt(input)+' normalized input, more recombination is represented by more outward photon markers. Their speed and spacing are illustrative.'
  return <EquipmentViewer kind={kind} build={buildJunction} state={state}
    title={'Selectable '+names[kind]+' cross-section'} initialPart={regions[1]} descriptions={parts[kind]}
    diagram={selected=><Frame label={names[kind]+' regions and state'} summary={summary}>
      {regions.map((region,i)=><g key={region}>
        <rect x={40+150*i} y={kind==='diode'&&i===1 ? 72+input*8 : 72} width="140"
          height={kind==='diode'&&i===1 ? 70-input*16 : 70}
          fill={['#784d76','#8f673c','#315d8b'][i]} stroke={selected===region?'var(--teal)':'var(--muted)'} strokeWidth="2"/>
        <text x={110+150*i} y="115" textAnchor="middle" fill="#fff">{region}</text>
      </g>)}
      {kind!=='diode'&&Array.from({length:Math.round(input*8)},(_,i)=><circle key={i} cx={104+i*41} cy={kind==='led'?53-22*((state.time+i*0.15)%1):51} r="5" fill={kind==='led'?'#ffbd57':'var(--teal)'}/>)}
      <text x="30" y="177">Simulated input · {fmt(input)}</text><text x="30" y="205">Selected · {selected}</text>
    </Frame>}/>
}
