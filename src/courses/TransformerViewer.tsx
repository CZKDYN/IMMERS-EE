import { lazy } from 'react'
import { Frame, fmt } from './graphics'
import type { EquipmentViewerAsset } from './BlenderTransformerViewer'
import { equipmentAssetPath } from './transformerAsset'

const colors = ['#64a5ff', '#52e0c6', '#f4ac58']
const BlenderTransformerViewer = lazy(() => import('./BlenderTransformerViewer'))
const singlePhaseAsset: EquipmentViewerAsset = {
  base: equipmentAssetPath('single-phase-transformer'), manifest: 'single-phase-transformer-components.json',
  equipmentName: 'single-phase transformer', viewerLabel: 'Single-phase transformer viewer',
  preview: 'assembled.webp', initialPose: 'cutaway',
  defaultParts: { assembled: 'housing', exploded: 'core', cutaway: 'core' }, defaultLabel: 'Laminated E-I magnetic core',
}

export default function TransformerViewer({ kind, flux, summary, phaseRadians = 0 }: {
  kind: 'single' | 'three'; flux: number[]; summary: string; phaseRadians?: number
}) {
  const diagram = (selected: string) => <Frame label="Transformer flux in the core limbs" summary={summary}>
      <rect x="84" y="57" width="352" height="101" rx="3" fill="none" stroke="var(--muted)" strokeWidth="11"/>
      {flux.map((value, index) => {
        const x = kind === 'single' ? 84 : 84 + index*176
        const end = 109 - 38*value
        return <g key={index}>
          <path d={'M'+x+' 58V158'} stroke="var(--muted)" strokeWidth="9"/>
          <path d={'M'+x+' 109V'+end} stroke={colors[index]} strokeWidth="8"/>
          <circle cx={x} cy={end} r="5" fill={colors[index]}/>
          <text x={x} y="185" textAnchor="middle">{kind === 'single' ? 'Flux' : 'Phase '+['A','B','C'][index]} {fmt(value)} pu</text>
        </g>
      })}
      <text x="38" y="31">Core flux · signed normalized values</text>
      <text x="40" y="211">Selected · {selected}</text>
    </Frame>
  if (kind === 'three') return <BlenderTransformerViewer diagram={diagram} />
  const signedFlux = flux[0]
  const visible = Math.abs(signedFlux) < 0.001 ? [] : [signedFlux > 0 ? 'flux_positive' : 'flux_negative']
  return <BlenderTransformerViewer asset={singlePhaseAsset} diagram={diagram} operationSample={{ seconds: phaseRadians, visible }} />
}
