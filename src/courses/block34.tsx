import { Frame, Plot, fmt } from './graphics'
import type { ActivityProps } from './types'

export function Feedback({values:[gain,bias],time}:ActivityProps){
  const cursor=time%6
  const final=1-gain*bias/(1+gain)
  const output=(t:number)=>final*(-Math.expm1(-(1+gain)*t))
  const error=(t:number)=>1-output(t)-bias
  const correction=gain*error(cursor)
  return <>
    <Frame label="Feedback with a measurement offset"
      summary={'Measured error '+fmt(error(cursor))+' gives correction '+fmt(correction)+'. The return path carries output plus the chosen offset.'}>
      <text x="24" y="30">Error · reference − measurement</text>
      <rect x="32" y="57" width="133" height="55" rx="8" fill="var(--surface)" stroke="var(--accent)"/>
      <rect x="196" y="57" width="126" height="55" rx="8" fill="var(--surface)" stroke="var(--accent)"/>
      <rect x="352" y="57" width="131" height="55" rx="8" fill="var(--surface)" stroke="var(--accent)"/>
      <text x="99" y="89" textAnchor="middle">Compare</text><text x="259" y="89" textAnchor="middle">Gain · {gain}</text><text x="417" y="89" textAnchor="middle">Output</text>
      <path d="M165 85h28m129 0h27" stroke="var(--accent)" strokeWidth={3+Math.abs(correction)}/>
      <path d="M185 79l11 6-11 6ZM341 79l11 6-11 6Z" fill="var(--accent)"/>
      <path d="M416 115v39H100v-35" fill="none" stroke="var(--teal)" strokeWidth="3"/>
      <path d="M94 127l6 -12 6 12Z" fill="var(--teal)"/>
      <circle cx={416-316*((time*0.8)%1)} cy="154" r="6" fill="var(--teal)"/>
      <text x="34" y="201">Returned measurement · {fmt(output(cursor)+bias)}</text>
    </Frame>
    <Plot label="Measured error over time" xLabel="Relative time" yLabel="Measured error" xMax={6}
      yMin={-0.5} yMax={1.5} fn={error} marker={cursor}
      summary={'Measured error tends to '+fmt(1-final-bias)+'. Actual output tends to '+fmt(final)+'. A measurement offset can change the apparent error.'}/>
  </>
}

export function Transfer({values:[preset,gain,tau],time}:ActivityProps){
  const response=(t:number)=>{
    const scaled=t/tau
    const tail=Math.exp(-scaled)
    return gain*(1-tail*(preset?1+scaled:1))
  }
  return <Plot label="Ideal response determined by a transfer function" xLabel="Relative time" yLabel="Output" xMax={9} yMax={2}
    fn={response} second={()=>gain} marker={time%9} summary={(preset?'Two identical lags · G(s) = K/(τs + 1)².':'Single lag · G(s) = K/(τs + 1).')+
      ' Gain '+gain+' sets the long-time output for a unit step, and time scale '+tau+' stretches the trace.'}/>
}

export function Response({values:[damping,speed],time}:ActivityProps){
  const beta=Math.sqrt(1-damping**2)
  const angular=speed*beta
  const response=(t:number)=>1-Math.exp(-damping*speed*t)*(Math.cos(angular*t)+damping/beta*Math.sin(angular*t))
  const peak=100*Math.exp(-damping*Math.PI/beta)
  return <Plot label="Standard underdamped second-order response" xLabel="Relative time" yLabel="Output" xMax={10} yMax={1.8}
    fn={response} second={()=>1} marker={time%10}
    summary={'First peak at time '+fmt(Math.PI/angular)+' exceeds the final value by '+fmt(peak)+'%. Larger damping reduces the overshoot in this ideal family.'}/>
}
