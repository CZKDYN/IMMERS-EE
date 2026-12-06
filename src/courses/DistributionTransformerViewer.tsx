import BlenderTransformerViewer, { type EquipmentViewerAsset } from './BlenderTransformerViewer'
import { Frame } from './graphics'
import { equipmentAssetPath } from './transformerAsset'
import type { ActivityProps } from './types'

const distributionAsset: EquipmentViewerAsset = {
  base: equipmentAssetPath('distribution-transformer'), manifest: 'distribution-transformer-components.json',
  equipmentName: 'distribution transformer', viewerLabel: 'Distribution transformer viewer',
  preview: 'assembled.webp', initialPose: 'cutaway',
  defaultParts: { assembled: 'housing', exploded: 'core', cutaway: 'section_housing' }, defaultLabel: 'Sectioned steel oil tank',
}
const housingPoses = ['cutaway', 'assembled', 'exploded'] as const
const markers = ['energy_marker']
const summaries = {
  assembled: 'The enclosure groups and protects the active parts. The moving dot follows the same ideal input-to-output energy path.',
  cutaway: 'The cutaway exposes both winding groups and the shared magnetic core. The moving dot shows the direction of energy transfer.',
  exploded: 'The exploded view separates the cover, bushings, tank and active assembly. The diagram keeps the same conceptual direction of energy transfer.',
}
export default function DistributionTransformerViewer({ values: [view], time, changeValue }: ActivityProps) {
  const cycle = time * 0.62
  return <BlenderTransformerViewer asset={distributionAsset} requestedPose={housingPoses[view]}
    onPoseChange={pose => changeValue?.(0, housingPoses.indexOf(pose))}
    operationSample={{ seconds: cycle, visible: markers }}
    diagram={(selected, pose) => <Frame label="Energy transfer through a distribution transformer" summary={summaries[pose]}>
      <rect x="103" y="65" width="312" height="108" rx="9" fill="var(--surface)" stroke="var(--muted)" strokeWidth="4"/>
      {pose === 'assembled' ? <text x="259" y="121" textAnchor="middle">Housing</text> : <>
        <rect x="126" y="94" width="264" height="49" rx="6" fill="none" stroke="var(--muted)" strokeWidth="5"/>
        <path d="M174 88v63" stroke="var(--accent)" strokeWidth="13" strokeDasharray="4 3"/>
        <path d="M345 88v63" stroke="#e29b63" strokeWidth="13" strokeDasharray="4 3"/>
        <text x="258" y="122" textAnchor="middle">Shared magnetic path</text>
      </>}
      <path d="M51 40H469" stroke="var(--accent)" strokeWidth="4"/>
      <circle cx={51+418*(cycle%1)} cy="40" r="7" fill="var(--teal)"/>
      <text x="48" y="28">Input</text><text x="469" y="28" textAnchor="end">Output</text>
      <text x="29" y="204">Selected · {selected}</text>
    </Frame>} />
}
