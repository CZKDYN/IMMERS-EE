import BlenderTransformerViewer, { type EquipmentViewerAsset } from './BlenderTransformerViewer'
import { Frame } from './graphics'
import { equipmentAssetPath } from './transformerAsset'
import type { ActivityProps } from './types'

const asset: EquipmentViewerAsset = {
  base: equipmentAssetPath('fuse'), manifest: 'fuse-components.json',
  equipmentName: 'fuse', viewerLabel: 'Fuse viewer',
  preview: 'assembled.webp', initialPose: 'cutaway',
  defaultParts: { assembled: 'housing', exploded: 'element', cutaway: 'element' },
  defaultLabel: 'Fuse element end straps',
}
const intact = ['intact_bridge']
const interrupted = ['opened_bridge']

export default function FuseAssetViewer({ values: [state] }: ActivityProps) {
  const isOpen = state === 1
  return <BlenderTransformerViewer asset={asset}
    operationSample={{ seconds: isOpen ? 1.5 : 0, visible: isOpen ? interrupted : intact }}
    diagram={selected => <Frame label="Element continuity"
      summary={isOpen
        ? 'The concept model shows an interruption through the center element. There is no continuous conducting path.'
        : 'The central element connects the two ferrules and forms a continuous conducting path.'}>
      <rect x="26" y="19" width="468" height="184" rx="12" fill="var(--surface)" stroke="var(--muted)" />
      <text x="44" y="49" fontSize="18" fontWeight="600">{isOpen ? 'Interrupted path' : 'Continuous path'}</text>
      <text x="474" y="48" textAnchor="end" fill="var(--muted)">Continuity = {isOpen ? '0' : '1'}</text>
      <rect x="113" y="80" width="294" height="62" rx="29" fill="var(--bg)" stroke="var(--muted)" />
      <rect x="94" y="76" width="69" height="70" rx="12" fill="var(--panel)" stroke="var(--accent)" />
      <rect x="357" y="76" width="69" height="70" rx="12" fill="var(--panel)" stroke="var(--accent)" />
      <path d={isOpen ? 'M56 111H241M279 111H464' : 'M56 111H464'} stroke="#df9d65" strokeWidth="8" strokeLinecap="round" />
      {isOpen && <path d="M247 111H273" stroke="var(--muted)" strokeDasharray="3 4" />}
      <text x="44" y="181" fill="var(--muted)">Selected · {selected}</text>
    </Frame>} />
}
