import { Frame, fmt } from './graphics'

type Field = { angle: number; magnitude: number; color: string }

export function MachineFieldDiagram({ angle, fields, summary, selected }: {
  angle: number; fields: Field[]; summary: string; selected: string
}) {
  return <Frame label="End view of shaft, rotor and field vectors" summary={summary}>
    <circle cx="156" cy="110" r="84" stroke="var(--muted)" fill="none" strokeWidth="5"/>
    <circle cx="156" cy="110" r="45" stroke="var(--accent)" fill="var(--surface)" strokeWidth="3"/>
    <path d={'M156 110l'+42*Math.cos(angle)+' '+(-42*Math.sin(angle))} stroke="var(--accent)" strokeWidth="4"/>
    {fields.map((field, i) => <g key={i}
      transform={'translate(156 110) rotate('+(-field.angle*180/Math.PI)+') scale('+field.magnitude+' 1)'} fill={field.color}>
      <path d="M0 -2H64V-6L77 0 64 6V2H0Z"/>
    </g>)}
    <text x="269" y="65">Outer ring · stator region</text><text x="269" y="91">Blue line · rotor angle</text>
    <text x="269" y="120">{fmt((angle*180/Math.PI)%360)}° mechanical</text>
    <text x="269" y="149">Arrows · field vectors</text><text x="269" y="179">Selected · {selected}</text>
  </Frame>
}
