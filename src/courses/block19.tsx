import { lazy } from 'react'
import { Frame } from './graphics'
import SystemStudyReadout from './SystemStudyReadout'
import type { ActivityProps } from './types'

const HydroViewer=lazy(()=>import('./HydroAssetViewer'))
const StorageViewer=lazy(()=>import('./StorageAssetViewer'))
export const Hydro=(props:ActivityProps)=><HydroViewer {...props}/>
export const Storage=(props:ActivityProps)=><StorageViewer {...props}/>

const geothermalStages = [
  { label: 'Heat source', energy: 'Thermal energy stored in Earth',
    note: 'Rock and underground fluids contain thermal energy.', from: [105, 149], to: [149, 111] },
  { label: 'Heat transfer', energy: 'Thermal energy in transit',
    note: 'A transfer process moves heat toward a point of use.', from: [149, 111], to: [326, 111] },
  { label: 'Useful output', energy: 'Useful heat or input to a heat engine',
    note: 'Useful heat can be delivered directly. Electricity generation needs a separate mechanical conversion stage.',
    from: [326, 111], to: [414, 91] },
] as const

export function Geothermal({values:[stage],time}:ActivityProps) {
  const selected = geothermalStages[stage]
  const progress = time * .53 % 1
  const x = selected.from[0] + (selected.to[0] - selected.from[0]) * progress
  const y = selected.from[1] + (selected.to[1] - selected.from[1]) * progress
  return <>
    <Frame label="Geothermal heat path" summary={selected.note + ' The moving dot traces the selected stage of an abstract heat path.'}>
      <rect x="24" y="50" width="472" height="138" rx="9" fill="var(--surface)" stroke="var(--line)" />
      {geothermalStages.map((step, index) => {
        const center = 104 + index * 156
        return <g key={step.label}>
          <rect x={center - 69} y="16" width="138" height="27" rx="5" fill={index === stage ? 'var(--accent)' : 'var(--line)'}
            opacity={index === stage ? '.28' : '.58'} />
          <text x={center} y="34" textAnchor="middle" fontWeight={index === stage ? 700 : 500}>{step.label}</text>
        </g>
      })}
      <path d="M25 129Q91 108 151 135T285 135T495 137V179Q495 187 488 187H33Q25 187 25 179Z" fill="#ab775a" opacity=".25"/>
      <path d="M25 154Q88 128 163 154T302 151T495 155M26 173Q95 144 164 175T310 169T495 170"
        fill="none" stroke="#ac7858" opacity=".65" />
      <ellipse cx="101" cy="150" rx="51" ry="23" fill="#e98951" opacity={stage === 0 ? '.52' : '.28'} />
      <path d="M85 158q-12 -11 0 -22m16 26q-12 -11 0 -22m16 18q-12 -11 0 -22"
        fill="none" stroke="#edaa69" strokeWidth="3" strokeLinecap="round"/>
      <path d="M105 149L149 111H326L414 91" fill="none" stroke="var(--line)" strokeWidth="12" strokeLinecap="round"/>
      <path d={`M${selected.from[0]} ${selected.from[1]}L${selected.to[0]} ${selected.to[1]}`}
        fill="none" stroke="#e6a260" strokeWidth="5" strokeLinecap="round"/>
      <rect x="218" y="73" width="83" height="73" rx="8" fill="var(--bg)" stroke="var(--muted)" />
      <path d="M233 93h51q10 0 10 9t-10 9h-52q-9 0 -9 8t9 8h51" fill="none" stroke="var(--teal)" strokeWidth="4"/>
      <rect x="387" y="67" width="73" height="52" rx="8" fill="var(--bg)" stroke="var(--muted)" />
      <path d="M403 104l12 -21 10 21 12 -21 8 18" fill="none" stroke="#e7a363" strokeWidth="3" strokeLinejoin="round"/>
      <circle data-heat-marker cx={x} cy={y} r="6" fill="#f7c587" stroke="var(--bg)" strokeWidth="2"/>
      <text x="27" y="210" fill="var(--muted)">Follow the amber marker through the selected stage.</text>
    </Frame>
    <SystemStudyReadout title="Geothermal energy transfer" metrics={[
      { label: 'Selected stage', value: selected.label, emphasis: true },
      { label: 'Energy at this stage', value: selected.energy },
    ]} note={selected.note} />
  </>
}
