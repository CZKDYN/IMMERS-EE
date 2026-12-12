import { ArrowLeft, ArrowRight, BookOpen, Check, FlaskConical } from 'lucide-react'
import { Link, useParams } from 'react-router-dom'
import { MissingPage } from '../Home'
import { activeCategories } from '../catalog'
import { availableCurriculum } from '../courses/registry'
import type { Progress } from '../courses/types'
import { laboratories, laboratoryPath } from './catalog'
import type { LabProgress } from './labProgress'
import './laboratory.css'

const firstLessons: Record<string, string> = {
  machines: 'induction-motor',
  power: 'introduction-to-power-systems',
  protection: 'fundamentals-of-electrical-protection',
  instrumentation: 'electrical-measurement-fundamentals',
  renewables: 'renewable-energy-conversion',
}

function orderedLessons(category: string) {
  const lessons = availableCurriculum.filter(lesson => lesson.category === category)
  const first = lessons.find(lesson => lesson.id === firstLessons[category])
  return first ? [first, ...lessons.filter(lesson => lesson !== first)] : lessons
}

export default function Pathways({ progress, labProgress }: { progress: Progress; labProgress?: LabProgress }) {
  const { category } = useParams()
  const selected = activeCategories.find(item => item.id === category)
  if (category && !selected) return <MissingPage />
  if (!selected) return <div className="container laboratory-shell">
    <header className="lab-heading"><span className="eyebrow"><BookOpen size={16} aria-hidden="true" /> Study pathways</span>
      <h1>Choose a learning pathway</h1><p>Follow a suggested order or open any lesson that fits what you’re studying.</p></header>
    <div className="lab-index-grid">{activeCategories.map(item => {
      const lessons = orderedLessons(item.id)
      const completed = lessons.filter(lesson => progress[lesson.id]?.result).length
      const experiments = laboratories.filter(lab => lab.category === item.id)
      const finished = experiments.filter(lab => labProgress?.[lab.id]?.result).length
      return <Link key={item.id} to={'/pathways/' + item.id} className="lab-card lab-index-link study-path">
        <h2>{item.title}</h2><p>{item.description}</p>
        <progress aria-label={item.title + ' progress'} max={lessons.length + experiments.length} value={completed + finished} />
        <span>{completed}/{lessons.length} lessons · {finished}/{experiments.length} labs <ArrowRight size={16} aria-hidden="true" /></span>
      </Link>
    })}</div>
  </div>

  const lessons = orderedLessons(selected.id)
  const completed = lessons.filter(lesson => progress[lesson.id]?.result).length
  const experiments = laboratories.filter(lab => lab.category === selected.id)
  const finished = experiments.filter(lab => labProgress?.[lab.id]?.result).length
  const next = lessons.find(lesson => !progress[lesson.id]?.result)
  const nextExperiment = experiments.find(lab => !labProgress?.[lab.id]?.result)
  return <div className="container laboratory-shell">
    <Link className="text-link" to="/pathways"><ArrowLeft size={16} aria-hidden="true" /> All pathways</Link>
    <header className="lab-heading"><h1>{selected.title}</h1><p>{selected.description} This order is a study suggestion. All lessons are open.</p></header>
    <div className="guided-lab-layout">
      <div className="guided-lab-main">
        <section className="lab-card"><h2>Recommended lesson sequence</h2>
          <ol className="pathway-order">{lessons.map(lesson => {
            const done = Boolean(progress[lesson.id]?.result)
            return <li key={lesson.id} aria-current={next === lesson ? 'step' : undefined}>
              <div><Link to={lesson.path}>{lesson.title}</Link>
                <span>{lesson.level === '3D lesson' ? '3D equipment' : 'Scientific simulation'}{done ? ' · Completed' : next === lesson ? ' · Up next' : ''}</span></div>
              <Link className="text-link" to={lesson.id === 'induction-motor' ? '/quiz' : lesson.path + '/quiz'} aria-label={'Knowledge check for ' + lesson.title}>
                {done && <Check size={15} aria-hidden="true" />} Knowledge check
              </Link>
            </li>
          })}</ol>
        </section>
      </div>
      <aside className="lab-guidance">
        <section className="lab-card"><h2>Pathway progress</h2>
          <p>{completed} of {lessons.length} lessons completed</p>
          <p>{finished} of {experiments.length} guided labs completed</p>
          <progress aria-label={selected.title + ' pathway completed'} max={lessons.length + experiments.length} value={completed + finished} />
          {next ? <Link className="button primary" to={next.path}>Next lesson <ArrowRight size={16} aria-hidden="true" /></Link>
            : nextExperiment ? <Link className="button primary" to={laboratoryPath(nextExperiment.id)}>Next experiment <ArrowRight size={16} aria-hidden="true" /></Link>
            : <p>Pathway complete.</p>}
        </section>
        <section className="lab-card"><h2><FlaskConical size={19} aria-hidden="true" /> Guided experiments</h2>
          {experiments.map(lab => <div className="pathway-experiment" key={lab.id} data-next={!next && nextExperiment === lab}>
            <Link className="text-link" to={laboratoryPath(lab.id)}>{lab.title}</Link>
            <p>{labProgress?.[lab.id]?.result ? 'Completed' : labProgress?.[lab.id]?.draft ? 'In progress' : 'Ready to explore'}</p>
          </div>)}
        </section>
      </aside>
    </div>
  </div>
}
