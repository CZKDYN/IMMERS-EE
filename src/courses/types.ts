import type { ComponentType } from 'react'

export type ActivityProps = { values: number[]; time: number; changeValue?: (index: number, value: number) => void }
export type Control = { label: string; unit: string; min: number; max: number; initial: number; step: number;
  choices?: string[]; visibleWhen?: (values: readonly number[]) => boolean }
export type Activity = {
  id: string
  mode: 'VIS' | '3D'
  controls: Control[]
  timed?: boolean
  animateWhen?: (values: readonly number[]) => boolean
  View: ComponentType<ActivityProps>
}
export type Assessment = { kind: 'choice'; format: string; prompt: string; options: string[]; answer: number; explanation: string }
export type Course = {
  id: string; title: string; category: 'fundamentals' | 'circuits' | 'machines' | 'power' | 'protection' | 'electronics' | 'renewables' | 'automation' | 'instrumentation' | 'magnetism' | 'design' | 'control'
  objectives: string[]; concept: string; application: string; example: string
  investigation: string; reference: { title: string; url: string }
  activity: Activity; questions: Assessment[]
}
export const slider = (label: string, unit: string, min: number, max: number, initial: number, step = 1): Control => ({label, unit, min, max, initial, step})
export const select = (label: string, choices: string[], initial = 0): Control => ({label, unit: '', min: 0, max: choices.length-1, initial, step: 1, choices})
export type Score = {score: number; total: number}
export type QuizAttempt = Score & { at?: number }
export type Progress = Record<string, {
  visited?: boolean
  visitedAt?: number
  bookmarked?: boolean
  result?: Score
  attempts?: QuizAttempt[]
}>
