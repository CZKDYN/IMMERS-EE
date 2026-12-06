import { Frame, Plot, fmt } from './graphics'
import SystemStudyReadout from './SystemStudyReadout'
import type { ActivityProps } from './types'

const examples=[
  {name:'Solar PV',steps:['Sunlight','Semiconductor','Electric output'], fraction:0.3},
  {name:'Wind',steps:['Moving air','Rotor motion','Electric output'], fraction:0.5},
  {name:'Geothermal heat',steps:['Underground heat','Heat transfer','Useful heat'], fraction:0.6},
] as const

export function RenewableConversion({values:[source,input],time}:ActivityProps){
  const scenario=examples[source]
  const converted=input*scenario.fraction
  const remainder=input-converted
  const cursor=time*.7%1
  const band=input*1.83
  return <>
    <Frame label={scenario.name+' energy path'}
      summary={'Of '+input+' fictional input units, '+fmt(converted)+' reach '+scenario.steps[2].toLowerCase()+
        ' and '+fmt(remainder)+' remain in other forms. The branch widths encode those amounts.'}>
      <text x="26" y="30" fontWeight="600">{scenario.name} · energy balance</text>
      <path d="M74 111H285" fill="none" stroke="#c78f62" strokeWidth={band} opacity=".72" />
      <path d="M285 111C341 111 365 79 438 79" fill="none" stroke="var(--teal)" strokeWidth={band*scenario.fraction} opacity=".7" />
      <path d="M285 111C341 111 365 158 438 158" fill="none" stroke="var(--accent)" strokeWidth={band*(1-scenario.fraction)} opacity=".5" />
      <rect x="23" y="86" width="107" height="50" rx="7" fill="var(--bg)" stroke="var(--line)" />
      <rect x="184" y="80" width="122" height="61" rx="7" fill="var(--bg)" stroke="var(--line)" />
      <rect x="387" y="57" width="109" height="44" rx="7" fill="var(--bg)" stroke="var(--teal)" />
      <rect x="387" y="136" width="109" height="44" rx="7" fill="var(--bg)" stroke="var(--accent)" />
      <text x="76" y="108" textAnchor="middle" fontSize="12">{scenario.steps[0]}</text>
      <text x="76" y="127" textAnchor="middle" fontWeight="700">{input} units</text>
      <text x="245" y="115" textAnchor="middle" fontSize="13">{scenario.steps[1]}</text>
      <text x="441" y="76" textAnchor="middle" fontSize="12">{scenario.steps[2]}</text>
      <text x="441" y="93" textAnchor="middle" fontWeight="700">{fmt(converted)} units</text>
      <text x="441" y="154" textAnchor="middle" fontSize="12">Other forms</text>
      <text x="441" y="173" textAnchor="middle" fontWeight="700">{fmt(remainder)} units</text>
      <circle data-flow-marker cx={133+47*cursor} cy="111" r="5" fill="#f4c186" />
      <circle cx={308+74*cursor} cy={111-30*cursor} r="4" fill="var(--teal)" />
      <circle cx={308+74*cursor} cy={111+44*cursor} r="4" fill="var(--accent)" />
      <text x="26" y="211" fill="var(--muted)">Named output + other forms = fictional input</text>
    </Frame>
    <SystemStudyReadout title="Conversion energy accounting" metrics={[
      { label: 'Input energy', value: input+' units' },
      { label: scenario.steps[2], value: fmt(converted)+' units', emphasis: true, share: scenario.fraction*100 },
      { label: 'Other forms', value: fmt(remainder)+' units', share: (1-scenario.fraction)*100 },
      { label: 'Output fraction', value: fmt(scenario.fraction*100)+'%' },
    ]} note="The assigned fractions are fictional and support comparison across these examples." />
  </>
}

export function Inverter({values:[mode],time}:ActivityProps){
  const dc=()=>0.7
  const ac=(t:number)=>0.8*Math.sin(t*2*Math.PI)
  const dot=(time*0.6)%2
  return <>
    <Plot label="DC input and ideal AC representation" xLabel="Time (cycles)" yLabel="Voltage (pu)"
      xMax={2} yMax={1} yMin={-1} fn={mode===0?dc:ac} second={mode===1?dc:undefined} marker={dot}
      legend={mode===0?['DC input']:['Ideal AC output','DC input']} yUnit="pu"
      summary={mode===0?'The marker traverses the steady DC input of +0.7 pu.'
        :'The solid ideal AC output alternates above and below zero. The dashed DC input remains at +0.7 pu.'}/>
    <SystemStudyReadout title="Inverter waveform comparison" metrics={[
      { label: 'DC input', value: '+0.7 pu' },
      { label: 'Displayed trace', value: mode===0?'Steady DC':'Ideal AC', emphasis: true },
      { label: 'Voltage at cursor', value: (mode===0?'+0.7':fmt(ac(dot)))+' pu' },
      { label: 'Trace range', value: mode===0?'Constant':'−0.8 to +0.8 pu' },
    ]} note={mode===0?'The input stays positive across the two-cycle window.'
      :'The ideal output is +0.8 pu at a quarter cycle and −0.8 pu at three quarters.'}/>
  </>
}
