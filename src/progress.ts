import { useEffect, useState } from 'react'
import { curriculum } from './courses/registry'
import type { Progress, Score } from './courses/types'
import { attemptLimit, parseLabProgress, summaryStep, type LabProgress, type LabRecord } from './labs/labProgress'

export type MotorSections = { step: number; viewed: number[] }
export type Snapshot = { version: 2; lessons: Progress; motorSections: MotorSections; labs?: LabProgress }
export const progressKey = 'immersee.progress.v2'
const defaultSections: MotorSections = { step: 0, viewed: [0] }
const historyLimit = 50
const legacyKeys = ['immersee.courses.v1', 'immersee.motor.visited', 'immersee.motor.bookmarked',
  'immersee.motor.quiz', 'immersee.motor.progress']

export function emptyProgress(): Snapshot {
  return { version: 2, lessons: {}, motorSections: defaultSections }
}

const record = (value: unknown): value is Record<string, unknown> =>
  value !== null && typeof value === 'object' && !Array.isArray(value)
const date = (value: unknown) => typeof value === 'number' && Number.isSafeInteger(value)
  && value >= 0 && value <= 8.64e15 ? value : undefined

function score(value: unknown): Score | undefined {
  if (!record(value)) return
  const { score, total } = value
  if (typeof score === 'number' && typeof total === 'number' && Number.isInteger(score)
    && Number.isInteger(total) && total >= 1 && total <= 100 && score >= 0 && score <= total) {
    return { score, total }
  }
}

function motorSections(value: unknown): MotorSections {
  if (!record(value)) return defaultSections
  const isStep = (item: unknown): item is number =>
    typeof item === 'number' && Number.isInteger(item) && item >= 0 && item < 3
  const step = isStep(value.step) ? value.step : 0
  const viewed = Array.isArray(value.viewed) ? value.viewed.filter(isStep) : [0]
  return { step, viewed: [...new Set([...viewed, step])] }
}

function lessonStates(value: unknown): Progress {
  if (!record(value)) return {}
  const lessons: Progress = {}
  for (const { id } of curriculum) {
    if (!Object.hasOwn(value, id)) continue
    const entry = value[id]
    if (!record(entry)) continue
    const result = score(entry.result)
    const attempts = Array.isArray(entry.attempts)
      ? entry.attempts.slice(-historyLimit).flatMap(attempt => {
        const valid = score(attempt)
        return valid && record(attempt) ? [{ ...valid, at: date(attempt.at) }] : []
      })
      : []
    if (result && !attempts.length) attempts.push({ ...result, at: undefined })
    if (entry.visited === true || entry.bookmarked === true || result || attempts.length)
      lessons[id] = { visited: entry.visited === true, bookmarked: entry.bookmarked === true,
        visitedAt: date(entry.visitedAt), result: score(attempts.at(-1)) ?? result, attempts }
  }
  return lessons
}

export function parseProgress(value: unknown): Snapshot {
  if (!record(value) || value.version !== 2 || !record(value.lessons) || !record(value.motorSections)) {
    throw new Error('Choose an ImmersEE progress export.')
  }
  const labs = parseLabProgress(value.labs)
  return { version: 2, lessons: lessonStates(value.lessons), motorSections: motorSections(value.motorSections),
    ...(Object.keys(labs).length ? { labs } : {}) }
}

function read(key: string): unknown {
  try {
    const stored = localStorage.getItem(key)
    return stored ? JSON.parse(stored) : undefined
  } catch {
    return undefined
  }
}

function initialProgress(): Snapshot {
  const current = read(progressKey)
  if (current !== undefined) {
    try {
      return parseProgress(current)
    } catch {
      return emptyProgress()
    }
  }
  const legacy = read('immersee.courses.v1')
  return { version: 2,
    lessons: lessonStates({
      ...(record(legacy) ? legacy : {}),
      'induction-motor': {
        visited: read('immersee.motor.visited'),
        bookmarked: read('immersee.motor.bookmarked'),
        result: read('immersee.motor.quiz'),
      },
    }),
    motorSections: motorSections(read('immersee.motor.progress')),
  }
}

export function useProgress() {
  const [snapshot, setSnapshot] = useState(initialProgress)
  useEffect(() => {
    try {
      localStorage.setItem(progressKey, JSON.stringify(snapshot))
      for (const key of legacyKeys) localStorage.removeItem(key)
    } catch {
      // Progress remains available during this session.
    }
  }, [snapshot])

  function update(id: string, patch: Progress[string]) {
    const at = Date.now()
    setSnapshot(previous => {
      const prior = previous.lessons[id]
      const entry = {
        ...prior, ...patch,
        visitedAt: patch.visited ? at : prior?.visitedAt,
        attempts: patch.result ? [...(prior?.attempts ?? []), { ...patch.result, at }].slice(-historyLimit) : prior?.attempts,
      }
      return { ...previous, lessons: { ...previous.lessons, [id]: entry } }
    })
  }

  function saveMotorSections(next: MotorSections) {
    setSnapshot(previous => ({ ...previous, motorSections: next }))
  }

  function saveLab(id: string, patch: Partial<LabRecord>) {
    setSnapshot(previous => {
      const prior = previous.labs?.[id]
      const completed = patch.result && patch.draft?.step === summaryStep
        ? [...(prior?.attempts ?? []), { draft: patch.draft, result: patch.result }].slice(-attemptLimit)
        : undefined
      return { ...previous, labs: {
        ...previous.labs, [id]: { ...prior, ...patch, ...(completed ? { attempts: completed } : {}), updatedAt: Date.now() },
      } }
    })
  }

  function markLabReport(id: string, index: number, completedAt: number) {
    const reportedAt = Date.now()
    setSnapshot(previous => {
      const prior = previous.labs?.[id]
      if (!prior?.attempts || prior.attempts[index]?.result.at !== completedAt) return previous
      const attempts = prior.attempts.map((attempt, i) => i === index ? { ...attempt, reportedAt } : attempt)
      return { ...previous, labs: { ...previous.labs, [id]: { ...prior, attempts } } }
    })
  }

  return { snapshot, setSnapshot, update, saveMotorSections, saveLab, markLabReport }
}
