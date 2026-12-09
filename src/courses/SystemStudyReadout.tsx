import { lazy, Suspense, useContext } from 'react'
import { createPortal } from 'react-dom'
import { BenchContext } from '../simulationBench/benchContext'
import './systemStudy.css'

const SimulationBench = lazy(() => import('../simulationBench/SimulationBench'))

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
  const bench = useContext(BenchContext)
  return <section className="system-study" aria-label={title}>
    {bench && createPortal(<Suspense fallback={null}><SimulationBench key={bench.spec.id} spec={bench.spec} values={bench.values} time={bench.time} revision={bench.revision} metrics={metrics} /></Suspense>, bench.host)}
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
