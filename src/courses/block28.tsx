import { lazy } from 'react'
import { Frame, Plot, fmt } from './graphics'
import type { ActivityProps } from './types'

export const Flux=lazy(()=>import('./FluxViewer'))

export function Faraday({values:[amplitude,frequency],time}:ActivityProps){
  const omega=2*Math.PI*frequency
  const moment=(time*0.64)%4
  const flux=(t:number)=>amplitude*Math.cos(omega*t)
  const response=(t:number)=>amplitude*omega*Math.sin(omega*t)
  return <div className="lesson-plot-pair">
    <Plot label="Prescribed ideal flux waveform" xLabel="Relative time" yLabel="Flux (pu)" xMax={4} yMin={-1} yMax={1}
      fn={flux} marker={moment} summary={'At the shared cursor, flux is '+fmt(flux(moment))+' pu. The cosine sets the flux shape.'}/>
    <Plot label="Negative rate of change of flux" xLabel="Relative time" yLabel="Response (pu)" xMax={4} yMin={-5} yMax={5}
      fn={response} marker={moment} summary={'At the same cursor, the negative rate of change is '+fmt(response(moment))+' pu. The response peak is '+fmt(amplitude*omega)+' pu.'}/>
  </div>
}

const directionNotes=[
  'Outward flux grows','Inward flux grows','Outward flux shrinks','Inward flux shrinks',
]
export function Lenz({values:[change]}:ActivityProps){
  const positive=change===0||change===3
  const arrow=(x:number,up:boolean,color:string)=><g transform={'translate('+x+' 125) rotate('+(up?0:180)+')'}>
    <path d="M0 36V-35" stroke={color} strokeWidth="7"/>
    <path d="M-9 -29L0 -44 9 -29Z" fill={color}/>
  </g>
  return <Frame label="Flux change and opposing induced response"
    summary={directionNotes[change]+'. The signed change points '+(positive?'outward and the response points inward.':'inward and the response points outward.')+' The response opposes the change in flux.'}>
    <text x="30" y="34">{directionNotes[change]}</text>
    <rect x="46" y="60" width="180" height="126" rx="9" fill="var(--surface)" stroke="var(--accent)"/>
    <rect x="293" y="60" width="180" height="126" rx="9" fill="var(--surface)" stroke="var(--teal)"/>
    <text x="136" y="79" textAnchor="middle">Change in flux</text><text x="383" y="79" textAnchor="middle">Induced response</text>
    {arrow(136,positive,'var(--accent)')}{arrow(383,!positive,'var(--teal)')}
    <text x="30" y="211">Up · outward reference ··· Down · inward reference</text>
  </Frame>
}
