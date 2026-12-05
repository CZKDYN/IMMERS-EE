import { Frame, Plot, fmt } from './graphics'
import type { ActivityProps } from './types'

export function Interface({values:[baseline,target],time}:ActivityProps) {
  const displayed=Math.max(0,Math.min(10,baseline+0.8*Math.sin(time*2.3)))
  const delta=displayed-target
  const matched=Math.abs(delta)<=0.5
  const status=matched?'Near target':delta<0?'Below target':'Above target'
  const color=matched?'var(--teal)':'#efaf71'
  return <Frame label="Fictional process interface"
    summary={'Displayed '+fmt(displayed)+' units, comparison target '+target+' units. Status: '+status+'. The fictional reading varies around the baseline during playback.'}>
    <rect x="17" y="19" width="486" height="187" rx="11" fill="var(--surface)" stroke="var(--muted)" strokeWidth="2"/>
    <text x="32" y="42">Synthetic process</text>
    <circle cx="365" cy="39" r="7" fill={color}/>
    <text x="382" y="44" fill={color}>{status}</text>
    <text x="44" y="81">Displayed value</text><text x="262" y="81">Comparison target</text>
    <text x="44" y="108" fontSize="20">{fmt(displayed)} units</text><text x="262" y="108" fontSize="20">{target} units</text>
    <rect x="45" y="127" width="425" height="20" rx="5" fill="var(--bg)" stroke="var(--muted)"/>
    <rect x="45" y="127" width={42.5*displayed} height="20" rx="5" fill="var(--accent)"/>
    <path d={'M'+(45+42.5*target)+' 119v35'} stroke="#efaf71" strokeWidth="3"/>
    <text x="45" y="181">Blue · displayed value</text><text x="249" y="181">Amber tick · target</text>
  </Frame>
}

export function Control({values:[mode,target],time}:ActivityProps) {
  const correcting=mode===0
  const initial=2
  const response=(t:number)=>correcting? target+(initial-target)*Math.exp(-t) : initial
  const sample=(time*0.83)%5
  return <>
    <Plot label="Fictional process response" xLabel="Relative time" yLabel="Synthetic value"
      xMax={5} yMax={10} fn={response} second={()=>target} marker={sample}
      summary={(correcting?'With feedback, the example closes the gap gradually.':'Without correction, the fictional process stays at its initial value.')+
        ' Blue is the process and dashed teal is the target. The sampled value is '+fmt(response(sample))+'.'}/>
    <Frame label="Generic feedback loop" summary={correcting
      ? 'The teal return marker represents a measurement sent back to the comparison block.'
      : 'In the comparison case the return path is inactive. The drawing supplies no real process commands.'}>
      <rect x="49" y="64" width="154" height="60" rx="7" fill="var(--surface)" stroke="var(--accent)"/>
      <rect x="321" y="64" width="154" height="60" rx="7" fill="var(--surface)" stroke="var(--accent)"/>
      <text x="126" y="98" textAnchor="middle">Compare</text><text x="398" y="98" textAnchor="middle">Process</text>
      <path d="M203 94H316" stroke="var(--accent)" strokeWidth="4"/>
      <path d="M310 87l12 7-12 7Z" fill="var(--accent)"/>
      <path d="M396 125V165H127V125" fill="none" stroke={correcting?'var(--teal)':'var(--muted)'} strokeWidth="3" strokeDasharray={correcting?undefined:'6 5'}/>
      {correcting&&<circle cx={396-269*((time*0.9)%1)} cy="165" r="6" fill="var(--teal)"/>}
      <text x="260" y="201" textAnchor="middle">{correcting?'Measurement returns to comparison':'Comparison case · no correction'}</text>
    </Frame>
  </>
}
