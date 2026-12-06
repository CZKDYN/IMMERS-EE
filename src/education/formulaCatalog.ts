import { generatorCurves } from '../courses/generatorMath'
import {
  idealSecondaryVoltage, inductionSpeeds, lineBalance, measurementStats, periodForFrequency,
  relativeSolarPower, relativeWindPower, sinusoidalRealPower,
} from '../courses/learningMath'
import { educationalSources, type EducationalSource } from './sources'

type Variable = { symbol: string; label: string; unit: string; min: number; max: number; step: number; initial: number }
type Calculation = { value: number; substitution: string; previousStep?: string }
export type Formula = {
  title: string
  equation: string
  output: string
  unit: string
  variables: Variable[]
  axis: number
  assumptions: string
  relationship: string
  source: EducationalSource
  evaluate: (values: number[]) => Calculation
}

export const formatValue = new Intl.NumberFormat(undefined, { maximumFractionDigits: 4 })
const n = (value: number) => formatValue.format(value)

const variable = (symbol: string, label: string, unit: string, min: number, max: number, step: number, initial: number): Variable =>
  ({ symbol, label, unit, min, max, step, initial })

export const formulaCatalog = {
  'transformer-ratio': {
    title: 'Ideal transformer voltage', equation: 'Vₛ = Vₚ × (Nₛ ÷ Nₚ)', output: 'Secondary peak', unit: 'pu', axis: 1,
    assumptions: 'Both windings link the same changing flux. Leakage and winding losses are omitted. The ratio is secondary turns divided by primary turns.',
    relationship: 'With the primary voltage fixed, doubling the turns ratio doubles the secondary peak. Frequency is unchanged.',
    source: educationalSources.transformers,
    variables: [variable('Vₚ', 'Primary peak', 'pu', .25, 2, .25, 1), variable('Nₛ ÷ Nₚ', 'Turns ratio', '', .5, 2, .25, 1.5)],
    evaluate: ([primary, ratio]) => ({ value: idealSecondaryVoltage(primary, ratio), substitution: n(primary) + ' pu × ' + n(ratio) }),
  },
  'induced-voltage': {
    title: 'Induced voltage from a rotating coil', equation: 'e = −dλ/dt = λ̂ω sin θ', output: 'Instantaneous emf', unit: 'V', axis: 1,
    assumptions: 'The field is uniform and the speed is constant. θ is the angle of the coil’s normal to the field. Peak flux linkage λ̂ is 1 Wb-turn, as in the generator study.',
    relationship: 'Faster rotation increases the peak voltage. The voltage is zero when flux linkage reaches a maximum or minimum.',
    source: educationalSources.induction,
    variables: [variable('ω', 'Angular speed', 'rad/s', .5, 2.5, .25, 1), variable('θ', 'Coil normal angle', '°', 0, 360, 15, 90)],
    evaluate: ([speed, angle]) => ({ value: generatorCurves(speed, false).voltage(angle), substitution: '1 Wb-turn × ' + n(speed) + ' rad/s × sin(' + n(angle) + '°)' }),
  },
  'induction-slip': {
    title: 'Synchronous speed and slip', equation: 'nₛ = 120f/p · nᵣ = nₛ(1 − s/100)', output: 'Rotor speed', unit: 'rpm', axis: 1,
    assumptions: 'Steady motoring with four poles (p = 4). Slip s is entered as a percentage. Motion in the equipment viewer is slowed for observation.',
    relationship: 'At fixed supply frequency the synchronous field speed stays constant. Increased positive slip lowers rotor speed.',
    source: educationalSources.motors,
    variables: [variable('f', 'Supply frequency', 'Hz', 50, 60, 1, 50), variable('s', 'Slip', '%', 0, 12, 1, 8)],
    evaluate: ([frequency, slip]) => {
      const { synchronous, rotor } = inductionSpeeds(frequency, slip)
      return { value: rotor, previousStep: 'Field speed = 120 × ' + n(frequency) + ' / 4 = ' + n(synchronous) + ' rpm.',
        substitution: n(synchronous) + ' rpm × (1 − ' + n(slip) + ' / 100)' }
    },
  },
  'sinusoidal-power': {
    title: 'Average AC power', equation: 'P = Vᵣₘₛ × Iᵣₘₛ × PF', output: 'Average power', unit: 'W', axis: 2,
    assumptions: 'Voltage and current are sinusoidal with a fixed phase difference. PF = cos φ is dimensionless. The sliders represent a small fictional load.',
    relationship: 'At fixed RMS voltage and current, reducing power factor reduces average power. Apparent power stays constant.',
    source: educationalSources.power,
    variables: [variable('Vᵣₘₛ', 'RMS voltage', 'V', 2, 6, .5, 4), variable('Iᵣₘₛ', 'RMS current', 'A', .1, 1, .1, .5),
      variable('PF', 'Power factor', '', 0, 1, .1, .5)],
    evaluate: ([voltage, current, pf]) => ({ value: sinusoidalRealPower(voltage, current, pf),
      previousStep: 'Apparent power = ' + n(voltage) + ' V × ' + n(current) + ' A = ' + n(voltage * current) + ' VA.',
      substitution: n(voltage) + ' V × ' + n(current) + ' A × ' + n(pf) }),
  },
  'measurement-offset': {
    title: 'Synthetic measurement discrepancy', equation: 'Δ = x̄ − xᵣₑ𝒻', output: 'Mean minus reference', unit: 'units', axis: 2,
    assumptions: 'The reference xᵣₑ𝒻 is 10 units. The same synthetic deviation sequence is reused. The noise scale multiplies deviations before an offset is added.',
    relationship: 'Holding sample count and noise scale fixed while adding the same offset to each sample shifts the mean. It leaves sample spread unchanged.',
    source: educationalSources.measurement,
    variables: [variable('k', 'Noise scale', '', .2, 2, .1, 1), variable('N', 'Sample count', 'readings', 4, 16, 1, 8),
      variable('b', 'Added offset', 'units', -2, 2, .25, 1)],
    evaluate: ([noise, count, bias]) => {
      const stats = measurementStats(noise, count, bias)
      return { value: stats.error, previousStep: 'Sum the ' + count + ' sample values and divide by ' + count + ' to find the mean ≈ ' + n(stats.mean) + ' units.',
        substitution: n(stats.mean) + ' units − 10 units' }
    },
  },
  'waveform-period': {
    title: 'Waveform frequency and period', equation: 'T = 1 ÷ f', output: 'Period', unit: 's', axis: 0,
    assumptions: 'The waveform repeats at a constant positive frequency. This example uses seconds, while the lab waveform uses relative time units.',
    relationship: 'Doubling frequency halves the time for one cycle. The amplitude has no effect on the period.',
    source: educationalSources.oscillations,
    variables: [variable('f', 'Frequency', 'Hz', .5, 4, .25, 2)],
    evaluate: ([frequency]) => ({ value: periodForFrequency(frequency), substitution: '1 ÷ ' + n(frequency) + ' Hz' }),
  },
  'photovoltaic-output': {
    title: 'Relative solar conversion', equation: 'P/Pᵣₑ𝒻 = G/Gᵣₑ𝒻', output: 'Relative electrical output', unit: 'pu', axis: 0,
    assumptions: 'Panel area and conversion efficiency are fixed. G is irradiance. Reference power Pᵣₑ𝒻 is defined at the reference irradiance Gᵣₑ𝒻.',
    relationship: 'At fixed efficiency and area, doubling relative irradiance doubles relative electrical output.',
    source: educationalSources.solar,
    variables: [variable('G/Gᵣₑ𝒻', 'Relative irradiance', 'pu', .1, 1, .1, .4)],
    evaluate: ([light]) => ({ value: relativeSolarPower(light), substitution: n(light) + ' × 1 pu' }),
  },
  'wind-conversion': {
    title: 'Cubic wind-power relationship', equation: 'P/Pᵣₑ𝒻 = (v/vᵣₑ𝒻)³', output: 'Relative power', unit: 'pu', axis: 0,
    assumptions: 'Air density, rotor swept area and conversion efficiency are fixed. Reference power Pᵣₑ𝒻 corresponds to the reference wind speed vᵣₑ𝒻.',
    relationship: 'Doubling wind speed gives eight times the power in this model. A physical turbine’s control curve limits that relationship.',
    source: educationalSources.wind,
    variables: [variable('v/vᵣₑ𝒻', 'Relative wind speed', 'pu', .1, 1, .1, .8)],
    evaluate: ([speed]) => ({ value: relativeWindPower(speed), substitution: n(speed) + '³ × 1 pu' }),
  },
  'line-energy-balance': {
    title: 'Resistive line energy balance', equation: 'I = 1/V · Pₗₒₛₛ = 0.6 I² · Pᵣ = 1 − Pₗₒₛₛ', output: 'Received power', unit: 'pu', axis: 0,
    assumptions: 'Sending power is 1 pu at unity power factor and normalized resistance is fixed at 0.6 pu. There is no change in stored energy. Over the same time interval, the power fractions also give energy fractions.',
    relationship: 'Increasing sending voltage reduces normalized current and its squared loss. The received and dissipated shares sum to the sending input.',
    source: educationalSources.transformers,
    variables: [variable('V', 'Sending voltage', 'pu', 1, 3, .25, 2)],
    evaluate: ([voltage]) => {
      const { current, loss, delivered } = lineBalance(voltage)
      return { value: delivered, previousStep: 'Current = 1 / ' + n(voltage) + ' = ' + n(current) + ' pu. Loss = 0.6 × ' + n(current) + '² ≈ ' + n(loss) + ' pu.',
        substitution: '1 pu − ' + n(loss) + ' pu' }
    },
  },
} satisfies Record<string, Formula>

export type FormulaId = keyof typeof formulaCatalog
