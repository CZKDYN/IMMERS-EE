export type Metric = {label: string; value: string; share?: number; emphasis?: boolean}
export type Station = {id: string; title: string; assets: string[]; metric: string | null; description: string}
export type LabSpec = {id: string; title: string; kind: string; slots: Station[]; links: number[][]}
export type PlacedStation = Station & {position: [number,number,number]; anchor: [number,number,number]; ports: Record<'left'|'right',[number,number,number]>}
export type Layout = Omit<LabSpec, 'slots'> & {width: number; depth: number; screens?: {node: string; station: string; variant: number; center: [number,number,number]; width: number; height: number; asset: string}[]; paths: {node: string; points: [number,number,number][]}[]; motion: {node: string; station: string; variant: number; axis: 'x'; radiansPerIllustrativeSecond: number}[]; pathLegend: string; slots: PlacedStation[]}

export function stationState(spec: LabSpec, index: number, values: number[], metrics: readonly Metric[]) {
  const slot = spec.slots[index]
  const mode = values[0]
  const asset = slot.assets[mode] ?? slot.assets[0]
  const variant = slot.assets.indexOf(asset)
  const metric = slot.metric === '@output' ? metrics[1] : metrics.find(row => row.label === slot.metric)
  let reading = metric?.value ?? ''
  let active = true
  switch (spec.kind) {
    case 'stages':
    case 'thermal':
      active = mode === index
      reading = active ? metrics.at(-1)?.value ?? '' : ''
      break
    case 'branches':
      active = index === 0 || index === mode + 1
      break
    case 'protection':
      active = mode !== 2 && (index === 0 || index !== mode + 1)
      reading = active ? 'Supplied' : index === 0 || index === mode + 1 ? 'Interrupted' : 'Without supply'
      break
    case 'coordination':
      active = mode === 0 && index !== 2
      reading = index === 0 ? (mode === 0 ? 'Available' : 'Interrupted') : reading
      break
    case 'bond':
      active = index === 0 || index === mode + 1
      reading = active ? (mode === 0 ? 'Bonded cases' : 'Earth reference') : ''
      break
    case 'fault':
      active = index === 0 || index === (mode === 2 ? 2 : 1)
      break
  }
  return {asset, variant, active, reading, quantity: metric?.label, share: metric?.share}
}

export function pathState(kind: string, edge: number, mode: number) {
  switch (kind) {
    case 'bond': return {visible: mode === edge, active: true}
    case 'fault': return {visible: edge === 0 || mode === 2, active: edge === (mode === 2 ? 1 : 0)}
    case 'branches': return {visible: true, active: edge === mode}
    case 'protection': return {visible: true, active: mode !== 2 && edge !== mode}
    case 'coordination': return {visible: true, active: mode === 0 && edge === 0}
    case 'thermal': case 'stages': return {visible: true, active: edge === Math.min(mode,kind === 'thermal' ? 1 : 2)}
    default: return {visible: true, active: true}
  }
}
