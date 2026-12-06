import BlenderTransformerViewer, { type EquipmentViewerAsset } from './BlenderTransformerViewer'
import { Frame } from './graphics'
import { equipmentAssetPath } from './transformerAsset'
import type { ActivityProps } from './types'

const asset: EquipmentViewerAsset = {
  base: equipmentAssetPath('circuit-breaker'), manifest: 'circuit-breaker-components.json',
  equipmentName: 'circuit breaker', viewerLabel: 'Circuit breaker viewer',
  preview: 'assembled.webp', initialPose: 'cutaway',
  defaultParts: { assembled: 'housing', exploded: 'moving_contact', cutaway: 'moving_contact' },
  defaultLabel: 'Moving contact bank',
}
const visible = ['path_marker']

export default function BreakerAssetViewer({ values: [state], time }: ActivityProps) {
  const interrupted = state === 1
  const progress = time * 0.8 % 1
  const position = 49 + (interrupted ? 146 : 418) * progress
  return <BlenderTransformerViewer asset={asset}
    operationSample={{ seconds: interrupted ? 2 + 2 * progress : progress, visible }}
    diagram={selected => <Frame label="Contact position and continuity"
      summary={interrupted
        ? 'The moving contact separates from the fixed contact. The marker stops short of the gap in this idealized circuit.'
        : 'The contact faces meet and form a continuous path. The marker represents continuity.'}>
      <rect x="24" y="17" width="472" height="187" rx="12" fill="var(--surface)" stroke="var(--muted)" />
      <text x="45" y="49" fontSize="18" fontWeight="600">{interrupted ? 'Interrupted path' : 'Continuous path'}</text>
      <text x="475" y="48" textAnchor="end" fill="var(--muted)">Continuity = {interrupted ? '0' : '1'}</text>
      <path d="M49 113H214" stroke="#e5aa71" strokeWidth="7" />
      <path d={interrupted ? 'M244 72L343 113H467' : 'M214 113H467'}
        fill="none" stroke={interrupted ? 'var(--muted)' : 'var(--accent)'} strokeWidth="7" />
      <circle cx="214" cy="113" r="8" fill="#e5aa71" />
      <circle cx={position} cy="113" r="7" fill="var(--teal)" stroke="var(--surface)" strokeWidth="2" />
      <text x="49" y="147">Fixed contact</text>
      <text x="467" y="147" textAnchor="end">Moving contact</text>
      <text x="45" y="180" fill="var(--muted)">Selected · {selected}</text>
    </Frame>} />
}
