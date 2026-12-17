import { slipPercent, synchronousSpeed } from '../../src/courses/learningMath.ts'
import { formulaCatalog, type FormulaId } from '../../src/education/formulaCatalog.ts'
import type { CalculationCard } from '../../src/tutor/contracts.ts'

export function exampleInputs(id?: string) {
  if (id === 'field-speed') return { id, values: [50, 6] }
  if (id === 'motor-slip') return { id, values: [1500, 1440] }
  if (!id || !Object.hasOwn(formulaCatalog, id)) return
  return { id, values: formulaCatalog[id as FormulaId].variables.map(variable => variable.initial) }
}

export function evaluateFormula(id: string, values: number[]): CalculationCard | undefined {
  if (id === 'field-speed' || id === 'motor-slip') {
    const [a, b] = values
    if (values.length !== 2 || !values.every(Number.isFinite)) return
    if (id === 'field-speed') {
      if (a < 1 || a > 400 || !Number.isInteger(b) || b < 2 || b > 120 || b % 2) return
      return {
        title: 'Rotating magnetic field', output: 'Synchronous speed', unit: 'rpm',
        equation: 'nₛ = 120f / P', result: synchronousSpeed(a, b),
        previousStep: 'Pole pairs = ' + b + ' ÷ 2 = ' + b / 2 + '. Convert revolutions per second to rpm by multiplying by 60.',
        substitution: '(120 × ' + a + ') ÷ ' + b,
        relationship: 'This is the speed of the rotating magnetic field. At fixed frequency, doubling the pole count halves this speed.',
        assumptions: 'Steady AC frequency in Hz. P counts individual poles. This does not calculate rotor speed.',
        variables: [{ symbol: 'f', label: 'Frequency', unit: 'Hz', value: a }, { symbol: 'P', label: 'Poles', unit: '', value: b }],
      }
    }
    if (a < 1 || a > 100000 || b < 0 || b > a) return
    return {
      title: 'Induction motor', output: 'Slip', unit: '%', equation: 's = 100 × (nₛ − nᵣ) ÷ nₛ', result: slipPercent(a, b),
      previousStep: 'Speed difference = ' + a + ' − ' + b + ' = ' + Number((a - b).toPrecision(12)) + ' rpm. Multiply the fraction by 100 for percent.',
      substitution: '100 × (' + a + ' − ' + b + ') ÷ ' + a,
      relationship: 'Slip measures the speed difference as a share of synchronous speed. Zero slip means the two speeds match.',
      assumptions: 'Forward motoring range including standstill and the synchronous limit. Both speeds must use rpm.',
      variables: [{ symbol: 'nₛ', label: 'Synchronous speed', unit: 'rpm', value: a }, { symbol: 'nᵣ', label: 'Rotor speed', unit: 'rpm', value: b }],
    }
  }
  if (!Object.hasOwn(formulaCatalog, id)) return undefined
  const formula = formulaCatalog[id as FormulaId]
  if (values.length !== formula.variables.length || formula.variables.some((variable, index) => {
    const value = values[index]
    return !Number.isFinite(value) || value < variable.min || value > variable.max ||
      (variable.unit === 'readings' && !Number.isInteger(value))
  })) return undefined
  const result = formula.evaluate(values)
  if (!Number.isFinite(result.value)) return undefined
  return {
    title: formula.title, output: formula.output, equation: formula.equation, result: result.value, unit: formula.unit,
    substitution: result.substitution,
    previousStep: 'previousStep' in result && typeof result.previousStep === 'string' ? result.previousStep : undefined,
    assumptions: formula.assumptions, relationship: formula.relationship,
    variables: formula.variables.map(({ symbol, label, unit }, i) => ({ symbol, label, unit, value: values[i] })),
  }
}

