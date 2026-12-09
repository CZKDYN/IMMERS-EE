import { qualityTrace, readIntroductionToPowerQuality } from '../simulationBench/readings'
import { lazy } from 'react'
import { Plot } from './graphics'
import SystemStudyReadout from './SystemStudyReadout'
import type { ActivityProps } from './types'

export const DistributionTransformer = lazy(() => import('./DistributionTransformerViewer'))

const modeNotes = [
  'The measured trace overlaps the reference. Both contain just the same sinusoidal fundamental.',
  'The amplitude drops to 45% during the dip and then returns. The underlying cycle rate stays the same.',
  'A smaller third harmonic adds three oscillations per fundamental cycle. The result changes shape and still repeats at the fundamental period.',
  'The measured trace falls to zero for the interruption window while the reference remains sinusoidal.',
]

export function PowerQuality({ values: [mode], time }: ActivityProps) {
  const {reference,measured,cursor}=qualityTrace(mode,time)
  return <>
    <Plot label="Power quality waveform comparison" xLabel="Elapsed fundamental cycles" yLabel="Voltage (pu)"
      xMax={3} yMin={-1.5} yMax={1.5} fn={measured} second={reference} marker={cursor}
      legend={['Measured','Ideal reference']} yUnit="pu"
      comparisonWindow={mode === 1 || mode === 3 ? [.75, 1.75] : undefined}
      summary={'The solid trace is measured. The dashed trace is the ideal reference. '+modeNotes[mode]}/>
    <SystemStudyReadout title="Waveform comparison" metrics={readIntroductionToPowerQuality([mode], time)} />
  </>
}
