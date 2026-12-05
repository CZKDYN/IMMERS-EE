import EquipmentViewer, { type EquipmentScene } from './EquipmentViewer'
import { solids } from './solidGeometry'
import { Frame, fmt } from './graphics'
import type { ActivityProps } from './types'

type Kind='plc'|'sensor'
const names={plc:'Programmable logic controller',sensor:'Sensor'}
const signalColor=(signal:number)=>signal?'var(--teal)':'var(--muted)'
const parts={
  plc:{Housing:'The enclosure holds the functional blocks.', 'Input block':'Represents the fictional input flag.', 'Decision block':'Evaluates whether both simulated flags are enabled.', 'Output block':'Displays the result of the fictional decision.'},
  sensor:{Housing:'The body supports the sensing region.', 'Sensing face':'The region where an example stimulus is observed.', 'Response indicator':'This illustrative marker compares normalized sensor response.'},
}
const blocks=['Input block','Decision block','Output block']
const sensors=['Proximity','Light','Temperature']
const response=(stimulus:number,mode:number)=>mode===0?stimulus:mode===1?stimulus**0.5:0.2+0.6*stimulus

function build(kind:Kind):EquipmentScene<ActivityProps>{
  const {model,box,cylinder,glow}=solids()
  box('Housing',0x4c6a8e,[3.16,1.6,.18],0,0,-.57)
  box('Housing',0x4c6a8e,[3.16,.13,1.25],0,-.78,-.04)
  if(kind==='plc'){
    const indicators=blocks.map((label,i)=>{
      const x=(i-1)*0.99
      box(label,[0x5b9ed1,0x879fc0,0xcc9762][i],[0.84,0.91,0.75],x,-0.09)
      const bulb=glow(0x67f5d0,0.089)
      bulb.position.set(x,0.48,0.49)
      return bulb
    })
    return {model,update({values:[input,permit]}){
      const output=input*permit
      indicators.forEach((dot,i)=>dot.material.color.setHex([input,permit,output][i]?0x69f6d3:0x57667a))
    }}
  }
  const probe=cylinder('Sensing face',0xd29d76,0.28,1.48,-0.47,-0.06)
  probe.rotation.z=Math.PI/2
  const optical=box('Sensing face',0x4db3ac,[1.22,0.71,0.68],-0.35,-0.04)
  const thermal=cylinder('Sensing face',0x93b8dd,0.135,1.6,-0.45)
  thermal.rotation.z=Math.PI/2
  box('Response indicator',0x577696,[0.6,0.75,0.61],0.88)
  const bulb=glow(0x66f3cc,0.18)
  bulb.position.set(0.88,0.13,0.53)
  return {model,update({values:[stimulus,mode]}){
    [probe,optical,thermal].forEach((object,i)=>{object.visible=i===mode})
    bulb.scale.setScalar(0.25+response(stimulus,mode))
  }}
}

export default function AutomationDeviceViewer({kind,...state}:ActivityProps&{kind:Kind}){
  const [input,mode]=state.values
  const signal=response(input,mode)
  const output=input*mode
  return <EquipmentViewer kind={kind} build={build} state={state}
    title={'Selectable '+names[kind].toLowerCase()} initialPart="Housing" descriptions={parts[kind]}
    diagram={selected=><Frame label={kind==='plc'?'Fictional controller indicators':'Stimulus and sensor response'}
      summary={kind==='plc'?'Input '+input+', permission '+mode+', output '+output+'. The output flag lights when both fictional flags are active.'
        : sensors[mode]+' example. A stimulus of '+fmt(input)+' pu produces '+fmt(signal)+' pu in this fictional response curve. The shapes and curves are illustrative.'}>
      {kind==='plc'?blocks.map((name,i)=><g key={name}>
        <rect x={25+i*159} y="61" width="150" height="81" rx="7" fill="var(--surface)" stroke="var(--accent)"/>
        <circle cx={58+i*159} cy="85" r="9" fill={signalColor([input,mode,output][i])}/>
        <text x={109+i*159} y="126" textAnchor="middle">{name} · {[input,mode,output][i]}</text>
      </g>):<>
        <text x="27" y="43">{sensors[mode]} stimulus · {fmt(input)} pu</text>
        <rect x="28" y="67" width="458" height="41" rx="7" fill="var(--surface)" stroke="var(--accent)"/>
        <rect x="28" y="67" width={458*signal} height="41" rx="7" fill="var(--teal)"/>
        <text x="27" y="145">Simulated response · {fmt(signal)} pu</text>
      </>}
      <text x="28" y="199">Selected · {selected}</text>
    </Frame>}/>
}
