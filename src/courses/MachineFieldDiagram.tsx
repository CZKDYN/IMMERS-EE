import { Frame, fmt } from './graphics'

type Field = { angle: number; magnitude: number; color: string; label?: string }

export function MachineFieldDiagram({ angle, fields, summary, selected, axisLabel = 'Rotor axis' }: {
  angle: number; fields: Field[]; summary: string; selected: string; axisLabel?: string
}) {
  return <Frame label="End view of shaft, rotor and field vectors" summary={summary}>
    <circle cx="156" cy="110" r="83" stroke="var(--line)" fill="var(--panel)" strokeWidth="3"/>
    <circle cx="156" cy="110" r="45" stroke="var(--line)" fill="var(--surface)" strokeWidth="2"/>
    <path d="M73 110H239M156 27V193" stroke="var(--muted)" strokeDasharray="3 4" opacity=".6"/>
    {[0,30,60,90,120,150,180,210,240,270,300,330].map(tick =>
      <path key={tick} d="M228 110H237" transform={`rotate(${tick} 156 110)`} stroke="var(--muted)" />)}
    {fields.map((field, i) => <g key={i}
      transform={'translate(156 110) rotate('+(-field.angle*180/Math.PI)+') scale('+field.magnitude+' 1)'} fill={field.color}>
      <path d="M0 -2H64V-6L77 0 64 6V2H0Z"/>
    </g>)}
    <path d="M0 0H45M39 -4L45 0 39 4" transform={`translate(156 110) rotate(${-angle*180/Math.PI})`}
      fill="none" stroke="var(--accent)" strokeWidth="3" strokeLinecap="round" />
    <text x="269" y="48" fontWeight="700">{fmt((360+(angle*180/Math.PI)%360)%360)}° mechanical</text>
    <path d="M269 70H293" stroke="var(--accent)" strokeWidth="3" />
    <text x="305" y="75">{axisLabel}</text>
    {fields.map((field,i)=><g key={i}>
      <path d={`M269 ${99+i*26}H293l-5 -4m5 4l-5 4`} fill="none" stroke={field.color} strokeWidth="2.4" />
      <text x="305" y={104+i*26}>{field.label ?? (fields.length===1?'Magnetic field':`Field ${i+1}`)}</text>
    </g>)}
    <text x="269" y="185" fill="var(--muted)">Selected · {selected.length>27?selected.slice(0,24)+'…':selected}</text>
  </Frame>
}
