import { lazy, Suspense, useState } from 'react'
import { useLocation } from 'react-router-dom'
import { formulaForLesson } from './formulaLinks'
import './formula.css'

const FormulaExplorer = lazy(() => import('./FormulaExplorer'))

export default function FormulaPanel({ lesson }: { lesson: string }) {
  const location = useLocation()
  const [opened, setOpened] = useState(location.hash === '#formula-explorer')
  const id = Object.hasOwn(formulaForLesson, lesson) ? formulaForLesson[lesson] : undefined
  if (!id) return null
  return <details id="formula-explorer" open={opened} className="formula-panel lesson-panel" onToggle={event => setOpened(event.currentTarget.open)}>
    <summary>Explore the formula</summary>
    {opened && <Suspense fallback={<p role="status">Loading formula…</p>}><FormulaExplorer id={id} /></Suspense>}
  </details>
}
