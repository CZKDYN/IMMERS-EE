import { lazy } from 'react'
import { Plot } from './graphics'
import type { ActivityProps } from './types'

export const DistributionTransformer = lazy(() => import('./DistributionTransformerViewer'))

const modeNotes = [
  'The measured trace overlaps the reference. Both contain just the same sinusoidal fundamental.',
  'The amplitude drops to 45% during the dip and then returns. The underlying cycle rate stays the same.',
  'A smaller third harmonic adds three oscillations per fundamental cycle. The result changes shape and still repeats at the fundamental period.',
  'The measured trace falls to zero for the interruption window while the reference remains sinusoidal.',
]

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
  return <Plot label="Power quality waveform comparison" xLabel="Elapsed fundamental cycles" yLabel="Voltage (pu)"
    xMax={3} yMin={-1.5} yMax={1.5} fn={measured} second={reference} marker={(time*0.75)%3}
    summary={'Blue solid is measured. Teal dashed is the ideal reference. '+modeNotes[mode]}/>
}
