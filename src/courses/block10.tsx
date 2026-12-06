import { lazy } from 'react'
import { Frame } from './graphics'
import SystemStudyReadout from './SystemStudyReadout'
import type { ActivityProps } from './types'

const SubstationAssetViewer = lazy(() => import('./SubstationAssetViewer'))
const SubstationStudy = lazy(() => import('./SubstationStudyViewer'))
const DisconnectStudy = lazy(() => import('./SubstationStudyViewer').then(module => ({ default: module.DisconnectStudy })))
const TowerAssetViewer = lazy(() => import('./TowerAssetViewer'))
const consumers = ['Homes', 'School', 'Workshops']
const illustrativePower = [2,3,5]

export function Distribution({ values: [branch], time }: ActivityProps) {
  const marker = (time*0.85)%1
  return <><Frame label="Three branches sharing a local distribution supply"
    summary={consumers[branch] + ' receives ' + illustrativePower[branch] + ' of 10 fictional power units. The dot traces the study path. All branches retain their assigned shares.'}>
    <text x="24" y="74">Local supply</text><text x="24" y="94">10 units →</text>
    <path d="M28 110H211" stroke="var(--accent)" strokeWidth="4"/>
    {consumers.map((consumer,index)=>{
      const y=57+53*index
      const x = 211 + 278*marker
      const dotY = 110 + (y-110)*Math.min((x-211)/80,1)
      return <g key={consumer}>
        <path d={'M211 110L291 '+y+'H489'} stroke={index===branch?'var(--accent)':'var(--muted)'} strokeWidth={index===branch?4:2} fill="none"/>
        <text x="324" y={y-11}>{consumer} · {illustrativePower[index]} units</text>
        {index===branch && <circle cx={x} cy={dotY} r="7" fill="var(--teal)"/>}
      </g>
    })}
    <text x="25" y="208">Assigned branches · 2 + 3 + 5 = 10</text>
  </Frame>
    <SystemStudyReadout title="Assigned branch shares" note="The branch powers add to the 10 fictional units supplied."
      metrics={consumers.map((label, index) => ({
        label, value: illustrativePower[index] + ' of 10 units', share: 10 * illustrativePower[index],
        emphasis: branch === index,
      }))} />
  </>
}

export function Substation(props: ActivityProps) {
  const [, study, currentStage, voltageStage, contactState] = props.values
  if (study === 1) return <SubstationStudy key="current" kind="current" stage={currentStage} time={props.time} />
  if (study === 2) return <SubstationStudy key="voltage" kind="voltage" stage={voltageStage} time={props.time} />
  if (study === 3) return <DisconnectStudy gap={contactState === 1} time={props.time} />
  return <SubstationAssetViewer {...props} />
}
export const Tower = (props: ActivityProps) => <TowerAssetViewer {...props} />
