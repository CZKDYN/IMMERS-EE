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
  function link(text: string, index: number): ReactNode {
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
  const inline = (text: string) => {
    const heading = /^(Supporting theory|Model relationship) · /u.exec(text)
    if (heading) return [<strong key="heading">{heading[1]} · </strong>, ...text.slice(heading[0].length).split(/(\[\d+\])/u).map(link)]
    return text.split(/(\[\d+\])/u).map(link)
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
  return <div className="tutor-response">
    {blocks.map((block, index) => block.kind === 'p'
      ? <p key={index}>{inline(block.lines.join(' '))}</p>
      : block.kind === 'ul'
        ? <ul key={index}>{block.lines.map((line, index) => <li key={index}>{inline(line)}</li>)}</ul>
        : <ol key={index}>{block.lines.map((line, index) => <li key={index}>{inline(line)}</li>)}</ol>)}
  </div>
}
