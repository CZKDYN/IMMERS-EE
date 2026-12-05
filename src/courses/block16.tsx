import { lazy } from 'react'
import type { ActivityProps } from './types'
import { Plot, fmt } from './graphics'

const JunctionViewer=lazy(()=>import('./JunctionViewer'))
const diode = (v:number)=>Math.max(0,(v-0.25)*1.2)
const transistor = (x:number)=>Math.min(1,1.5*x)

export function Diode(props:ActivityProps) {
  const bias=props.values[0]
  return <><JunctionViewer {...props} kind="diode"/>
    <Plot label="Piecewise ideal diode characteristic" xLabel="Signed bias (pu)" yLabel="Current (pu)"
      xMin={-1} xMax={1} yMax={1.2} fn={diode} marker={bias}
      summary={'At bias '+fmt(bias)+' pu, model current is '+fmt(diode(bias))+' pu. The corner and slope are fictional.'}/>
  </>
}

export function Transistor(props:ActivityProps) {
  return <><JunctionViewer {...props} kind="transistor"/>
    <Plot label="Bounded transistor response" xLabel="Abstract input" yLabel="Normalized output"
      xMax={1} yMax={1} fn={transistor} marker={props.values[0]}
      summary={'The example output is '+fmt(transistor(props.values[0]))+' pu. It increases with input until the model reaches its ceiling.'}/>
  </>
}

export const Led=(props:ActivityProps)=><JunctionViewer {...props} kind="led"/>
