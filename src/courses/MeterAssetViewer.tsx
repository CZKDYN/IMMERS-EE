import { useMemo } from 'react'
import BlenderTransformerViewer, { type EquipmentViewerAsset } from './BlenderTransformerViewer'
import { Frame } from './graphics'
import { meterNames, meterSample, type MeterKind } from './instrumentData'
import { equipmentAssetPath } from './transformerAsset'
import type { InstrumentScreenMount } from './instrumentScreen'
import type { ActivityProps } from './types'

function meterAsset(kind: MeterKind, screenMount: InstrumentScreenMount): EquipmentViewerAsset {
  const slug = kind === 'multimeter' ? 'digital-multimeter' : kind
  const name = meterNames[kind]
  return {
    base: equipmentAssetPath(slug), manifest: slug + '-components.json', equipmentName: name.toLowerCase(),
    viewerLabel: name + ' viewer', preview: 'assembled.webp', screenMount,
    defaultParts: { assembled: 'display', exploded: 'display', cutaway: 'board' },
    defaultLabel: 'Recessed voltage display',
  }
}

const voltmeter = meterAsset('voltmeter', { part: 'display', size: [2.61, .59], offset: [0, 0, .039], color: '#72e7ac' })

export default function MeterAssetViewer({ values: [index] }: ActivityProps) {
  const sample = meterSample('voltmeter', index)
  const value = sample.value.toFixed(2) + ' ' + sample.unit
  const reading = useMemo(() => ({ caption: 'SYNTHETIC POTENTIAL DIFFERENCE', value }), [value])
  return <BlenderTransformerViewer asset={voltmeter} screenReading={reading}
    diagram={selected => <Frame label="Voltmeter synthetic reading" summary={sample.detail}>
      <rect x="36" y="35" width="448" height="135" rx="12" fill="var(--surface)" stroke="var(--line)" />
      <text x="60" y="69">Potential difference · Sample {index + 1}</text>
      <text x="60" y="130" fontSize="34" fill="var(--teal)">{value}</text>
      <text x="60" y="154" fill="var(--muted)">1 V = 1 J/C</text>
      <text x="37" y="202">Selected · {selected}</text>
    </Frame>} />
}
