import { lazy } from 'react'
import { Frame, fmt } from './graphics'
import type { ActivityProps } from './types'

const Meter=lazy(()=>import('./MeterAssetViewer'))
export const Wattmeter=(props:ActivityProps)=><Meter {...props} kind="wattmeter"/>

const deviations=[0.25,-0.73,0.35,-0.19,0.79,-0.52,0.08,0.46,-0.66,0.22,-0.91,0.66,-0.34,0.41,0.97,-0.63]
export function Uncertainty({values:[noise,count,bias]}:ActivityProps){
  const samples=deviations.slice(0,count).map(d=>10+bias+noise*d)
  const mean=samples.reduce((sum,d)=>sum+d,0)/count
  const sd=Math.sqrt(samples.reduce((sum,d)=>sum+(d-mean)**2,0)/(count-1))
  const se=sd/Math.sqrt(count)
  const y=(value:number)=>113-24*(value-10)
  return <Frame label="Synthetic measurements around a known reference"
    summary={'Known reference 10 units. Mean '+fmt(mean)+', difference from reference '+fmt(mean-10)+', sample spread s '+fmt(sd)+
      ' and illustrative standard error s/√n '+fmt(se)+'. The fixed simulated noise sequence makes cases repeatable.'}>
    <text x="24" y="26">Measurement sample comparison</text>
    <path d={'M52 '+y(10)+'H489'} stroke="var(--muted)" strokeDasharray="5 4"/>
    <rect x="52" y={y(mean+se)} width="437" height={48*se} fill="var(--teal)" opacity=".22"/>
    <path d={'M52 '+y(mean)+'H489'} stroke="var(--teal)" strokeWidth="2"/>
    {samples.map((sample,i)=><circle key={i} cx={67+i*403/(count-1)} cy={y(sample)} r="5" fill="var(--accent)"/>)}
    <text x="23" y="119">10</text>
    <text x="24" y="182">Dashed · reference ··· Teal · mean ± one standard error</text>
    <text x="24" y="209">Blue · {count} repeated samples</text>
  </Frame>
}
