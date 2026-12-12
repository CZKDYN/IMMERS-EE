import { Search } from 'lucide-react'
import { Link, useSearchParams } from 'react-router-dom'
import { activeCategories } from '../catalog'
import { availableCurriculum } from '../courses/registry'
import { glossary } from './glossaryCatalog'
import './reference.css'

const titles = new Map(availableCurriculum.map(lesson => [lesson.id, lesson]))

export default function Glossary() {
  const [parameters, setParameters] = useSearchParams()
  const query = parameters.get('q') ?? ''
  const category = parameters.get('category') ?? ''
  const tokens = query.toLocaleLowerCase().trim().split(/\s+/).filter(Boolean)
  const entries = glossary.filter(entry => {
    const subjects = [entry.term, entry.definition, entry.concepts, entry.aliases, entry.component].join(' ').toLocaleLowerCase()
    return (!category || category === entry.category) && tokens.every(token => subjects.includes(token))
  }).sort((left, right) => left.term.localeCompare(right.term))

  function filter(key: string, value: string) {
    const next = new URLSearchParams(parameters)
    if (value) next.set(key, value)
    else next.delete(key)
    setParameters(next, { replace: true })
  }

  return <div className="container glossary-page">
    <header><h1>Electrical Engineering Glossary</h1><p>Look up terms used in ImmersEE lessons and equipment models.</p></header>
    <div className="glossary-filters">
      <label><span><Search size={16} aria-hidden="true" /> Search terms</span>
        <input id="search-terms" type="search" value={query} onChange={event => filter('q', event.target.value)} />
      </label>
      <label><span id="glossary-category-label">Category</span>
        <select aria-labelledby="glossary-category-label" value={category} onChange={event => filter('category', event.target.value)}>
        <option value="">All active categories</option>
        {activeCategories.map(item => <option key={item.id} value={item.id}>{item.title}</option>)}
      </select></label>
      <p role="status">{entries.length ? entries.length + (entries.length === 1 ? ' term' : ' terms') : 'No matching terms. Try a different search or category.'}</p>
    </div>
    {(query || category) && <button type="button" className="button secondary clear-terms" onClick={() => {
      const next = new URLSearchParams(parameters)
      next.delete('q')
      next.delete('category')
      setParameters(next, { replace: true })
      document.getElementById('search-terms')?.focus()
    }}>Clear filters</button>}
    <div className="glossary-grid">{entries.map(entry => <article className="lesson-panel glossary-entry" key={entry.id}>
      <span className="term-subject">{activeCategories.find(item => item.id === entry.category)?.title}</span>
      <h2>{entry.term}</h2>
      <p>{entry.definition}</p>
      <dl><dt>Related concepts</dt><dd>{entry.concepts}</dd>
        {entry.component && <><dt>In the model</dt><dd>{entry.component}</dd></>}
      </dl>
      <ul aria-label={'Lessons for ' + entry.term}>{entry.lessons.map(id => {
        const lesson = titles.get(id)
        return lesson && <li key={id}><Link className="text-link" to={lesson.path}>{lesson.title}</Link></li>
      })}</ul>
    </article>)}</div>
  </div>
}
