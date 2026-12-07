import { createContext } from 'react'

export const TutorLessonContext = createContext<{ lesson: string; title: string } | null>(null)
