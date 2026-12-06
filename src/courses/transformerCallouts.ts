import { Vector3, type Camera, type Object3D } from 'three'
import { transformerCalloutIds, type TransformerManifest, type TransformerPose } from './transformerAsset'
import type { InstrumentScreenMount } from './instrumentScreen'

export function createTransformerCallouts(layer: HTMLElement, manifest: TransformerManifest,
  nodes: Map<string, Object3D>, select: (id: string) => void, screen?: InstrumentScreenMount) {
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

  function draw(camera: Camera, pose: TransformerPose, selected: string, enabled: boolean) {
    layer.hidden = !enabled
    if (!enabled) return
    const width = layer.clientWidth
    const height = layer.clientHeight
    if (!width || !height) return
    const compact = width < 580
    const inset = compact ? 7 : 12
    const labelWidth = Math.round(Math.min(compact ? 115 : 154, width * (compact ? 0.30 : 0.24)))
    const labelHeight = compact ? 36 : 38
    const pitch = labelHeight + 7
    const display = displayBounds(camera, width, height)
    const left: { id: string; x: number; y: number }[] = []
    const right: typeof left = []
    const positioned = new Set<string>()

    for (const id of transformerCalloutIds(pose, selected, compact, manifest.states[pose].callouts)) {
      const label = labels.get(id)
      if (!label?.node?.visible) continue
      label.node.localToWorld(projected.fromArray(label.anchor)).project(camera)
      if (Math.max(Math.abs(projected.x), Math.abs(projected.y), Math.abs(projected.z)) > 1) continue
      const x = (projected.x + 1) * width / 2
      const y = (1 - projected.y) * height / 2
      const lane = x < width * 0.47 ? left : right
      lane.push({ id, x, y })
    }

    function layout(points: typeof left, alignLeft: boolean) {
      const capacity = Math.max(1, Math.floor((height - 2 * inset + 7) / pitch))
      const active = points.slice(0, capacity).sort((a, b) => a.y - b.y)
      const leftEdge = alignLeft ? inset : width - inset - labelWidth
      const lineEnd = alignLeft ? leftEdge + labelWidth : leftEdge
      function place(point: typeof left[number], top: number) {
        const label = labels.get(point.id)!
        Object.assign(label.button.style, { left: `${leftEdge}px`, top: `${top}px`,
          width: `${labelWidth}px`, height: `${labelHeight}px` })
        const dx = lineEnd - point.x
        const dy = top + labelHeight / 2 - point.y
        Object.assign(label.leader.style, { left: `${point.x}px`, top: `${point.y}px`,
          width: `${Math.hypot(dx, dy)}px`, transform: `rotate(${Math.atan2(dy, dx)}rad)` })
        label.button.setAttribute('aria-pressed', String(point.id === selected))
        label.leader.dataset.selected = String(point.id === selected)
        label.leader.hidden = label.button.hidden = false
        positioned.add(point.id)
      }
      if (display && leftEdge <= display.right && leftEdge + labelWidth >= display.left) {
        const slots: number[] = []
        for (let top = Math.min(display.top - pitch, height - inset - labelHeight); top >= inset; top -= pitch) slots.push(top)
        for (let top = Math.max(inset, display.bottom + 7); top <= height - inset - labelHeight; top += pitch) slots.push(top)
        for (const point of points) {
          if (!slots.length) break
          const ideal = point.y - labelHeight / 2
          let nearest = 0
          for (const [index, slot] of slots.entries()) {
            if (Math.abs(slot - ideal) < Math.abs(slots[nearest] - ideal)) nearest = index
          }
          place(point, slots.splice(nearest, 1)[0])
        }
        return
      }
      let previousTop = inset - pitch
      for (const [i, point] of active.entries()) {
        const lastSlot = height - inset - labelHeight - (active.length - 1 - i) * pitch
        const top = Math.max(previousTop + pitch, Math.min(lastSlot, point.y - labelHeight / 2))
        previousTop = top
        place(point, top)
      }
    }
    layout(left, true)
    layout(right, false)
    for (const [id, label] of labels) {
      if (!positioned.has(id)) label.leader.hidden = label.button.hidden = true
    }
  }

  return { draw, dispose: () => layer.replaceChildren() }
}
