import type {ActivityProps} from './types'
import {Carriers, Frame, Plot, fmt} from './graphics'
export function Energy({values:[power,duration]}:ActivityProps) {
  return <Plot label="Area under a constant power curve" xLabel="Time (s)" yLabel="Power (W)" xMax={10} yMax={10} fn={()=>power} marker={duration} area summary={'Shaded area = '+power+' W × '+duration+' s = '+power*duration+' J. A longer interval widens the area without changing the rate.'}/>
}
export function Wave({values:[freq,peak],time}:ActivityProps) {
  return <Plot label="Sine current and steady current" xLabel="Time (s)" yLabel="Current (A)" xMax={2} yMax={4} yMin={-4} fn={x=>peak*Math.sin(2*Math.PI*freq*(x+time))} second={()=>peak} summary={'Blue: sinusoidal AC ±'+peak+' A, period '+fmt(1/freq)+' s. Dashed teal: constant DC at +'+peak+' A. More cycles fit into the same time window as frequency rises.'}/>
}
export function Material({values:[index],time}:ActivityProps) {
  const name=['Metal','Insulator','Semiconductor'][index]
  const count=[18,2,7][index]
  return <Frame label={'Carrier population and illustrative drift in '+name} summary={name+': '+['Many mobile carriers transport charge.','Almost all charge is bound; the markers represent a small residual mobile population.','A smaller mobile population contributes to conduction; temperature and doping matter.'][index]+' Relative speeds and counts are illustrative, not material constants.'}>
    <text x="42" y="52">{name} · fixed field</text><Carriers count={count} time={time} speed={[40,2,16][index]}/><text x="43" y="174">{count} representative mobile markers · drift →</text>
  </Frame>
}
