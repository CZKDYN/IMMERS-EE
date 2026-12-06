import BlenderTransformerViewer, { type EquipmentViewerAsset } from './BlenderTransformerViewer'
import { Frame } from './graphics'
import SystemStudyReadout from './SystemStudyReadout'
import { equipmentAssetPath } from './transformerAsset'
import type { ActivityProps } from './types'

const asset: EquipmentViewerAsset = {
  base: equipmentAssetPath('protective-relay'), manifest: 'protective-relay-components.json',
  equipmentName: 'protective relay', viewerLabel: 'Protective relay viewer',
  preview: 'assembled.webp', initialPose: 'cutaway',
  defaultParts: { assembled: 'housing', exploded: 'sense', cutaway: 'sense' },
  defaultLabel: 'Sensing input board',
}
const visible = ['signal']
const stages = ['Sensing', 'Decision', 'Response signal']

export default function RelayAssetViewer({ values: [mode], time }: ActivityProps) {
  const recognized = mode === 1
  const progress = time * 0.9 % 1
  const active = Math.min(stages.length - 1, Math.floor((recognized ? stages.length : 1) * progress))
  return <BlenderTransformerViewer asset={asset}
    operationSample={{ seconds: recognized ? 2 + 2 * progress : progress, visible }}
    diagram={selected => <>
      <SystemStudyReadout title="Conceptual relay outcome" metrics={[
        { label: 'Observed signal', value: recognized?'Abnormal event':'Reference signal' },
        { label: 'Current stage', value: stages[active] },
        { label: 'Fictional outcome', value: recognized?'Response requested':'No response requested', emphasis: true },
      ]} />
      <Frame label="Protective relay detection-to-response signal"
      summary={recognized
        ? 'The fictional event is recognized. The marker follows the information path from sensing through decision to the response signal.'
        : 'In the reference case the signal is observed. The decision stage leaves the response signal inactive.'}>
      <rect x="20" y="16" width="480" height="188" rx="12" fill="var(--surface)" stroke="var(--muted)" />
      <text x="42" y="47" fontWeight="600">{recognized ? 'Abnormal event recognized' : 'Reference signal observed'}</text>
      {stages.map((part,i) => <g key={part}>
        <rect x={42 + i * 149} width="131" y="69" height="48" rx="7" fill="var(--bg)"
          stroke={i===active ? 'var(--accent)' : 'var(--muted)'} strokeWidth={i===active ? 2.5 : 1} />
        <text x={108 + i * 149} y="98" textAnchor="middle">{part}</text>
      </g>)}
      <path d="M44 145H473" stroke="var(--muted)" strokeWidth="3" />
      <path d={recognized ? 'M44 145H473' : 'M44 145H170'} stroke="var(--accent)" strokeWidth="4" />
      <circle cx={44 + (recognized ? 429 : 126) * progress} cy="145" r="7" fill="var(--teal)" />
      <text x="42" y="181" fill="var(--muted)">Selected · {selected}</text>
    </Frame></>} />
}
