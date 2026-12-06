import BlenderTransformerViewer, { type EquipmentViewerAsset } from './BlenderTransformerViewer'
import { equipmentAssetPath } from './transformerAsset'
import { Frame, fmt } from './graphics'
import { relativeSolarPower } from './learningMath'
import type { ActivityProps } from './types'

const asset: EquipmentViewerAsset = {
  base: equipmentAssetPath('solar-photovoltaic-systems'), manifest: 'solar-photovoltaic-systems-components.json',
  equipmentName: 'solar photovoltaic module', viewerLabel: 'Solar photovoltaic module viewer',
  preview: 'assembled.webp', defaultParts: { assembled: 'cells', exploded: 'cells', cutaway: 'cells' },
  defaultLabel: 'Crystalline photovoltaic cell array',
}
const poses = ['assembled', 'exploded', 'cutaway'] as const
const lightParts = ['light_1', 'light_2', 'light_3', 'light_4']

export default function SolarPanelAssetViewer({ values: [light, view], time, changeValue }: ActivityProps) {
  const output = fmt(relativeSolarPower(light))
  const progress = (time * .8) % 1
  const rayCount = Math.round(light * lightParts.length)
  return <BlenderTransformerViewer asset={asset} requestedPose={poses[view]}
    onPoseChange={pose => changeValue?.(1, poses.indexOf(pose))}
    operationSample={{ seconds: progress * 1.25, visible: lightParts.slice(0, rayCount) }}
    diagram={(selected, pose) => <Frame label="Photovoltaic module light and relative output"
      summary={`At ${output} pu light, the ideal fixed-condition model gives ${output} pu relative output. The arrows illustrate light arriving at the module.`}>
      <text x="28" y="32" fontWeight="600">Light reaching the cells</text>
      <path d={pose === 'exploded' ? 'M34 119H219m-185 30h185m-185 30h185' : 'M34 139H219m-185 10h185m-185 10h185'}
        fill="none" stroke="var(--accent)" strokeWidth="5" />
      {Array.from({ length: rayCount }, (_, i) => {
        const x = 53 + i * 47
        const y = 47 + ((progress + i / lightParts.length) % 1) * 53
        return <path key={i} d={`M${x} ${y}v17m-4 -6 4 6 4-6`} fill="none" stroke="#ffc46f" strokeWidth="2.5" />
      })}
      <text x="270" y="102" fontWeight="600">Relative output</text>
      <text x="476" y="102" textAnchor="end">{output} pu</text>
      <rect x="270" y="116" width="206" height="18" rx="4" fill="var(--surface)" stroke="var(--line)" />
      <rect x="270" y="116" width={206 * light} height="18" rx="4" fill="var(--teal)" />
      <text x="28" y="209" fill="var(--muted)">Selected · {selected}</text>
    </Frame>} />
}
