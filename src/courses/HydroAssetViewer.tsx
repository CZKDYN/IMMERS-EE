import { hydroOutput } from './operatingPoints'
import BlenderTransformerViewer, { type EquipmentViewerAsset } from './BlenderTransformerViewer'
import { Frame, fmt } from './graphics'
import SystemStudyReadout from './SystemStudyReadout'
import { equipmentAssetPath } from './transformerAsset'
import type { ActivityProps } from './types'

const asset: EquipmentViewerAsset = {
  base: equipmentAssetPath('hydroelectric-energy'), manifest: 'hydroelectric-energy-components.json',
  equipmentName: 'hydroelectric teaching unit', viewerLabel: 'Hydroelectric teaching unit viewer',
  preview: 'assembled.webp', initialPose: 'cutaway',
  defaultParts: { assembled: 'housing', exploded: 'runner', cutaway: 'runner' },
  defaultLabel: 'Curved turbine runner',
}
const flowMarkers = ['water_marker', 'exit_marker']

export default function HydroAssetViewer({ values: [flow], time }: ActivityProps) {
  const output = fmt(hydroOutput(flow))
  const phase = (time * .56 * flow + .10 * flow) % 1
  const turn = -time * flow * 3
  return <BlenderTransformerViewer asset={asset}
    operationSample={{ seconds: phase * 3, visible: flow > 0 ? flowMarkers : [],
      rotationsX: { runner: turn, shaft: turn, rotor: turn } }}
    diagram={selected => <>
      <SystemStudyReadout title="Hydroelectric operating point" metrics={[
        { label: 'Relative water flow', value: fmt(flow)+' pu', share: flow*100 },
        { label: 'Relative electrical output', value: output+' pu', share: hydroOutput(flow)*100, emphasis: true },
      ]} note="With head fixed, relative output = 0.7 × relative flow." />
      <Frame label="Hydroelectric conversion path and relative output"
      summary={`At ${fmt(flow)} pu modeled water flow, relative electrical output is ${output} pu with head and conversion factor fixed.`}>
      <text x="28" y="34" fontWeight="600">Water flow, shaft rotation and electrical output</text>
      <path d="M43 87H138L220 121H455" fill="none" stroke="var(--accent)" strokeWidth="4" />
      <circle cx="221" cy="121" r="29" fill="var(--surface)" stroke="var(--line)" strokeWidth="2" />
      <path d="M221 101V141M201 121H241" stroke="var(--teal)" strokeWidth="5"
        transform={`rotate(${turn * 180 / Math.PI} 221 121)`} />
      {flow > 0 && <circle cx={43 + 164 * phase} cy={87 + 30 * Math.max(0, phase * 2 - 1)} r="6" fill="var(--accent)" />}
      <text x="319" y="100">Output · {output} pu</text>
      <rect x="319" y="138" width="145" height="13" rx="4" fill="var(--surface)" stroke="var(--line)" />
      <rect x="319" y="138" width={145 * .7 * flow} height="13" rx="4" fill="var(--teal)" />
      <text x="28" y="200" fill="var(--muted)">Selected · {selected}</text>
    </Frame></>} />
}
