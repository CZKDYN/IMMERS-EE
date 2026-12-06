import BlenderTransformerViewer, { type EquipmentViewerAsset } from './BlenderTransformerViewer'
import { equipmentAssetPath } from './transformerAsset'

const asset: EquipmentViewerAsset = {
  base: equipmentAssetPath('surge-protection-device'), manifest: 'surge-protection-device-components.json',
  equipmentName: 'surge protection device', viewerLabel: 'Surge protection device viewer',
  preview: 'assembled.webp',
  defaultParts: { assembled: 'housing', exploded: 'discs', cutaway: 'discs' },
  defaultLabel: 'Molded silicone housing',
}
const path = ['shunt_path', 'shunt_marker']

export default function SurgeAssetViewer({ transient, engaged, trace }: {
  transient: boolean; engaged: boolean; trace: number
}) {
  return <BlenderTransformerViewer asset={asset} requestedPose={transient ? 'cutaway' : 'assembled'}
    operationSample={{ seconds: trace * .997, visible: engaged ? path : [] }} />
}
