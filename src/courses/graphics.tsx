import { useId, useState, type ReactNode, type SVGProps } from 'react'
import './scienceFigures.css'

export const fmt=(n:number)=>Number(n.toFixed(3)).toString()
export function Frame({label,summary,children,heading,details,interaction}:{
  label:string; summary:string; children:ReactNode; heading?:string; details?:ReactNode
  interaction?: Pick<SVGProps<SVGSVGElement>, 'tabIndex' | 'onPointerMove' | 'onPointerLeave' | 'onKeyDown' | 'onBlur'>
}) {
  const description=useId()
  return <figure className={heading?'science-figure science-chart':'science-figure'}>
    {heading && <h3>{heading}</h3>}
    <svg viewBox="0 0 520 225" role="img" aria-label={label} aria-describedby={description} fill="currentColor"
      fontSize="14" {...interaction}>{children}</svg>
    {details}
    <figcaption id={description}>{summary}</figcaption>
  </figure>
}
export function Carriers({speed,time,count=10}:{speed:number;time:number;count?:number}) {
  return <g><rect x="40" y="86" width="440" height="44" rx="18" fill="var(--surface)" stroke="var(--accent)"/>{Array.from({length:count},(_,i)=><circle key={i} cy="108" cx={50+((i*420/count+time*speed)%420+420)%420} r="5" fill="var(--teal)"/>)}</g>
}
type PlotProps={label:string;summary:string;xLabel:string;yLabel:string;xMax:number;xMin?:number;yMax:number;yMin?:number;fn:(x:number)=>number;marker?:number;area?:boolean;second?:(x:number)=>number;third?:(x:number)=>number;comparisonWindow?:readonly [number,number];legend?:readonly string[];yUnit?:string;inspected?:number|null;onInspect?:(value:number|null)=>void}
const palette = ['var(--accent)', 'var(--teal)', 'var(--science-amber)']
const dash = [undefined, '6 4', '2 4']
export function Plot({label,summary,xLabel,yLabel,xMax,xMin=0,yMax,yMin=0,fn,marker,area,second,third,comparisonWindow,
  legend, yUnit='', inspected, onInspect}:PlotProps) {
  const [localInspection, setLocalInspection] = useState<number | null>(null)
  const inspection = inspected === undefined ? localInspection : inspected
  const inspect = onInspect ?? setLocalInspection
  const clip = useId()
  const range = xMax - xMin
  const cursor = inspection ?? marker
  const x=(v:number)=>55+435*(v-xMin)/(xMax-xMin)
  const y=(v:number)=>174-126*(v-yMin)/(yMax-yMin)
  const path=(f:(v:number)=>number,limit=xMax)=>Array.from({length:181},(_,i)=>{const v=xMin+(limit-xMin)*i/180;return (i?'L':'M')+fmt(x(v))+' '+fmt(y(f(v)))}).join(' ')
  const series = [fn,second,third]
  const names = legend ?? ['Signal','Reference','Comparison']
  const xUnit = xLabel.match(/\(([^)]+)\)$/)?.[1]
  const ticks = [0,.25,.5,.75,1]
  return <Frame label={label} heading={label} summary={summary}
    interaction={{
      tabIndex: 0,
      onPointerMove: event => {
        const rect = event.currentTarget.getBoundingClientRect()
        const fraction = ((event.clientX - rect.left) / rect.width * 520 - 55) / 435
        inspect(xMin + range * Math.max(0, Math.min(1, fraction)))
      },
      onPointerLeave: () => inspect(null),
      onBlur: () => inspect(null),
      onKeyDown: event => {
        const key = event.key
        const step = key === 'ArrowLeft' ? -.025 : key === 'ArrowRight' ? .025 : 0
        if (key === 'Escape') { inspect(null); return }
        if (!step && key !== 'Home' && key !== 'End') return
        event.preventDefault()
        const sample = (cursor ?? xMin) + range * step
        inspect(key === 'Home' ? xMin : key === 'End' ? xMax : Math.max(xMin, Math.min(xMax, sample)))
      },
    }}
    details={<div className="science-chart-details">
      <ul className="science-legend" aria-label="Series">
        {series.map((f,i)=>f && <li key={i}><i data-line={i} aria-hidden="true" />{names[i]}</li>)}
      </ul>
      <output className="science-cursor" aria-live={inspection===null?'off':'polite'}
        aria-label={inspection===null?'Live chart values':'Inspected chart values'}>
        {cursor!==undefined && <><span>{inspection===null?'Cursor':'Inspect'} · {fmt(cursor)}{xUnit ? ' '+xUnit : ''}</span>
          {series.map((f,i)=>f && <span key={i}>{names[i]} {fmt(f(cursor))}{yUnit ? ' '+yUnit : ''}</span>)}</>}
      </output>
      <span className="science-chart-key">Use the arrow keys to inspect values.</span>
    </div>}>
    <defs><clipPath id={clip}><path d="M55 48H490V174H55Z" /></clipPath></defs>
    {ticks.map(t=><g key={t}>
      <path d={`M${x(xMin+range*t)} 48V174M55 ${y(yMin+(yMax-yMin)*t)}H490`} stroke="var(--line)" fill="none" />
      <text x={x(xMin+range*t)} y="193" textAnchor="middle" className="science-tick">{fmt(xMin+range*t)}</text>
      <text x="46" y={y(yMin+(yMax-yMin)*t)+4} textAnchor="end" className="science-tick">{fmt(yMin+(yMax-yMin)*t)}</text>
    </g>)}
    {comparisonWindow && <rect x={x(comparisonWindow[0])} y="44" width={x(comparisonWindow[1])-x(comparisonWindow[0])}
      height="130" fill="var(--accent)" opacity=".13" />}
    <path d="M55 48V174H490" stroke="var(--muted)" fill="none"/>
    <text x="55" y="28" className="science-axis">{yLabel}</text>
    <text x="272" y="213" textAnchor="middle" className="science-axis">{xLabel}</text>
    <g clipPath={`url(#${clip})`}>
      {yMin<0 && yMax>0 && <path d={`M55 ${y(0)}H490`} stroke="var(--muted)" opacity=".6" />}
      {area && <path d={path(fn,marker)+' L'+x(marker??xMax)+' '+y(0)+' H55Z'} fill="var(--accent)" opacity=".24"/>}
      {series.map((f,i)=>f && <path key={i} d={path(f)} stroke={palette[i]} strokeWidth={i===0?3:2}
        strokeDasharray={dash[i]} fill="none" strokeLinejoin="round" />)}
      {cursor!==undefined && <path d={`M${x(cursor)} 48V174`} stroke="var(--muted)" strokeDasharray="3 4" />}
    </g>
    {cursor!==undefined && fn(cursor)>=yMin && fn(cursor)<=yMax &&
      <circle cx={x(cursor)} cy={y(fn(cursor))} r="5.5" fill="var(--teal)" stroke="var(--bg)"/>}
  </Frame>
}
