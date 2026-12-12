export const singleField = (phase: number) => Math.cos(phase)
export const dcTorque = (current: number, angle: number) => current * Math.abs(Math.sin(angle))
export const synchronousTorque = (lag: number) => Math.sin(lag * (Math.PI / 180))
export const phaseEmf = (speed: number, offset: number) => (degrees: number) => speed * Math.sin((degrees - offset) * (Math.PI / 180))
export const hydroOutput = (flow: number) => 0.7 * flow
