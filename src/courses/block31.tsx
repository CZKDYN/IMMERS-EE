import { Frame, fmt } from './graphics'
import type { ActivityProps } from './types'

export function WiringConcept({values:[overlay]}:ActivityProps){
  const identifiers=overlay===0
  return <Frame label="Fictional relationship annotation comparison"
    summary={identifiers?'Both abstract objects share the fictional identifier R. This view emphasizes matching labels.'
      :'The highlighted line represents an association in the example. The legend separates each object’s symbol from the line between them.'}>
    <text x="27" y="31">{identifiers?'Identifier overlay':'Relationship overlay'}</text>
    <path d="M205 108H314" fill="none" stroke={identifiers?'var(--muted)':'var(--teal)'} strokeWidth={identifiers?3:6} strokeDasharray="7 5"/>
    <rect x="47" y="71" width="158" height="76" rx="9" fill="var(--surface)" stroke={identifiers?'var(--teal)':'var(--muted)'}/>
    <rect x="314" y="71" width="158" height="76" rx="9" fill="var(--surface)" stroke={identifiers?'var(--teal)':'var(--muted)'}/>
    <text x="126" y="103" textAnchor="middle">Object A</text>
    <text x="393" y="103" textAnchor="middle">Object B</text>
    <text x="126" y="127" textAnchor="middle">{identifiers?'Tag R':'Object symbol'}</text>
    <text x="393" y="127" textAnchor="middle">{identifiers?'Tag R':'Object symbol'}</text>
    <text x="28" y="195">{identifiers?'Repeated tag · shared example association':'Dashed mark · abstract association'}</text>
  </Frame>
}

const categories=['Display','Motion','Computation']
const baseline=[3,4,3]
export function Loads({values:[category,activity]}:ActivityProps){
  const demands=baseline.map((value,i)=>value*(i===category?activity:1))
  const total=demands.reduce((sum,value)=>sum+value,0)
  return <Frame label="Fictional relative demand comparison"
    summary={categories[category]+' activity is '+activity+' times its nominal example. The selected demand is '+fmt(demands[category])+
      ' normalized units, or '+fmt(100*demands[category]/total)+'% of the '+fmt(total)+'-unit example total.'}>
    <text x="26" y="28">Relative demand · fictional snapshot</text>
    {categories.map((name,i)=><g key={name}>
      <text x="26" y={64+i*38}>{name}</text>
      <rect x="138" y={48+i*38} width={344*demands[i]/8} height="23" rx="4" fill={i===category?'var(--teal)':'var(--accent)'}/>
      <text x="509" y={64+i*38} textAnchor="end">{fmt(demands[i])}</text>
    </g>)}
    <text x="26" y="183">Total · {fmt(total)} normalized units</text>
    <text x="26" y="208">Teal · selected category</text>
  </Frame>
}

const zones=[
  {name:'Source function',short:'Represents energy entering the fictional network.'},
  {name:'Transfer function',short:'Represents the relationship between supply and use.'},
  {name:'Use function',short:'Represents energy being used in the example.'},
]
const coordinates=[[28,77],[189,60],[348,88]] as const
export function Layout({values:[layer,zone]}:ActivityProps){
  return <Frame label="Conceptual zone and relationship layers"
    summary={zones[zone].name+'. '+zones[zone].short+' '+(layer?'This overlay traces abstract links between related zones.':'The outline layer distinguishes the three functions.')} >
    <text x="28" y="28">{layer?'Relationships layer':'Zone outlines layer'}</text>
    {layer===1&&<>
      <path d="M170 101L189 93M331 92l17 23" stroke="var(--teal)" strokeWidth="6" strokeDasharray="4 3" fill="none"/>
      <text x="28" y="185">Teal links · conceptual relationships</text>
    </>}
    {zones.map((item,i)=>{
      const [x,y]=coordinates[i]
      return <g key={item.name}>
        <rect x={x} y={y} width="142" height="64" rx="8" fill="var(--surface)"
          stroke={i===zone?'var(--teal)':'var(--muted)'} strokeWidth={i===zone?3:1}/>
        <text x={x+71} y={y+37} textAnchor="middle" fontSize="13">{item.name}</text>
      </g>
    })}
    <text x="28" y="209">Selected · {zones[zone].name}</text>
  </Frame>
}
