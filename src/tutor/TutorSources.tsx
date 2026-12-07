import { Link } from 'react-router-dom'
import type { TutorAnswer } from './contracts'

const sourceType = (id: string, status: string) => {
  if (id.startsWith('asset:')) return 'ImmersEE equipment reference'
  if (id.startsWith('formula:')) return 'ImmersEE formula explorer'
  if (id.startsWith('lab:')) return 'ImmersEE virtual laboratory'
  if (id.startsWith('term:')) return 'ImmersEE glossary'
  if (id.startsWith('lesson:')) return 'ImmersEE lesson'
  return status === 'metadata-only' ? 'Bibliography entry' : 'Reference passage'
}

export default function TutorSources({ answer, prefix, selected, closeOnNavigate }: {
  answer: TutorAnswer; prefix: string; selected: number; closeOnNavigate?: () => void
}) {
  const bibliography = answer.references?.filter(reference => !answer.citations.some(item => item.source.id === reference.id)) ?? []
  return <>
    <section aria-label="Supporting sources">
      <h3>Supporting sources</h3>
      {!answer.citations.length && <p className="tutor-note">This response has no cited passages.</p>}
      <ol className="workspace-sources">
        {answer.citations.map(({ id, excerpt, section, source }, index) => <li key={id}>
          <article className="tutor-source-card" id={prefix + (index + 1)} tabIndex={-1} data-selected={index === selected || undefined}>
            <p className="workspace-source-type">[{index + 1}] {sourceType(source.id, source.status)}</p>
            <h4>{source.title}</h4>
            <p className="tutor-note">{[source.author, source.year, source.edition, source.chapter, section,
              source.printedPage && 'Printed page ' + source.printedPage,
              source.pdfPageIndex !== undefined && 'PDF page ' + (source.pdfPageIndex + 1), source.authorization].filter(Boolean).join(' · ')}</p>
            <blockquote>{excerpt}</blockquote>
            <small>{id}</small>
            {source.url.startsWith('/') ? <Link to={source.url} onClick={closeOnNavigate}>Open source in ImmersEE</Link>
              : <a href={source.url} rel="noreferrer">Open publication</a>}
          </article>
        </li>)}
      </ol>
    </section>
    {!!bibliography.length && <details className="tutor-reference-links">
      <summary>Lesson bibliography</summary>
      <p className="tutor-note">Further reading listed by the lesson. These entries were not consulted for this answer.</p>
      <ul>{bibliography.map(source => <li key={source.id}>
        <a href={source.url} rel="noreferrer">{source.title}</a> · {source.author}
      </li>)}</ul>
    </details>}
  </>
}
