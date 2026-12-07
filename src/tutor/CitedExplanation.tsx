import { useId, type ReactNode } from 'react'
import type { Citation } from './contracts'

export function useCitationPrefix() {
  return useId() + '-source-'
}

export function CitedExplanation({ message, citations, prefix }: { message: string; citations: Citation[]; prefix: string }) {
  function link(text: string, index: number): ReactNode {
    const marker = /^\[(\d+)\]$/u.exec(text)
    const number = Number(marker?.[1])
    if (!marker || !citations[number - 1]) return text
    return <button key={index} type="button" className="tutor-inline-citation" aria-label={'Show source ' + number}
      onClick={() => {
        const details = document.getElementById(prefix + number) as HTMLDetailsElement | null
        if (!details) return
        details.open = true
        details.querySelector('summary')?.focus()
      }}>{text}</button>
  }
  const inline = (text: string) => text.split(/(\[\d+\])/u).map(link)
  const paragraphs = message.split(/\n\n+/u)
  return <div className="tutor-response">
    {paragraphs.every(text => text.startsWith('• '))
      ? <ul>{paragraphs.map((text, index) => <li key={index}>{inline(text.slice(2))}</li>)}</ul>
      : paragraphs.map((text, index) => <p key={index}>{inline(text)}</p>)}
  </div>
}
