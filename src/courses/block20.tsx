import { Plot, fmt } from './graphics'
import { FlowDiagram } from './FlowDiagram'
import type { ActivityProps } from './types'

const examples=[
  {name:'Solar PV',steps:['Sunlight','Semiconductor','Electric output'], fraction:0.3},
  {name:'Wind',steps:['Moving air','Rotor motion','Electric output'], fraction:0.5},
  {name:'Geothermal heat',steps:['Underground heat','Heat transfer','Useful heat'], fraction:0.6},
] as const

export function RenewableConversion({values:[source,input],time}:ActivityProps){
  const scenario=examples[source]
  const converted=input*scenario.fraction
  return <>
    <FlowDiagram label={scenario.name+' energy path'} steps={scenario.steps} time={time}
      summary={'Of '+input+' fictional input units, '+fmt(converted)+' reach the named output and '+fmt(input-converted)+
        ' remain in other forms. The fractions are chosen for comparison and do not describe actual equipment.'}/>
    <div className="learning-progress" role="meter" aria-label="Fraction reaching the illustrated output"
      aria-valuemin={0} aria-valuemax={100} aria-valuenow={scenario.fraction*100}>
      <span className="is-active" style={{flexBasis:scenario.fraction*100+'%',flexGrow:0}} />
    </div>
  </>
}

export function Inverter({values:[mode],time}:ActivityProps){
  const dc=()=>0.7
  const ac=(t:number)=>0.8*Math.sin(t*2*Math.PI)
  const dot=(time*0.6)%2
  return <Plot label="DC input and ideal AC representation" xLabel="Time (cycles)" yLabel="Voltage (pu)"
    xMax={2} yMax={1} yMin={-1} fn={mode===0?dc:ac} second={dc} marker={dot}
    summary={mode===0?'Input view. The marker traverses a steady positive DC value of 0.7 pu.'
      :'Conversion view. The blue ideal AC trace changes sign and the dashed DC reference remains steady. The marker tracks the waveform over time.'}/>
}
