import type { TutorContext } from './contracts'
import type { WorkspaceContext } from './lessonContext'

export function captureContext(lesson: string | undefined, lab: string | undefined, current?: WorkspaceContext, linked?: TutorContext | null): TutorContext | undefined {
  if (!lesson) return undefined
  const equipment = current?.equipment
  const activity = current?.activity
  const step = current?.lab
  const state = activity?.values ?? step?.values ?? linked?.state
  return {
    lesson,
    probe: current?.probe?.value,
    playback: activity?.playback ?? current?.viewer?.port.playback,
    explorer: current?.formula && { id: current.formula.calculation.id, values: current.formula.calculation.values.slice() },
    asset: equipment?.asset ?? current?.viewer?.port.asset ?? linked?.asset,
    component: equipment?.id ?? linked?.component,
    pose: equipment?.pose ?? linked?.pose,
    ...(equipment?.inspection ? { inspection: equipment.inspection } : {}),
    state: state?.slice(),
    ...(activity?.cursorTime !== undefined ? {cursorTime: activity.cursorTime} : {}),
    laboratory: lab && step ? { id: lab, step: step.step } : undefined,
  }
}
