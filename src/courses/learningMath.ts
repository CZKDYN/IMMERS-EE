export function lineBalance(voltage: number) {
  const current = 1 / voltage
  const loss = 0.6 * current ** 2
  return { current, loss, delivered: 1 - loss }
}

export const relativeWindPower = (speed: number) => speed ** 3
export const relativeSolarPower = (light: number) => light
export const idealSecondaryVoltage = (primary: number, ratio: number) => primary * ratio
export const periodForFrequency = (frequency: number) => 1 / frequency
export const slipPercent = (ns: number, nr: number) => 100 * ((ns - nr) / ns)
export const synchronousSpeed = (frequency: number, poles: number) => 120 * (frequency / poles)
export const sinusoidalRealPower = (voltage: number, current: number, powerFactor: number) => voltage * current * powerFactor

const deviations = [0.25, -0.73, 0.35, -0.19, 0.79, -0.52, 0.08, 0.46, -0.66, 0.22, -0.91, 0.66, -0.34, 0.41, 0.97, -0.63]
export function measurementStats(noise: number, count: number, bias: number) {
  const samples = deviations.slice(0, count).map(deviation => 10 + bias + noise * deviation)
  const mean = samples.reduce((sum, sample) => sum + sample, 0) / samples.length
  const deviation = Math.sqrt(samples.reduce((sum, sample) => sum + (sample - mean) ** 2, 0) / (samples.length - 1))
  return { samples, mean, deviation, standardError: deviation / Math.sqrt(samples.length), error: mean - 10 }
}

export function inductionSpeeds(frequency: number, slipPercent: number) {
  const synchronous = synchronousSpeed(frequency, 4)
  return { synchronous, rotor: synchronous * (1 - slipPercent / 100) }
}
