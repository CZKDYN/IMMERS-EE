import { Vector3, type Camera, type Object3D } from 'three'
import { transformerCalloutIds, type TransformerManifest, type TransformerPose } from './transformerAsset'
import type { InstrumentScreenMount } from './instrumentScreen'
import type { Rectangle } from './viewerFraming'

type Point = { x: number; y: number }
type LabelMode = 'all' | 'selected' | 'off'
const clamp = (value: number, min: number, max: number) => Math.max(min, Math.min(max, value))

function overlap(a: Rectangle, b: Rectangle, gap = 0) {
  return Math.max(0, Math.min(a.right + gap, b.right) - Math.max(a.left - gap, b.left))
    * Math.max(0, Math.min(a.bottom + gap, b.bottom) - Math.max(a.top - gap, b.top))
}

function locateLabel(anchor: Point, viewport: Rectangle, model: Rectangle, screen: Rectangle | undefined,
  occupied: readonly Rectangle[], width: number, height: number, maxLength: number) {
  const gap = 10
  const { x, y } = anchor
  const shift = height + 7
  const sides = [
    [model.left - width - gap, y - height / 2, 0, shift],
    [model.right + gap, y - height / 2, 0, shift],
    [x - width / 2, model.top - height - gap, width / 2, 0],
    [x - width / 2, model.bottom + gap, width / 2, 0],
    [x - width - 18, y - height / 2, 0, shift],
    [x + 18, y - height / 2, 0, shift],
    [x - width / 2, y - height - 18, width / 2, 0],
    [x - width / 2, y + 18, width / 2, 0],
  ]
  let best: { rect: Rectangle; end: Point; length: number; cost: number } | undefined
  for (const [left, top, dx, dy] of sides) {
    for (const slot of [0, -1, 1, -2, 2, -3, 3]) {
      const l = clamp(left + dx * slot, viewport.left, viewport.right - width)
      const t = clamp(top + dy * slot, viewport.top, viewport.bottom - height)
      const rect = { left: l, top: t, right: l + width, bottom: t + height }
      if (screen && overlap(rect, screen, 5) || occupied.some(other => overlap(rect, other, 5))) continue
      const end = { x: clamp(x, rect.left, rect.right), y: clamp(y, rect.top, rect.bottom) }
      const length = Math.hypot(end.x - x, end.y - y)
      if (length < 10 || length > maxLength) continue
      // Prefer the perimeter while avoiding leaders that cross much of the model.
      const cost = length + Math.max(0, length - 72) * .6 + overlap(rect, model) / (width * height) * 92
      if (!best || cost < best.cost) best = { rect, end, length, cost }
    }
  }
  return best
}

export function createTransformerCallouts(layer: HTMLElement, manifest: TransformerManifest,
  nodes: Map<string, Object3D>, select: (id: string) => void,
  footprint: (camera: Camera, width: number, height: number) => Rectangle | undefined,
  screen?: InstrumentScreenMount) {
  const screenNode = screen && nodes.get(screen.part)
  const labels = new Map(manifest.components.map(part => {
    const leader = document.createElement('span')
    leader.className = 'transformer-leader'
    const button = document.createElement('button')
    button.type = 'button'
    button.className = 'transformer-callout'
    button.textContent = part.educationalLabel
    button.dataset.componentId = part.componentId
    button.addEventListener('click', () => select(part.componentId))
    leader.hidden = button.hidden = true
    layer.append(leader, button)
    return [part.componentId, { leader, button, node: nodes.get(part.componentId), anchor: part.labelAnchorLocal }]
  }))
  const projected = new Vector3()
  const view = new Vector3()

  function displayBounds(camera: Camera, width: number, height: number) {
    if (!screen || !screenNode?.visible) return
    const along = projected.set(0, 0, 1).transformDirection(screenNode.matrixWorld)
    if (camera.getWorldDirection(view).dot(along) >= 0) return
    const [cx, cy, cz] = screen.offset
    const [w, h] = screen.size
    let left = Infinity, top = Infinity, right = -Infinity, bottom = -Infinity
    for (const dx of [-w / 2, w / 2]) {
      for (const dy of [-h / 2, h / 2]) {
        screenNode.localToWorld(projected.set(cx + dx, cy + dy, cz)).project(camera)
        const x = (projected.x + 1) * width / 2
        const y = (1 - projected.y) * height / 2
        left = Math.min(left, x)
        top = Math.min(top, y)
        right = Math.max(right, x)
        bottom = Math.max(bottom, y)
      }
    }
    return { left, top, right, bottom }
  }

  function draw(camera: Camera, pose: TransformerPose, selected: string, mode: LabelMode) {
    layer.hidden = mode === 'off'
    if (mode === 'off') return
    const width = layer.clientWidth
    const height = layer.clientHeight
    if (!width || !height) return
    const compact = width < 580
    const inset = compact ? 7 : 12
    const labelWidth = Math.round(Math.min(compact ? 118 : 151, width * (compact ? 0.34 : 0.22)))
    const labelHeight = compact ? 42 : 38
    const model = footprint(camera, width, height)
    if (!model) return
    const viewport = { left: inset, top: inset, right: width - inset, bottom: height - inset }
    const display = displayBounds(camera, width, height)
    const occupied: Rectangle[] = []
    const positioned = new Set<string>()

    const ids = mode === 'selected' ? [selected] : transformerCalloutIds(pose, selected, compact, manifest.states[pose].callouts)
    for (const id of ids) {
      const label = labels.get(id)
      if (!label?.node?.visible) continue
      label.node.localToWorld(projected.fromArray(label.anchor)).project(camera)
      const onScreen = Math.max(Math.abs(projected.x), Math.abs(projected.y), Math.abs(projected.z)) <= 1
      if (!onScreen) continue
      const x = (projected.x + 1) * width / 2
      const y = (1 - projected.y) * height / 2
      const placement = locateLabel({ x, y }, viewport, model, display, occupied, labelWidth, labelHeight, id === selected ? 190 : 152)
      if (!placement) continue
      const { rect, end, length } = placement
      // Translate both elements from a fixed origin as the camera moves.
      Object.assign(label.button.style, { transform: `translate(${rect.left}px, ${rect.top}px)`,
        width: `${labelWidth}px`, height: `${labelHeight}px` })
      Object.assign(label.leader.style, { width: `${length}px`,
        transform: `translate(${x}px, ${y}px) rotate(${Math.atan2(end.y - y, end.x - x)}rad)` })
      label.button.setAttribute('aria-pressed', String(id === selected))
      label.leader.dataset.selected = String(id === selected)
      label.leader.hidden = label.button.hidden = false
      occupied.push(rect)
      positioned.add(id)
    }
    for (const [id, label] of labels) {
      if (!positioned.has(id)) label.leader.hidden = label.button.hidden = true
    }
  }

  return { draw, dispose: () => layer.replaceChildren() }
}
