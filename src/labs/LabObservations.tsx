import type { Activity } from '../courses/types'
import { emptyDraft, type LabDraft } from './labProgress'
import type { LabDefinition } from './types'

export const formatReading = new Intl.NumberFormat(undefined, { maximumFractionDigits: 4 })

export function restoreLabDraft(draft: LabDraft | undefined, activity: Activity) {
  if (!draft) return emptyDraft(activity.controls.map(control => control.initial))
  const normalize = (values: number[]) => activity.controls.map((control, index) => {
    const value = values[index]
    if (value === undefined || value < control.min || value > control.max) return control.initial
    return Number((control.min + Math.round((value - control.min) / control.step) * control.step).toFixed(8))
  })
  return { ...draft, values: normalize(draft.values), samples: draft.samples.map(normalize) }
}

export function formatSetting(control: Activity['controls'][number], value: number) {
  return control.choices?.[value] ?? [formatReading.format(value), control.unit].filter(Boolean).join(' ')
}

export function labReading(lab: LabDefinition, row: number[]) {
  return [formatReading.format(lab.sample(row)), lab.unit].filter(Boolean).join(' ')
}

export function ObservationTable({ lab, activity, samples, caption = 'Synthetic readings' }: {
  lab: LabDefinition; activity: Activity; samples: number[][]; caption?: string
}) {
  const lead = activity.controls[lab.parameter]
  return <div className="lab-data-scroll"><table>
    <caption>{caption}</caption>
    <thead><tr><th scope="col">Trial</th><th scope="col">{lead.label} and settings</th><th scope="col">{lab.metric}</th></tr></thead>
    <tbody>{samples.map((row, index) => <tr key={index}>
      <th scope="row">{index + 1}</th><td>{formatSetting(lead, row[lab.parameter])}
        {activity.controls.map((control, i) => i !== lab.parameter && <small key={control.label}>{control.label} · {formatSetting(control, row[i])}
          {control.visibleWhen && !control.visibleWhen(row) ? ' (inactive)' : ''}</small>)}
      </td><td>{labReading(lab, row)}</td>
    </tr>)}</tbody>
  </table></div>
}

export function ObservationGraph({ lab, samples, previous }: {
  lab: LabDefinition; samples: number[][]; previous?: number[][]
}) {
  const current = samples.map(lab.sample)
  const earlier = previous?.map(lab.sample) ?? []
  const readings = [...current, ...earlier]
  if (!readings.length) return null
  const low = Math.min(...readings)
  const high = Math.max(...readings)
  const min = lab.unit ? low === high ? low - Math.max(Math.abs(low) * .1, .001) : low : Math.min(0, low)
  const max = lab.unit ? low === high ? high + Math.max(Math.abs(high) * .1, .001) : high : Math.max(1, high)
  const count = Math.max(current.length, earlier.length, 2)
  const x = (i: number) => 92 + 410 * i / (count - 1)
  const y = (value: number) => 18 + 124 * (max - value) / (max - min)
  const ticks = lab.unit ? [min, (min + max) / 2, max] : Array.from({ length: max - min + 1 }, (_, i) => min + i)
  return <figure className="lab-observation-graph">
    <figcaption>{lab.metric}{lab.unit ? ' (' + lab.unit + ')' : ''} by trial
      {earlier.length ? <small>Circles show this attempt. Squares show the selected earlier attempt.</small> : null}
    </figcaption>
    <svg viewBox="0 0 550 178" aria-hidden="true">
      {ticks.map(tick => <g key={tick}><line x1="70" x2="524" y1={y(tick)} y2={y(tick)} />
        <text textAnchor="end" x="62" y={y(tick) + 5}>{formatReading.format(tick)}</text></g>)}
      {Array.from({ length: count }, (_, i) => <text key={i} textAnchor="middle" x={x(i)} y="172">Trial {i + 1}</text>)}
      {earlier.map((value, i) => <rect className="lab-previous-point" key={i} x={x(i) - 8} y={y(value) - 8} width="16" height="16" />)}
      {current.map((value, i) => <circle className="lab-current-point" key={i} cx={x(i)} cy={y(value)} r="5.5" />)}
    </svg>
  </figure>
}
