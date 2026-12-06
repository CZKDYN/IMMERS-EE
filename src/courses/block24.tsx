import { lazy } from 'react'
import { Frame } from './graphics'
import { quantities } from './instrumentData'
import type { ActivityProps } from './types'

const Meter=lazy(()=>import('./MeterViewer'))
const VoltmeterAsset=lazy(()=>import('./MeterAssetViewer'))
export const Voltmeter=(props:ActivityProps)=><VoltmeterAsset {...props}/>
export const Ammeter=(props:ActivityProps)=><Meter {...props} kind="ammeter"/>

export function Measurement({values:[quantity,sample]}:ActivityProps){
  const info=quantities[quantity]
  const scale=Math.max(...info.values)
  return <Frame label={info.name+' synthetic sample comparison'}
    summary={info.name+' sample '+(sample+1)+' is '+info.values[sample]+' '+info.unit+'. '+info.explanation+
      ' Bar lengths compare samples only within the chosen unit.'}>
    <text x="26" y="27">{info.name} · {info.values[sample]} {info.unit}</text>
    {info.values.map((value,i)=><g key={i}>
      <text x="27" y={63+i*37}>Sample {i+1}</text>
      <rect x="114" y={49+i*37} rx="3" width={value/scale*331} height="20" fill={i===sample?'var(--teal)':'var(--accent)'}/>
      <text x="498" y={63+i*37} textAnchor="end">{value}</text>
    </g>)}
    <text x="28" y="209">Teal · selected sample</text>
  </Frame>
}
