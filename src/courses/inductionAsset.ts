import type { EquipmentViewerAsset } from './BlenderTransformerViewer'
import { equipmentAssetPath } from './transformerAsset'

export const inductionAsset: EquipmentViewerAsset = {
  base: equipmentAssetPath('three-phase-induction-motor'),
  manifest: 'three-phase-induction-motor-components.json',
  equipmentName: 'three-phase induction motor',
  viewerLabel: 'Induction motor viewer',
  preview: 'assembled.webp',
  initialPose: 'cutaway',
  defaultParts: { assembled: 'housing', exploded: 'stator', cutaway: 'section_stator' },
}
