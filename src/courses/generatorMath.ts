const radiansPerDegree = Math.PI / 180
const resistance = 2

export function generatorCurves(speed: number, closed: boolean) {
  const voltage = (degrees: number) => speed * Math.sin(degrees * radiansPerDegree)
  const power = (degrees: number) => closed ? voltage(degrees) ** 2 / resistance : 0
  return { voltage, power }
}

export function generatorPoint(initial: number, speed: number, time: number) {
  const angle = initial + speed * time / radiansPerDegree
  const degrees = (360 + angle % 360) % 360
  return { degrees, theta: angle * radiansPerDegree, linkage: Math.cos(angle * radiansPerDegree) }
}
