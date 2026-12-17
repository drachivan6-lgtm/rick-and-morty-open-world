import * as T from 'three'
import { printTexture } from './gallery'
import type { Workshop } from './workshop'

export type Point = [number, number, number]
// Physical size of each repeat, in metres. Mix some paint back into the ink
// so the mortar and shingle lines stay secondary to the silhouette pass.
const finishes = {
  chestnut: [3.53, 3.99, '#713b3280'],
  plaster: [3.73, 3.48, '#fffaee4a'],
  redBrick: [2.26, 2.03, '#ad3e4987'],
  cedar: [2.52, 1.77, '#75382b56'],
} as const
type Finish = keyof typeof finishes

export function cladding(shop: Pick<Workshop, 'textured'>) {
  const batches = new Map<Finish, { xyz: number[]; uv: number[] }>()
  // Convex faces, wound outwards with the first edge along the courses.
  // Project world coordinates so adjoining pieces share the same pattern.
  function face(key: Finish, ...vertices: Point[]) {
    let batch = batches.get(key)
    if (!batch) batches.set(key, batch = { xyz: [], uv: [] })
    const [w, h] = finishes[key]
    const points = vertices.map(p => new T.Vector3(...p))
    const across = points[1].clone().sub(points[0]).normalize()
    const rise = points[2].clone().sub(points[0])
    rise.addScaledVector(across, -rise.dot(across)).normalize()
    for (let i = 2; i < points.length; i++) {
      for (const p of [points[0], points[i - 1], points[i]]) {
        batch.xyz.push(p.x, p.y, p.z)
        batch.uv.push(p.dot(across) / w, p.dot(rise) / h)
      }
    }
  }
  function wall(key: Finish, side: 'front' | 'back' | 'west' | 'east', at: number,
                from: number, to: number, low: number, high: number) {
    const point = (u: number, y: number): Point =>
      side === 'front' || side === 'back' ? [u, y, at] : [at, y, u]
    const [a, b] = side === 'back' || side === 'east' ? [to, from] : [from, to]
    face(key, point(a, low), point(b, low), point(b, high), point(a, high))
  }
  function finish() {
    for (const [key, { xyz, uv }] of batches) {
      const geometry = new T.BufferGeometry()
      geometry.setAttribute('position', new T.Float32BufferAttribute(xyz, 3))
      geometry.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
      geometry.computeVertexNormals()
      const map = printTexture(key, 612, 612)
      const c = map.image.getContext('2d')!
      c.fillStyle = finishes[key][2]
      c.fillRect(0, 0, 612, 612)
      map.wrapS = T.MirroredRepeatWrapping
      map.wrapT = T.RepeatWrapping
      const mesh = shop.textured(geometry, map)
      mesh.castShadow = key === 'chestnut'
    }
  }
  return { face, wall, finish }
}
export type Cladding = ReturnType<typeof cladding>
