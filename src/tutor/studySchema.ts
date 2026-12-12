import type { Sample } from './contracts'

type Bound = { min: number; max: number; step: number; choices?: readonly string[] }
export function within(control: Bound, n: number) {
  const ticks = (n - control.min) / control.step
  return Number.isFinite(n) && n >= control.min && n <= control.max &&
    Math.abs(ticks - Math.round(ticks)) < 1e-6 && (!control.choices || Number.isInteger(n))
}
export function validSample(value: unknown): value is Sample {
  if (!value || typeof value !== 'object' || Object.keys(value).some(k => !['state','cursorTime','probe'].includes(k))) return false
  const s = value as Sample
  return Array.isArray(s.state) && s.state.length <= 10 && s.state.every(n => Number.isFinite(n) && Math.abs(n) <= 100000) &&
    (s.cursorTime === undefined || (Number.isFinite(s.cursorTime) && s.cursorTime >= 0 && s.cursorTime <= 1e8)) &&
    (s.probe === undefined || within({ min: 0, max: 2, step: 0.01 }, s.probe))
}
