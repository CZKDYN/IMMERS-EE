import { lazy } from 'react'
import { fmt, Plot } from './graphics'
import SystemStudyReadout from './SystemStudyReadout'
import type { ActivityProps } from './types'

export const DistributionTransformer = lazy(() => import('./DistributionTransformerViewer'))

const modeNotes = [
  'The measured trace overlaps the reference. Both contain just the same sinusoidal fundamental.',
  'The amplitude drops to 45% during the dip and then returns. The underlying cycle rate stays the same.',
  'A smaller third harmonic adds three oscillations per fundamental cycle. The result changes shape and still repeats at the fundamental period.',
  'The measured trace falls to zero for the interruption window while the reference remains sinusoidal.',
]
const examples = ['Reference sine', 'Voltage dip', 'Third harmonic', 'Interruption']
const eventWindows = ['Entire trace', '0.75–1.75 cycles', 'Entire trace', '0.75–1.75 cycles']

export function PowerQuality({ values: [mode], time }: ActivityProps) {
  const reference = (x: number) => Math.sin(2*Math.PI*x)
  const measured = (x: number) => {
    if (mode === 2) return reference(x) + 0.27*Math.sin(6*Math.PI*x)
    if (x >= 0.75 && x <= 1.75) {
      if (mode === 1) return 0.45*reference(x)
      if (mode === 3) return 0
    }
    return reference(x)
  }
  const cursor = (time*0.75)%3
  return <>
    <Plot label="Power quality waveform comparison" xLabel="Elapsed fundamental cycles" yLabel="Voltage (pu)"
      xMax={3} yMin={-1.5} yMax={1.5} fn={measured} second={reference} marker={cursor}
      legend={['Measured','Ideal reference']} yUnit="pu"
      comparisonWindow={mode === 1 || mode === 3 ? [.75, 1.75] : undefined}
      summary={'The solid trace is measured. The dashed trace is the ideal reference. '+modeNotes[mode]}/>
    <SystemStudyReadout title="Waveform comparison" metrics={[
      { label: 'Example', value: examples[mode], emphasis: true },
      { label: 'Comparison interval', value: eventWindows[mode] },
      { label: 'Measured at cursor', value: fmt(measured(cursor)) + ' pu' },
      { label: 'Reference at cursor', value: fmt(reference(cursor)) + ' pu' },
    ]} />
  </>
}
