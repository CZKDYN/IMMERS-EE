import type {ActivityProps} from './types'
import {Frame,Plot,fmt} from './graphics'
export function Junction({values:[feed,share]}:ActivityProps) {
  const upper=feed*share/100, lower=feed-upper
  const arrow=(x:number,y:number,value:number)=> <g stroke="var(--accent)" fill="var(--accent)"><path d={'M230 112L'+x+' '+y} strokeWidth={1+value}/><circle cx={x} cy={y} r="5"/></g>
  return <Frame label="Directed steady current balance at a node" summary={'Incoming '+feed+' A − upper '+fmt(upper)+' A − lower '+fmt(lower)+' A = 0 A. Width indicates current magnitude; the split redistributes a conserved flow.'}>
    <path d="M42 112H230" stroke="var(--teal)" strokeWidth={1+feed}/>{arrow(383,62,upper)}{arrow(383,161,lower)}<circle cx="230" cy="112" r="9" fill="currentColor"/>
    <text x="42" y="90">→ {feed} A in</text><text x="325" y="44">↗ {fmt(upper)} A out</text><text x="325" y="188">↘ {fmt(lower)} A out</text>
  </Frame>
}
export function Loop({values:[rise,first]}:ActivityProps) {
  const drop=rise*first/100, last=rise-drop
  return <Frame label="Signed potential changes around a clockwise loop" summary={'Signed sum: +'+rise+' − '+fmt(drop)+' − '+fmt(last)+' = 0 V. The final drop accounts for the remaining potential change.'}>
    <path d="M100 162V57H405V162Z" stroke="var(--accent)" fill="none" strokeWidth="3"/>
    <text x="125" y="42">B: {rise} V → C: {fmt(last)} V</text><text x="15" y="114">↑ +{rise} V</text><text x="410" y="114">↓ −{fmt(last)} V</text>
    <text x="135" y="91">B → C: −{fmt(drop)} V</text><text x="115" y="194">← return to A: 0 V</text>
  </Frame>
}
export function Transient({values:[kind,tau]}:ActivityProps) {
  return <Plot label={kind?'Inductor current step response':'Capacitor voltage step response'} xLabel="Normalized time" yLabel={kind?'Current / final current':'Voltage / final voltage'} xMax={10} yMax={1} fn={t=>1-Math.exp(-t/tau)} marker={tau}
    summary={(kind?'Initially unenergized inductor: τ = L/R.':'Initially uncharged capacitor: τ = RC.')+' At t = τ = '+tau+' time units the response reaches '+fmt(100*(1-Math.exp(-1)))+'% of its final value. Increasing τ stretches the transient.'}/>
}
