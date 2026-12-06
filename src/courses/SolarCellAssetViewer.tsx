import BlenderTransformerViewer, { type EquipmentViewerAsset } from './BlenderTransformerViewer'
import { Frame, fmt } from './graphics'
import { equipmentAssetPath } from './transformerAsset'
import type { ActivityProps } from './types'

const asset: EquipmentViewerAsset = {
  base: equipmentAssetPath('solar-cell-operating-principles'), manifest: 'solar-cell-operating-principles-components.json',
  equipmentName: 'solar cell', viewerLabel: 'Solar cell viewer', preview: 'assembled.webp', initialPose: 'cutaway',
  defaultParts: { assembled: 'coating', exploded: 'junction', cutaway: 'junction' },
  defaultLabel: 'P–N junction region',
}
const particles = ['electron', 'hole']
const photon = ['photon']

export default function SolarCellAssetViewer({ values: [light], time }: ActivityProps) {
  const progress = (.34 + .2 * light + time * (.32 + .25 * light)) % 1
  const separated = progress >= .35
  const split = (progress - .35) / .65
  const output = fmt(light)
  return <BlenderTransformerViewer asset={asset}
    operationSample={{ seconds: progress * 2, visible: light === 0 ? [] : separated ? particles : photon }}
    diagram={selected => <Frame label="Solar cell carrier separation and normalized output"
      summary={`At ${output} pu incident light, the fixed-condition teaching model shows ${output} pu relative output. Teal represents an electron moving toward the n-type side. Copper represents a hole moving toward the p-type side.`}>
      <text x="26" y="31" fontWeight="600">Photon absorption and carrier separation</text>
      <rect x="34" y="80" width="220" height="32" rx="4" fill="var(--accent)" opacity=".29" />
      <rect x="34" y="112" width="220" height="15" fill="var(--accent)" opacity=".65" />
      <rect x="34" y="127" width="220" height="44" rx="4" fill="var(--surface)" stroke="var(--line)" />
      <text x="44" y="101">N-type emitter</text>
      <text x="44" y="154">P-type absorber</text>
      {light > 0 && (separated
        ? <>
          <circle cx={154 + 80 * split} cy={119 - 32 * split} r="6" fill="var(--teal)" />
          <circle cx={150 - 104 * split} cy={120 + 44 * split} r="6" fill="#efa86b" />
        </>
        : <path d={`M153 ${42 + progress * 161}v21m-4 -5 4 5 4-5`} fill="none" stroke="#ffc46f" strokeWidth="3" />)}
      <text x="297" y="102" fontWeight="600">Relative output · {output} pu</text>
      <rect x="297" y="117" width="175" height="16" rx="3" fill="var(--surface)" stroke="var(--line)" />
      <rect x="297" y="117" width={175 * light} height="16" rx="3" fill="var(--teal)" />
      <text x="26" y="204" fill="var(--muted)">Selected · {selected}</text>
    </Frame>} />
}
