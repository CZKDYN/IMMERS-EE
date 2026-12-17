export const tutorStyles = {
  beginner: 'Simple',
  academic: 'Standard',
  engineering: 'Detailed',
  formula: 'Formula explanation',
  practice: 'Practice mode',
} as const
export type TutorStyle = keyof typeof tutorStyles
export type TutorLanguage = 'en' | 'fil' | 'taglish'
export type TutorMode = 'disabled' | 'reference' | 'local' | 'beta' | 'public' | 'experimental' | 'generative' | 'hybrid'
export type Resource = { title: string; url: string; kind: string }
export type Source = {
  id: string; title: string; url: string; author: string; year?: number; edition?: string; chapter?: string
  section?: string; pdfPageIndex?: number; printedPage?: string; authorization: string; version: string; status: string; review: string
}
export type Citation = { id: string; section: string; excerpt: string; source: Source }
export type TutorPose = 'assembled' | 'cutaway' | 'exploded'
export type TutorInspection = 'isolated' | 'xray'
export const studyModes = ['Explain', 'Guide Me', 'Experiment', 'Solve', 'Quiz Me', 'Compare'] as const
export type StudyMode = typeof studyModes[number]
export type Sample = { state: number[]; probe?: number; cursorTime?: number }
export type StudyResult = {
  rows: { label: string; value: string; before?: string }[]
  trace?: number[]
  axis?: string
  change?: string
}
export type TutorContext = {
  probe?: number
  playback?: 'playing' | 'paused' | 'idle'
  explorer?: { id: string; values: number[] }
  lesson: string; asset?: string; component?: string; state?: number[]; cursorTime?: number; pose?: TutorPose; inspection?: TutorInspection; laboratory?: { id: string; step: number } }
export type TutorSettings = { mode: TutorMode; generation: boolean; model?: string }
export type TutorRequest = {
  study?: StudyMode; before?: Sample
  question: string; style: TutorStyle; language: TutorLanguage; context?: TutorContext
  session: string; consent?: boolean; history?: string[]; calculation?: { id: string; values: number[] }
}
export type CalculationCard = {
  title: string; output?: string; equation: string; result: number; unit: string; substitution: string; previousStep?: string; assumptions: string; relationship?: string
  variables: { symbol: string; label: string; value: number; unit: string }[]
}
export type TutorAnswer = {
  kind: 'reference' | 'generated' | 'calculation' | 'practice' | 'insufficient' | 'safety'
  message: string; citations: Citation[]; resources: Resource[]; references?: Source[]
  reason?: 'reference-only' | 'consent' | 'unavailable' | 'quota' | 'beta' | 'evidence' | 'weak-match' | 'insufficient-evidence'
  study?: StudyResult
  synthesis?: boolean
  provenance?: 'selection' | 'composition' | 'constrained'
  translationCoverage?: number
  answerLabel?: string
  calculation?: CalculationCard; practice?: { question: string; hint: string; explanation: string }
  context?: { title: string; lesson?: string; asset?: string; componentId?: string; component?: string; description?: string;
    controls?: string[]; laboratory?: string; reading?: string; visualization?: string }
}
export const questionLimit = 600
