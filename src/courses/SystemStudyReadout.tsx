import './systemStudy.css'

type Metric = {
  label: string
  value: string
  share?: number
  emphasis?: boolean
}

export default function SystemStudyReadout({ title, metrics, note }: {
  title: string
  metrics: readonly Metric[]
  note?: string
}) {
  return <section className="system-study" aria-label={title}>
    <h3>{title}</h3>
    <dl className="system-study-readout">
      {metrics.map(metric => <div key={metric.label} data-emphasis={metric.emphasis || undefined}>
        <dt>{metric.label}</dt>
        <dd>{metric.value}
          {metric.share !== undefined && <meter min={0} max={100} value={metric.share} aria-hidden="true" />}
        </dd>
      </div>)}
    </dl>
    {note && <p>{note}</p>}
  </section>
}
