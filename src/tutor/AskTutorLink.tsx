import { useContext } from 'react'
import { MessageCircleQuestion } from 'lucide-react'
import { TutorLessonContext, type TutorPrompt } from './lessonContext'

export default function AskTutorLink({ component, topic, calculation }: { component?: string; topic?: 'simulation' | 'laboratory'; calculation?: TutorPrompt['calculation'] }) {
  const context = useContext(TutorLessonContext)
  if (!context) return null
  const label = component ? 'this component' : calculation ? 'this formula' : topic === 'simulation' ? 'this simulation' : topic === 'laboratory' ? 'this step' : ''
  const question = component ? 'What does this component do?' : calculation ? 'Explain this formula using the current values.'
    : topic === 'simulation' ? 'What do the current simulation settings show?' : topic === 'laboratory' ? 'Give me a conceptual hint for this laboratory step.' : ''
  return <button className="text-link embedded-ask" type="button"
    onClick={() => context.open({ question, component, calculation })}>
    <MessageCircleQuestion size={16} aria-hidden="true" /> Ask AI Tutor{label && ' about ' + label}
  </button>
}
