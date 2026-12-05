import type {ActivityProps} from './types'
import { Frame, Plot, fmt } from './graphics'

export function Amplifier({values:[signal,reference,gain]}:ActivityProps) {
  const output = (input:number)=>Math.max(-1,Math.min(1,gain*(input-reference)))
  return <Plot label="Ideal bounded differential amplifier" xLabel="Signal input (pu)" yLabel="Output (pu)"
    xMin={-1} xMax={1} yMin={-1.2} yMax={1.2} fn={output} marker={signal}
    summary={'Difference '+fmt(signal-reference)+' pu × gain '+gain+' gives '+fmt(gain*(signal-reference))+
      ' pu before limiting. Output is '+fmt(output(signal))+' pu. The flat segments represent the fictional limits of ±1 pu.'}/>
}
const sine=(t:number)=>Math.sin(2*Math.PI*t)
const rectify=(t:number)=>Math.abs(sine(t))
const average=(t:number)=>Array.from({length:16},(_,i)=>rectify(t-(i+0.5)*0.45/16))
  .reduce((sum,value)=>sum+value,0)/16
const stages=[
  {name:'Original sine', fn:sine, note:'Blue and dashed traces coincide.'},
  {name:'Full-wave rectified', fn:rectify, note:'Both halves of the sine lie on or above zero.'},
  {name:'After smoothing', fn:average, note:'A trailing average of the rectified trace reduces its peaks and fills its dips.'},
]
export function Rectification({values:[mode],time}:ActivityProps) {
  const stage=stages[mode]
  return <Plot label="Original and transformed waveform" xLabel="Time (source cycles)" yLabel="Amplitude (pu)"
    xMax={2} yMin={-1.1} yMax={1.1} second={sine} fn={stage.fn} marker={(time*0.7)%2}
    summary={stage.name+'. '+stage.note+' Teal dashed is the original and blue solid is the chosen transformation.'}/>
}

const gates = [
  {name:'AND', shape:'M184 55H248a56 56 0 0 1 0 112h-64Z', evaluate:(a:number,b:number)=>a*b},
  {name:'OR', shape:'M173 55Q271 50 306 111Q271 172 173 167Q213 111 173 55Z', evaluate:(a:number,b:number)=>Math.max(a,b)},
  {name:'XOR', shape:'M173 55Q271 50 306 111Q271 172 173 167Q213 111 173 55Z', evaluate:(a:number,b:number)=>Number(a!==b)},
]
const bits=[[0,0],[0,1],[1,0],[1,1]]

export function Digital({values:[mode,a,b]}:ActivityProps) {
  const gate=gates[mode]
  const result=gate.evaluate(a,b)
  return <>
    <Frame label={gate.name+' gate with two binary inputs'}
      summary={gate.name+' receives '+a+' and '+b+' and produces '+result+'. The highlighted table row gives this input pair.'}>
      <path d="M58 86H201 M58 134H201 M285 111H456" stroke="var(--muted)" strokeWidth="4"/>
      <path d={gate.shape} fill="var(--surface)" stroke="var(--accent)" strokeWidth="4"/>
      {mode===2&&<path d="M155 55Q197 111 155 167" fill="none" stroke="var(--accent)" strokeWidth="3"/>}
      <text x="42" y="86" textAnchor="end">A {a}</text><text x="42" y="140" textAnchor="end">B {b}</text>
      <text x="244" y="116" textAnchor="middle">{gate.name}</text>
      <circle cx="456" cy="111" r="7" fill={result?'var(--teal)':'var(--muted)'}/>
      <text x="470" y="116">Y {result}</text>
    </Frame>
    <table className="lesson-truth">
      <caption>{gate.name} truth table</caption>
      <thead><tr><th scope="col">A</th><th scope="col">B</th><th scope="col">Y</th><th scope="col">Input pair</th></tr></thead>
      <tbody>{bits.map(([left,right])=><tr key={left*2+right} aria-current={left===a&&right===b?true:undefined}>
        <td>{left}</td><td>{right}</td><td>{gate.evaluate(left,right)}</td><td>{left===a&&right===b?'Selected':''}</td>
      </tr>)}</tbody>
    </table>
  </>
}
