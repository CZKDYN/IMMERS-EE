import type { FormulaId } from './formulaCatalog'

export const formulaForLesson: Readonly<Record<string, FormulaId>> = {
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
