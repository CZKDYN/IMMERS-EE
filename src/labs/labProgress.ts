import type { Score } from '../courses/types'

export type LabDraft = {
  step: number
  values: number[]
  prediction: string
  reflection: string
  samples: number[][]
  interpretation?: number
}
export type LabRecord = {
  draft?: LabDraft
  result?: Score & { at: number }
  component?: Score & { at: number }
  updatedAt?: number
}
export type LabProgress = Record<string, LabRecord>

export const emptyDraft = (values: number[]): LabDraft => ({ step: 0, values, prediction: '', reflection: '', samples: [] })
const isRecord = (value: unknown): value is Record<string, unknown> =>
  value !== null && typeof value === 'object' && !Array.isArray(value)
const text = (value: unknown) => typeof value === 'string' ? value.slice(0, 1500) : ''
const date = (value: unknown) => typeof value === 'number' && Number.isSafeInteger(value) && value >= 0 && value <= 8.64e15
  ? value : undefined
const numbers = (value: unknown): value is number[] => Array.isArray(value) && value.length <= 8 &&
  value.every(item => typeof item === 'number' && Number.isFinite(item))

function readScore(value: unknown): LabRecord['result'] {
  if (!isRecord(value) || typeof value.score !== 'number' || typeof value.total !== 'number') return
  const { score, total } = value
  const at = date(value.at)
  if (at !== undefined && Number.isInteger(score) && Number.isInteger(total) && total > 0 && total <= 30 && score >= 0 && score <= total) {
    return { score, total, at }
  }
}

export function parseLabProgress(value: unknown): LabProgress {
  if (!isRecord(value)) return {}
  return Object.fromEntries(Object.entries(value).slice(0, 100).flatMap(([id, entry]) => {
    if (!/^[a-z][a-z0-9-]{2,79}$/.test(id) || !isRecord(entry)) return []
    const { draft } = entry
    const saved = isRecord(draft) && numbers(draft.values) ? {
      values: draft.values,
      step: typeof draft.step === 'number' && Number.isInteger(draft.step) ? Math.max(0, Math.min(4, draft.step)) : 0,
      prediction: text(draft.prediction), reflection: text(draft.reflection),
      samples: Array.isArray(draft.samples) ? draft.samples.filter(numbers).slice(0, 6) : [],
      interpretation: typeof draft.interpretation === 'number' && Number.isInteger(draft.interpretation) &&
        draft.interpretation >= 0 && draft.interpretation <= 2 ? draft.interpretation : undefined,
    } : undefined
    return [[id, { draft: saved, result: readScore(entry.result), component: readScore(entry.component), updatedAt: date(entry.updatedAt) }]]
  }))
}
