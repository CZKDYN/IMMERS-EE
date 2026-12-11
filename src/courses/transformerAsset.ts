/// <reference types="vite/client" />

export type TransformerPose = 'assembled' | 'exploded' | 'cutaway'
export type Vector3Tuple = [number, number, number]
export type TransformerPart = {
  componentId: string
  nodeName: string
  educationalLabel: string
  description: string
  group: string
  groupLabel: string
  variantOf: string | null
  visibleWhenOperating?: boolean
  labelAnchorLocal: Vector3Tuple
  translations: Record<TransformerPose, Vector3Tuple>
}
export type Inspection = 'normal' | 'xray' | 'isolated'

// These IDs identify exterior components in the approved equipment manifests.
const enclosureIds = new Set([
  'housing', 'main_tank', 'tank', 'cover', 'tank_cover', 'side_panels', 'doors',
  'fan_guard', 'guard', 'terminal_cover', 'head', 'bushing', 'nacelle',
  'section_guard', 'front_film', 'glass',
])

export function xrayParts(manifest: TransformerManifest) {
  return manifest.states.assembled.visibleComponentIds.filter(id => enclosureIds.has(id))
}

export type CameraHint = { position: Vector3Tuple; target: Vector3Tuple; verticalSpan: number }
export type TransformerManifest = {
  schemaVersion: number
  modelFile: string
  operation?: { clip: string; visibility: string[]; state: TransformerPose; additionalStates?: TransformerPose[]; description: string }
  obscuredInAssembled?: string[]
  exportStats: { bytes: number }
  components: TransformerPart[]
  states: Record<TransformerPose, {
    preview: string
    glb: { clip: string | null; sampleTimeSeconds: number }
    cameraHint: CameraHint
    visibleComponentIds: string[]
    callouts?: string[]
  }>
}

export const transformerAssetPath = `${import.meta.env.BASE_URL}models/transformer/`
export const equipmentAssetPath = (directory: string) => `${import.meta.env.BASE_URL}models/${directory}/`

export function operationInPose(operation: TransformerManifest['operation'], pose: TransformerPose):
  operation is NonNullable<TransformerManifest['operation']> {
  return !!operation && (operation.state === pose || !!operation.additionalStates?.includes(pose))
}

export async function loadTransformerManifest(signal: AbortSignal, base = transformerAssetPath, file = 'transformer-components.json'): Promise<TransformerManifest> {
  const response = await fetch(base + file, { signal })
  if (!response.ok) throw new Error(`Component metadata returned HTTP ${response.status}`)
  const data = await response.json() as TransformerManifest
  if (data.schemaVersion !== 1 || !data.components?.length || !data.states?.cutaway) {
    throw new Error('Transformer component metadata is invalid')
  }
  return data
}

export async function readTransformerModel(manifest: TransformerManifest, signal: AbortSignal,
  progress: (percent: number) => void, base = transformerAssetPath) {
  const response = await fetch(base + manifest.modelFile, { signal })
  if (!response.ok) throw new Error(`Transformer model returned HTTP ${response.status}`)
  const total = manifest.exportStats.bytes
  const reader = response.body?.getReader()
  if (!reader) return response.arrayBuffer()
  const bytes = new Uint8Array(total)
  let loaded = 0
  for (;;) {
    const { done, value } = await reader.read()
    if (done) break
    bytes.set(value, loaded)
    loaded += value.length
    progress(Math.min(99, Math.round(loaded / total * 100)))
  }
  if (loaded !== total) throw new Error('Incomplete transformer model')
  return bytes.buffer
}

export function componentInPose(manifest: TransformerManifest, id: string, pose: TransformerPose) {
  const part = manifest.components.find(item => item.componentId === id)
  if (!part) return undefined
  const visible = manifest.states[pose].visibleComponentIds
  // In the assembled model the tank encloses the active assembly.
  if (pose === 'assembled' && (manifest.obscuredInAssembled?.includes(part.variantOf ?? id) ?? ['core', 'primary', 'secondary'].includes(part.group))) return undefined
  if (pose === 'cutaway' && /^secondary_winding_[ac]$/.test(id)) return undefined
  if (visible.includes(id)) return id
  if (part.variantOf && visible.includes(part.variantOf)) return part.variantOf
  return manifest.components.find(candidate => candidate.variantOf === id && visible.includes(candidate.componentId))?.componentId
}

export function resolveTransformerSelection(manifest: TransformerManifest, id: string, current: TransformerPose) {
  for (const pose of [current, 'cutaway', 'exploded', 'assembled'] as const) {
    const component = componentInPose(manifest, id, pose)
    if (component) return { pose, component }
  }
  return { pose: current, component: defaultTransformerPart(current) }
}

export function defaultTransformerPart(pose: TransformerPose) {
  return pose === 'assembled' ? 'main_tank' : 'magnetic_core'
}

const calloutParts: Record<TransformerPose, string[]> = {
  assembled: ['oil_conservator', 'hv_bushing_b', 'lv_bushing_c', 'radiator_bank_right', 'oil_temperature_indicator', 'main_tank', 'supporting_frame'],
  exploded: ['oil_conservator', 'hv_bushing_b', 'tank_cover', 'magnetic_core', 'primary_winding_a', 'secondary_winding_c', 'main_tank', 'radiator_bank_right'],
  cutaway: ['oil_conservator', 'lv_bushing_b', 'section_tank_cover', 'magnetic_core', 'section_primary_winding_b', 'section_secondary_winding_b', 'section_main_tank'],
}

export function transformerCalloutIds(pose: TransformerPose, selected: string, compact: boolean, custom?: string[]) {
  return [...new Set([selected, ...(custom ?? calloutParts[pose])])].slice(0, compact ? 4 : 8)
}
