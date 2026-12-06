import { lazy } from 'react'
import { FlowDiagram } from './FlowDiagram'
import type { ActivityProps } from './types'

const Viewer=lazy(()=>import('./HydroStorageViewer'))
const HydroViewer=lazy(()=>import('./HydroAssetViewer'))
export const Hydro=(props:ActivityProps)=><HydroViewer {...props}/>
export const Storage=(props:ActivityProps)=><Viewer {...props} kind="storage"/>

const notes=[
  'Heat in rock and fluids provides the thermal source.',
  'The conceptual transfer moves some thermal energy to a useful process.',
  'A useful heat output or a generator can receive part of the transferred energy.',
]
export function Geothermal({values:[stage],time}:ActivityProps){
  return <FlowDiagram label="Geothermal heat path" steps={['Heat source','Heat transfer','Useful output']}
    focus={stage} time={time} summary={notes[stage]+' The dot represents the direction of energy transfer.'}/>
}
