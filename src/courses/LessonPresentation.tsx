import type { ReactNode } from 'react'
import { ArrowLeft, ArrowRight, Bookmark, ChevronRight, ClipboardCheck, Target } from 'lucide-react'
import { Link } from 'react-router-dom'
import { categories, categoryUrl } from '../catalog'
import { availableCurriculum } from './registry'
import type { Course, Score } from './types'
import AskTutorLink from '../tutor/AskTutorLink'
import { TutorLessonContext } from '../tutor/lessonContext'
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
  return <section className="lesson-panel lesson-objectives" aria-label="Learning objectives">
    <h2><Target size={18} aria-hidden="true" /> Learning objectives</h2>
    <ul>{objectives.map(objective => <li key={objective}>{objective}</li>)}</ul>
  </section>
}

export function LessonPresentation({ id, title, category, summary, quizPath, bookmarked, onBookmark, result, children }: Props) {
  const categoryName = categories.find(item => item.id === category)?.title
  const lessons = availableCurriculum.filter(item => item.category === category)
  const position = lessons.findIndex(item => item.id === id)
  const previous = lessons[position - 1]
  const next = lessons[position + 1]
  return <TutorLessonContext.Provider value={{ lesson: id, title }}><div className="lesson-presentation">
    <nav className="lesson-trail" aria-label="Breadcrumb">
      <Link to="/explore">Explore</Link><ChevronRight size={14} aria-hidden="true" />
      <Link to={categoryUrl(category)}>{categoryName}</Link>
    </nav>
    <header className="lesson-intro">
      <div>
        <p className="lesson-category">{categoryName}</p>
        <h1>{title}</h1>
        <p className="lesson-summary">{summary}</p>
      </div>
      <button type="button" className="button secondary lesson-save" aria-pressed={bookmarked} onClick={onBookmark}>
        <Bookmark size={17} fill={bookmarked ? 'currentColor' : 'none'} aria-hidden="true" />
        {bookmarked ? 'Bookmarked' : 'Bookmark'}
      </button>
    </header>
    <div className="lesson-status">
      <span>Lesson {position + 1} of {lessons.length} in this category</span>
      <AskTutorLink />
      <a href="#lesson-assessment">{result ? `Latest quiz score · ${result.score}/${result.total}` : 'Jump to assessment'}</a>
    </div>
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
  </div></TutorLessonContext.Provider>
}
