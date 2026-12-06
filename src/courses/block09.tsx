import { Frame, fmt } from './graphics'
import SystemStudyReadout from './SystemStudyReadout'
import type { ActivityProps } from './types'

const stages = ['Generation', 'Transmission', 'Distribution', 'Consumption']
const stageNotes = [
  'Energy changes form and enters the grid as electrical energy.',
  'A network carries bulk electrical energy between broad regions.',
  'Local networks share the supply among different groups of consumers.',
  'Loads convert electrical energy into useful outputs such as light and motion.',
]
const stageReadouts = [
  ['Energy in a source', 'Conversion to electrical energy', 'Electrical energy'],
  ['Electrical energy from generation', 'Bulk transfer across regions', 'Supply at substations'],
  ['Supply at substations', 'Sharing supply among local branches', 'Local supply to consumers'],
  ['Local electrical supply', 'Conversion by a load', 'Useful work, light or heat'],
]

export function PowerSystem({ values: [selected], time }: ActivityProps) {
  const point = (index: number) => 72 + index*125
  const start = Math.min(selected, stages.length-2)
  const [input, role, output] = stageReadouts[selected]
  return <><Frame label="Four stages in a simplified power system" summary={stages[selected] + '. ' + stageNotes[selected] + ' The dot follows a conceptual transfer path.'}>
    <text x="22" y="39">Electrical energy path →</text>
    <path d="M72 102H447" stroke="var(--muted)" strokeWidth="4"/>
    <path d={'M'+point(start)+' 102h125'} stroke="var(--accent)" strokeWidth="5"/>
    {stages.map((stage, index) => <g key={stage}>
      <rect x={point(index)-58} width="116" height="64" y="70" rx="8" fill={index===selected?'var(--surface)':'var(--bg)'}
        stroke={index===selected?'var(--accent)':'var(--muted)'} strokeWidth={index===selected?3:1}/>
      <text x={point(index)} y="107" textAnchor="middle">{stage}</text>
    </g>)}
    <path d={'M'+point(start)+' 156h125'} stroke="var(--accent)" strokeWidth="2"/>
    <circle cx={point(start) + (time*55)%125} cy="156" r="6" fill="var(--teal)"/>
    <text x="23" y="191">Selected stage · {stages[selected]}</text>
  </Frame>
    <SystemStudyReadout title={stages[selected] + ' stage'} metrics={[
      { label: 'Input', value: input }, { label: 'Role', value: role, emphasis: true }, { label: 'Output', value: output },
    ]} />
  </>
}

const sources = [
  { name: 'Wind', input: 'Air motion', intermediate: 'Shaft motion', control: 'Generator', output: 'Electricity', units: 60 },
  { name: 'Hydro', input: 'Water motion', intermediate: 'Shaft motion', control: 'Generator', output: 'Electricity', units: 75 },
  { name: 'Solar PV', input: 'Light', intermediate: 'Charge separation', control: 'Cell output', output: 'Electricity', units: 25 },
  { name: 'Thermal', input: 'Heat', intermediate: 'Shaft motion', control: 'Generator', output: 'Electricity', units: 35 },
]

export function Generation({ values: [selected], time }: ActivityProps) {
  const source = sources[selected]
  return <><Frame label={source.name + ' conceptual energy conversion'} summary={source.name + ' follows ' + source.input + ' → ' + source.intermediate + ' → ' + source.control + '. The bars illustrate how the model accounts for electrical output and other energy forms.'}>
    {[source.input,source.intermediate,source.control,source.output].map((stage,index)=><g key={stage}>
      <rect x={12 + 128*index} y="46" width="112" height="48" rx="6" fill="var(--surface)" stroke="var(--accent)"/>
      <text x={68 + 128*index} y="75" textAnchor="middle" fontSize="12">{stage}</text>
      {index<3 && <text x={126+128*index} y="75">›</text>}
    </g>)}
    <circle cx={25 + (time*120)%468} cy="111" r="6" fill="var(--teal)"/>
    <rect x="30" y="151" width="460" height="18" rx="3" fill="var(--muted)"/>
    <rect x="30" y="151" width={4.6*source.units} height="18" rx="3" fill="var(--accent)"/>
    <text x="30" y="195">Electrical · {source.units}</text>
    <text x="488" y="195" textAnchor="end">Other forms · {100-source.units}</text>
  </Frame>
    <SystemStudyReadout title="Conversion energy balance" note="Electrical output + other energy forms = 100 fictional units."
      metrics={[
        { label: 'Input energy', value: '100 fictional units' },
        { label: 'Electrical output', value: source.units + ' units', share: source.units, emphasis: true },
        { label: 'Other energy forms', value: 100 - source.units + ' units', share: 100 - source.units },
      ]} />
  </>
}

export function Transmission({ values: [voltage], time }: ActivityProps) {
  const current = 1/voltage
  const loss = 0.6*current**2
  const delivered = 1-loss
  return <><Frame label="Normalized line power and resistive dissipation" summary="The moving marker represents transfer along the line. Raising voltage lowers current at the same input power.">
    <text x="25" y="38">Input 1 pu</text><text x="490" y="38" textAnchor="end">Delivered {fmt(delivered)} pu</text>
    <path d="M35 78H485" stroke="var(--accent)" strokeWidth="6"/>
    <circle cx={35+(time*95)%450} cy="78" r="7" fill="var(--teal)"/>
    <path d="M260 86v33" stroke="#ef9b5c" strokeWidth={3+18*loss}/>
    <text x="274" y="117">Heat {fmt(loss)} pu</text>
    <rect x="35" y="145" width={450*delivered} height="20" fill="var(--accent)"/>
    <rect x={35+450*delivered} y="145" width={450*loss} height="20" fill="#ef9b5c"/>
    <text x="35" y="193">Blue · delivered</text><text x="485" y="193" textAnchor="end">Amber · dissipated</text>
  </Frame>
    <SystemStudyReadout title="Normalized line balance"
      note="With input fixed at 1 pu, I = P/V. Resistive loss is 0.6 × I². Received power is input minus resistive loss."
      metrics={[
        { label: 'Line current', value: fmt(current) + ' pu' },
        { label: 'Resistive loss', value: fmt(loss) + ' pu', share: 100 * loss },
        { label: 'Received power', value: fmt(delivered) + ' pu', share: 100 * delivered, emphasis: true },
      ]} />
  </>
}
