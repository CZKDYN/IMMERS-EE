import { useContext } from 'react'
import { Link } from 'react-router-dom'
import { MessageCircleQuestion } from 'lucide-react'
import { TutorLessonContext } from './lessonContext'

export default function AskTutorLink({ component, state }: { component?: string; state?: number[] }) {
  const context = useContext(TutorLessonContext)
  if (!context) return null
  return <Link className="text-link" to="/ai-tutor" state={{ ...context, component, state }}>
    <MessageCircleQuestion size={16} aria-hidden="true" /> {component ? 'Ask AI Tutor about this component' : state ? 'Ask AI Tutor about this simulation' : 'Ask AI Tutor'}
  </Link>
}
