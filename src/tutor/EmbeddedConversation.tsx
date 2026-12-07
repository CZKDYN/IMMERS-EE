import { useSyncExternalStore } from 'react'
import Tutor from './Tutor'
import type { TutorModule } from './LearningTutor'
import type { createTutorContextStore, TutorPrompt } from './lessonContext'

export default function EmbeddedConversation({ module, store, prompt }: {
  module: TutorModule; store: ReturnType<typeof createTutorContextStore>; prompt?: TutorPrompt
}) {
  const current = useSyncExternalStore(store.subscribe, store.snapshot)
  return <Tutor embedded={{ module, current, prompt }} />
}
