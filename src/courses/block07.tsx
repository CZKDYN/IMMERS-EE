import { lazy, useMemo, useState } from 'react'
import type { ActivityProps } from './types'
import { Plot, fmt } from './graphics'
import { MachineFieldDiagram } from './MachineFieldDiagram'
import { equipmentAssetPath } from './transformerAsset'
import type { EquipmentViewerAsset } from './BlenderTransformerViewer'
import { generatorCurves, generatorPoint } from './generatorMath'
import SystemStudyReadout from './SystemStudyReadout'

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
const generatorField = [{ angle: 0, magnitude: 1, color: 'var(--teal)', label: 'Fixed magnetic field B' }]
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
  const closed = load !== 0
  const [inspection, inspect] = useState<number | null>(null)
  const { theta, degrees, linkage } = generatorPoint(initial, speed, time)
  const { voltage: emf, power } = useMemo(() => generatorCurves(speed, closed), [closed, speed])
  const voltage = emf(degrees)
  const delivered = power(degrees)
  const visible = ['fixed_field', 'loop_normal']
  if (closed && Math.abs(voltage) >= 0.001) {
    visible.push(voltage > 0 ? 'output_positive' : 'output_negative')
  }
  return <>
    <EquipmentAsset asset={generatorAsset} operationSample={{ seconds: theta, visible }}
      diagram={selected => <div className="engineering-dashboard">
        <SystemStudyReadout title="Generator operating point" metrics={[
          { label: 'Rotor angle', value: fmt(degrees)+'°' },
          { label: 'Angular speed', value: fmt(speed)+' rad/s' },
          { label: 'Induced voltage', value: fmt(voltage)+' V', emphasis: true },
          { label: 'Delivered load power', value: fmt(delivered)+' W', emphasis: true },
          { label: 'Output circuit', value: closed?'Ideal 2 Ω load':'Open circuit' },
          { label: 'Flux linkage', value: fmt(linkage)+' Wb-turn' },
        ]} />
        <MachineFieldDiagram angle={theta} fields={generatorField} selected={selected} axisLabel="Loop normal"
          summary="The loop normal rotates while the magnetic field stays fixed. θ is measured from the field direction." />
        <div className="lesson-plot-pair">
          <Plot label="Induced voltage over one revolution" xLabel="Loop normal angle (°)" yLabel="Induced emf (V)"
            xMax={360} yMax={speed} yMin={-speed} fn={emf} marker={degrees} legend={['Induced emf']} yUnit="V"
            inspected={inspection} onInspect={inspect}
            summary="The live cursor follows the loop normal. The voltage curve shows a full revolution at the selected speed." />
          <Plot label="Mechanical input and load power" xLabel="Loop normal angle (°)" yLabel="Power (W)"
            xMax={360} yMax={speed**2/2} fn={power} marker={degrees} legend={['Load and drive']} yUnit="W"
            inspected={inspection} onInspect={inspect}
            summary={closed?'The load and drive power are equal in this lossless example. Both half-cycles deliver power.'
              :'The open circuit carries zero current. The induced voltage can be nonzero while delivered load power stays at zero.'} />
        </div>
        <section className="engineering-equations" aria-label="Generator equations">
          <h3>Flux linkage, voltage and power</h3>
          <ul><li>λ = cos θ Wb-turn with the fixed peak linkage of 1 Wb-turn.</li>
            <li>e = −dλ/dt = ω sin θ V.</li>
            <li>{closed?'P = e² / R with R = 2 Ω.':'P = 0 W while the output circuit is open.'}</li></ul>
          {closed && <p>The opposing torque magnitude at this instant is {fmt(delivered/speed)} N·m.</p>}
        </section>
      </div>} />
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
      legend={['Phase A','Phase B','Phase C']} yUnit="V"
      summary="Blue solid: A. Teal dashed: B. Amber dotted: C. Each crest arrives one third of a cycle after the preceding phase." />
  </>
}
