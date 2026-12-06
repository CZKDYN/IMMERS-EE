import { lazy } from 'react'
import type { ActivityProps } from './types'
import { Plot, fmt } from './graphics'
import { MachineFieldDiagram } from './MachineFieldDiagram'
import { equipmentAssetPath } from './transformerAsset'
import type { EquipmentViewerAsset } from './BlenderTransformerViewer'

const EquipmentAsset = lazy(() => import('./BlenderTransformerViewer'))
const synchronousAsset: EquipmentViewerAsset = {
  base: equipmentAssetPath('synchronous-motor'), manifest: 'synchronous-motor-components.json',
  equipmentName: 'synchronous motor', viewerLabel: 'Synchronous motor viewer',
  preview: 'assembled.webp', initialPose: 'cutaway',
  defaultParts: { assembled: 'housing', exploded: 'rotor', cutaway: 'rotor' }, defaultLabel: 'Salient-pole rotor',
}
const synchronousFields = ['field_stator', 'field_rotor']
const generatorAsset: EquipmentViewerAsset = {
  base: equipmentAssetPath('electrical-generator'), manifest: 'electrical-generator-components.json',
  equipmentName: 'electrical generator', viewerLabel: 'Electrical generator viewer',
  preview: 'assembled.webp', initialPose: 'cutaway',
  defaultParts: { assembled: 'housing', exploded: 'loop', cutaway: 'loop' }, defaultLabel: 'Rotating copper loop',
}
const generatorField = [{ angle: 0, magnitude: 1, color: '#39c6ad' }]
const alternatorAsset: EquipmentViewerAsset = {
  base: equipmentAssetPath('alternator'), manifest: 'alternator-components.json',
  equipmentName: 'alternator', viewerLabel: 'Alternator viewer',
  preview: 'assembled.webp', initialPose: 'cutaway',
  defaultParts: { assembled: 'housing', exploded: 'rotor', cutaway: 'rotor' }, defaultLabel: 'Two-pole field rotor',
}
const revolvingField = ['field_rotor']

const rad = Math.PI / 180

export function Synchronous({ values: [lag], time }: ActivityProps) {
  const rotor = time - lag * rad
  const fields = [{ angle: time, magnitude: 1, color: '#39c6ad' }, { angle: rotor, magnitude: 0.72, color: '#ef9b5c' }]
  const summary = 'The field and rotor turn at the same illustrative speed of 1 rad/s. The rotor trails by ' + lag + '°. Normalized torque sin δ = ' + fmt(Math.sin(lag * rad)) + '. A larger steady lag increases torque over the displayed range.'
  return <EquipmentAsset asset={synchronousAsset}
    operationSample={{ seconds: rotor, visible: synchronousFields, rotationsX: { field_stator: time } }}
    diagram={selected => <MachineFieldDiagram angle={rotor} fields={fields} selected={selected} summary={summary} />} />
}

export function Generator({ values: [initial, speed, load], time }: ActivityProps) {
  const theta = initial * rad + speed * time
  const degrees = theta / rad
  const emf = (angle: number) => speed * Math.sin(angle * rad)
  const power = (angle: number) => load === 0 ? 0 : emf(angle)**2 / 2
  const voltage = emf(degrees)
  const visible = ['fixed_field', 'loop_normal']
  if (load !== 0 && Math.abs(voltage) >= 0.001) {
    visible.push(voltage > 0 ? 'output_positive' : 'output_negative')
  }
  const summary = 'For a peak flux linkage of 1 Wb-turn, λ = cos θ = ' + fmt(Math.cos(theta)) + ' Wb-turn. Rotation changes the linkage and induces ' + fmt(voltage) + ' V. ' + (load === 0 ? 'The open circuit delivers zero load power.' : 'The ideal load absorbs ' + fmt(power(degrees)) + ' W. At this prescribed speed the drive supplies equal mechanical power against an opposing torque of magnitude ' + fmt(power(degrees)/speed) + ' N·m.')
  return <>
    <EquipmentAsset asset={generatorAsset} operationSample={{ seconds: theta, visible }}
      diagram={selected => <MachineFieldDiagram angle={theta} fields={generatorField} selected={selected} summary={summary} />} />
    <Plot label="Induced voltage over one revolution" xLabel="Loop normal angle (degrees)" yLabel="Induced emf (V)"
      xMax={360} yMax={3} yMin={-3} fn={emf} marker={degrees%360}
      summary={'The dot follows the shaft angle. Peak emf is ' + speed + ' V because peak linkage is fixed and the angular speed is ' + speed + ' rad/s.'} />
    <Plot label="Mechanical input and load power" xLabel="Loop normal angle (degrees)" yLabel="Power (W)"
      xMax={360} yMax={4.5} fn={power} marker={degrees%360}
      summary={load === 0
        ? 'No current flows in the open circuit, so transferred power is zero at every angle.'
        : 'The overlap represents equal mechanical input and electrical output in this lossless model. Power is positive on both half-cycles because voltage and current reverse together.'} />
  </>
}

export function Alternator({ values: [initial, speed], time }: ActivityProps) {
  const theta = initial * rad + speed * time
  const phase = (offset: number) => (degrees: number) => speed * Math.sin((degrees - offset) * rad)
  const degrees = theta / rad
  const fields = [{ angle: theta, magnitude: 1, color: '#ef9b5c' }]
  const summary = 'Open-circuit phase emfs: A = ' + fmt(phase(0)(degrees)) + ' V, B = ' + fmt(phase(120)(degrees)) + ' V, C = ' + fmt(phase(240)(degrees)) + ' V. With balanced unit peak linkage, the three unrounded voltages sum to zero.'
  return <>
    <EquipmentAsset asset={alternatorAsset} operationSample={{ seconds: theta, visible: revolvingField }}
      diagram={selected => <MachineFieldDiagram angle={theta} fields={fields} selected={selected} summary={summary} />} />
    <Plot label="Three phase-displaced output voltages" xLabel="Electrical angle (degrees)" yLabel="Phase emf (V)"
      xMax={360} yMin={-3} yMax={3} fn={phase(0)} second={phase(120)} third={phase(240)} marker={degrees%360}
      summary="Blue solid: A. Teal dashed: B. Amber dotted: C. Each crest arrives one third of a cycle after the preceding phase." />
  </>
}
