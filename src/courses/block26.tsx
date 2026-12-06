import { lazy } from 'react'
import { Frame, fmt } from './graphics'
import SystemStudyReadout from './SystemStudyReadout'
import type { ActivityProps } from './types'

const Meter=lazy(()=>import('./MeterAssetViewer'))
export const Wattmeter=(props:ActivityProps)=><Meter {...props} kind="wattmeter"/>

const deviations=[0.25,-0.73,0.35,-0.19,0.79,-0.52,0.08,0.46,-0.66,0.22,-0.91,0.66,-0.34,0.41,0.97,-0.63]
export function Uncertainty({values:[noise,count,bias]}:ActivityProps){
  const samples=deviations.slice(0,count).map(d=>10+bias+noise*d)
  const mean=samples.reduce((sum,d)=>sum+d,0)/count
  const sd=Math.sqrt(samples.reduce((sum,d)=>sum+(d-mean)**2,0)/(count-1))
  const se=sd/Math.sqrt(count)
  const error=mean-10
  const y=(value:number)=>112-24*(value-10)
  const counts = Array.from({ length: 6 }, (_, index) => samples.filter(value => value >= 7+index && value < 8+index).length)
  function asUnits(value:number) { return fmt(value)+' units' }
  const interval = fmt(mean-se)+' to '+asUnits(mean+se)
  return <>
  <Frame label="Synthetic measurements around a known reference"
    summary={'Known reference 10 units. Mean '+fmt(mean)+', difference from reference '+fmt(mean-10)+', sample spread s '+fmt(sd)+
      ' and illustrative standard error s/√n '+fmt(se)+'. The fixed simulated noise sequence makes cases repeatable.'}>
    <text x="24" y="25" fontWeight="600">Repeated synthetic measurements</text>
    <text x="438" y="25" textAnchor="middle" fill="var(--muted)">Distribution</text>
    <rect x="52" y="40" width="340" height="144" fill="var(--surface)" stroke="var(--line)" />
    <rect x="412" y="40" width="84" height="144" fill="var(--surface)" stroke="var(--line)" />
    {[8, 9, 10, 11, 12].map(value=><g key={value}>
      <path d={`M52 ${y(value)}H392M412 ${y(value)}H496`} stroke="var(--line)" />
      <text x="42" y={y(value)+4} textAnchor="end" fill="var(--muted)">{value}</text>
    </g>)}
    <rect x="52" y={y(mean+se)} width="340" height={48*se} fill="var(--teal)" opacity=".22" />
    <path d={`M52 ${y(mean)}H392`} stroke="var(--teal)" strokeWidth="2" />
    <path d={`M52 ${y(10)}H392`} stroke="var(--muted)" strokeDasharray="5 4" />
    <path d={`M402 ${y(10)}V${y(mean)}`} stroke="#e9a35d" strokeWidth="2" />
    {samples.map((sample,i)=><circle key={i} data-measurement-sample cx={63+i*318/(count-1)} cy={y(sample)} r="4.5"
      fill="var(--accent)" stroke="var(--bg)" strokeWidth="1">
      <title>Sample {i+1} · {asUnits(sample)}</title>
    </circle>)}
    {counts.map((size,index) => <rect key={index} data-measurement-bin={size} x="413" y={y(7.5+index)-9}
      height="18" width={size/count*75} rx="3" fill="var(--accent)" opacity=".72">
      <title>{size} observations in the {7+index} to {8+index} unit bin</title>
    </rect>)}
    <text x="24" y="210" fill="var(--muted)">Dashed · reference  |  Teal · mean ± standard error</text>
  </Frame>
  <SystemStudyReadout title="Spread, offset and uncertainty" metrics={[
    { label: 'Reference', value: '10 units' },
    { label: 'Sample count', value: String(count) },
    { label: 'Sample mean', value: asUnits(mean), emphasis: true },
    { label: 'Mean minus reference', value: (error>0?'+':'')+asUnits(error), emphasis: true },
    { label: 'Sample spread s', value: asUnits(sd) },
    { label: 'Illustrative s/√n', value: asUnits(se) },
    { label: 'Mean ± one standard error', value: interval },
  ]} note="The points show sample order. Distribution bars show the share in each one-unit bin. A shared offset shifts the mean and the band together." />
  </>
}
