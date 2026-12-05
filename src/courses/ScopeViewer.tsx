import EquipmentViewer, {type EquipmentScene} from './EquipmentViewer'
import { solids } from './solidGeometry'
import { Frame, fmt } from './graphics'
import { scopeTrace } from './scopeMath'
import type { ActivityProps } from './types'

function buildScope():EquipmentScene<ActivityProps>{
  const {model,box,cylinder,glow}=solids()
  box('Enclosure',0x536582,[3.26,1.77,0.7])
  box('Screen',0x101d30,[2.21,1.35,0.08],-0.34,0,0.38)
  for(let i=0;i<8;i++) box('Screen',0x2a4357,[0.009,1.18,0.01],-1.32+i*0.28,0,0.424)
  for(let i=0;i<5;i++) box('Screen',0x2a4357,[2.03,0.009,0.01],-0.34,-0.48+i*0.24,0.426)
  for(const y of [-0.41,0,0.41]){
    const dial=cylinder('Illustrated controls',0x94aac4,0.13,0.10,1.14,y,0.39)
    dial.rotation.x=Math.PI/2
  }
  const trace=Array.from({length:48},()=>glow(0x58edbf,0.024))
  return {model,update({values:[a,f],time}){
    trace.forEach((dot,i)=>dot.position.set(-1.32+1.98*i/47,0.55*scopeTrace(a,f,2*i/47,time),0.456))
  }}
}
const descriptions={
  Enclosure:'The case supports the conceptual interface.',
  Screen:'The screen plots a synthetic signal in a time window.',
  'Illustrated controls':'The dials identify an interface part. The lesson sliders change two mathematical quantities.',
}

export default function ScopeViewer(props:ActivityProps){
  const [amplitude,frequency]=props.values
  const trace=Array.from({length:101},(_,i)=>
    (i?'L':'M')+fmt(60+4*i)+' '+fmt(106-60*scopeTrace(amplitude,frequency,2*i/100,props.time))).join(' ')
  return <EquipmentViewer kind="scope" build={buildScope} state={props} title="Selectable conceptual oscilloscope"
    initialPart="Screen" descriptions={descriptions}
    diagram={selected=><Frame label="Normalized oscilloscope trace"
      summary={'Peak amplitude '+amplitude+' pu and '+frequency+' cycles per relative time unit. The animation slides the same periodic trace through a fixed time window.'}>
      <text x="30" y="26">Relative signal versus time</text>
      <rect x="60" y="45" width="400" height="122" fill="var(--surface)" stroke="var(--muted)"/>
      <path d="M60 106H460M160 45v122m100 -122v122m100 -122v122" stroke="var(--muted)" opacity=".7" fill="none"/>
      <path d={trace} stroke="var(--teal)" strokeWidth="3" fill="none"/>
      <text x="60" y="190">0</text><text x="460" y="190" textAnchor="end">2 time units</text>
      <text x="29" y="214">Selected · {selected}</text>
    </Frame>}/>
}
