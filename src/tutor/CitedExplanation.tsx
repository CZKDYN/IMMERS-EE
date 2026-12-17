import { useId, type ReactNode } from 'react'
import type { Citation } from './contracts'

export function useCitationPrefix() {
  return useId() + '-source-'
}

type Block = { kind: 'p' | 'ul' | 'ol'; lines: string[] }
const item = /^(?:[•\-*]|\d+[.)])\s+(.*)$/u

export function CitedExplanation({ message, citations, prefix, onCitation }: {
  message: string; citations: Citation[]; prefix: string; onCitation?: (index: number) => void
}) {
  const term = /^(?:synchronous speed|rotating magnetic field|turns ratio|magnetic flux|power factor|resistive loss|phase angle|slip)$/iu
  function link(text: string, index: number): ReactNode {
    if (term.test(text)) return <strong key={index}>{text}</strong>
    if (text.startsWith('**') && text.endsWith('**')) return <strong key={index}>{text.slice(2, -2)}</strong>
    if (text.startsWith('`') && text.endsWith('`') && text.length > 2) return <code key={index}>{text.slice(1, -1)}</code>
    const marker = /^\[(\d+)\]$/u.exec(text)
    const number = Number(marker?.[1])
    if (!marker || !citations[number - 1]) return text
    return <button key={index} type="button" className="tutor-inline-citation" aria-label={'Show source ' + number}
      onClick={() => {
        if (onCitation) { onCitation(number - 1); return }
        const details = document.getElementById(prefix + number) as HTMLDetailsElement | null
        if (!details) return
        details.open = true
        details.querySelector('summary')?.focus()
      }}>{text}</button>
  }
  const tokens = (text: string) => text.split(/(\[\d+\]|`[^`\n]{1,200}`|\*\*[^*[\]\n]{1,90}\*\*|\b(?:synchronous speed|rotating magnetic field|turns ratio|magnetic flux|power factor|resistive loss|phase angle|slip)\b)/iu).map(link)
  const inline = (text: string) => {
    const heading = /^(Supporting theory|Model relationship) · /u.exec(text)
    if (heading) return [<strong key="heading">{heading[1]} · </strong>, ...tokens(text.slice(heading[0].length))]
    return tokens(text)
  }
  const blocks: Block[] = []
  for (const paragraph of message.split(/\n{2,}/u)) {
    let list: Block | undefined
    for (const raw of paragraph.split('\n')) {
      const line = raw.trim()
      if (!line) continue
      const entry = item.exec(line)
      if (entry) {
        const ordered = /^\d+[.)]/u.test(line)
        if (!list || (list.kind === 'ol') !== ordered) {
          list = { kind: ordered ? 'ol' : 'ul', lines: [] }
          blocks.push(list)
        }
        list.lines.push(entry[1])
      } else {
        list = undefined
        blocks.push({ kind: 'p', lines: [line] })
      }
    }
  }
  const comparison = blocks.flatMap(block => block.kind === 'ul' ? block.lines : [])
  if (comparison.length === 2 && blocks.every(block => block.kind === 'ul') &&
      comparison.every(line => line.includes(' · '))) {
    return <div className="tutor-response"><table className="tutor-comparison">
      <caption>Component comparison</caption>
      <thead><tr><th scope="col">Part</th><th scope="col">Role</th></tr></thead>
      <tbody>{comparison.map((line, index) => {
        const split = line.indexOf(' · ')
        return <tr key={index}><th scope="row">{line.slice(0, split)}</th><td>{inline(line.slice(split + 3))}</td></tr>
      })}</tbody>
    </table></div>
  }
  return <div className="tutor-response">
    {blocks.map((block, index) => block.kind === 'p'
      ? <p key={index}>{inline(block.lines.join(' '))}</p>
      : block.kind === 'ul'
        ? <ul key={index}>{block.lines.map((line, index) => <li key={index}>{inline(line)}</li>)}</ul>
        : <ol key={index}>{block.lines.map((line, index) => <li key={index}>{inline(line)}</li>)}</ol>)}
  </div>
}
