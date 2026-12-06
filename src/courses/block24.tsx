import { lazy } from 'react'
import { Frame } from './graphics'
import { quantities } from './instrumentData'
import SystemStudyReadout from './SystemStudyReadout'
import type { ActivityProps } from './types'

const Meter=lazy(()=>import('./MeterAssetViewer'))
export const Voltmeter=(props:ActivityProps)=><Meter {...props} kind="voltmeter"/>
export const Ammeter=(props:ActivityProps)=><Meter {...props} kind="ammeter"/>

export function Measurement({values:[quantity,sample]}:ActivityProps){
  const info=quantities[quantity]
  const scale=Math.max(...info.values)
  const unit = (value:number)=>value+' '+info.unit
  return <>
  <Frame label={info.name+' synthetic sample comparison'}
    summary={info.name+' sample '+(sample+1)+' is '+info.values[sample]+' '+info.unit+'. '+info.explanation+
      ' Bar lengths compare samples only within the chosen unit.'}>
    <text x="26" y="27" fontWeight="600">{info.name} · {unit(info.values[sample])}</text>
    {info.values.map((value,i)=><g key={i}>
      {i===sample && <rect x="16" y={43+i*37} width="488" height="33" rx="5" fill="var(--surface)" stroke="var(--line)" />}
      <text x="27" y={63+i*37}>Sample {i+1}</text>
      <rect x="114" y={49+i*37} rx="3" width={value/scale*310} height="20"
        fill={i===sample?'var(--teal)':'var(--accent)'} opacity={i===sample?1:.65}/>
      <text x="491" y={63+i*37} textAnchor="end" fontWeight={i===sample?700:400}>{unit(value)}</text>
    </g>)}
    <text x="27" y="209" fill="var(--muted)">Common scale for these four {info.unit} readings</text>
  </Frame>
  <SystemStudyReadout title="Measurement sample details" metrics={[
    { label: 'Quantity', value: info.name },
    { label: 'Selected sample', value: 'Sample '+(sample+1), emphasis: true },
    { label: 'Reading', value: unit(info.values[sample]), emphasis: true },
    { label: 'Sample range', value: Math.min(...info.values)+' to '+unit(scale) },
  ]} note={info.explanation} />
  </>
}
