import { Clock3, Component, Gauge, Percent, Waves, Zap } from 'lucide-react'
import type { CalculatorTool, Field, Method } from './Calculators'
import { synchronousSpeed } from './courses/learningMath'

const field = (label: string, unit: string, example: string, positive = false): Field =>
  ({ label, unit, example, positive })

const frequency = field('Frequency', 'Hz', '50', true)
const capacitance = field('Capacitance', 'F', '0.0001', true)
const inductance = field('Inductance', 'H', '0.02', true)
const resistance = field('Resistance', 'Ω', '200', true)
const apparentPower = field('Apparent power', 'VA', '100')
const rmsVoltage = field('RMS voltage', 'V', '10')
const peakVoltage = field('Peak voltage magnitude', 'V', '10')

export function academicCalculators(format: (value: number) => string): CalculatorTool[] {
  function method(
    label: string, unit: string, fields: Field[], formula: string, explanation: string,
    solve: (...values: number[]) => number, validate?: Method['validate'],
  ): Method {
    return {
      label, fields, formula, validate,
      calculate(values) {
        const value = solve(...values)
        const substitutions = fields.map((item, index) =>
          item.label + ' = ' + [format(values[index]), item.unit].filter(Boolean).join(' ')).join(', ')
        return {
          label, value, unit,
          steps: [explanation, 'Substitute into ' + formula + ' with ' + substitutions + '.',
            'Evaluate to get ' + [format(value), unit].filter(Boolean).join(' ') + '.'],
        }
      },
    }
  }

  return [
    { name: 'Capacitive Reactance', icon: Component, description: 'Find the reactance magnitude of an ideal capacitor in sinusoidal steady state.',
      methods: [method('Capacitive reactance', 'Ω', [frequency, capacitance], 'X꜀ = 1 ÷ (2πfC)',
        'Multiply frequency by 2π for angular frequency. Take the reciprocal of angular frequency times capacitance.',
        (f, c) => 1 / (2 * Math.PI * f * c))] },
    { name: 'Inductive Reactance', icon: Component, description: 'Find the reactance of an ideal inductor in sinusoidal steady state.',
      methods: [method('Inductive reactance', 'Ω', [frequency, inductance], 'Xₗ = 2πfL',
        'Convert frequency to angular frequency with 2π. Multiply by inductance to get the reactance.',
        (f, l) => 2 * Math.PI * f * l)] },
    { name: 'Impedance', icon: Waves, description: 'Find the magnitude of impedance for a mathematical series RLC model.',
      methods: [method('Impedance magnitude', 'Ω', [field('Resistance', 'Ω', '3'), field('Inductive reactance', 'Ω', '6'),
        field('Capacitive reactance magnitude', 'Ω', '2')], '|Z| = √(R² + (Xₗ − X꜀)²)',
        'Subtract the capacitive reactance magnitude from the inductive reactance. Combine the result with the perpendicular resistive component.',
        (r, xl, xc) => Math.hypot(r, xl - xc))] },
    { name: 'Resonant Frequency', icon: Waves, description: 'Find where ideal series inductive and capacitive reactance magnitudes are equal.',
      methods: [method('Resonant frequency', 'Hz', [inductance, capacitance], 'f₀ = 1 ÷ (2π√(LC))',
        'At resonance 2πfL equals 1/(2πfC). Solve that equality for positive frequency.',
        (l, c) => 1 / (2 * Math.PI * Math.sqrt(l * c)))] },
    { name: 'RC Time Constant', icon: Clock3, description: 'Find the exponential time scale of an ideal first-order RC model.',
      methods: [method('RC time constant', 's', [resistance, capacitance], 'τ = RC',
        'Multiply resistance in ohms by capacitance in farads. At one time constant, the remaining step-response gap is e⁻¹ of the initial gap.',
        (r, c) => r * c)] },
    { name: 'RL Time Constant', icon: Clock3, description: 'Find the exponential time scale of an ideal first-order RL model.',
      methods: [method('RL time constant', 's', [inductance, resistance], 'τ = L ÷ R',
        'Divide inductance in henries by resistance in ohms. At one time constant, the remaining step-response gap is e⁻¹ of the initial gap.',
        (l, r) => l / r)] },
    { name: 'Synchronous Speed', icon: Gauge, description: 'Find the ideal rotation rate of a magnetic-field pattern.',
      methods: [method('Synchronous speed', 'rpm', [frequency, field('Number of poles', 'poles', '4', true)],
        'nₛ = 120f ÷ p', 'Each pair of poles gives one electrical cycle per mechanical field revolution. Multiply revolutions per second by 60.',
        synchronousSpeed, ([, p]) => Number.isSafeInteger(p) && p % 2 === 0 ? '' : 'Enter a positive even whole number of poles.')] },
    { name: 'Slip', icon: Gauge, description: 'Find the fractional speed difference in an ideal motoring example.',
      methods: [method('Slip', '%', [field('Synchronous speed', 'rpm', '1500', true), field('Rotor speed', 'rpm', '1440')],
        's = 100 × (nₛ − nᵣ) ÷ nₛ', 'Subtract the rotor speed from the field speed, divide by the field speed, then express the ratio as a percentage.',
        (ns, nr) => 100 * ((ns - nr) / ns), ([ns, nr]) => nr <= ns ? '' : 'In this motoring model rotor speed is at most synchronous speed.')] },
    { name: 'Efficiency', icon: Percent, description: 'Compare useful output power with input power in an abstract energy balance.',
      methods: [method('Efficiency', '%', [field('Input power', 'W', '50', true), field('Useful output power', 'W', '40')],
        'η = 100 × Pₒᵤₜ ÷ Pᵢₙ', 'Divide useful output power by input power over the same steady interval. Multiply the ratio by 100.',
        (input, output) => 100 * (output / input), ([input, output]) => output <= input ? '' : 'Useful output power must be at most input power.')] },
    { name: 'Apparent Power', icon: Zap, description: 'Find apparent power for an ideal single-phase sinusoidal example.',
      methods: [method('Apparent power', 'VA', [rmsVoltage, field('RMS current', 'A', '2')], 'S = Vᵣₘₛ × Iᵣₘₛ',
        'Multiply the root-mean-square voltage and current. The result is apparent power in volt-amperes.',
        (v, i) => v * i)] },
    { name: 'Reactive Power', icon: Zap, description: 'Find the magnitude of reactive power using an ideal sinusoidal power triangle.',
      methods: [method('Reactive power magnitude', 'var', [apparentPower, { ...field('Power factor magnitude', '', '0.8'), max: 1 }],
        '|Q| = S√(1 − PF²)', 'The real-power fraction is PF. Use the right triangle to recover the magnitude of the perpendicular reactive component.',
        (s, pf) => s * Math.sqrt((1 - pf) * (1 + pf)))] },
    { name: 'RMS and Peak Conversion', icon: Waves, description: 'Convert between RMS and peak magnitude for a pure sine wave.', methodLabel: 'Convert to',
      methods: [
        method('RMS voltage', 'V', [peakVoltage], 'Vᵣₘₛ = Vₚ ÷ √2',
          'Over a full sine cycle the mean of the squared waveform is half the peak squared. Take the square root.',
          (peak) => peak / Math.SQRT2),
        method('Peak voltage', 'V', [rmsVoltage], 'Vₚ = √2 × Vᵣₘₛ',
          'Reverse the sine-wave RMS relationship by multiplying the RMS magnitude by √2.',
          (rms) => rms * Math.SQRT2),
      ] },
  ]
}
