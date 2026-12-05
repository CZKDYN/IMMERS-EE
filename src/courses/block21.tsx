import { lazy } from 'react'
import { FlowDiagram } from './FlowDiagram'
import type { ActivityProps } from './types'

const Viewer=lazy(()=>import('./AutomationDeviceViewer'))
export const PLC=(props:ActivityProps)=><Viewer {...props} kind="plc"/>
export const Sensor=(props:ActivityProps)=><Viewer {...props} kind="sensor"/>

const processSteps=[
  'Sensing provides a fictional observation of an object in the drawing.',
  'The decision block evaluates whether the fictional condition is true.',
  'The response block represents an effect after the decision.',
]
export function Automation({values:[stage],time}:ActivityProps){
  return <FlowDiagram label="Fictional process information" steps={['Sense','Decide','Respond']}
    summary={processSteps[stage]+' The animation follows information through the chosen part of the model.'}
    focus={stage} time={time}/>
}
