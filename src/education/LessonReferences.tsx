import { Link } from 'react-router-dom'
import { glossary } from './glossaryCatalog'
import { referencesByLesson } from './sources'
import './reference.css'

export function LessonTerms({ lesson }: { lesson: string }) {
  const terms = glossary.filter(entry => entry.lessons.includes(lesson))
  if (!terms.length) return null
  return <section className="lesson-panel lesson-terms">
    <h2>Key terms</h2>
    {terms.map(term => <details key={term.id}>
      <summary>{term.term}</summary>
      <p>{term.definition}</p>
      <Link className="text-link" to={'/glossary?q=' + encodeURIComponent(term.term)}>Find related lessons</Link>
    </details>)}
  </section>
}

export function LessonReferences({ lesson, fallback }: { lesson: string; fallback?: { title: string; url: string } }) {
  const sources = referencesByLesson[lesson]
  if (!sources && !fallback) return null
  return <section className="lesson-panel lesson-sources">
    <h2>Educational references</h2>
    {sources ? <ul>{sources.map(source => <li key={source.url}>
      <p><strong>{source.title}</strong> · {source.organization}{source.year && ' (' + source.year + ')'}</p>
      <p>{source.concept}</p>
      <a className="text-link" href={source.url}>{source.section}</a>
    </li>)}</ul> : fallback && <a className="text-link" href={fallback.url}>{fallback.title}</a>}
    <p className="source-review">ImmersEE’s model assumptions and assessments are pending independent instructor review.</p>
  </section>
}
