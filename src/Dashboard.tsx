import { useState, type ChangeEvent } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, Award, Bookmark, BookOpen, Check, FileText, FlaskConical, GraduationCap, History } from 'lucide-react'
import { activeCategories, categoryUrl } from './catalog'
import { availableCurriculum as curriculum } from './courses/registry'
import { lessonPreview } from './courses/preview'
import type { Progress } from './courses/types'
import { downloadFile, downloadJson } from './download'
import { emptyProgress, parseProgress, type Snapshot } from './progress'
import { laboratories, laboratoryPath } from './labs/catalog'
import { additionalAssessments } from './labs/additionalAssessments'
import { labReportPath, labSteps, summaryStep } from './labs/labProgress'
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
  const next = visited.find(item => !progress[item.id]?.result) ?? curriculum.find(item => !progress[item.id]?.result) ?? curriculum[0]
  const labs = snapshot.labs ?? {}
  const finishedLabs = laboratories.filter(lab => labs[lab.id]?.result)
  const recentLabs = laboratories.filter(lab => labs[lab.id]?.draft).sort((a, b) => (labs[b.id].updatedAt ?? 0) - (labs[a.id].updatedAt ?? 0))
  const activeLab = recentLabs.find(lab => (labs[lab.id].draft?.step ?? summaryStep) < summaryStep)
  const nextLab = activeLab ?? laboratories.find(lab => lab.category === next?.category && !labs[lab.id]?.result)
    ?? laboratories.find(lab => !labs[lab.id]?.result)
  const reports = laboratories.flatMap(lab => (labs[lab.id]?.attempts ?? []).map((attempt, i) => ({
    key: lab.id + '-' + i, title: lab.title, number: i + 1, completed: attempt.result.at, exported: attempt.reportedAt,
    route: labReportPath(lab.id, attempt.result.at),
  }))).sort((left, right) => right.completed - left.completed)
  const componentScores = [
    ...laboratories.map(lab => ({ title: lab.title, route: laboratoryPath(lab.id) + '/assessment', result: labs[lab.id]?.component })),
    ...curriculum.filter(lesson => Object.hasOwn(additionalAssessments, lesson.id)).map(lesson =>
      ({ title: lesson.title, route: '/components/' + lesson.id, result: labs['components-' + lesson.id]?.component })),
  ].filter(entry => entry.result).sort((a, b) => (b.result?.at ?? 0) - (a.result?.at ?? 0))
  const recent = [
    ...visited.map(item => ({ key: 'study-' + item.id, title: item.title, route: item.path, action: 'Lesson viewed', at: progress[item.id].visitedAt })),
    ...attempts.slice(0, 8).map(item => ({ key: 'quiz-' + item.key, title: item.title, route: item.path, action: 'Knowledge check', at: item.at })),
    ...recentLabs.map(lab => ({ key: 'lab-' + lab.id, title: lab.title, route: laboratoryPath(lab.id),
      action: labs[lab.id].draft?.step === summaryStep ? 'Lab completed' : 'Lab progress saved', at: labs[lab.id].updatedAt })),
    ...componentScores.map(item => ({ key: item.route, title: item.title, route: item.route, action: 'Component assessment', at: item.result?.at })),
  ].sort((a, b) => (b.at ?? 0) - (a.at ?? 0)).slice(0, 8)
  const allInCategory = (category: string) => curriculum.filter(item => item.category === category).every(item => Boolean(progress[item.id]?.result))
  const perfect = (id: string) => {
    const result = labs[id]?.component
    return Boolean(result && result.score === result.total)
  }
  const achievements = [
    { title: 'First interactive lesson', criteria: 'Complete the knowledge check for any 3D lesson.', earned: curriculum.some(item => item.level === '3D lesson' && progress[item.id]?.result) },
    { title: 'First virtual laboratory', criteria: 'Complete one guided virtual experiment.', earned: finishedLabs.length > 0 },
    { title: 'Electrical Machines Explorer', criteria: 'Complete all eight Electrical Machines lesson assessments.', earned: allInCategory('machines') },
    { title: 'Transformer Component Specialist', criteria: 'Earn full marks on the single-phase and three-phase transformer component checks.', earned: perfect('transformer-voltage') && perfect('components-three-phase-transformer') },
    { title: 'Renewable Energy Explorer', criteria: 'Complete the solar and wind guided experiments.', earned: Boolean(labs['solar-conversion']?.result && labs['wind-conversion']?.result) },
    { title: 'Instrumentation Fundamentals', criteria: 'Complete all eight Electrical Instrumentation lesson assessments.', earned: allInCategory('instrumentation') },
    { title: 'Five-category completion', criteria: 'Complete all 40 active lesson assessments.', earned: completed === curriculum.length },
  ]

  function downloadSummary() {
    const lines = [
      'ImmersEE learning summary', '', 'Browser-local record for personal study.',
      'Academic credit and professional qualifications are outside the scope of this record.', '',
      `Lessons completed: ${completed}/${curriculum.length}`,
      `Guided laboratories completed: ${finishedLabs.length}/${laboratories.length}`,
      `Completed laboratory reports available: ${reports.length}`,
      `Knowledge-check attempts: ${attempts.length}`,
      ...componentScores.map(entry => `${entry.title} · Component assessment ${entry.result?.score}/${entry.result?.total}`),
      '', 'Achievements', ...achievements.filter(item => item.earned).map(item => item.title),
    ]
    downloadFile('immersee-learning-summary.txt', lines.join('\n') + '\n', 'text/plain')
  }

  async function loadImport(event: ChangeEvent<HTMLInputElement>) {
    const file = event.currentTarget.files?.[0]
    event.currentTarget.value = ''
    if (!file) return
    setPendingImport(null)
    setConfirmReset(false)
    setStatus('')
    try {
      if (file.size > 8_000_000) throw new Error('Progress files must be smaller than 8 MB.')
      const incoming = parseProgress(JSON.parse(await file.text()))
      setPendingImport(incoming)
    } catch (error) {
      setStatus(error instanceof SyntaxError ? 'This file is not valid JSON.' :
        error instanceof Error ? error.message : 'The progress file could not be read.')
    }
  }

  return <div className="learning-shell student-dashboard">
    <header className="learning-heading">
      <p className="learning-eyebrow"><GraduationCap size={17} /> Student dashboard</p>
      <h1>My Learning</h1>
      <p>{visited.length || recent.length ? 'Pick up where you left off.' : 'Start with a lesson or follow a pathway.'} Progress is stored in this browser.</p>
    </header>
    <nav className="study-index" aria-label="My learning sections">
      <a href="#resume-study">Study plan</a>
      <a href="#saved-topics">Bookmarks <span>{bookmarks.length}</span></a>
      <a href="#quiz-history-heading">Quiz attempts <span>{attempts.length}</span></a>
      <a href="#lab-history">Experiments</a>
      <a href="#saved-reports">Reports <span>{reports.length}</span></a>
      <a href="#learning-records">Manage data</a>
    </nav>
    <div className="learning-stat-grid phase-five-stats">
      <section className="learning-card learning-stat"><span className="learning-icon"><BookOpen size={21} /></span>
        <div><strong>{visited.length}</strong><p>Lessons explored</p><progress aria-label="Lessons explored" value={visited.length} max={curriculum.length} /></div>
      </section>
      <section className="learning-card learning-stat"><span className="learning-icon"><Check size={21} /></span>
        <div><strong>{completed} / {curriculum.length}</strong><p>Lessons completed</p><progress aria-label="Completed lessons" value={completed} max={curriculum.length} /></div>
      </section>
      <section className="learning-card learning-stat"><span className="learning-icon"><FlaskConical size={21} /></span>
        <div><strong>{finishedLabs.length} / {laboratories.length}</strong><p>Virtual labs completed</p><progress aria-label="Virtual labs completed" value={finishedLabs.length} max={laboratories.length} /></div>
      </section>
    </div>
    <div className="learning-dashboard-grid">
      {next && <section className="learning-card learning-dashboard-main" id="resume-study" tabIndex={-1}>
        <div className="learning-resume">
        <img src={lessonPreview(next.id, next.level)} width="165" height="110" alt="" />
        <h2>{completed === curriculum.length ? 'Revisit a lesson' : visited.includes(next) && !progress[next.id]?.result ? 'Continue learning' : 'Explore a lesson'}</h2>
        <Link to={next.path} className="learning-inline-link">{next.title} <ArrowRight size={16}/></Link>
        </div>
        {nextLab && <div className="learning-next-lab"><p>{activeLab ? 'Resume experiment' : 'Suggested experiment'}</p>
          <Link to={laboratoryPath(nextLab.id)} className="learning-inline-link">{nextLab.title} <ArrowRight size={16} /></Link>
          {activeLab && <small>Saved step · {labSteps[labs[activeLab.id].draft?.step ?? 0]}</small>}
        </div>}
        <div className="learning-dashboard-progress">
          <p><strong>Learning progress</strong><span>{completed} of {curriculum.length} completed</span></p>
          <progress aria-label="Lessons completed" max={curriculum.length} value={completed}/>
        </div>
        <div className="study-heading"><h2>Category progress</h2><Link to="/pathways" className="text-link">All pathways <ArrowRight size={16} /></Link></div>
        {activeCategories.map(category => {
          const lessons = curriculum.filter(item => item.category === category.id)
          const done = lessons.filter(item => progress[item.id]?.result).length
          const categoryLabs = laboratories.filter(lab => lab.category === category.id)
          const doneLabs = categoryLabs.filter(lab => labs[lab.id]?.result).length
          return <div className="learning-dashboard-progress" key={category.id}>
            <p><Link to={categoryUrl(category.id)}>{category.title}</Link><span>{done} of {lessons.length} completed</span></p>
            <progress aria-label={category.title + ' completed'} max={lessons.length} value={done}/>
            <p className="learning-pathway-count"><Link to={'/pathways/' + category.id}>Study pathway</Link>
              <span>{doneLabs} of {categoryLabs.length} labs{done === lessons.length && doneLabs === categoryLabs.length ? ' · Complete' : ''}</span>
            </p>
          </div>
        })}
        <Link to="/pathways" className="learning-inline-link">Review learning pathways <ArrowRight size={16} /></Link>
      </section>}
      <section className="learning-card learning-dashboard-side">
        <section id="saved-topics" tabIndex={-1}>
          <h2><Bookmark size={19}/>Bookmarks</h2>
          {bookmarks.length ? bookmarks.map(item => <div className="learning-dashboard-row" key={item.id}>
            <Link to={item.path}>{item.title}</Link>
            <button type="button" className="button secondary" aria-label={'Remove bookmark for ' + item.title}
              onClick={() => update(item.id, { bookmarked: false })}>Remove</button>
          </div>) : <p>No bookmarks yet. Select Bookmark in a lesson to save it here.</p>}
        </section>
        <section>
          <h2><History size={19}/>Recent activity</h2>
          {recent.length ? <ul className="learning-history">{recent.map(item => <li key={item.key}>
            <div className="learning-dashboard-row"><Link to={item.route}>{item.title}</Link></div>
            <small>{item.action}{item.at !== undefined && ' · ' + dateDisplay.format(item.at)}</small>
          </li>)}</ul> : <p>Open a lesson or experiment to begin your activity history.</p>}
        </section>
        <section aria-labelledby="quiz-history-heading">
          <h2 id="quiz-history-heading" tabIndex={-1}><Check size={19}/>Quiz history</h2>
          {attempts.length ? <ol className="learning-history">{attempts.map(attempt => <li key={attempt.key}>
            <div className="learning-dashboard-row"><Link to={attempt.path}>{attempt.title}</Link>
              <strong>{attempt.score}/{attempt.total}</strong></div>
            <small>{attempt.at === undefined ? 'Earlier result' : dateDisplay.format(attempt.at)}</small>
          </li>)}</ol> : <p>No quiz attempts yet. Finish a lesson’s knowledge check to see your score here.</p>}
        </section>
      </section>
    </div>
    <div className="learning-dashboard-grid phase-five-dashboard">
      <section className="learning-card learning-dashboard-side">
        <section id="lab-history" tabIndex={-1}><h2><FlaskConical size={19} /> Virtual laboratory progress</h2>
          {activeLab && <Link className="learning-inline-link" to={laboratoryPath(activeLab.id)}>Resume {activeLab.title} <ArrowRight size={16} /></Link>}
          {recentLabs.length ? recentLabs.map(lab => <div className="learning-dashboard-row" key={lab.id}>
            <Link to={laboratoryPath(lab.id)}>{lab.title}</Link><strong>{labs[lab.id].result ? 'Completed' : 'In progress'}</strong>
          </div>) : <p>No guided experiments started.</p>}
          <Link to="/laboratory" className="learning-inline-link">Browse virtual experiments <ArrowRight size={16} /></Link>
        </section>
        <section><h2>Component assessment results</h2>
          {componentScores.length ? componentScores.map(entry => <div className="learning-dashboard-row" key={entry.route}>
            <Link to={entry.route}>{entry.title}</Link><strong>{entry.result?.score}/{entry.result?.total}</strong>
          </div>) : <p>No component assessments completed.</p>}
        </section>
        <section id="saved-reports" tabIndex={-1}><h2><FileText size={19} aria-hidden="true" /> Laboratory report history</h2>
          {reports.length ? <ol className="learning-history">{reports.slice(0, 8).map(report => <li key={report.key}>
            <div className="learning-dashboard-row"><Link to={report.route}>{report.title} · Attempt {report.number}</Link></div>
            <small>Completed {dateDisplay.format(report.completed)}{report.exported !== undefined && ' · Export opened ' + dateDisplay.format(report.exported)}</small>
          </li>)}</ol> : <p>Complete a guided experiment to open its printable report and download observation data.</p>}
          {reports.length > 8 && <p>Older reports are available in each experiment’s completed attempts.</p>}
        </section>
      </section>
      <section className="learning-card learning-dashboard-side">
        <section><h2><Award size={19} /> Achievements</h2>
          <ul className="learning-achievements">{achievements.map(item => <li key={item.title}>
            <strong>{item.title}</strong><span>{item.earned ? 'Earned' : item.criteria}</span>
          </li>)}</ul>
          <button className="button secondary" type="button" onClick={downloadSummary}>Download learning summary</button>
        </section>
      </section>
    </div>
    <section className="learning-card learning-data" id="learning-records" tabIndex={-1}>
      <h2>Progress data</h2>
      <p>Your export includes bookmarks, progress, component results, report history and up to 50 attempts per lesson or lab.</p>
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
        <p>Clear all bookmarks, lesson progress, lab work and assessment history in this browser?</p>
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
