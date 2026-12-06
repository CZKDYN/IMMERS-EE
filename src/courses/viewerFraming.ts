import { Box3, Matrix4, Mesh, Vector3, type Camera, type Object3D } from 'three'

export type Rectangle = { left: number; top: number; right: number; bottom: number }

export function projectedEquipment(nodes: ReadonlyMap<string, Object3D>, overlays: ReadonlySet<string>) {
  const local = new Matrix4()
  const bounds = new Box3()
  const pieces = [...nodes].flatMap(([id, node]) => {
    if (overlays.has(id)) return []
    const extents = new Box3()
    node.traverse(child => {
      if (!(child instanceof Mesh)) return
      if (!child.geometry.boundingBox) child.geometry.computeBoundingBox()
      if (child.geometry.boundingBox) {
        local.identity()
        for (let current: Object3D | null = child; current && current !== node; current = current.parent) {
          local.premultiply(current.matrix)
        }
        extents.union(bounds.copy(child.geometry.boundingBox).applyMatrix4(local))
      }
    })
    if (extents.isEmpty()) return []
    const corners = [extents.min.x, extents.max.x].flatMap(x =>
      [extents.min.y, extents.max.y].flatMap(y => [extents.min.z, extents.max.z].map(z => new Vector3(x, y, z))))
    return [{ node, corners }]
  })
  const point = new Vector3()
  return (camera: Camera, width: number, height: number): Rectangle | undefined => {
    let left = Infinity, top = Infinity, right = -Infinity, bottom = -Infinity
    for (const { node, corners } of pieces) {
      if (!node.visible) continue
      for (const corner of corners) {
        point.copy(corner).applyMatrix4(node.matrixWorld).project(camera)
        const x = (point.x + 1) * width / 2
        const y = (1 - point.y) * height / 2
        left = Math.min(left, x)
        top = Math.min(top, y)
        right = Math.max(right, x)
        bottom = Math.max(bottom, y)
      }
    }
    if (Number.isFinite(left)) return { left, top, right, bottom }
  }
}
