import * as THREE from 'three'
import EquipmentViewer, {type EquipmentScene} from './EquipmentViewer'
import { partMesh } from './equipmentGeometry'
import { Frame } from './graphics'
import type { ActivityProps } from './types'

type Kind = 'relay' | 'surge'
const relayLabels = ['Sensing','Decision','Response signal']

function buildSignalDevice(kind: Kind): EquipmentScene<ActivityProps> {
  const model = new THREE.Group()
  const box = (part: string, size: [number,number,number], color: number, x=0,y=0,z=0) =>
    partMesh(model,part,new THREE.BoxGeometry(...size),color,x,y,z)
  box('Housing',[3.07,1.6,0.14],0x4a6587,0,0,-0.43)
  for (const x of [-1.46,1.46]) box('Housing',[0.13,1.6,0.98],0x4a6587,x)
  box('Housing',[3.07,0.13,0.99],0x4a6587,0,-0.76)
  if (kind==='relay') {
    relayLabels.forEach((part,i)=>box(part,[0.66,0.70,0.64],[0x5b9ed1,0x46ae9b,0xd39866][i],-0.95+0.95*i,-0.04))
    const dot = new THREE.Mesh(new THREE.SphereGeometry(0.09,16,12),new THREE.MeshBasicMaterial({color:0x7ef8df}))
    model.add(dot)
    return {model,update({values:[recognized],time}){
      const travel=(time*0.9)%1
      dot.position.set(-1.25+(recognized?2.5:0.65)*travel,0.48,0.36)
    }}
  }
  box('Transient limiter',[0.79,0.88,0.15],0xd18d4f,0,-0.04,0.10)
  box('Path symbol',[2.30,0.10,0.18],0x6ea4d5,0,0.56,0.02)
  const indicator=new THREE.Mesh(new THREE.TorusGeometry(0.45,0.027,8,32),new THREE.MeshBasicMaterial({color:0xf3ad59}))
  indicator.position.set(0,-0.04,0.25)
  model.add(indicator)
  return {model,update({values:[transient]}){indicator.visible=transient===1}}
}

export default function SignalProtectionViewer({ kind, ...state }: ActivityProps & {kind:Kind}) {
  const relay = kind==='relay'
  const active = state.values[0] === 1
  const descriptions = relay ? {
    Housing:'The exterior shell represents the relay enclosure.',
    Sensing:'This conceptual block represents observation of a signal.',
    Decision:'This block represents recognizing the fictional event.',
    'Response signal':'This block sends a response signal. It is separate from the device that interrupts a power path.',
  } : {
    Housing:'The enclosure is a shell around the internal components.',
    'Transient limiter':'This block represents nonlinear response during a transient in the comparison.',
    'Path symbol':'The horizontal bar indicates the signal shown in the accompanying waveform plot.',
  }
  return <EquipmentViewer kind={kind} build={buildSignalDevice} state={state} descriptions={descriptions}
    title={relay?'Selectable protective relay blocks':'Selectable conceptual surge protection device'}
    initialPart={relay?'Sensing':'Transient limiter'}
    diagram={selected => relay ? <Frame label="Protective relay detection-to-response signal"
      summary={active?'The fictional event is recognized. Playback traces an abstract response signal from sensing through decision to output.':'The signal is observed and no response is illustrated for the reference case.'}>
      <text x="28" y="40">{active?'Abnormal event recognized':'Reference signal observed'}</text>
      {relayLabels.map((part,i)=><g key={part}>
        <rect x={26+i*162} y="67" width="143" height="48" rx="6" fill="var(--surface)" stroke="var(--accent)"/>
        <text x={98+i*162} y="94" textAnchor="middle">{part}</text>
      </g>)}
      <path d="M30 141H482" stroke="var(--muted)" strokeWidth="3"/>
      <circle cx={29+(active?451:137)*((state.time*0.9)%1)} cy="141" r="7" fill="var(--teal)"/>
      <text x="30" y="198">Selected · {selected}</text>
    </Frame> : <Frame label="Transient limiter conceptual model"
      summary={active?'The amber halo marks the transient comparison. The output plot shows reduced peak excursion during the illustrative pulse.':'With only the steady reference, the two traces coincide and the limiter is unhighlighted.'}>
      <rect x="165" y="56" width="191" height="109" rx="8" fill="var(--surface)" stroke="var(--muted)" strokeWidth="3"/>
      <path d="M43 109H477" stroke="var(--accent)" strokeWidth="5"/>
      <circle cx="260" cy="109" r="24" fill={active?'#efab62':'var(--bg)'} stroke="#efab62"/>
      <text x="260" y="38" textAnchor="middle">{active?'Transient comparison':'Steady reference'}</text>
      <text x="30" y="198">Selected · {selected}</text>
    </Frame>} />
}
