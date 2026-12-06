import { lazy } from 'react'
import type { ActivityProps } from './types'
import { idealSecondaryVoltage } from './learningMath'
import { Plot, fmt } from './graphics'

const TransformerViewer = lazy(() => import('./TransformerViewer'))
const toRadians = Math.PI / 180

export function SingleTransformer({ values: [initialAngle, ratio], time }: ActivityProps) {
  const angle = initialAngle + 65*time
  const voltage = (degrees: number) => Math.sin(degrees*toRadians)
  return <>
    <TransformerViewer kind="single" flux={[Math.cos(angle*toRadians)]} phaseRadians={angle*toRadians}
      summary={'Input ' + fmt(voltage(angle)) + ' pu, output ' + fmt(idealSecondaryVoltage(voltage(angle), ratio)) +
        ' pu. The same alternating core flux links both windings. The output follows the input waveform scaled by the ideal turns ratio of ' + ratio + '.'} />
    <Plot label="Normalized voltage on the two windings" xLabel="Electrical angle (°)" yLabel="Voltage (pu)"
      xMax={360} yMin={-2} yMax={2} fn={voltage} second={degrees => idealSecondaryVoltage(voltage(degrees), ratio)} marker={angle%360}
      legend={['Input','Output']} yUnit="pu"
      summary="Blue solid is input. Teal dashed is output. Per unit (pu) means both traces use the same reference voltage. The turns ratio scales amplitude and leaves frequency unchanged." />
  </>
}

export function ThreeTransformer({ values: [initialAngle], time }: ActivityProps) {
  const angle = initialAngle + 65*time
  const flux = [0,120,240].map(offset => Math.cos((angle-offset)*toRadians))
  return <TransformerViewer kind="three" flux={flux}
    summary={'Flux directions change over the cycle. The three signed fluxes sum to ' + fmt(flux.reduce((a,b)=>a+b,0)) +
      ' pu. Each limb carries a copy of the same waveform delayed by one third of a cycle.'} />
}
