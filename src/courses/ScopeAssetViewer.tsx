import { useMemo } from 'react'
import BlenderTransformerViewer, { type EquipmentViewerAsset } from './BlenderTransformerViewer'
import { Frame, fmt } from './graphics'
import { scopeTrace } from './scopeMath'
import { equipmentAssetPath } from './transformerAsset'
import type { ActivityProps } from './types'

const asset: EquipmentViewerAsset = {
  base: equipmentAssetPath('oscilloscope'), manifest: 'oscilloscope-components.json',
  equipmentName: 'oscilloscope', viewerLabel: 'Oscilloscope viewer', preview: 'assembled.webp',
  defaultParts: { assembled: 'display', exploded: 'display', cutaway: 'timebase' },
  defaultLabel: 'Waveform screen and graticule',
  screenMount: { part: 'display', size: [2.52, 1.20], offset: [0, 0, .096], color: '#67efbb' },
}

export default function ScopeAssetViewer({ values: [amplitude, frequency], time }: ActivityProps) {
  const displayedTime = Math.floor(time * 24) / 24
  const reading = useMemo(() => ({
    caption: 'SYNTHETIC WAVEFORM',
    value: `${fmt(amplitude)} pu   •   ${fmt(frequency)} cycles / unit`,
    trace: Array.from({ length: 101 }, (_, i) => scopeTrace(amplitude, frequency, 2 * i / 100, displayedTime)),
  }), [amplitude, displayedTime, frequency])
  const path = reading.trace.map((y, i) => (i ? 'L' : 'M') + fmt(58 + 4 * i) + ' ' + fmt(114 - 48 * y)).join(' ')
  const summary = `Peak ${fmt(amplitude)} pu. Frequency ${fmt(frequency)} cycles per relative time unit. The display shows a fixed two-unit time window.`
  return <BlenderTransformerViewer asset={asset} screenReading={reading}
    diagram={selected => <Frame label="Normalized oscilloscope trace" summary={summary}>
      <text x="26" y="27" fontWeight="600">Peak {fmt(amplitude)} pu</text>
      <text x="496" y="27" textAnchor="end">Frequency {fmt(frequency)} cycles / unit</text>
      <rect x="58" y="66" width="400" height="96" fill="var(--surface)" stroke="var(--line)" />
      <path d="M58 114H458M158 66v96m100 -96v96m100 -96v96" stroke="var(--muted)" opacity=".52" fill="none" />
      <path d={path} data-trace="oscilloscope" stroke="var(--teal)" strokeWidth="3" fill="none" />
      <text x="45" y="71" textAnchor="end">1 pu</text>
      <text x="45" y="118" textAnchor="end">0</text>
      <text x="45" y="165" textAnchor="end">−1</text>
      <text x="58" y="186">0</text><text x="458" y="186" textAnchor="end">2 time units</text>
      <text x="26" y="215">Selected · {selected}</text>
    </Frame>} />
}
