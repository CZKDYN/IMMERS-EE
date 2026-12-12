import { useState } from 'react'
import type { Control } from '../courses/types'

export default function NumericSetting({control, value, change}: {control: Control; value: number; change: (value: number) => void}) {
  const [draft, setDraft] = useState<string | null>(null)
  const commit = () => {
    if (draft?.trim()) {
      const entered = Number(draft)
      if (Number.isFinite(entered)) {
        const step = Math.round((entered-control.min)/control.step)
        change(Number(Math.min(control.max, Math.max(control.min, control.min+step*control.step)).toFixed(6)))
      }
    }
    setDraft(null)
  }
  return <input type="number" inputMode="decimal" aria-label={control.label+' numeric value'} value={draft ?? value}
    min={control.min} max={control.max} step={control.step} onChange={event=>setDraft(event.target.value)}
    onBlur={commit} onKeyDown={event=>{
      if (event.key === 'Enter') event.currentTarget.blur()
      if (event.key === 'Escape' && draft !== null) {
        event.stopPropagation()
        setDraft(null)
      }
    }} />
}
