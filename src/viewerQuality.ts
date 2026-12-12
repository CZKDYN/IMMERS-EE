export type ViewerQuality = 'auto' | 'low' | 'medium' | 'high'

const profiles = {
  low: { density: 1, movingDensity: .85, shadowSize: 256, shadowInterval: 600 },
  medium: { density: 1.35, movingDensity: 1, shadowSize: 512, shadowInterval: 460 },
  high: { density: 1.8, movingDensity: 1.35, shadowSize: 512, shadowInterval: 230 },
}

export function createViewerQuality(canvasSize: number) {
  const memory = (navigator as Navigator & { deviceMemory?: number }).deviceMemory
  const constrained = (memory !== undefined && memory <= 4) || navigator.hardwareConcurrency <= 4
  const compact = matchMedia('(pointer: coarse)').matches || canvasSize < 600
  let automatic: Exclude<ViewerQuality, 'auto'> = constrained || compact ? 'low' : 'medium'
  const ceiling = constrained ? 'low' : compact ? 'medium' : 'high'
  let requested: ViewerQuality = 'auto'
  let samples = 0
  let renderTime = 0
  let settled = false

  return {
    set(value: ViewerQuality) {
      const next = Object.hasOwn(profiles, value) ? value : 'auto'
      if (next === requested) return false
      requested = next
      return true
    },
    profile() { return profiles[requested === 'auto' ? automatic : requested] },
    record(milliseconds: number) {
      if (requested !== 'auto' || settled) return false
      // Measure renderer submission work after the first model frame, which can compile shaders.
      if (samples++ > 0) renderTime += milliseconds
      if (samples < 13) return false
      settled = true
      const average = renderTime / 12
      const next = average > 16 ? 'low' : average < 8 ? ceiling : automatic
      if (next === automatic) return false
      automatic = next
      return true
    },
  }
}
