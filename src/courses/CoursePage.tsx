import { Suspense, useEffect, useRef, useState } from 'react'
import { Link, Navigate, useParams } from 'react-router-dom'
import { Quiz } from '../Learning'
import { MissingPage } from '../Home'
import { categories, categoryUrl } from '../catalog'
import { isCategoryAvailable } from '../categoryAvailability'
import { courses, pathFor } from './registry'
import type { Course, Progress, Activity } from './types'
import './courses.css'

function Lab({activity}: {activity: Activity}) {
  const [values, setValues] = useState(() => activity.controls.map(c => c.initial))
  const [playing, play] = useState(false)
  const [time, setTime] = useState(0)
  const [revision, resetView] = useState(0)
  const canAnimate = activity.timed && (activity.animateWhen?.(values) ?? true)
  useEffect(() => {
    if (!playing || !canAnimate) return
    let last = performance.now()
    const timer = window.setInterval(() => {
      const now = performance.now()
      const dt = Math.min((now-last)/1000, 0.15)
      last = now
      setTime(t => t + dt)
    }, 80)
    return () => clearInterval(timer)
  }, [canAnimate, playing])
  function reset() {
    play(false)
    setTime(0)
    setValues(activity.controls.map(c => c.initial))
    resetView(v => v+1)
  }
  function change(index: number, value: number) {
    setValues(previous => previous.map((v,i) => i === index ? value : v))
  }
  const View = activity.View
  return <section className="learning-card lab" aria-label="Interactive laboratory" data-activity={activity.id}>
    <h2>Interactive {activity.mode === '3D' ? 'model' : 'simulation'}</h2>
    <div className="lab-controls">{activity.controls.map((c,i) => (!c.visibleWhen || c.visibleWhen(values)) && <label key={c.label}>{c.label}
      {c.choices ? <select value={values[i]} onChange={e => change(i, +e.target.value)}>{c.choices.map((name,j) => <option key={name} value={j}>{name}</option>)}</select>
      : <><input type="range" min={c.min} max={c.max} step={c.step} value={values[i]} onChange={e=>change(i,+e.target.value)}/><span>{values[i]} {c.unit}</span></>}
    </label>)}</div>
    <Suspense fallback={<p>Loading visualization…</p>}><View key={revision} values={values} time={time} changeValue={change}/></Suspense>
    <div className="hero-actions">{canAnimate && <button className="button secondary" onClick={()=>play(!playing)}>{playing ? 'Pause' : 'Play'}</button>}
    <button className="button secondary" onClick={reset}>Reset activity</button></div>
  </section>
}
type Props = { progress: Progress; update: (id: string, patch: Progress[string]) => void; quiz?: boolean }
function LessonView({course, progress, update, quiz}: Props & {course: Course}) {
  const visit = useRef(update)
  useEffect(()=>{visit.current(course.id,{visited:true})},[course.id])
  const state = progress[course.id]
  if (quiz) return <Quiz course={course} onComplete={(score,total) => update(course.id,{result:{score,total}})}/>
  return <div className="learning-shell course-shell">
    <header className="learning-heading"><Link className="learning-back" to={'/explore/'+course.category}>{categories.find(c=>c.id===course.category)?.title}</Link>
      <h1>{course.title}</h1><p>Pending expert review</p>
      <button className="button secondary" aria-pressed={!!state?.bookmarked} onClick={()=>update(course.id,{bookmarked:!state?.bookmarked})}>{state?.bookmarked ? 'Bookmarked' : 'Bookmark'}</button>
    </header>
    <section><h2>Learning objectives</h2><ul>{course.objectives.map(s=><li key={s}>{s}</li>)}</ul><p>{course.concept}</p></section>
    <section><h2>Predict, interact, observe and explain</h2><p>{course.investigation}</p></section>
    <Lab activity={course.activity}/>
    <section><h2>Worked example</h2><p>{course.example}</p><h2>Engineering application</h2><p>{course.application}</p>
      <p><a className="text-link" href={course.reference.url}>{course.reference.title}</a></p></section>
    <Link className="button primary" to={pathFor(course.id)+'/quiz'}>Take quiz</Link>
    {state?.result && <p>Latest quiz score · {state.result.score}/{state.result.total}</p>}
  </div>
}
export default function CoursePage(props: Props) {
  const {id} = useParams()
  const course = courses.find(item=>item.id===id)
  if (!course) return <MissingPage/>
  if (!isCategoryAvailable(course.category)) return <Navigate to={categoryUrl(course.category)} replace/>
  return <LessonView key={id} course={course} {...props}/>
}
