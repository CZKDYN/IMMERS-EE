import { lazy } from 'react'
import type { ActivityProps } from './types'
import { MachineLab,commonParts } from './machineViews'
import { Plot,fmt } from './graphics'
import { MachineFieldDiagram } from './MachineFieldDiagram'
import { equipmentAssetPath } from './transformerAsset'
import type { EquipmentViewerAsset } from './BlenderTransformerViewer'
const mint='#39c6ad', orange='#f59e47'
const EquipmentAsset = lazy(() => import('./BlenderTransformerViewer'))
const singlePhaseAsset: EquipmentViewerAsset = {
  base: equipmentAssetPath('single-phase-induction-motor'), manifest: 'single-phase-induction-motor-components.json',
  equipmentName: 'single-phase induction motor', viewerLabel: 'Single-phase induction motor viewer',
  preview: 'assembled.webp', initialPose: 'cutaway',
  defaultLabel: 'Laminated rotor core',
  defaultParts: { assembled: 'housing', exploded: 'rotor', cutaway: 'rotor' },
}
const resultant = ['field_resultant']
const decomposition = ['field_forward', 'field_reverse']

export function SinglePhase({values:[mode,initial],time}:ActivityProps) {
  const phase=time+initial*Math.PI/180
  const b=Math.cos(phase)
  const fields=mode===0?[{angle:b>=0?0:Math.PI,magnitude:Math.abs(b),color:mint}]
    :[{angle:phase,magnitude:0.5,color:mint},{angle:-phase,magnitude:0.5,color:orange}]
  const summary='Net horizontal field = '+fmt(b)+' per unit; transverse components cancel. '+(mode===0?'Teal shows the resultant.':'Teal and amber are equal counter-rotating components.')+' The rotor is held at standstill. Playback uses illustrative angular speed.'
  return <EquipmentAsset asset={singlePhaseAsset} operationSample={{seconds:phase,visible:mode===0?resultant:decomposition}}
    diagram={selected => <MachineFieldDiagram angle={0} fields={fields} selected={selected} summary={summary}/>}/>
}
export function DirectMotor({values:[initial,current],time}:ActivityProps) {
  const angle=initial*Math.PI/180+time
  const torque=(a:number)=>current*Math.abs(Math.sin(a))
  return <><MachineLab construction="armature" angle={angle} fields={[{angle:0,magnitude:1,color:mint}]}
    descriptions={{...commonParts,Stator:'Opposed stationary poles create an ideal uniform air-gap field.',Rotor:'The armature carries a loop whose magnetic moment interacts with the field.',Commutator:'Two copper segments exchange the loop connections every half-turn. The ideal model neglects the duration of reversal.'}}
    summary={'Teal shows the stationary field. With NB·area = 1 N·m/A, instantaneous ideal torque is '+fmt(torque(angle))+' N·m. Angle is swept at an imposed illustrative rate; the torque calculation does not determine the speed.'}/>
    <Plot label="Ideal commutated torque versus angle" xLabel="Rotor angle (degrees)" yLabel="Torque (N·m)" xMax={360} yMin={-2} yMax={2} marker={(angle*180/Math.PI)%360} fn={d=>torque(d*Math.PI/180)} summary="Commutation reverses loop current each half-turn so the torque retains its sign for a given signed supply current."/>
  </>
}
