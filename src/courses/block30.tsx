import { Frame } from './graphics'
import { FlowDiagram } from './FlowDiagram'
import type { ActivityProps } from './types'

type Glyph='resistor'|'lamp'|'reference'|'source'
function SymbolMark({kind}: {kind:Glyph}) {
  const paths={
    resistor:'M-33 0h10l6 -9 8 18 8 -18 8 18 8 -18 7 9h11',
    lamp:'M-33 0h14m38 0h14M-13 -13l26 26m0 -26l-26 26',
    reference:'M0 -20V3M-21 3h42M-15 10h30M-7 17h14',
    source:'M-33 0h14m38 0h14M-11 0q5 -12 11 0t11 0',
  }
  return <g stroke="var(--accent)" strokeWidth="3" fill="none">
    {(kind==='lamp'||kind==='source')&&<circle r="19"/>}
    <path d={paths[kind]}/>
  </g>
}

const symbols=[
  {kind:'resistor', pattern:'Zigzag', meaning:'Resistor', detail:'The zigzag stands for a resistive element in this legend.'},
  {kind:'lamp', pattern:'Crossed circle', meaning:'Indicator lamp', detail:'The crossed circle represents a light-producing indicator.'},
  {kind:'reference', pattern:'Stacked lines', meaning:'Earth reference', detail:'The stacked lines represent the earth reference in this legend.'},
] as const

export function Symbols({values:[selection]}:ActivityProps) {
  const choice=symbols[selection]
  return <Frame label="Symbol to meaning matching" summary={choice.pattern+' means '+choice.meaning+'. '+choice.detail+' The examples are separate glossary entries.'}>
    <text x="28" y="30">Symbol glossary · {choice.pattern}</text>
    {symbols.map((item,i)=><g key={item.kind}>
      <rect x={20+165*i} y="58" width="152" height="128" rx="8" fill="var(--surface)"
        stroke={i===selection?'var(--teal)':'var(--muted)'} strokeWidth={i===selection?3:1}/>
      <g transform={'translate('+(96+165*i)+' 106)'}><SymbolMark kind={item.kind}/></g>
      <text x={96+165*i} y="155" textAnchor="middle">{item.meaning}</text>
    </g>)}
    <text x="28" y="211">Teal border · matched meaning</text>
  </Frame>
}

const blocks=[
  {label:'Source', kind:'source', detail:'The source symbol represents energy entering the fictional system.'},
  {label:'Transfer element', kind:'resistor', detail:'The middle symbol represents an element influencing the transfer.'},
  {label:'Indicator', kind:'lamp', detail:'The indicator makes a fictional output visible.'},
] as const

export function Schematic({values:[selection]}:ActivityProps){
  return <Frame label="Read-only functional schematic" summary={blocks[selection].detail+' The highlighted relations are the ones touching the selected block. The blocks communicate functions.'}>
    <text x="28" y="27">Functional schematic · fictional example</text>
    {[0,1].map(i=><path key={i} d={'M'+(152+174*i)+' 111h47'} stroke={i===selection||i+1===selection?'var(--teal)':'var(--muted)'}
      strokeDasharray="5 4" strokeWidth="4"/>)}
    {blocks.map((item,i)=><g key={item.kind}>
      <rect x={24+174*i} y="59" width="129" height="106" rx="8" fill="var(--surface)"
        stroke={i===selection?'var(--teal)':'var(--muted)'} strokeWidth={i===selection?3:1}/>
      <g transform={'translate('+(88+174*i)+' 94)'}><SymbolMark kind={item.kind}/></g>
      <text x={88+174*i} y="143" fontSize="13" textAnchor="middle">{item.label}</text>
    </g>)}
    <text x="28" y="203">Dashed · abstract relationship between functions</text>
  </Frame>
}

const singleLineNotes=[
  'The source group provides energy to the abstract network.',
  'The common line summarizes transfer between functional groups.',
  'The usage group represents aggregate demand at the end of this study path.',
]
export function SingleLine({values:[stage],time}:ActivityProps){
  return <FlowDiagram label="Conceptual single-line overview" steps={['Source group','Transfer group','Usage group']}
    summary={singleLineNotes[stage]+' The marker traces one high-level energy path. The line stands for a grouped connection.'} focus={stage} time={time}/>
}
