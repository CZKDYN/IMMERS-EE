import type { Course, Activity } from '../courses/types'
import type { TransformerPose } from '../courses/transformerAsset'

export type ComponentQuestion = { prompt: string; accepts: readonly string[]; explanation: string; pose?: TransformerPose }
export type ComponentStudy = { slug: string; pose: TransformerPose; questions: readonly ComponentQuestion[] }
export type LabDefinition = {
  id: string
  category: Course['category']
  title: string
  lesson: string
  objective: string
  theory: string
  prediction: string
  task: string
  observation: string
  hint: string
  metric: string
  unit: string
  sample: (values: number[]) => number
  parameter: number
  compare: [number, number]
  interpretation: { prompt: string; options: [string, string, string]; answer: number; explanation: string }
  component: ComponentStudy
  activity?: Activity
}
