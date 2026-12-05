// Playback repeats the same ideal step from a known initial state.
export const demoTime = (time: number) => (0.8 + time)%4
export const stepRise = (t: number, target: number) => target*(-Math.expm1(-t))
