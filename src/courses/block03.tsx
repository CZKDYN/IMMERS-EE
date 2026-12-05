import type {ActivityProps} from './types'
import {Frame, fmt} from './graphics'

function Resistor({x,y,r,drop}:{x:number;y:number;r:number;drop:number}) {
  return <g transform={'translate('+x+' '+y+')'}><rect x="-31" y="-11" width="62" height="22" fill="var(--surface)" stroke="var(--accent)"/>
    <text textAnchor="middle" y="5">{r} Ω</text><text textAnchor="middle" y="33">ΔV {fmt(drop)} V</text></g>
}
export function Series({values:[a,b]}:ActivityProps) {
  const i=12/(a+b)
  return <Frame label="Two ideal resistors on one series path" summary={'Each cross-section carries '+fmt(i)+' A. The drops add to 12 V; the larger resistance accounts for more of the drop.'}>
    <path d="M50 98H466V170H50Z" stroke="currentColor" fill="none"/><text x="52" y="54">12 V source · one path</text>
    <Resistor x={155} y={98} r={a} drop={i*a}/><Resistor x={352} y={98} r={b} drop={i*b}/>
    <text x="190" y="195">← {fmt(i)} A everywhere</text></Frame>
}
function Branches({a,b,lead,time}:{a:number;b:number;lead:number;time:number}) {
  const parallel=a*b/(a+b), eq=lead+parallel, total=12/eq, v=total*parallel
  return <Frame label="Parallel paths between common nodes" summary={'Equivalent resistance = '+fmt(eq)+' Ω. Branches share '+fmt(v)+' V. Source current '+fmt(total)+' A equals '+fmt(v/a)+' A + '+fmt(v/b)+' A (rounded). Marker speed represents branch current.'}>
    <text x="20" y="22">12 V ideal source · total {fmt(total)} A →</text>
    <path d="M30 110H185M185 110V62H463V163H185V110M463 110H502" fill="none" stroke="currentColor" strokeWidth="2"/>
    {lead>0 && <Resistor x={98} y={110} r={lead} drop={total*lead}/>}
    {[[a,62],[b,163]].map(([r,y])=><g key={y}><Resistor x={325} y={y} r={r} drop={v}/>
      <text x="192" y={y-10}>{fmt(v/r)} A →</text><circle cx={194+(time*22*v/r)%82} cy={y} r="4" fill="var(--teal)"/></g>)}
  </Frame>
}
export function Parallel({values:[a,b],time}:ActivityProps) {return <Branches a={a} b={b} lead={0} time={time}/>}
export function Mixed({values:[preset],time}:ActivityProps) {
  const [lead,a,b]=[[2,6,6],[2,3,6],[4,4,4]][preset]
  return <Branches a={a} b={b} lead={lead} time={time}/>
}
