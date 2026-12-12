export function installViewerTap(canvas: HTMLCanvasElement, pick: (event: PointerEvent) => void, reset: () => void) {
  let press: { id: number; x: number; y: number } | undefined
  let lastTap: { time: number; x: number; y: number } | undefined
  const cancel = () => { press = undefined; lastTap = undefined }
  const down = (event: PointerEvent) => {
    if (!event.isPrimary || event.button !== 0 || (event.pointerType === 'touch' && canvas.dataset.pageScroll)) {
      cancel()
      return
    }
    press = { id: event.pointerId, x: event.clientX, y: event.clientY }
  }
  const move = (event: PointerEvent) => {
    if (press?.id === event.pointerId && Math.hypot(event.clientX - press.x, event.clientY - press.y) > 8) cancel()
  }
  const up = (event: PointerEvent) => {
    move(event)
    if (press?.id !== event.pointerId) return
    press = undefined
    if (event.pointerType === 'touch') {
      const now = event.timeStamp
      const x = event.clientX
      const y = event.clientY
      if (lastTap && now >= lastTap.time && now - lastTap.time < 350 && Math.hypot(x - lastTap.x, y - lastTap.y) < 28) {
        lastTap = undefined
        reset()
        return
      }
      lastTap = { time: now, x, y }
    }
    pick(event)
  }
  canvas.addEventListener('pointerdown', down)
  canvas.addEventListener('pointerup', up)
  canvas.addEventListener('pointermove', move)
  canvas.addEventListener('pointercancel', cancel)
  return () => {
    canvas.removeEventListener('pointerdown', down)
    canvas.removeEventListener('pointerup', up)
    canvas.removeEventListener('pointermove', move)
    canvas.removeEventListener('pointercancel', cancel)
  }
}

export function setViewerPageScroll(canvas: HTMLCanvasElement, controls: { enableRotate: boolean; enablePan: boolean; enableZoom: boolean }, scroll: boolean) {
  // OrbitControls sets an inline touch-action. Restore it when model gestures are enabled.
  canvas.style.touchAction = scroll ? 'pan-y pinch-zoom' : 'none'
  canvas.dataset.pageScroll = scroll ? 'true' : ''
  controls.enableRotate = controls.enablePan = controls.enableZoom = !scroll
}
