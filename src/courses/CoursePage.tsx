import { Suspense, useEffect, useRef, useState } from 'react'
import { Pause, Play, RotateCcw } from 'lucide-react'
import { Navigate, useParams } from 'react-router-dom'
import { Quiz } from '../Learning'
import { MissingPage } from '../Home'
import { categoryUrl } from '../catalog'
import { isCategoryAvailable } from '../categoryAvailability'
import { courses, pathFor } from './registry'
import type { Course, Progress, Activity } from './types'
import { LearningObjectives, LessonPresentation } from './LessonPresentation'
import './courses.css'

function Lab({activity}: {activity: Activity}) {
  const surface = useRef<HTMLElement>(null)
  const [values, setValues] = useState(() => activity.controls.map(c => c.initial))
  const [playing, play] = useState(false)
  const [time, setTime] = useState(0)
  const [revision, resetView] = useState(0)
  const [rate, setRate] = useState(1)
  const canAnimate = activity.timed && (activity.animateWhen?.(values) ?? true)
  useEffect(() => {
    const element = surface.current
    if (!element || !playing || !canAnimate) return
    let visible = false
    let timer: number | undefined
    function synchronize() {
      if (timer !== undefined) window.clearInterval(timer)
      timer = undefined
      if (!visible || document.hidden) return
      let last = performance.now()
      timer = window.setInterval(() => {
        const now = performance.now()
        const dt = Math.min((now-last)/1000, .15)
        last = now
        setTime(t => t + dt*rate)
      }, 80)
    }
    const observer = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; synchronize() })
    observer.observe(element)
    document.addEventListener('visibilitychange', synchronize)
    return () => {
      if (timer !== undefined) window.clearInterval(timer)
      observer.disconnect()
      document.removeEventListener('visibilitychange', synchronize)
    }
  }, [canAnimate, playing, rate])
  function reset() {
    play(false)
    setTime(0)
    setValues(activity.controls.map(c => c.initial))
    setRate(1)
    resetView(v => v+1)
  }
  function change(index: number, value: number) {
    setValues(previous => previous.map((v,i) => i === index ? value : v))
  }
  const View = activity.View
  return <section ref={surface} className="learning-card lab" aria-label="Interactive laboratory" data-activity={activity.id}
    data-activity-mode={activity.mode}>
    <h2>Interactive {activity.mode === '3D' ? 'model' : 'simulation'}</h2>
    <div className="lab-controls">{activity.controls.map((c,i) => (!c.visibleWhen || c.visibleWhen(values)) && <label key={c.label}>{c.label}
      {c.choices ? <select value={values[i]} onChange={e => change(i, +e.target.value)}>{c.choices.map((name,j) => <option key={name} value={j}>{name}</option>)}</select>
      : <><input type="range" aria-label={c.label} aria-valuetext={`${values[i]} ${c.unit}`.trim()} min={c.min} max={c.max}
        step={c.step} value={values[i]} onChange={e=>change(i,+e.target.value)}/><output aria-hidden="true">{values[i]} {c.unit}</output></>}
    </label>)}</div>
    <div className="simulation-toolbar" role="group" aria-label="Simulation playback">
      {canAnimate && <>
        <button type="button" className="button secondary" onClick={()=>play(!playing)}>
          {playing ? <><Pause size={15} aria-hidden="true" /> Pause</> : <><Play size={15} aria-hidden="true" /> Play</>}
        </button>
        <label>Playback rate <select value={rate} onChange={event=>setRate(Number(event.target.value))}>
          <option value="0.5">0.5×</option><option value="1">1×</option><option value="2">2×</option>
        </select></label>
      </>}
      <button type="button" className="button secondary" onClick={reset}>
        <RotateCcw size={15} aria-hidden="true" /> Reset activity
      </button>
    </div>
    <Suspense fallback={<p className="simulation-loading" role="status">Loading visualization…</p>}>
      <View key={revision} values={values} time={time} changeValue={change}/>
    </Suspense>
  </section>
}
type Props = { progress: Progress; update: (id: string, patch: Progress[string]) => void; quiz?: boolean }
function LessonView({course, progress, update, quiz}: Props & {course: Course}) {
  const visit = useRef(update)
  useEffect(()=>{visit.current(course.id,{visited:true})},[course.id])
  const state = progress[course.id]
  if (quiz) return <Quiz course={course} onComplete={(score,total) => update(course.id,{result:{score,total}})}/>
  const [summary, ...principle] = course.concept.split(/(?<=[.!?])\s+(?=[A-Z])/)
  return <LessonPresentation id={course.id} title={course.title} category={course.category}
    summary={summary} quizPath={pathFor(course.id) + '/quiz'} result={state?.result}
    bookmarked={!!state?.bookmarked} onBookmark={() => update(course.id, { bookmarked: !state?.bookmarked })}>
    <div className="lesson-workspace">
      <Lab activity={course.activity} />
      <aside className="lesson-context" aria-label="Lesson guidance">
        <LearningObjectives objectives={course.objectives} />
        <section className="lesson-panel"><h2>Investigate</h2><p>{course.investigation}</p></section>
      </aside>
    </div>
    <div className="lesson-reading">
      <section className="lesson-panel"><h2>Worked example</h2><p>{course.example}</p></section>
      <section className="lesson-panel"><h2>Engineering application</h2><p>{course.application}</p></section>
      {principle.length > 0 && <section className="lesson-panel"><h2>Operating principle</h2><p>{principle.join(' ')}</p></section>}
      <section className="lesson-panel"><h2>Further reading</h2><a className="text-link" href={course.reference.url}>{course.reference.title}</a></section>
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
