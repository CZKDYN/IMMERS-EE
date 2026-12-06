import { useMemo } from 'react'
import BlenderTransformerViewer, { type EquipmentViewerAsset } from './BlenderTransformerViewer'
import { Frame } from './graphics'
import { equipmentAssetPath } from './transformerAsset'

const currentTransformer: EquipmentViewerAsset = {
  base: equipmentAssetPath('current-transformer'), manifest: 'current-transformer-components.json',
  equipmentName: 'current transformer', viewerLabel: 'Current transformer viewer',
  preview: 'assembled.webp', initialPose: 'cutaway',
  defaultParts: { assembled: 'head', exploded: 'primary', cutaway: 'primary' },
  defaultLabel: 'One-turn primary conductor',
}
const voltageTransformer: EquipmentViewerAsset = {
  base: equipmentAssetPath('voltage-transformer'), manifest: 'voltage-transformer-components.json',
  equipmentName: 'voltage transformer', viewerLabel: 'Voltage transformer viewer',
  preview: 'assembled.webp', initialPose: 'cutaway',
  defaultParts: { assembled: 'tank', exploded: 'primary', cutaway: 'feed' },
  defaultLabel: 'Insulated primary feedthrough',
}
const currentStages = [
  { label: 'Primary path', id: 'primary', start: 0, span: 1.6,
    summary: 'The primary conductor passes once through the core and carries the current being observed.' },
  { label: 'Magnetic coupling', id: 'core', start: 2.03, span: 1.94,
    summary: 'The closed core guides the changing magnetic flux through the secondary turns.' },
  { label: 'Secondary signal', id: 'leads', start: 4, span: 1.8,
    summary: 'The secondary winding produces a scaled current signal that reaches the base enclosure through the insulated leads.' },
]
const voltageStages = [
  { label: 'Applied voltage', id: 'feed', start: 0, span: 1.61,
    summary: 'The insulated entrance conductor links the observed potential to the primary winding inside the tank.' },
  { label: 'Magnetic coupling', id: 'core', start: 2.03, span: 1.93,
    summary: 'Changing flux follows a closed steel path that couples the two sets of winding turns.' },
  { label: 'Scaled secondary', id: 'secondary', start: 4, span: 1.8,
    summary: 'Fewer secondary turns yield a proportionally lower voltage signal in the idealized instrument.' },
]
const studies = {
  current: { asset: currentTransformer, stages: currentStages, title: 'Current transformer sensing path' },
  voltage: { asset: voltageTransformer, stages: voltageStages, title: 'Voltage transformer sensing path' },
}
const visible = ['signal']

export default function SubstationStudyViewer({ kind, stage, time }: { kind: keyof typeof studies; stage: number; time: number }) {
  const { asset, stages, title } = studies[kind]
  const sample = stages[stage] ?? stages[0]
  const selection = useMemo(() => ({ id: sample.id }), [sample])
  const progress = time * .62 % 1
  return <BlenderTransformerViewer asset={asset} selectionRequest={selection}
    operationSample={{ seconds: sample.start + sample.span * progress, visible }}
    diagram={selected => <Frame label={title} summary={sample.summary}>
      <rect x="20" y="16" width="480" height="188" rx="12" fill="var(--surface)" stroke="var(--muted)" />
      <text x="42" y="47" fontWeight="600">{title}</text>
      {stages.map((item, i) => <g key={item.id}>
        <rect x={42 + i * 149} width="131" y="69" height="48" rx="7" fill="var(--bg)"
          stroke={item === sample ? 'var(--accent)' : 'var(--muted)'} strokeWidth={item === sample ? 2.5 : 1} />
        <text x={108 + i * 149} y="98" textAnchor="middle">{item.label}</text>
      </g>)}
      <path d="M44 145H473" stroke="var(--muted)" strokeWidth="3" />
      <circle cx={45 + 149 * stages.indexOf(sample) + 130 * progress} cy="145" r="7" fill="var(--teal)" />
      <text x="42" y="181" fill="var(--muted)">Selected · {selected}</text>
    </Frame>} />
}
