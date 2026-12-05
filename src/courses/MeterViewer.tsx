import EquipmentViewer, {type EquipmentScene} from './EquipmentViewer'
import { solids } from './solidGeometry'
import { buildHandheldMeter } from './instrumentDetails'
import { Frame } from './graphics'
import { meterNames, meterSample, type MeterKind } from './instrumentData'
import type { ActivityProps } from './types'

const glyphs=['abcdef','bc','abdeg','abcdg','bcfg','acdfg','acdefg','abc','abcdefg','abcdfg']
const segments=[
  ['a',0,0.23],['b',0.145,0.12],['c',0.145,-0.12],['d',0,-0.23],
  ['e',-0.145,-0.12],['f',-0.145,0.12],['g',0,0],
] as const
const colors={voltmeter:0x4775a7,ammeter:0x567f86,ohmmeter:0x625889,wattmeter:0x4d6889}

function buildMeter(kind:MeterKind):EquipmentScene<ActivityProps>{
  if (kind === 'multimeter') return buildHandheldMeter()
  const {model,box,cylinder}=solids()
  box('Housing',colors[kind],[2.58,1.76,0.6])
  box('Display',0x122535,[1.99,0.64,0.075],0,0.46,0.326)
  const dial=cylinder('Mode dial',0x91abc4,0.23,0.10,0,-0.35,0.35)
  dial.rotation.x=Math.PI/2
  box('Mode dial',0x162c45,[0.05,0.22,0.08],0,-0.31,0.404)
  const digits=[-0.51,0,0.52].map(center=>segments.map(([letter,x,y])=>{
    const wide=['a','d','g'].includes(letter)
    return box('Display',0x56edc8,[wide?0.26:0.055,wide?0.055:0.17,0.04],center+x,0.46+y,0.382)
  }))
  const point=box('Display',0x56edc8,[0.065,0.065,0.05],-0.275,0.24,0.386)
  point.material.emissive.setHex(0x1b5e50)
  return {model,update({values:[index]}){
    const value=meterSample(kind,index).value.toFixed(2).replace('.','')
    digits.forEach((digit,i)=>digit.forEach((segment,j)=>{
      segment.visible=glyphs[Number(value[i])].includes(segments[j][0])
    }))
  }}
}

const descriptions={
  Housing:'The enclosure supports the conceptual instrument face.',
  Display:'The simulated display turns a synthetic quantity into a number and a unit.',
  'Mode dial':'This visual part represents the idea of a mode selector. The lesson controls choose synthetic examples.',
}

export default function MeterViewer({kind,...state}:ActivityProps&{kind:MeterKind}){
  const sample=meterSample(kind,state.values[0])
  return <EquipmentViewer studio={kind === 'multimeter'} kind={kind} build={buildMeter} state={state}
    title={'Selectable '+meterNames[kind].toLowerCase()} initialPart="Display" descriptions={descriptions}
    diagram={selected=><Frame label={meterNames[kind]+' synthetic reading'} summary={sample.detail}>
      <rect x="44" y="34" width="432" height="139" rx="11" fill="var(--surface)" stroke="var(--accent)" strokeWidth="2"/>
      <text x="67" y="65">{meterNames[kind]} · synthetic sample</text>
      <text x="68" y="126" fontSize="32" fill="var(--teal)">{sample.value.toFixed(2)} {sample.unit}</text>
      <text x="29" y="203">Selected · {selected}</text>
    </Frame>}/>
}
