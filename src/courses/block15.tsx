import { lazy } from 'react'
import { demoTime, stepRise } from './electronicsMath'
import { Plot, fmt } from './graphics'
import type { ActivityProps } from './types'

const PassiveViewer = lazy(()=>import('./PassiveComponentViewer'))

export function Resistor(props: ActivityProps) {
  const resistance=props.values[1]
  return <>
    <PassiveViewer {...props} kind="resistor"/>
    <Plot label="Ideal resistor voltage-current relationship" xLabel="Voltage (V)" yLabel="Current (A)" xMax={6} yMax={6}
      fn={v=>v/resistance} marker={3}
      summary={'At 3 V the ideal '+resistance+' Ω element carries '+fmt(3/resistance)+' A. A larger resistance makes the line shallower.'}/>
  </>
}

export function Capacitor(props: ActivityProps) {
  const target=props.values[0]
  return <>
    <PassiveViewer {...props} kind="capacitor"/>
    <Plot label="Ideal capacitor charge rise" xLabel="Time in units of τ" yLabel="Charge magnitude" xMax={4} yMax={6}
      fn={t=>2*stepRise(t,target)} marker={demoTime(props.time)}
      summary={'The repeated academic step approaches '+2*target+' charge units. The parameter C is 2 in consistent normalized units, so |Q| = 2V throughout the rise.'}/>
  </>
}

export function Inductor(props: ActivityProps) {
  const target=props.values[0]
  return <>
    <PassiveViewer {...props} kind="inductor"/>
    <Plot label="Ideal inductor current step response" xLabel="Time in units of τ" yLabel="Current (pu)" xMax={4} yMax={3}
      fn={t=>stepRise(t,target)} marker={demoTime(props.time)}
      summary={'The repeated ideal series RL response approaches '+target+' pu. The illustrated flux is proportional to current for a fixed linear inductance.'}/>
  </>
}
