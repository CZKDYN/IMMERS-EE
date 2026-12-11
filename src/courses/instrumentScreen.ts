import * as THREE from 'three'
import { surfaceTexture } from '../modelDetails'
import type { Vector3Tuple } from './transformerAsset'

export type InstrumentScreenMount = {
  part: string
  size: [number, number]
  offset: Vector3Tuple
  color: string
  selectorPart?: string
}

export type InstrumentScreenReading = {
  caption: string
  value: string
  trace?: readonly number[]
  cursor?: { fraction: number; normalizedValue: number }
  selectorAngle?: number
}

export function mountInstrumentScreen(parent: THREE.Object3D, mount: InstrumentScreenMount) {
  const [width, height] = mount.size
  const pixels = 512
  const rows = Math.round(pixels * height / width)
  let context: CanvasRenderingContext2D | undefined
  const texture = surfaceTexture(pixels, rows, ctx => { context = ctx })
  const panel = new THREE.Mesh(new THREE.PlaneGeometry(width, height),
    new THREE.MeshBasicMaterial({ map: texture, toneMapped: false }))
  panel.position.set(...mount.offset)
  panel.visible = false
  parent.add(panel)
  let last: InstrumentScreenReading | undefined

  return (reading: InstrumentScreenReading) => {
    if (!context || reading === last) return false
    const ctx = context
    last = reading
    ctx.fillStyle = '#0e1c22'
    ctx.fillRect(0, 0, pixels, rows)
    ctx.fillStyle = '#a4bec6'
    ctx.textBaseline = 'middle'
    ctx.font = `600 ${Math.max(16, rows * .14)}px sans-serif`
    ctx.fillText(reading.caption, 26, rows * .23, pixels - 52)
    ctx.fillStyle = mount.color
    if (reading.trace) {
      const top = rows * .38, bottom = rows * .86, left = 26, right = pixels - 26
      ctx.strokeStyle = '#38545e'
      ctx.lineWidth = 1
      ctx.beginPath()
      for (let x = left; x <= right; x += (right - left) / 8) {
        ctx.moveTo(x, top)
        ctx.lineTo(x, bottom)
      }
      for (let i = 0; i <= 4; i++) {
        const y = top + (bottom - top) * i / 4
        ctx.moveTo(left, y)
        ctx.lineTo(right, y)
      }
      ctx.stroke()
      ctx.strokeStyle = mount.color
      ctx.lineWidth = 3
      ctx.beginPath()
      reading.trace.forEach((v, i, trace) => {
        const x = left + i * (right - left) / (trace.length - 1)
        const y = top + (1 - v) * (bottom - top) / 2
        if (i === 0) ctx.moveTo(x, y)
        else ctx.lineTo(x, y)
      })
      ctx.stroke()
      if (reading.cursor) {
        const x = left + THREE.MathUtils.clamp(reading.cursor.fraction, 0, 1) * (right - left)
        const y = top + (1 - THREE.MathUtils.clamp(reading.cursor.normalizedValue, -1, 1)) * (bottom - top) / 2
        ctx.strokeStyle = '#e9b86c'
        ctx.lineWidth = 2
        ctx.beginPath()
        ctx.moveTo(x, top)
        ctx.lineTo(x, bottom)
        ctx.stroke()
        ctx.fillStyle = '#fff0cb'
        ctx.beginPath()
        ctx.arc(x, y, 4, 0, 2 * Math.PI)
        ctx.fill()
      }
      ctx.fillText(reading.value, left, rows * .94, right - left)
    } else {
      ctx.font = `600 ${Math.min(rows * .57, 112)}px monospace`
      ctx.fillText(reading.value, 24, rows * .66, pixels - 48)
    }
    texture.needsUpdate = true
    panel.visible = true
    return true
  }
}
