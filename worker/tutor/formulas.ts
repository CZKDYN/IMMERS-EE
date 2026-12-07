import { formulaCatalog, type FormulaId } from '../../src/education/formulaCatalog.ts'
import type { CalculationCard } from '../../src/tutor/contracts.ts'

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
