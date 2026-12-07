import { idealSecondaryVoltage, inductionSpeeds, lineBalance, measurementStats, periodForFrequency, relativeSolarPower, relativeWindPower } from '../courses/learningMath'

export const labReadings: Record<string, { metric: string; unit: string; sample: (values: number[]) => number }> = {
  'transformer-voltage': { metric: 'Secondary peak', unit: 'pu', sample: values => idealSecondaryVoltage(1, values[1]) },
  'induction-motor-speed': { metric: 'Rotor speed', unit: 'rpm', sample: ([f, s]) => inductionSpeeds(f, s).rotor },
  'substation-equipment': { metric: 'Path stage', unit: '', sample: values => values[0] + 1 },
  'transmission-loss': { metric: 'Resistive loss', unit: 'pu', sample: ([voltage]) => lineBalance(voltage).loss },
  'breaker-observation': { metric: 'Continuity indicator', unit: '', sample: ([state]) => 1 - state },
  'protective-device-comparison': { metric: 'Fictional event recognized', unit: '', sample: ([state]) => state },
  'oscilloscope-waveforms': { metric: 'Period', unit: 'time units', sample: values => periodForFrequency(values[1]) },
  'synthetic-measurement': { metric: 'Mean minus reference', unit: 'units', sample: ([noise, count, offset]) => measurementStats(noise, count, offset).error },
  'solar-conversion': { metric: 'Relative electrical output', unit: 'pu', sample: ([light]) => relativeSolarPower(light) },
  'wind-conversion': { metric: 'Relative power', unit: 'pu', sample: ([speed]) => relativeWindPower(speed) },
}
