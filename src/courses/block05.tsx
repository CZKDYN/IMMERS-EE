import type {ActivityProps} from './types'
import {Frame,Plot,fmt} from './graphics'

export function Resonance({values:[ratio,damping],time}:ActivityProps) {
  const amplitude=(r:number)=>r===0 ? 0 : 1/Math.hypot(2*damping,r-1/r)
  const cursor=time===0 ? ratio : (ratio+0.3*time)%3
  return <Plot label="Series RLC steady-state current magnitude" xLabel="Frequency ratio f/f₀" yLabel="Normalized current magnitude" xMax={3} yMax={5} fn={amplitude} marker={cursor}
    summary={'At f/f₀ = '+fmt(cursor)+', normalized current = '+fmt(amplitude(cursor))+'. At resonance the reactances cancel. Damping limits the peak to 1/(2ζ) = '+fmt(1/(2*damping))+'. Play scans independent steady-state solutions.'}/>
}
export function Phasor({values:[peak,f,phase],time}:ActivityProps) {
  const angle=(x:number)=>2*Math.PI*f*x+phase*Math.PI/180
  const sample=(x:number)=>peak*Math.sin(angle(x))
  return <><Plot label="Sine voltage in a moving time window" xLabel="Seconds from current instant" yLabel="Voltage (V)" xMax={2} yMax={4} yMin={-4} fn={x=>sample(x+time)} marker={0}
    summary={'Instantaneous voltage = '+fmt(sample(time))+' V. Blue point is the current instant. RMS = '+fmt(peak/Math.sqrt(2))+' V for this sinusoid.'}/>
    <Frame label="Rotating voltage phasor, imaginary-axis projection" summary={'Phasor length represents peak voltage. Its upward projection gives the sine trace; a positive phase advances the peak.'}>
    <path d="M145 112H365 M255 12V212" stroke="var(--muted)"/><circle cx="255" cy="112" r={peak*23} fill="none" stroke="var(--line)"/>
    <path d={'M255 112l'+(peak*23*Math.cos(angle(time)))+' '+(-23*sample(time))} stroke="var(--teal)" strokeWidth="5"/><text x="265" y="24">Im (V)</text><text x="370" y="118">Re (V)</text></Frame></>
}
