import BlenderTransformerViewer, { type EquipmentViewerAsset } from './BlenderTransformerViewer'
import { Frame, Plot, fmt } from './graphics'
import { equipmentAssetPath } from './transformerAsset'
import type { ActivityProps } from './types'
import { relativeWindPower } from './learningMath'

const asset: EquipmentViewerAsset = {
  base: equipmentAssetPath('wind-energy-systems'), manifest: 'wind-energy-systems-components.json',
  equipmentName: 'wind turbine', viewerLabel: 'Wind turbine viewer', preview: 'assembled.webp',
  defaultParts: { assembled: 'blades', exploded: 'gearset', cutaway: 'gearset' },
  defaultLabel: 'Three tapered composite blades',
}
const marker = ['output_marker']

export default function WindAssetViewer({ values: [wind], time }: ActivityProps) {
  const power = relativeWindPower(wind)
  const angle = -2.5 * time * wind
  return <>
    <BlenderTransformerViewer asset={asset}
      operationSample={{ seconds: (time * wind + .35 * wind) % 2.66667, visible: wind > 0 ? marker : [],
        rotationsX: { blades: angle, hub: angle, shaft: angle } }}
      diagram={selected => <Frame label="Wind turbine rotor and relative output"
        summary={`At ${fmt(wind)} pu wind speed, the model gives ${fmt(power)} pu output with fixed conversion efficiency. Rotor motion is qualitative.`}>
        <text x="23" y="39" fontWeight="600">Moving air turns the rotor</text>
        <path d="M153 163V99H199" fill="none" stroke="var(--muted)" strokeWidth="6" />
        <g transform={`translate(153 99) rotate(${angle * 180 / Math.PI})`}>
          {[0, 120, 240].map(degrees => <path key={degrees} transform={`rotate(${degrees})`}
            d="M0 0Q-5-24 2-47" fill="none" stroke="var(--accent)" strokeWidth="7" strokeLinecap="round" />)}
          <circle r="8" fill="var(--teal)" />
        </g>
        <text x="267" y="100" fontWeight="600">Relative output · {fmt(power)} pu</text>
        <rect x="267" y="114" width="205" height="17" rx="4" fill="var(--surface)" stroke="var(--line)" />
        <rect x="267" y="114" width={205 * power} height="17" rx="4" fill="var(--teal)" />
        <text x="23" y="202" fill="var(--muted)">Selected · {selected}</text>
      </Frame>} />
    <Plot label="Idealized relative power against wind speed" xLabel="Relative wind speed (pu)" yLabel="Relative output (pu)"
      xMax={1} yMax={1} fn={relativeWindPower} marker={wind}
      legend={['Relative electrical power']} yUnit="pu"
      summary="The cursor follows the input. In this idealized comparison, relative output follows the cube of relative wind speed." />
  </>
}
