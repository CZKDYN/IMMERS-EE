import { useTutorContext } from '../tutor/lessonContext'
import { useMemo, useState } from 'react'
import BlenderTransformerViewer, { type EquipmentViewerAsset } from './BlenderTransformerViewer'
import { Plot, fmt } from './graphics'
import SystemStudyReadout from './SystemStudyReadout'
import { scopeTrace } from './scopeMath'
import { periodForFrequency } from './learningMath'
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
  const [probe, setProbe] = useState(0)
  useTutorContext(useMemo(() => ({ kind: 'probe' as const, value: probe }), [probe]))
  const displayedTime = Math.floor(time * 24) / 24
  const reading = useMemo(() => ({
    caption: 'SYNTHETIC WAVEFORM',
    value: `${fmt(amplitude)} pu   •   ${fmt(frequency)} cycles / unit`,
    cursor: { fraction: probe / 2, normalizedValue: scopeTrace(amplitude, frequency, probe, displayedTime) },
    trace: Array.from({ length: 101 }, (_, i) => scopeTrace(amplitude, frequency, 2 * i / 100, displayedTime)),
  }), [amplitude, displayedTime, frequency, probe])
  const period = periodForFrequency(frequency)
  const trace = (position: number) => scopeTrace(amplitude, frequency, position, displayedTime)
  const summary = `Peak ${fmt(amplitude)} pu. Frequency ${fmt(frequency)} cycles per relative time unit. The shaded interval marks one period of ${fmt(period)} time units in the fixed two-unit window.`
  return <BlenderTransformerViewer asset={asset} screenReading={reading}
    diagram={selected => <>
      <SystemStudyReadout title="Oscilloscope timebase" metrics={[
        { label: 'Peak amplitude', value: fmt(amplitude)+' pu', emphasis: true },
        { label: 'Frequency', value: fmt(frequency)+' cycles / unit' },
        { label: 'Period', value: fmt(period)+' time units' },
        { label: 'Time window', value: '2 time units' },
      ]} />
      <div className="scope-probe">
        <label>Probe time (relative units)
          <input type="range" min={0} max={2} step={.01} value={probe}
            aria-valuetext={fmt(probe) + ' time units, ' + fmt(trace(probe)) + ' per unit'}
            onChange={event => setProbe(Number(event.target.value))} />
        </label>
        <output aria-label="Probe reading" aria-live="off">{fmt(probe)} time units · {fmt(trace(probe))} pu</output>
      </div>
      <Plot label="Normalized oscilloscope trace" xLabel="Relative time (time units)" yLabel="Signal (pu)"
        xMax={2} yMin={-1} yMax={1} fn={trace} marker={probe}
        comparisonWindow={[0, period]} legend={['Synthetic signal']} yUnit="pu" summary={summary+' Selected · '+selected} />
    </>} />
}
