import { Frame } from './graphics'
import SystemStudyReadout from './SystemStudyReadout'
import type { ActivityProps } from './types'

const flowCases = [
  ['Normal', 'The intended path carries its ordinary conceptual demand.'],
  ['Overload', 'The intended path still carries the load, but the illustration shows increased demand along it.'],
  ['Fault', 'The illustration highlights an unintended path. It assigns no magnitude to the fault current.'],
]
export function Overcurrent({ values: [scenario] }: ActivityProps) {
  const [name, summary] = flowCases[scenario]
  return <><Frame label="Qualitative flow comparison" summary={summary+' Arrow thickness shows a qualitative change.'}>
    <text x="24" y="32">{name}</text>
    <rect x="33" y="67" width="108" height="54" rx="7" fill="var(--surface)" stroke="var(--muted)"/>
    <text x="87" y="98" textAnchor="middle">Source</text>
    <rect x="366" y="67" width="115" height="54" rx="7" fill="var(--surface)" stroke="var(--muted)"/>
    <text x="423" y="98" textAnchor="middle">Demand</text>
    <path d="M141 94H360" stroke="var(--accent)" strokeWidth={[5,12,3][scenario]}/>
    <path d="M349 84l16 10-16 10Z" fill="var(--accent)"/>
    {scenario===2 && <g>
      <path d="M251 94V165H349" fill="none" stroke="#e9ad6d" strokeWidth="9"/>
      <path d="M340 157l16 8-16 8Z" fill="#e9ad6d"/>
      <text x="251" y="194" textAnchor="middle">Unintended path</text>
    </g>}
    <text x="23" y="213">Branch shapes show concepts and give no current values.</text>
  </Frame>
    <SystemStudyReadout title="Qualitative current path" metrics={[
      { label: 'Condition', value: name },
      { label: 'Highlighted route', value: scenario === 2 ? 'Unintended path' : 'Intended path', emphasis: true },
      { label: 'Pattern', value: ['Reference demand', 'Higher demand along the load path', 'Current flows along an unintended route'][scenario] },
    ]} />
  </>
}

export function Coordination({ values: [mode] }: ActivityProps) {
  const selective = mode===0
  return <><Frame label="Coordination outcome comparison"
    summary={selective?'Only the affected branch is isolated in the selective outcome. The unaffected branch stays available.':'The common path is interrupted in the nonselective outcome. Both branches lose supply in the fictional comparison.'}>
    <text x="28" y="36" fontWeight="700">{selective?'Selective outcome':'Nonselective outcome'}</text>
    <rect x="28" y="85" width="108" height="56" rx="7" fill="var(--surface)" stroke="var(--muted)"/>
    <text x="82" y="118" textAnchor="middle">Supply</text>
    <path d="M136 112H247V72H439" fill="none" stroke={selective?'var(--accent)':'var(--muted)'} strokeWidth="5"/>
    <path d="M247 112V153H439" fill="none" stroke="var(--muted)" strokeWidth="5"/>
    <g transform={'translate('+(selective?'307 153':'190 112')+')'}>
      <rect x="-15" y="-9" width="30" height="18" fill="var(--bg)"/>
      <path d="M-14 0l25 -15" stroke="#f0a466" strokeWidth="5"/>
    </g>
    <text x="312" y="57">{selective?'Unaffected · supplied':'Unaffected · interrupted'}</text>
    <text x="312" y="181">Affected · interrupted</text>
    <path d={selective?'M441 76l5 5 9-11':'M442 73l11 11m0 -11l-11 11'} fill="none"
      stroke={selective?'var(--teal)':'var(--science-amber)'} strokeWidth="3" />
    <path d="M442 150l11 11m0 -11l-11 11" fill="none" stroke="var(--science-amber)" strokeWidth="3" />
    <text x="29" y="213">Gap · interrupted path</text>
  </Frame>
    <SystemStudyReadout title="Availability after interruption" metrics={[
      { label: 'Branches supplied', value: selective ? '1 of 2' : '0 of 2', emphasis: true },
      { label: 'Affected branch', value: 'Interrupted' },
      { label: 'Unaffected branch', value: selective ? 'Supplied' : 'Interrupted' },
    ]} />
  </>
}
