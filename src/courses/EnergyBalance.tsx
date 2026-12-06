import { fmt } from './graphics'

export function EnergyBalance({ total, output, outputLabel, remainderLabel, unit }: {
  total: number; output: number; outputLabel: string; remainderLabel: string; unit: string
}) {
  const left = 35
  const width = 450
  const split = width * output / total
  return <g>
    <rect x={left} y="145" width={width} height="21" rx="4" fill="var(--surface)" stroke="var(--line)" />
    <path d={`M${left} 148H${left+split}V163H${left}Z`} fill="var(--teal)" />
    <path d={`M${left+split} 148H485V163H${left+split}Z`} fill="var(--science-amber)" />
    <path d={`M${left+split} 141V171`} stroke="var(--bg)" strokeWidth="2" />
    <text x={left} y="192">{outputLabel} · {fmt(output)} {unit}</text>
    <text x="485" y="192" textAnchor="end">{remainderLabel} · {fmt(total-output)} {unit}</text>
  </g>
}
