import './courses.css'
import { Link } from 'react-router-dom'
import { useState } from 'react'
import { ArrowRight, Bookmark, Search } from 'lucide-react'
import { categories } from '../catalog'
import { courses, library } from './registry'
import { lessonPreview } from './preview'
import type { Progress } from './types'
import './directory.css'

const goals = new Map(courses.map(course => [course.id, course.objectives[0]]))
goals.set('induction-motor', 'See how a rotating magnetic field produces torque.')
goals.set('dc-circuit', 'Compare voltage, current and resistance in a DC circuit.')

export function CourseLinks({ topics, progress }: { topics: typeof library; progress: Progress }) {
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState('')
  const [level, setLevel] = useState('')
  const [status, setStatus] = useState('')
  const groups = categories.filter(group => topics.some(topic => topic.category === group.id))
  const search = query.trim().toLowerCase()
  const results = topics.filter(topic => {
    if (category && topic.category !== category) return false
    if (level && topic.level !== level) return false
    const record = progress[topic.id]
    if (status === 'saved' && !record?.bookmarked) return false
    if (status === 'new' && (record?.visited || record?.result)) return false
    if (status === 'started' && (!record?.visited || record.result)) return false
    if (status === 'quiz' && !record?.result) return false
    return [topic.title, goals.get(topic.id)].join(' ').toLowerCase().includes(search)
  })
  return <div className="directory">
    <div className="directory-filters">
      <label><Search size={18} aria-hidden="true" /><input type="search" placeholder="Search lessons" aria-label="Search lessons" value={query} onChange={event => setQuery(event.target.value)} /></label>
      {groups.length > 1 && <select aria-label="Lesson category" value={category} onChange={e => setCategory(e.target.value)}>
        <option value="">All categories</option>
        {groups.map(group => <option key={group.id} value={group.id}>{group.title}</option>)}
      </select>}
      <select aria-label="Lesson format" value={level} onChange={e => setLevel(e.target.value)}>
        <option value="">All formats</option>
        <option value="3D lesson">3D equipment</option>
        <option value="VIS lesson">Simulations</option>
      </select>
      <select aria-label="Lesson progress" value={status} onChange={e => setStatus(e.target.value)}>
        <option value="">All progress</option><option value="new">Unvisited</option>
        <option value="saved">Bookmarked</option><option value="started">In progress</option><option value="quiz">Completed</option>
      </select>
    </div>
    <div className="directory-count"><span role="status">{results.length} of {topics.length} results</span>
      {(query || category || level || status) && <button onClick={() => {
        setQuery(''); setCategory(''); setLevel(''); setStatus('')
      }}>Clear filters</button>}
    </div>
    {!results.length && <p className="directory-empty">No matching lessons. Try a different search or clear the filters.</p>}
    <div className="course-list">{results.map(topic => {
      const record = progress[topic.id]
      const score = record?.result
      return <Link key={topic.id} to={topic.path}>
        <img loading="lazy" decoding="async" width="360" height="190" alt="" src={lessonPreview(topic.id, topic.level)} />
        <small data-level={topic.level}>{topic.level === 'VIS lesson' ? 'Simulation' : topic.level}</small>
        <span className="topic-group">{groups.find(group => group.id === topic.category)?.title}</span>
        <strong>{topic.title}</strong>
        <span>{goals.get(topic.id)}</span>
        <span className="topic-action">{record?.bookmarked && <Bookmark size={16} role="img" aria-label="Bookmarked" fill="currentColor" />}
          {score ? 'Completed · Quiz ' + score.score + '/' + score.total : record?.visited ? 'Continue lesson' : 'Start lesson'}
          <ArrowRight size={16} aria-hidden="true" />
        </span>
      </Link>
    })}</div>
  </div>
}
