import BlenderTransformerViewer, { type EquipmentViewerAsset } from './BlenderTransformerViewer'
import { storageFraction } from './energyStorageMath'
import { Frame, fmt } from './graphics'
import { equipmentAssetPath } from './transformerAsset'
import type { ActivityProps } from './types'

const asset: EquipmentViewerAsset = {
  base: equipmentAssetPath('battery-energy-storage-concepts'), manifest: 'battery-energy-storage-concepts-components.json',
  equipmentName: 'battery storage cabinet', viewerLabel: 'Battery storage cabinet viewer',
  preview: 'assembled.webp', initialPose: 'cutaway',
  defaultParts: { assembled: 'display', exploded: 'cells', cutaway: 'cells' },
  defaultLabel: 'Conceptual cell sample',
}
const segmentIds = Array.from({ length: 10 }, (_, index) => `level_${index + 1}`)
const modes = ['Balanced interval', 'Net inward energy', 'Net outward energy']

export default function StorageAssetViewer({ values: [mode], time }: ActivityProps) {
  const fraction = storageFraction(mode, time)
  const amount = fmt(fraction * 100) + '%'
  const progress = time % 2 / 2
  const inward = mode !== 2
  const outward = mode !== 1
  const visible = segmentIds.slice(0, Math.round(fraction * segmentIds.length))
  if (inward) visible.push('inward')
  if (outward) visible.push('outward')
  return <BlenderTransformerViewer asset={asset}
    operationSample={{ seconds: progress * 2, visible }}
    diagram={selected => <Frame label="Stored energy and synthetic transfer balance"
      summary={`The fictional energy balance shows ${amount} of the reference energy. The marker paths show the direction of conceptual transfer. Playback repeats the same sampled interval.`}>
      <text x="30" y="33" fontWeight="600">{modes[mode]}</text>
      <rect x="100" y="73" width="320" height="43" rx="7" fill="var(--surface)" stroke="var(--line)" />
      <rect x="100" y="73" width={320 * fraction} height="43" rx="7" fill="var(--teal)" />
      {inward && <>
        <path d="M34 94H85m-6-5 6 5-6 5" fill="none" stroke="var(--teal)" strokeWidth="3" />
        <circle cx={34 + 45 * progress} cy="94" r="4" fill="var(--teal)" />
      </>}
      {outward && <>
        <path d="M437 94H489m-7-5 7 5-7 5" fill="none" stroke="#f0ab63" strokeWidth="3" />
        <circle cx={437 + 46 * progress} cy="94" r="4" fill="#f0ab63" />
      </>}
      <text x="100" y="144">Stored energy · {amount}</text>
      <text x="30" y="197" fill="var(--muted)">Selected · {selected}</text>
    </Frame>} />
}
