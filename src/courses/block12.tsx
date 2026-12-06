import { lazy } from 'react'
import { Frame } from './graphics'
import SystemStudyReadout from './SystemStudyReadout'
import type { ActivityProps } from './types'

const BreakerAssetViewer = lazy(() => import('./BreakerAssetViewer'))
const FuseAssetViewer = lazy(() => import('./FuseAssetViewer'))

const scenarios = ['Localized fault example','Overload example','Abnormal-condition example']
const effects = [
  'The affected branch is isolated while the other branch stays available in this fictional example.',
  'The example shows an affected branch put into an interrupted state after sustained excessive demand.',
  'The shared supply block is interrupted in this fictional example, so both downstream branches lose supply.',
]

export function ProtectionConcept({ values: [caseIndex] }: ActivityProps) {
  const affectedY = [93,143,117][caseIndex]
  return <><Frame label="Conceptual protection outcome before and after response"
    summary={scenarios[caseIndex]+'. '+effects[caseIndex]+' The diagram shows a possible outcome without assumptions about settings or detection time.'}>
    <text x="25" y="27">{scenarios[caseIndex]}</text>
    {[115,375].map((x,index)=><g key={x}>
      <text x={x} y="66" textAnchor="middle">{index?'After response':'Before response'}</text>
      <path d={'M'+(x-85)+' 117h66l31 -24h83M'+(x-19)+' 117l31 26h83'} stroke="var(--muted)" strokeWidth="3" fill="none"/>
      {index===1 ? <g transform={'translate('+(x + (caseIndex===2?-54:43))+' '+affectedY+')'}>
        <rect x="-13" y="-8" width="26" height="17" fill="var(--bg)"/>
        <path d="M-13 0l22 -13" stroke="var(--teal)" strokeWidth="4"/></g>
        : <circle cx={x+(caseIndex===2?-54:67)} cy={affectedY} r="8" fill="#ee9f6b"/>}
      <text x={x-67} y="181">{index?'Affected path interrupted':'Affected path highlighted'}</text>
    </g>)}
  </Frame>
    <SystemStudyReadout title="Branch availability" metrics={[
      { label: 'Branches supplied before response', value: '2 of 2' },
      { label: 'Branches supplied after response', value: caseIndex === 2 ? '0 of 2' : '1 of 2', emphasis: true },
      { label: 'Interrupted path', value: ['First branch', 'Second branch', 'Shared supply'][caseIndex] },
    ]} />
  </>
}

export const Breaker = (props: ActivityProps) => <BreakerAssetViewer {...props}/>
export const Fuse = (props: ActivityProps) => <FuseAssetViewer {...props}/>
