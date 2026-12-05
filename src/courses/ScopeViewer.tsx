import EquipmentViewer from './EquipmentViewer'
import { buildScope } from './instrumentDetails'
import { Frame, fmt } from './graphics'
import { scopeTrace } from './scopeMath'
import type { ActivityProps } from './types'

const descriptions={
  Enclosure:'The case supports the conceptual interface.',
  Screen:'The screen plots a synthetic signal in a time window.',
  'Illustrated controls':'The dials identify an interface part. The lesson sliders change two mathematical quantities.',
}

export default function ScopeViewer(props:ActivityProps){
  const [amplitude,frequency]=props.values
  const trace=Array.from({length:101},(_,i)=>
    (i?'L':'M')+fmt(60+4*i)+' '+fmt(106-60*scopeTrace(amplitude,frequency,2*i/100,props.time))).join(' ')
  return <EquipmentViewer studio kind="scope" build={buildScope} state={props} title="Selectable conceptual oscilloscope"
    initialPart="Screen" descriptions={descriptions}
    diagram={selected=><Frame label="Normalized oscilloscope trace"
      summary={'Peak amplitude '+amplitude+' pu and '+frequency+' cycles per relative time unit. The animation slides the same periodic trace through a fixed time window.'}>
      <text x="30" y="26">Relative signal versus time</text>
      <rect x="60" y="45" width="400" height="122" fill="var(--surface)" stroke="var(--muted)"/>
      <path d="M60 106H460M160 45v122m100 -122v122m100 -122v122" stroke="var(--muted)" opacity=".7" fill="none"/>
      <path d={trace} stroke="var(--teal)" strokeWidth="3" fill="none"/>
      <text x="60" y="190">0</text><text x="460" y="190" textAnchor="end">2 time units</text>
      <text x="29" y="214">Selected · {selected}</text>
    </Frame>}/>
}
