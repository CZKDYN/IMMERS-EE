import type { Score } from '../courses/types'

export type LabDraft = {
  workflow: 2
  step: number
  values: number[]
  prediction: string
  analysis: string
  reflection: string
  samples: number[][]
  interpretation?: number
}
export type LabAttempt = { draft: LabDraft; result: Score & { at: number }; reportedAt?: number }
export type LabRecord = {
  draft?: LabDraft
  result?: Score & { at: number }
  component?: Score & { at: number }
  attempts?: LabAttempt[]
  updatedAt?: number
}
export type LabProgress = Record<string, LabRecord>

export const labSteps = ['Understand', 'Predict', 'Explore', 'Collect', 'Analyze', 'Explain', 'Assessment', 'Summary'] as const
export const summaryStep = labSteps.length - 1
export const attemptLimit = 50
export const labReportPath = (id: string, at?: number) => '/laboratory/' + id + '/report' + (at === undefined ? '' : '?attempt=' + at)
export const emptyDraft = (values: number[]): LabDraft =>
  ({ workflow: 2, step: 0, values, prediction: '', analysis: '', reflection: '', samples: [] })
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

function readDraft(draft: unknown): LabDraft | undefined {
  if (!isRecord(draft) || !numbers(draft.values)) return
  const step = typeof draft.step === 'number' && Number.isInteger(draft.step) ? draft.step : 0
  return {
    workflow: 2, values: draft.values,
    step: draft.workflow === 2 ? Math.max(0, Math.min(summaryStep, step)) : [1, 3, 5, 6, summaryStep][step] ?? 0,
    prediction: text(draft.prediction), analysis: text(draft.analysis), reflection: text(draft.reflection),
    samples: Array.isArray(draft.samples) ? draft.samples.filter(numbers).slice(0, 6) : [],
    interpretation: typeof draft.interpretation === 'number' && Number.isInteger(draft.interpretation) &&
      draft.interpretation >= 0 && draft.interpretation <= 2 ? draft.interpretation : undefined,
  }
}

export function parseLabProgress(value: unknown): LabProgress {
  if (!isRecord(value)) return {}
  return Object.fromEntries(Object.entries(value).slice(0, 100).flatMap(([id, entry]) => {
    if (!/^[a-z][a-z0-9-]{2,79}$/.test(id) || !isRecord(entry)) return []
    const draft = readDraft(entry.draft)
    const result = readScore(entry.result)
    const attempts: LabAttempt[] = Array.isArray(entry.attempts) ? entry.attempts.slice(-attemptLimit).flatMap(item => {
      if (!isRecord(item)) return []
      const saved = readDraft(item.draft)
      const score = readScore(item.result)
      return saved?.step === summaryStep && score ? [{ draft: saved, result: score, reportedAt: date(item.reportedAt) }] : []
    }) : []
    if (!attempts.length && draft?.step === summaryStep && result) attempts.push({ draft, result })
    return [[id, { draft, result, attempts, component: readScore(entry.component), updatedAt: date(entry.updatedAt) }]]
  }))
}
