import { lazy } from 'react'
import { Frame, Plot } from './graphics'
import SystemStudyReadout from './SystemStudyReadout'
import type { ActivityProps } from './types'

const SurgeAssetViewer = lazy(() => import('./SurgeAssetViewer'))
const RelayAssetViewer = lazy(() => import('./RelayAssetViewer'))
export const Relay = (props: ActivityProps) => <RelayAssetViewer {...props}/>

export function Surge(props: ActivityProps) {
  const mode = props.values[0]
  const base = (x: number) => 0.35*Math.sin(2*Math.PI*x)
  const pulse = (x: number) => mode*1.65*Math.exp(-((x-1.18)**2)/0.018)
  const transient = mode === 1
  const cursor = ((transient ? 1.18 : 0) + props.time * .57) % 2.5
  const trace = Math.min(1, Math.max(0, (cursor - .95) / .46))
  return <>
    <SurgeAssetViewer transient={transient} engaged={pulse(cursor) > .09} trace={trace} />
    <Plot label="Relative transient waveforms" xLabel="Relative time" yLabel="Relative amplitude"
      xMax={2.5} yMin={-0.5} yMax={2.2} fn={x=>base(x)+pulse(x)} second={x=>base(x)+pulse(x)*0.31}
      marker={cursor}
      summary="The solid trace shows the input illustration. The dashed trace shows the smaller excursion in the limited case. The plot cursor is synchronized with the cutaway’s transient path."/>
  </>
}

export function GroundBond({ values: [view] }: ActivityProps) {
  return <><Frame label="Conceptual bonding and reference comparison"
    summary={view===0?'Bonding emphasizes continuity between the two conductive cases. The teal band represents their shared potential in the ideal picture.':'Grounding emphasizes an electrical reference to earth. The reference plane defines the comparison level in this illustration.'}>
    <rect x="63" y="70" width="144" height="62" rx="9" fill="var(--surface)" stroke="var(--accent)" strokeWidth="3"/>
    <rect x="310" y="70" width="144" height="62" rx="9" fill="var(--surface)" stroke="var(--accent)" strokeWidth="3"/>
    <text x="135" y="107" textAnchor="middle">Conductive case A</text>
    <text x="382" y="107" textAnchor="middle">Conductive case B</text>
    {view===0 ? <><path d="M207 101H310" stroke="var(--teal)" strokeWidth="11"/>
      <text x="260" y="40" textAnchor="middle">Bonding · continuity between cases</text>
      <text x="260" y="179" textAnchor="middle">Same potential in the ideal picture</text></> : <>
      <path d="M66 171H453" stroke="var(--teal)" strokeWidth="8" strokeDasharray="6 4"/>
      <text x="260" y="40" textAnchor="middle">Grounding · reference to earth</text>
      <text x="260" y="205" textAnchor="middle">Earth reference plane (conceptual)</text></>}
  </Frame>
    <SystemStudyReadout title="Continuity and reference" metrics={[
      { label: 'Concept', value: view === 0 ? 'Bonding' : 'Grounding', emphasis: true },
      { label: 'Compared regions', value: view === 0 ? 'Two conductive cases' : 'System and earth' },
      { label: 'Outcome shown', value: view === 0 ? 'Shared potential in the ideal model' : 'An electrical reference to earth' },
    ]} />
  </>
}
