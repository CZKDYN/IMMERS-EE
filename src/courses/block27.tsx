import { lazy } from 'react'
import type { ActivityProps } from './types'
import { Plot } from './graphics'
import { inducedResponse, inductionPeriod } from './fieldMath'

const Viewer=lazy(()=>import('./FieldViewer'))
export const ElectricField=(props:ActivityProps)=><Viewer {...props} kind="electric"/>
export const MagneticField=(props:ActivityProps)=><Viewer {...props} kind="magnetic"/>
export function Induction(props:ActivityProps){
  return <><Viewer {...props} kind="induction"/>
    <Plot label="Induced response synchronized with relative motion" xLabel="Relative time" yLabel="Response (pu)"
      xMax={inductionPeriod} yMin={-1.2} yMax={1.2} fn={t=>inducedResponse(props.values[0],t)} marker={props.time%inductionPeriod}
      summary="The cursor uses the same normalized time as the magnet. Positive and negative peaks occur during motion. The response crosses zero at the turning points."/>
  </>
}
