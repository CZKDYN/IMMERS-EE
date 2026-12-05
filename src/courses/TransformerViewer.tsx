import EquipmentViewer from './EquipmentViewer'
import { buildTransformer } from './TransformerGeometry'
import { Frame, fmt } from './graphics'

const colors = ['#64a5ff', '#52e0c6', '#f4ac58']

export default function TransformerViewer({ kind, flux, summary }: {
  kind: 'single' | 'three'; flux: number[]; summary: string
}) {
  const descriptions = kind === 'single' ? {
    Core: 'The iron core gives alternating magnetic flux a common path through both winding groups.',
    Primary: 'The copper winding with blue insulation represents the input. Its changing flux passes through the core.',
    Secondary: 'The upper winding links the same core flux. Its induced voltage scales with its relative turn count.',
  } : {
    Core: 'Three limbs share the return paths. In this ideal balanced model, their instantaneous fluxes sum to zero.',
    'Phase A': 'The blue-marked input and output form the first winding group.',
    'Phase B': 'The teal-marked input and output link flux one third of a cycle behind Phase A.',
    'Phase C': 'The amber-marked input and output link flux two thirds of a cycle behind Phase A.',
  }
  return <EquipmentViewer studio kind={kind} build={buildTransformer} state={flux}
    title="Selectable transformer core and windings" descriptions={descriptions} initialPart="Core"
    diagram={selected => <Frame label="Transformer flux in the core limbs" summary={summary}>
      <rect x="84" y="57" width="352" height="101" rx="3" fill="none" stroke="var(--muted)" strokeWidth="11"/>
      {flux.map((value, index) => {
        const x = kind === 'single' ? 84 : 84 + index*176
        const end = 109 - 38*value
        return <g key={index}>
          <path d={'M'+x+' 58V158'} stroke="var(--muted)" strokeWidth="9"/>
          <path d={'M'+x+' 109V'+end} stroke={colors[index]} strokeWidth="8"/>
          <circle cx={x} cy={end} r="5" fill={colors[index]}/>
          <text x={x} y="185" textAnchor="middle">{kind === 'single' ? 'Flux' : 'Phase '+['A','B','C'][index]} {fmt(value)} pu</text>
        </g>
      })}
      <text x="38" y="31">Core flux · signed normalized values</text>
      <text x="40" y="211">Selected · {selected}</text>
    </Frame>} />
}
