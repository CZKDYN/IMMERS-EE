import { Frame } from './graphics'

export function FlowDiagram({label,steps,summary,time,focus}:{
  label:string; steps:readonly [string,string,string]; summary:string; time:number; focus?:number
}) {
  const start=focus===undefined?0:Math.min(1,focus)
  const x=100+160*start
  const travel=focus===undefined?320:160
  return <Frame label={label} summary={summary}>
    <text x="260" y="39" textAnchor="middle">{label}</text>
    {steps.map((step,i)=><g key={i}>
      <rect x={23+i*160} y="66" width="154" height="60" rx="7" fill="var(--surface)"
        stroke={i===focus?'var(--teal)':'var(--accent)'} strokeWidth={i===focus?3:1.5}/>
      <text x={100+i*160} y="101" textAnchor="middle" fontSize="13">{step}</text>
    </g>)}
    <path d={'M'+x+' 160h'+travel} stroke="var(--accent)" strokeWidth="3"/>
    <circle cx={x+travel*((time*0.65)%1)} cy="160" r="7" fill="var(--teal)"/>
    <text x="260" y="198" textAnchor="middle">Marker · direction through the model</text>
  </Frame>
}
