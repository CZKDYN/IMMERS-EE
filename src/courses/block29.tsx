import { lazy } from 'react'
import { Frame, Plot, fmt } from './graphics'
import type { ActivityProps } from './types'

export const Force=lazy(()=>import('./ForceViewer'))

export function MagneticCircuit({values:[drive,reluctance]}:ActivityProps){
  const flux=drive/reluctance
  return <>
    <Frame label="Ideal magnetic circuit flux path"
      summary={'Normalized drive '+drive+' and reluctance '+reluctance+' produce flux '+fmt(flux)+
        '. The amber section represents opposition in the path. Its size is a diagram symbol.'}>
      <text x="27" y="30">Conceptual magnetic path</text>
      <rect x="80" y="64" width="222" height="96" rx="11" fill="none"
        stroke={flux?'var(--accent)':'var(--muted)'} strokeWidth={3+5*flux}/>
      <rect x="169" y="50" width="46" height="27" rx="4" fill="#ae724a"/>
      <text x="325" y="84">Drive · {drive}</text>
      <text x="325" y="111">Reluctance · {reluctance}</text>
      <text x="325" y="139">Flux · {fmt(flux)}</text>
      <text x="29" y="206">Line width illustrates relative flux</text>
    </Frame>
    <Plot label="Flux versus normalized magnetic drive"
      xLabel="Drive (pu)" yLabel="Flux (pu)" xMax={2} yMax={2}
      fn={x=>x/reluctance} marker={drive}
      summary="For fixed reluctance, flux rises linearly with magnetic drive. Raising reluctance makes the line shallower."/>
  </>
}
