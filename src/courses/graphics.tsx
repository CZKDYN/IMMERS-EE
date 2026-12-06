import type {ReactNode} from 'react'
export const fmt=(n:number)=>Number(n.toFixed(3)).toString()
export function Frame({label,summary,children}:{label:string;summary:string;children:ReactNode}) {
  return <figure><svg viewBox="0 0 520 225" role="img" aria-label={label} fill="currentColor" fontSize="14">{children}</svg><figcaption>{summary}</figcaption></figure>
}
export function Carriers({speed,time,count=10}:{speed:number;time:number;count?:number}) {
  return <g><rect x="40" y="86" width="440" height="44" rx="18" fill="var(--surface)" stroke="var(--accent)"/>{Array.from({length:count},(_,i)=><circle key={i} cy="108" cx={50+((i*420/count+time*speed)%420+420)%420} r="5" fill="var(--teal)"/>)}</g>
}
type PlotProps={label:string;summary:string;xLabel:string;yLabel:string;xMax:number;xMin?:number;yMax:number;yMin?:number;fn:(x:number)=>number;marker?:number;area?:boolean;second?:(x:number)=>number;third?:(x:number)=>number;comparisonWindow?:readonly [number,number]}
export function Plot({label,summary,xLabel,yLabel,xMax,xMin=0,yMax,yMin=0,fn,marker,area,second,third,comparisonWindow}:PlotProps) {
  const x=(v:number)=>55+435*(v-xMin)/(xMax-xMin)
  const y=(v:number)=>174-126*(v-yMin)/(yMax-yMin)
  const path=(f:(v:number)=>number,limit=xMax)=>Array.from({length:181},(_,i)=>{const v=xMin+(limit-xMin)*i/180;return (i?'L':'M')+fmt(x(v))+' '+fmt(y(f(v)))}).join(' ')
  return <Frame label={label} summary={summary}>
    {comparisonWindow && <rect x={x(comparisonWindow[0])} y="44" width={x(comparisonWindow[1])-x(comparisonWindow[0])}
      height="130" fill="var(--accent)" opacity=".13" />}
    <path d={'M55 44V174H490 M55 '+y(0)+'H490'} stroke="var(--muted)" fill="none"/>
    <text x="8" y="24">{yLabel}</text><text x="13" y="52">{fmt(yMax)}</text><text x="12" y="176">{fmt(yMin)}</text>
    <text x="52" y="194">{fmt(xMin)}</text><text x="455" y="194">{fmt(xMax)}</text><text x="201" y="213">{xLabel}</text>
    {area && <path d={path(fn,marker)+' L'+x(marker??xMax)+' '+y(0)+' H55Z'} fill="var(--accent)" opacity=".24"/>}
    <path d={path(fn)} stroke="var(--accent)" strokeWidth="3" fill="none"/>
    {second && <path d={path(second)} stroke="var(--teal)" strokeWidth="2" strokeDasharray="6 4" fill="none"/>}
    {third && <path d={path(third)} stroke="#ef9b5c" strokeWidth="2" strokeDasharray="2 4" fill="none"/>}
    {marker!==undefined && <circle cx={x(marker)} cy={y(fn(marker))} r="6" fill="var(--teal)" stroke="currentColor"/>}
  </Frame>
}
