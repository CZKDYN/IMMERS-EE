import { FlowDiagram } from './FlowDiagram'
import { Frame, Plot, fmt } from './graphics'
import type { ActivityProps } from './types'

export const rise=(t:number)=>-Math.expm1(-Math.max(0,t))

export function Introduction({values:[input],time}:ActivityProps){
  const cursor=time%5
  const response=(t:number)=>input*rise(t)
  return <>
    <FlowDiagram label="Input, system and response" steps={['Input '+input,'First-order system','Output '+fmt(response(cursor))]}
      time={time} summary="The marker traces the input-to-output path. The output approaches the constant input gradually in this ideal model."/>
    <Plot label="Response to an ideal input step" xLabel="Relative time" yLabel="Relative output" xMax={5} yMax={2}
      fn={response} second={()=>input} marker={cursor}
      summary={'At this instant the output is '+fmt(response(cursor))+'. The dashed line marks the input.'}/>
  </>
}
export function OpenLoop({values:[input,disturbance],time}:ActivityProps){
  const cursor=time%6
  const response=(t:number)=>input*rise(t)+disturbance*rise(t-2)
  return <Plot label="Open-loop response with a disturbance at time 2" xLabel="Relative time" yLabel="Relative output" xMax={6}
    yMin={-1} yMax={3} fn={response} second={()=>input} marker={cursor}
    summary={'The command stays at '+input+' and a signed disturbance of '+disturbance+' begins at time 2. Output now '+fmt(response(cursor))+
      '. The command has no measurement of the output and stays fixed.'}/>
}
export function ClosedLoop({values:[mode,disturbance],time}:ActivityProps){
  const gain=mode===0?2:0
  const reference=1
  const cursor=time%5
  const response=(g:number,t:number)=>(reference+disturbance/(1+g))*rise((1+g)*t)
  const error=reference-response(gain,cursor)
  return <>
    <Plot label="Closed and open comparison traces" xLabel="Relative time" yLabel="Relative output" xMax={5} yMax={1.25}
      fn={t=>response(gain,t)} second={t=>response(gain?0:2,t)} third={()=>reference} marker={cursor}
      summary={'Blue is '+(gain?'feedback on':'feedback off')+'. Teal is the other case and amber is reference 1. Current error '+fmt(error)+'.'}/>
    <Frame label="Error and feedback arrows" summary={gain?'The returned measurement updates the correction.':'The other trace continues with a fixed command.'}>
      <text x="28" y="33">Reference − output · error {fmt(error)}</text>
      <rect x="36" y="62" width="157" height="55" rx="7" fill="var(--surface)" stroke="var(--accent)"/>
      <rect x="322" y="62" width="157" height="55" rx="7" fill="var(--surface)" stroke="var(--accent)"/>
      <text x="114" y="94" textAnchor="middle">Comparison</text><text x="399" y="94" textAnchor="middle">Process</text>
      <path d="M193 90h121" stroke="var(--accent)" strokeWidth={3+4*error}/><path d="M307 84l13 6-13 6Z" fill="var(--accent)"/>
      <path d="M399 118v42H115v-32" fill="none" stroke={gain?'var(--teal)':'var(--muted)'} strokeWidth="3" strokeDasharray={gain?undefined:'6 5'}/>
      {gain!==0&&<path d="M109 138l6 -13 6 13Z" fill="var(--teal)"/>}
      <text x="115" y="202">{gain?'Measurement returns':'Return path inactive'}</text>
    </Frame>
  </>
}
