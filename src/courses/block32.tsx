import { Frame } from './graphics'
import type { ActivityProps } from './types'

const sections = [
  { name:'Purpose', text:'A fictional exhibit should light one simulated indicator.', note:'The purpose explains what the design should accomplish.' },
  { name:'Assumptions', text:'The drawing uses ideal blocks and a single example input.', note:'Assumptions state the limits of the model.' },
  { name:'Verification', text:'In the example, the active input matches the expected indicator state.', note:'Verification records how a result was checked.' },
  { name:'Revision record', text:'Revision B changes the legend after a reader review.', note:'A revision record explains what changed and why.' },
]

export function Documentation({values:[selected]}:ActivityProps) {
  const section=sections[selected]
  return <Frame label="Annotated fictional design document" summary={section.note+' '+section.text}>
    <rect x="30" y="19" width="460" height="184" rx="9" fill="var(--surface)" stroke="var(--muted)"/>
    <text x="48" y="45">Fictional exhibit · design record</text>
    {sections.map(({name},i)=><g key={name}>
      <rect x="49" y={58+33*i} width="416" height="29" rx="4"
        fill={i===selected?'var(--bg)':'var(--surface)'} stroke={i===selected?'var(--teal)':'var(--line)'}/>
      <text x="65" y={77+33*i}>{name}</text>
      {i===selected && <text x="448" y={77+33*i} textAnchor="end">Inspected</text>}
    </g>)}
  </Frame>
}

const scenarios=[
  {name:'Damaged exhibit casing', observation:'An enclosure in the illustration is cracked.', safer:'Leave the exhibit alone and tell a supervising adult.'},
  {name:'Unclear warning label', observation:'The warning text in the drawing is missing.', safer:'Ask a supervisor to clarify the warning before using the exhibit.'},
  {name:'Unreviewed diagram revision', observation:'Two fictional drawings disagree about what the display does.', safer:'Flag the discrepancy and ask the reviewer to resolve it.'},
]

export function Safety({values:[scenario,response]}:ActivityProps) {
  const example=scenarios[scenario]
  const safer=response===0
  const label=safer?'Review before further use':'Concern remains unresolved'
  return <Frame label="Safety awareness decision example"
    summary={example.observation+' '+(safer?example.safer:'Continuing leaves the concern unresolved. The safer conceptual response is to pause and seek review.')}>
    <text x="28" y="37">{example.name}</text>
    <rect x="27" y="63" width="210" height="100" rx="8" fill="var(--surface)" stroke="var(--muted)"/>
    <path d="M132 81l21 35h-42Z" fill="none" stroke="#e9aa70" strokeWidth="3"/>
    <text x="132" y="109" textAnchor="middle">!</text>
    <text x="132" y="142" textAnchor="middle">Concern spotted</text>
    <path d="M241 112h34" stroke="var(--muted)" strokeWidth="3"/>
    <rect x="281" y="63" width="210" height="100" rx="8" fill="var(--surface)" stroke={safer?'var(--teal)':'#e9aa70'} strokeWidth="3"/>
    <text x="386" y="105" textAnchor="middle">{safer?'Safer outcome':'Risk still present'}</text>
    <text x="386" y="136" textAnchor="middle" fontSize="12">{label}</text>
    <text x="28" y="202">Fictional scenario · awareness and reporting</text>
  </Frame>
}
