import { Plot, fmt } from './graphics'
import type { ActivityProps } from './types'

export function Stability({ values: [preset, initial], time }: ActivityProps) {
  const rate = preset ? 0.25 : -0.6
  const response = (t: number) => initial * Math.exp(rate * t)
  const cursor = time % 8
  return <Plot label="Unforced response after a small displacement" xLabel="Relative time" yLabel="Displacement"
    xMax={8} yMax={5} fn={response} second={() => 0} marker={cursor}
    summary={`${preset ? 'Unstable: the displacement grows' : 'Asymptotically stable: the displacement decays'} because the model rate is ${rate}. Displacement at time ${fmt(cursor)} is ${fmt(response(cursor))}. The curve shows only the first eight model time units.`}/>
}

const step = 0.02
const samples = 401

export function Pid({ values: [p, i, d], time }: ActivityProps) {
  let output = 0
  let integral = 0
  const points = [output]
  for (let j = 1; j < samples; j++) {
    const error = 1 - output
    const rate = (p * error + i * integral - output) / (1 + d)
    output += step * rate
    integral += step * error
    points.push(output)
  }
  const response = (t: number) => {
    const index = Math.min(Math.floor(t / step), samples - 2)
    return points[index] + (t / step - index) * (points[index + 1] - points[index])
  }
  const cursor = time % 8
  return <Plot label="Toy process step response with P, I and D" xLabel="Relative time" yLabel="Output"
    xMax={8} yMax={1.6} fn={response} second={() => 1} marker={cursor}
    summary={`Output at time ${fmt(cursor)} is ${fmt(response(cursor))}. Peak over the plotted interval is ${fmt(Math.max(...points))}. The dashed reference is 1. These unitless coefficients apply only to the displayed mathematical model.`}/>
}
