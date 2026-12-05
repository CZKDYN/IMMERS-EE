import { type ActivityProps } from './types'
import { Frame, Plot, fmt, Carriers } from './graphics'

export function Charge({values:[direction],time}:ActivityProps) {
  const sign = direction === 0 ? 1 : -1
  return <Frame label="Electron drift along a conductor" summary={'Field points '+(sign>0?'right':'left')+'; electrons drift '+(sign>0?'left':'right')+' because their charge is negative. Spacing and speed are illustrative.'}>
    <text x="45" y="58">Electric field {sign>0?'→':'←'}</text><Carriers speed={-sign*38} time={time}/>
    <text x="45" y="180">Electron drift {sign>0?'←':'→'} · negative carriers</text>
  </Frame>
}
export function Resistance({values:[v,r]}:ActivityProps) {
  return <Frame label="Potential difference across one ideal resistor" summary={'The current is '+fmt(v/r)+' A. At fixed resistance each extra volt increases current by '+fmt(1/r)+' A.'}>
    <path d="M80 85H238l10 -12 12 24 12 -24 12 24 12 -24 10 12H435V157H80Z" fill="none" stroke="currentColor" strokeWidth="3"/>
    <text x="180" y="58">{r} Ω · I = {fmt(v/r)} A →</text><rect x="52" y="103" width="65" height="30" fill="var(--surface)"/><text x="57" y="124">{v} V</text>
  </Frame>
}
export function Ohm({values:[v,r]}:ActivityProps) {
  return <Plot label="Current versus potential difference" xLabel="Voltage (V)" yLabel="Current (A)" xMax={12} yMax={6} fn={x=>x/r} marker={v} summary={'At '+v+' V the point lies at '+fmt(v/r)+' A. The slope is conductance, '+fmt(1/r)+' A/V.'}/>
}
