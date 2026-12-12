import { formulaCatalog, type FormulaId } from '../../src/education/formulaCatalog.ts'
import type { CalculationCard } from '../../src/tutor/contracts.ts'

export function exampleInputs(id?: string) {
  if (!id || !Object.hasOwn(formulaCatalog, id)) return
  return { id, values: formulaCatalog[id as FormulaId].variables.map(variable => variable.initial) }
}

export function evaluateFormula(id: string, values: number[]): CalculationCard | undefined {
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
  for (const [id, pattern] of calculations) {
    const result = pattern.exec(target)
    if (result) return { id, values: result.slice(1).map(Number) }
  }
  if (/\b(?:these|this|current|selected) (?:settings?|simulation|reading|values?)\b/iu.test(text) && !/\d/u.test(text)) return
  if (/^(?:please )?(?:calculate|compute|solve|kalkulahin)\b/iu.test(cleaned) ||
      (/\d/u.test(cleaned) && /\b(?:period|speed|power|voltage|output|current|resistance|discrepancy)\b/iu.test(cleaned) &&
        /^(?:find|what is|ano ang|magkano)\b/iu.test(cleaned))) return null
}
