import { lazy } from 'react'
import { Plot } from './graphics'
import type { ActivityProps } from './types'

const Viewer=lazy(()=>import('./DriveViewer'))
export const Actuator=(props:ActivityProps)=><Viewer {...props} kind="actuator"/>
export const RelayContactor=(props:ActivityProps)=><Viewer {...props} kind="relay"/>

export function Drive(props:ActivityProps) {
  const frequency=props.values[0]
  return <>
    <Viewer {...props} kind="drive"/>
    <Plot label="Normalized drive output waveform" xLabel="Time (reference cycles)" yLabel="Relative output (pu)"
      xMax={3} yMax={1.1} yMin={-1.1} fn={t=>Math.sin(2*Math.PI*frequency*t)} marker={(props.time*0.6)%3}
      summary={'At '+frequency+' pu relative frequency, the sine shows '+frequency+' cycles per reference cycle. In this fixed-pole comparison the rotating field speed scales with frequency.'}/>
  </>
}
