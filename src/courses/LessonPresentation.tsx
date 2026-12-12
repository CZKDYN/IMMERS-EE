import { useRef, useState, type ReactNode } from 'react'
import { ArrowLeft, ArrowRight, Bookmark, ChevronRight, ClipboardCheck, Target, Scan, Minimize2 } from 'lucide-react'
import { Link } from 'react-router-dom'
import { categories, categoryUrl } from '../catalog'
import { availableCurriculum } from './registry'
import type { Course, Score } from './types'
import AskTutorLink from '../tutor/AskTutorLink'
import LearningTutor from '../tutor/LearningTutor'
import { formulaForLesson } from '../education/formulaLinks'
import './lessonPresentation.css'

type Props = {
  id: string
  title: string
  category: Course['category']
  summary: string
  quizPath: string
  bookmarked: boolean
  onBookmark: () => void
  result?: Score
  children: ReactNode
}

export function LearningObjectives({ objectives }: { objectives: readonly string[] }) {
  return <details className="lesson-panel lesson-objectives" open>
    <summary><h2><Target size={18} aria-hidden="true" /> Learning objectives</h2></summary>
    <ul>{objectives.map(objective => <li key={objective}>{objective}</li>)}</ul>
  </details>
}

export function LessonPresentation({ id, title, category, summary, quizPath, bookmarked, onBookmark, result, children }: Props) {
  const [focus, setFocus] = useState(false)
  const top = useRef<HTMLDivElement>(null)
  function toggleFocus() {
    setFocus(value => !value)
    requestAnimationFrame(() => top.current?.scrollIntoView({ block: 'start' }))
  }
  const categoryName = categories.find(item => item.id === category)?.title
  const lessons = availableCurriculum.filter(item => item.category === category)
  const position = lessons.findIndex(item => item.id === id)
  const previous = lessons[position - 1]
  const next = lessons[position + 1]
  return <LearningTutor module={{ lesson: id, title, category: categoryName }}><div className="lesson-presentation" ref={top} data-focus={focus}>
    <nav className="lesson-trail" aria-label="Breadcrumb">
      <Link to="/explore">Explore</Link><ChevronRight size={14} aria-hidden="true" />
      <Link to={categoryUrl(category)}>{categoryName}</Link>
      <span className="lesson-position">Lesson {position + 1} of {lessons.length}</span>
    </nav>
    <header className="lesson-intro">
      <div>
        <h1>{title}</h1>
        <p className="lesson-summary">{summary}</p>
      </div>
      <button type="button" className="button secondary lesson-save" aria-pressed={bookmarked} onClick={onBookmark}>
        <Bookmark size={17} fill={bookmarked ? 'currentColor' : 'none'} aria-hidden="true" />
        {bookmarked ? 'Bookmarked' : 'Bookmark'}
      </button>
    </header>
    <nav className="lesson-status" aria-label="Lesson sections">
      <button className="focus-activity" type="button" aria-pressed={focus} onClick={toggleFocus}>
        {focus ? <Minimize2 size={16} aria-hidden="true" /> : <Scan size={16} aria-hidden="true" />}
        {focus ? 'Exit focus' : 'Focus activity'}
      </button>
      <a href="#lesson-notes">Study notes</a>
      {Object.hasOwn(formulaForLesson, id) && <a href="#formula-explorer" onClick={() => {
        const panel = document.getElementById('formula-explorer')
        if (panel instanceof HTMLDetailsElement) panel.open = true
      }}>Formula</a>}
      <a href="#lesson-assessment">{result ? `Latest quiz score · ${result.score}/${result.total}` : 'Jump to assessment'}</a>
      <AskTutorLink />
    </nav>
    {children}
    <section id="lesson-assessment" className="lesson-assessment lesson-panel" aria-label="Lesson assessment">
      <div><h2>Knowledge check</h2><p>{result ? `Latest score ${result.score}/${result.total}` : 'Five questions with feedback after each answer.'}</p></div>
      <Link to={quizPath} className="button primary"><ClipboardCheck size={17} aria-hidden="true" /> Take quiz</Link>
    </section>
    <nav className="lesson-route-nav" aria-label="Adjacent lessons">
      {previous && <Link to={previous.path}><ArrowLeft size={17} aria-hidden="true" /><span><small>Previous lesson</small>{previous.title}</span></Link>}
      {next && <Link to={next.path}><span><small>Next lesson</small>{next.title}</span><ArrowRight size={17} aria-hidden="true" /></Link>}
    </nav>
    <p className="lesson-review">Educational content is pending expert review.</p>
  </div></LearningTutor>
}
