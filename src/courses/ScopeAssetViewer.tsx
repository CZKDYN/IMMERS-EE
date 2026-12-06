import { useMemo } from 'react'
import BlenderTransformerViewer, { type EquipmentViewerAsset } from './BlenderTransformerViewer'
import { Plot, fmt } from './graphics'
import SystemStudyReadout from './SystemStudyReadout'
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
  const summary = `Peak ${fmt(amplitude)} pu. Frequency ${fmt(frequency)} cycles per relative time unit. The display shows a fixed two-unit time window.`
  return <BlenderTransformerViewer asset={asset} screenReading={reading}
    diagram={selected => <>
      <SystemStudyReadout title="Oscilloscope timebase" metrics={[
        { label: 'Peak amplitude', value: fmt(amplitude)+' pu', emphasis: true },
        { label: 'Frequency', value: fmt(frequency)+' cycles / unit' },
        { label: 'Period', value: fmt(1/frequency)+' time units' },
        { label: 'Time window', value: '2 time units' },
      ]} />
      <Plot label="Normalized oscilloscope trace" xLabel="Relative time" yLabel="Signal (pu)"
        xMax={2} yMin={-1} yMax={1} fn={x=>scopeTrace(amplitude,frequency,x,displayedTime)}
        marker={0} legend={['Synthetic signal']} yUnit="pu" summary={summary+' Selected · '+selected} />
    </>} />
}
