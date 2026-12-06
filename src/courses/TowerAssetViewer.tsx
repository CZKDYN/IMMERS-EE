import BlenderTransformerViewer, { type EquipmentViewerAsset } from './BlenderTransformerViewer'
import { Frame } from './graphics'
import { equipmentAssetPath } from './transformerAsset'
import type { ActivityProps } from './types'

const asset: EquipmentViewerAsset = {
  base: equipmentAssetPath('transmission-tower'), manifest: 'transmission-tower-components.json',
  equipmentName: 'transmission tower', viewerLabel: 'Transmission tower viewer',
  preview: 'assembled.webp',
  defaultParts: { assembled: 'legs', exploded: 'focus_insulator', cutaway: 'section_insulator' },
  defaultLabel: 'Tapered lattice legs',
}
const field = ['field_curves', 'field_marker']

export default function TowerAssetViewer({ values: [overlay], time }: ActivityProps) {
  const active = overlay === 1
  const progress = time / 3 % 1
  return <BlenderTransformerViewer asset={asset} requestedPose={active ? 'cutaway' : 'assembled'}
    operationSample={{ seconds: progress * 3, visible: active ? field : [] }}
    diagram={(selected, pose) => <Frame label="Suspension insulator and conceptual field"
      summary={active ? 'The sketch traces a qualitative electric field in the region separating the conductor and crossarm.'
        : 'The insulator supports the conductor mechanically and separates it electrically from the tower.'}>
      <rect x="20" y="16" width="480" height="189" rx="12" fill="var(--surface)" stroke="var(--muted)" />
      <text x="46" y="48" fontWeight="600">{active ? 'Conceptual field around the insulator' : 'Conductor support and separation'}</text>
      <path d="M201 74H319M167 153H353" stroke="var(--muted)" strokeWidth="5" strokeLinecap="round" />
      <path d="M260 74V153" stroke="var(--accent)" strokeWidth="6" />
      {[88, 102, 116, 130, 144].map(y => (
        <path key={y} d={`M242 ${y}h36`} stroke="var(--accent)" strokeWidth="4" strokeLinecap="round" />
      ))}
      <text x="61" y="79">Crossarm</text><text x="361" y="158">Conductor</text>
      {active && <>
        {[-1, 1].flatMap(sign => [40, 61].map(width =>
          <path key={sign * width} d={`M${260 + sign * 8} 82q${sign * width} 33 0 62`}
            fill="none" stroke="var(--teal)" strokeWidth="2" strokeDasharray="4 3" />))}
        <circle cx={268 + 122 * progress * (1 - progress)} cy={82 + 62 * progress} r="5" fill="var(--teal)" />
      </>}
      <text x="46" y="185" fill="var(--muted)">
        {active && pose === 'exploded' ? 'View the contour geometry in Assembled or Cutaway.' : `Selected · ${selected}`}
      </text>
    </Frame>} />
}