// Only complete, dimensioned requests may reach a calculator. No guessed units,
// model-supplied arguments, substring matching or implicit SI prefix conversion.
const calculations: [FormulaId, RegExp][] = [
  ['waveform-period', /^(?:waveform )?period (?:at|for|with|sa) (?:a frequency of )?(\d*\.?\d+)\s*hz$/iu],
  ['induction-slip', /^rotor speed (?:at|for|with|sa) (\d*\.?\d+)\s*hz(?:,? (?:and|at|with)|,) (\d*\.?\d+)\s*% slip$/iu],
  ['transformer-ratio', /^secondary (?:peak )?voltage (?:at|for|with) (\d*\.?\d+)\s*pu primary (?:and|with) (?:a )?turns ratio (?:of )?(\d*\.?\d+)$/iu],
  ['sinusoidal-power', /^(?:average|real) (?:ac )?power (?:at|for|with) (\d*\.?\d+)\s*v rms,? (\d*\.?\d+)\s*a rms,? (?:and )?(?:pf|power factor) (?:of )?(\d*\.?\d+)$/iu],
  ['line-energy-balance', /^received power (?:at|for|with) (\d*\.?\d+)\s*pu sending voltage$/iu],
  ['wind-conversion', /^(?:relative )?wind power (?:at|for|with) (\d*\.?\d+)\s*pu wind speed$/iu],
  ['photovoltaic-output', /^(?:relative )?(?:solar|pv) output (?:at|for|with) (\d*\.?\d+)\s*pu irradiance$/iu],
  ['induced-voltage', /^induced voltage (?:at|for|with) (\d*\.?\d+)\s*rad\/s and (\d*\.?\d+)\s*(?:°|degrees)$/iu],
  ['measurement-offset', /^mean discrepancy (?:at|for|with) noise scale (\d*\.?\d+), (\d+) readings and offset (-?\d*\.?\d+) units$/iu],
]

export function calculationFromText(text: string) {
  const cleaned = text.trim().replace(/\s+/gu, ' ').replace(/[?.!]$/u, '')
  const target = cleaned.replace(/^(?:please )?(?:calculate|compute|find|solve for|what is|kalkulahin|magkano|ano ang) (?:the |ang )?/iu, '')
  const motor = /^(?:a |an )?(\d+|two|four|six|eight|ten|twelve)[ -]pole (?:induction |synchronous )?motor (?:operates |runs )?at (\d+(?:\.\d{1,4})?)\s*hz[.,]? (?:what is|calculate|find) (?:its |the )?synchronous speed$/iu.exec(target)
  if (motor) {
    const words = ['two','four','six','eight','ten','twelve']
    return { id: 'field-speed', values: [Number(motor[2]), Number(motor[1]) || 2 * (words.indexOf(motor[1].toLowerCase()) + 1)] }
  }
  const speed = /^synchronous speed (?:at|for|sa) (\d+(?:\.\d{1,4})?)\s*hz (?:with|and|at) (\d+) poles$/iu.exec(target)
  if (speed) return { id: 'field-speed', values: speed.slice(1).map(Number) }
  const slip = /^slip (?:at|for|sa) (\d+(?:\.\d{1,3})?)\s*rpm synchronous speed and (\d+(?:\.\d{1,3})?)\s*rpm rotor speed$/iu.exec(target)
    ?? /^slip (?:with|for) (?:a )?synchronous speed of (\d+(?:\.\d{1,3})?)\s*rpm and (?:a )?rotor speed of (\d+(?:\.\d{1,3})?)\s*rpm$/iu.exec(target)
  if (slip) return { id: 'motor-slip', values: slip.slice(1).map(Number) }
  if (/\d/u.test(target) && /\b(?:synchronous speed|slip)\b/iu.test(target) && !/^rotor speed /iu.test(target)) return null
  for (const [id, pattern] of calculations) {
    const result = pattern.exec(target)
    if (result) return { id, values: result.slice(1).map(Number) }
  }
  if (/\b(?:these|this|current|selected) (?:settings?|simulation|reading|values?)\b/iu.test(text) && !/\d/u.test(text)) return
  if (/^(?:please )?(?:calculate|compute|solve|kalkulahin)\b/iu.test(cleaned) ||
      (/\d/u.test(cleaned) && /\b(?:period|speed|power|voltage|output|current|resistance|discrepancy)\b/iu.test(cleaned) &&
        /^(?:find|what is|ano ang|magkano)\b/iu.test(cleaned))) return null
}
