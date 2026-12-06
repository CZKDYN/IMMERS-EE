import { useState, type ChangeEvent } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, Bookmark, BookOpen, Check, GraduationCap, History } from 'lucide-react'
import { activeCategories, categoryUrl } from './catalog'
import { availableCurriculum as curriculum } from './courses/registry'
import type { Progress } from './courses/types'
import { downloadJson } from './download'
import { emptyProgress, parseProgress, type Snapshot } from './progress'
import './learning.css'

type Props = {
  snapshot: Snapshot
  saveProgress: (snapshot: Snapshot) => void
  update: (id: string, patch: Progress[string]) => void
}

const dateDisplay = new Intl.DateTimeFormat(undefined, { dateStyle: 'medium', timeStyle: 'short' })

export default function Dashboard({ snapshot, saveProgress, update }: Props) {
  const [pendingImport, setPendingImport] = useState<Snapshot | null>(null)
  const [confirmReset, setConfirmReset] = useState(false)
  const [status, setStatus] = useState('')
  const progress = snapshot.lessons
  const visited = curriculum.filter(item => progress[item.id]?.visited)
    .sort((a, b) => (progress[b.id].visitedAt ?? 0) - (progress[a.id].visitedAt ?? 0))
  const completed = curriculum.filter(item => progress[item.id]?.result).length
  const bookmarks = curriculum.filter(item => progress[item.id]?.bookmarked)
  const attempts = curriculum.flatMap(item => (progress[item.id]?.attempts ?? []).map((attempt, index) =>
    ({ ...attempt, title: item.title, key: item.id + '-' + index,
      path: item.id === 'induction-motor' ? '/quiz' : item.path + '/quiz' })))
    .reverse().sort((a, b) => (b.at ?? 0) - (a.at ?? 0))
  const next = visited.find(item => !progress[item.id]?.result) ?? curriculum[0]

  async function loadImport(event: ChangeEvent<HTMLInputElement>) {
    const file = event.currentTarget.files?.[0]
    event.currentTarget.value = ''
    if (!file) return
    setPendingImport(null)
    setConfirmReset(false)
    setStatus('')
    try {
      if (file.size > 1_000_000) throw new Error('Progress files must be smaller than 1 MB.')
      const incoming = parseProgress(JSON.parse(await file.text()))
      setPendingImport(incoming)
    } catch (error) {
      setStatus(error instanceof SyntaxError ? 'This file is not valid JSON.' :
        error instanceof Error ? error.message : 'The progress file could not be read.')
    }
  }

  return <div className="learning-shell">
    <header className="learning-heading">
      <p className="learning-eyebrow"><GraduationCap size={17} /> Student dashboard</p>
      <h1>My Learning</h1>
      <p>Resume a lesson, open a bookmark, or review your quiz attempts. Progress is stored in this browser.</p>
    </header>
    <div className="learning-stat-grid">
      <section className="learning-card learning-stat"><span className="learning-icon"><BookOpen size={21} /></span>
        <div><strong>{visited.length}</strong><p>Lessons explored</p></div>
      </section>
      <section className="learning-card learning-stat"><span className="learning-icon"><Check size={21} /></span>
        <div><strong>{completed} / {curriculum.length}</strong><p>Lessons completed</p></div>
      </section>
    </div>
    <div className="learning-dashboard-grid">
      {next && <section className="learning-card learning-dashboard-main">
        <h2>{visited.includes(next) && !progress[next.id]?.result ? 'Continue learning' : 'Explore a lesson'}</h2>
        <Link to={next.path} className="learning-inline-link">{next.title} <ArrowRight size={16}/></Link>
        <div className="learning-dashboard-progress">
          <p><strong>Learning progress</strong><span>{completed} of {curriculum.length} completed</span></p>
          <progress aria-label="Lessons completed" max={curriculum.length} value={completed}/>
        </div>
        <h2>Category progress</h2>
        {activeCategories.map(category => {
          const lessons = curriculum.filter(item => item.category === category.id)
          const done = lessons.filter(item => progress[item.id]?.result).length
          return <div className="learning-dashboard-progress" key={category.id}>
            <p><Link to={categoryUrl(category.id)}>{category.title}</Link><span>{done} of {lessons.length} completed</span></p>
            <progress aria-label={category.title + ' completed'} max={lessons.length} value={done}/>
          </div>
        })}
      </section>}
      <section className="learning-card learning-dashboard-side">
        <section>
          <h2><Bookmark size={19}/>Bookmarks</h2>
          {bookmarks.length ? bookmarks.map(item => <div className="learning-dashboard-row" key={item.id}>
            <Link to={item.path}>{item.title}</Link>
            <button type="button" className="button secondary" aria-label={'Remove bookmark for ' + item.title}
              onClick={() => update(item.id, { bookmarked: false })}>Remove</button>
          </div>) : <p>No bookmarks yet.</p>}
        </section>
        <section>
          <h2><History size={19}/>Recently viewed</h2>
          {visited.length ? visited.slice(0, 8).map(item => <Link className="learning-dashboard-row" key={item.id}
            to={item.path}>{item.title}</Link>) : <p>No lessons viewed yet.</p>}
        </section>
        <section>
          <h2><Check size={19}/>Quiz history</h2>
          {attempts.length ? <ol className="learning-history">{attempts.map(attempt => <li key={attempt.key}>
            <div className="learning-dashboard-row"><Link to={attempt.path}>{attempt.title}</Link>
              <strong>{attempt.score}/{attempt.total}</strong></div>
            <small>{attempt.at === undefined ? 'Earlier result' : dateDisplay.format(attempt.at)}</small>
          </li>)}</ol> : <p>No quiz attempts yet.</p>}
        </section>
      </section>
    </div>
    <section className="learning-card learning-data">
      <h2>Progress data</h2>
      <p>Your export includes bookmarks, lesson progress and up to 50 quiz attempts per lesson.</p>
      <div className="learning-data-actions">
        <button className="button secondary" type="button"
          onClick={() => downloadJson('immersee-progress.json', snapshot)}>Export progress</button>
        <button className="button secondary" type="button" onClick={() => {
          setPendingImport(null)
          setConfirmReset(true)
          setStatus('')
        }}>Reset progress</button>
      </div>
      <label className="learning-import">Import a progress file
        <input type="file" accept=".json,application/json" onChange={loadImport}/>
      </label>
      {pendingImport && <div className="learning-confirm">
        <p>Replace this browser’s progress with the selected file?</p>
        <div className="learning-data-actions">
          <button className="button primary" type="button" onClick={() => {
            saveProgress(pendingImport)
            setPendingImport(null)
            setStatus('Progress imported.')
          }}>Replace progress</button>
          <button className="button secondary" type="button" onClick={() => setPendingImport(null)}>Cancel import</button>
        </div>
      </div>}
      {confirmReset && <div className="learning-confirm">
        <p>Clear all bookmarks, lesson progress and quiz history in this browser?</p>
        <div className="learning-data-actions">
          <button className="button primary" type="button" onClick={() => {
            saveProgress(emptyProgress())
            setConfirmReset(false)
            setStatus('Progress cleared.')
          }}>Clear saved progress</button>
          <button className="button secondary" type="button" onClick={() => setConfirmReset(false)}>Cancel reset</button>
        </div>
      </div>}
      <p role="status">{status}</p>
    </section>
  </div>
}
