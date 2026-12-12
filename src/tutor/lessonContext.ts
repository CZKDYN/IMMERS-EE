import { createContext, useContext, useLayoutEffect } from 'react'
import type { TutorInspection, TutorPose, TutorRequest } from './contracts'

import type { Control } from '../courses/types'
import type { ViewerPort } from './viewerActions'

export type Adjustable = { controls: readonly Control[]; change: (index: number, value: number) => void }
type WorkspaceValue =
  | { kind: 'probe'; value: number }
  | { kind: 'viewer'; port: ViewerPort }
  | { kind: 'equipment'; asset: string; id: string; label: string; description: string; pose: TutorPose; inspection?: TutorInspection; reading?: string }
  | { kind: 'activity'; togglePlayback?: () => void; values: number[]; adjust: Adjustable; playback: 'idle' | 'playing' | 'paused'; mode: '3D' | 'VIS'; cursorTime?: number; controls: string[] }
  | { kind: 'formula'; adjust: Adjustable; calculation: NonNullable<TutorRequest['calculation']>; label: string; reading: string }
  | { kind: 'lab'; parameter: number; compare: [number, number]; samples: number[][]; task: string; hint: string; objective: string; step: number; label: string; reading: string; values: number[] }

export type WorkspaceContext = Partial<{
  [K in WorkspaceValue['kind']]: Extract<WorkspaceValue, { kind: K }>
}>

export function createTutorContextStore() {
  let snapshot: WorkspaceContext = {}
  const entries = new Map<symbol, WorkspaceValue>()
  const listeners = new Set<() => void>()
  function notify() {
    snapshot = Object.fromEntries([...entries.values()].map(value => [value.kind, value]))
    for (const listener of listeners) listener()
  }
  return {
    snapshot: () => snapshot,
    subscribe(listener: () => void) {
      listeners.add(listener)
      return () => { listeners.delete(listener) }
    },
    report(value: WorkspaceValue) {
      const token = Symbol()
      entries.set(token, value)
      notify()
      return () => { entries.delete(token); notify() }
    },
  }
}

export type TutorPrompt = { question: string; calculation?: TutorRequest['calculation'] }
export const TutorLessonContext = createContext<{
  store: ReturnType<typeof createTutorContextStore>
  open(prompt?: TutorPrompt): void
} | null>(null)

export function useTutorContext(value: WorkspaceValue | undefined) {
  const workspace = useContext(TutorLessonContext)
  const store = workspace?.store
  useLayoutEffect(() => value ? store?.report(value) : undefined, [store, value])
}
