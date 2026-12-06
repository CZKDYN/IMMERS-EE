import { useMemo } from 'react'
import BlenderTransformerViewer, { type EquipmentViewerAsset } from './BlenderTransformerViewer'
import { Frame } from './graphics'
import { meterNames, meterSample, type MeterKind } from './instrumentData'
import { equipmentAssetPath } from './transformerAsset'
import type { InstrumentScreenMount } from './instrumentScreen'
import type { ActivityProps } from './types'

function meterAsset(kind: MeterKind, screenMount: InstrumentScreenMount, defaultLabel: string): EquipmentViewerAsset {
  const slug = kind === 'multimeter' ? 'digital-multimeter' : kind
  const name = meterNames[kind]
  return {
    base: equipmentAssetPath(slug), manifest: slug + '-components.json', equipmentName: name.toLowerCase(),
    viewerLabel: name + ' viewer', preview: 'assembled.webp', screenMount,
    defaultParts: { assembled: 'display', exploded: 'display', cutaway: 'board' },
    defaultLabel,
  }
}

const meters = {
  voltmeter: {
    asset: meterAsset('voltmeter', { part: 'display', size: [2.61, .59], offset: [0, 0, .039], color: '#72e7ac' }, 'Recessed voltage display'),
    quantity: 'Potential difference', caption: 'SYNTHETIC POTENTIAL DIFFERENCE', unitRelationship: '1 V = 1 J/C',
  },
  ammeter: {
    asset: meterAsset('ammeter', { part: 'display', size: [1.26, .38], offset: [0, 0, .031], color: '#ffcb75' }, 'Recessed current display'),
    quantity: 'Current', caption: 'SYNTHETIC CURRENT', unitRelationship: '1 A = 1 C/s',
  },
  ohmmeter: {
    asset: meterAsset('ohmmeter', { part: 'display', size: [1.99, .48], offset: [0, 0, .038], color: '#80d8ff' }, 'Recessed resistance display'),
    quantity: 'Resistance', caption: 'SYNTHETIC RESISTANCE', unitRelationship: '1 Ω = 1 V/A',
  },
}

export default function MeterAssetViewer({ values: [index], kind }: ActivityProps & { kind: keyof typeof meters }) {
  const { asset, quantity, caption, unitRelationship } = meters[kind]
  const sample = meterSample(kind, index)
  const value = sample.value.toFixed(2) + ' ' + sample.unit
  const reading = useMemo(() => ({ caption, value }), [caption, value])
  return <BlenderTransformerViewer asset={asset} screenReading={reading}
    diagram={selected => <Frame label={meterNames[kind] + ' synthetic reading'} summary={sample.detail}>
      <rect x="36" y="35" width="448" height="135" rx="12" fill="var(--surface)" stroke="var(--line)" />
      <text x="60" y="69">{quantity} · Sample {index + 1}</text>
      <text x="60" y="130" fontSize="34" fill="var(--teal)">{value}</text>
      <text x="60" y="154" fill="var(--muted)">{unitRelationship}</text>
      <text x="37" y="202">Selected · {selected}</text>
    </Frame>} />
}
