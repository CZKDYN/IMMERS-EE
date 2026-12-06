import { lazy, Suspense, useState } from 'react'
import type { FormulaId } from './formulaCatalog'
import './formula.css'

const FormulaExplorer = lazy(() => import('./FormulaExplorer'))

const forLesson: Record<string, FormulaId> = {
  'induction-motor': 'induction-slip',
  'electrical-generator': 'induced-voltage',
  'single-phase-transformer': 'transformer-ratio',
  'three-phase-transformer': 'transformer-ratio',
  'distribution-transformers': 'transformer-ratio',
  'electrical-transmission': 'line-energy-balance',
  'measurement-accuracy-and-uncertainty': 'measurement-offset',
  oscilloscope: 'waveform-period',
  wattmeter: 'sinusoidal-power',
  'solar-photovoltaic-systems': 'photovoltaic-output',
  'wind-energy-systems': 'wind-conversion',
}

export default function FormulaPanel({ lesson }: { lesson: string }) {
  const [opened, setOpened] = useState(false)
  const id = Object.hasOwn(forLesson, lesson) ? forLesson[lesson] : undefined
  if (!id) return null
  return <details className="formula-panel lesson-panel" onToggle={event => setOpened(event.currentTarget.open)}>
    <summary>Explore the formula</summary>
    {opened && <Suspense fallback={<p role="status">Loading formula…</p>}><FormulaExplorer id={id} /></Suspense>}
  </details>
}
