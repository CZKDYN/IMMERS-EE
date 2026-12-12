import { useEffect, useRef } from 'react'
import Lab from './ActivityWorkspace'
import { Link, Navigate, useParams } from 'react-router-dom'
import { Quiz } from '../Learning'
import { MissingPage } from '../Home'
import { categoryUrl } from '../catalog'
import { isCategoryAvailable } from '../categoryAvailability'
import { assessmentPathForLesson } from '../labs/assessmentLinks'
import FormulaPanel from '../education/FormulaPanel'
import { LessonReferences, LessonTerms } from '../education/LessonReferences'
import { courses, pathFor } from './registry'
import type { Course, Progress } from './types'
import { LearningObjectives, LessonPresentation } from './LessonPresentation'
import './courses.css'

type Props = { progress: Progress; update: (id: string, patch: Progress[string]) => void; quiz?: boolean }
function LessonView({course, progress, update, quiz}: Props & {course: Course}) {
  const visit = useRef(update)
  useEffect(()=>{visit.current(course.id,{visited:true})},[course.id])
  const state = progress[course.id]
  if (quiz) return <Quiz course={course} onComplete={(score,total) => update(course.id,{result:{score,total}})}/>
  const [summary, ...principle] = course.concept.split(/(?<=[.!?])\s+(?=[A-Z])/)
  const componentCheck = assessmentPathForLesson(course.id)
  return <LessonPresentation id={course.id} title={course.title} category={course.category}
    summary={summary} quizPath={pathFor(course.id) + '/quiz'} result={state?.result}
    bookmarked={!!state?.bookmarked} onBookmark={() => update(course.id, { bookmarked: !state?.bookmarked })}>
    <div className="lesson-workspace">
      <Lab activity={course.activity} />
      <aside className="lesson-context" aria-label="Lesson guidance">
        <LearningObjectives objectives={course.objectives} />
        <details className="lesson-panel" open><summary><h2>Investigate</h2></summary><p>{course.investigation}</p></details>
        {componentCheck && <section className="lesson-panel"><h2>Equipment check</h2>
          <Link className="text-link" to={componentCheck}>Try the component assessment</Link></section>}
        <LessonTerms lesson={course.id} />
      </aside>
    </div>
    <FormulaPanel lesson={course.id} />
    <div id="lesson-notes" tabIndex={-1} className="lesson-reading">
      <details className="lesson-panel" open><summary><h2>Worked example</h2></summary><p>{course.example}</p></details>
      <details className="lesson-panel" open><summary><h2>Engineering application</h2></summary><p>{course.application}</p></details>
      {principle.length > 0 && <details className="lesson-panel" open><summary><h2>Operating principle</h2></summary><p>{principle.join(' ')}</p></details>}
      <LessonReferences lesson={course.id} fallback={course.reference} />
    </div>
  </LessonPresentation>
}
export default function CoursePage(props: Props) {
  const {id} = useParams()
  const course = courses.find(item=>item.id===id)
  if (!course) return <MissingPage/>
  if (!isCategoryAvailable(course.category)) return <Navigate to={categoryUrl(course.category)} replace/>
  return <LessonView key={id} course={course} {...props}/>
}
