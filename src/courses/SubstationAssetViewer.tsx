import { useMemo } from 'react'
import BlenderTransformerViewer, { type EquipmentViewerAsset } from './BlenderTransformerViewer'
import { Frame } from './graphics'
import { equipmentAssetPath } from './transformerAsset'
import type { ActivityProps } from './types'

const asset: EquipmentViewerAsset = {
  base: equipmentAssetPath('electrical-substation'), manifest: 'electrical-substation-components.json',
  equipmentName: 'electrical substation', viewerLabel: 'Electrical substation viewer',
  preview: 'assembled.webp', initialPose: 'assembled',
  defaultParts: { assembled: 'arrival_bus', exploded: 'transformer', cutaway: 'section_transformer' },
  defaultLabel: 'Arrival collection bus',
}
const phases = [
  { label: 'Arrival', detail: 'Incoming lines lead to a collection region that groups paths.', id: 'arrival_bus' },
  { label: 'Voltage conversion', detail: 'The transformer couples electrical energy between circuits at different voltage levels.', id: 'transformer' },
  { label: 'Departure', detail: 'The outgoing collection region passes energy toward the distribution network.', id: 'departure_bus' },
]
const visible = ['energy_marker']

export default function SubstationAssetViewer({ values: [stage], time }: ActivityProps) {
  const phase = phases[stage] ?? phases[0]
  const index = phases.indexOf(phase)
  const selection = useMemo(() => ({ id: phase.id }), [phase])
  const progress = time * .63 % 1
  return <BlenderTransformerViewer asset={asset} selectionRequest={selection}
    operationSample={{ seconds: 2 * index + 1.77 * progress, visible }}
    diagram={selected => <Frame label="Substation conceptual energy path" summary={phase.detail}>
      <rect x="20" y="16" width="480" height="188" rx="12" fill="var(--surface)" stroke="var(--muted)" />
      <text x="42" y="47" fontWeight="600">Follow the energy path</text>
      {phases.map((item, i) => <g key={item.id}>
        <rect x={42 + 149 * i} y="68" width="131" height="46" rx="7" fill="var(--bg)"
          stroke={item === phase ? 'var(--accent)' : 'var(--muted)'} strokeWidth={item === phase ? 2.5 : 1} />
        <text x={108 + 149 * i} y="96" textAnchor="middle">{item.label}</text>
      </g>)}
      <path d="M44 145H469" stroke="var(--muted)" strokeWidth="2" />
      <path d={`M${44 + 149 * index} 145h127`} stroke="var(--accent)" strokeWidth="4" />
      <circle cx={44 + 149 * index + 127 * progress} cy="145" r="7" fill="var(--teal)" />
      <text x="42" y="181" fill="var(--muted)">Selected · {selected}</text>
    </Frame>} />
}
