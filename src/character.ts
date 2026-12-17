import * as T from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { ink, ramp } from './toon'
import { texture } from './workshop'

export type Point = [number, number, number]
export type Section = [x: number, y: number, z: number, width: number, depth?: number]
const { sin, cos, PI, sqrt } = Math
export const black = '#221624'

// Sections are elliptical rings perpendicular to the limb or lock of hair.
// Keep the first axis along local X so a bend never twists the cross section.
export function rings(count: number, sides: number, point: (row: number, angle: number) => Point, capped = true) {
  const vertices = [], indices = []
  for (let i = 0; i < count; i++) {
    for (let j = 0; j < sides; j++) {
      vertices.push(...point(i, 2 * PI * j / sides))
      if (i === 0) continue
      const a = (i - 1) * sides + j, b = (i - 1) * sides + (j + 1) % sides
      indices.push(a, b, b + sides, a, b + sides, a + sides)
    }
  }
  if (capped) {
    const end = (count - 1) * sides
    for (let j = 1; j < sides - 1; j++) indices.push(0, j + 1, j, end, end + j, end + j + 1)
  }
  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.Float32BufferAttribute(vertices, 3))
  g.setIndex(indices)
  g.computeVertexNormals()
  return g
}

export function sweep(rows: Section[], sides = 24) {
  const path = rows.map(([x, y, z]) => new T.Vector3(x, y, z))
  const frames = path.map((p, i) => {
    const tangent = new T.Vector3().subVectors(path[i + 1] ?? p, path[i - 1] ?? p).normalize()
    const depth = new T.Vector3(1, 0, 0).cross(tangent).normalize()
    return [tangent.cross(depth), depth]
  })
  return rings(rows.length, sides, (i, a) => {
    const [, , , w, d = w] = rows[i]
    return path[i].clone().addScaledVector(frames[i][0], w * sin(a))
      .addScaledVector(frames[i][1], d * cos(a)).toArray()
  })
}

// Batch by rigid part and paint, leaving only the moving joints separate.
export class Part extends T.Group {
  private pieces = new Map<string, T.BufferGeometry[]>()

  paint(g: T.BufferGeometry, color: string) {
    g.deleteAttribute('uv')
    if (!g.index) g.setIndex(Array.from({ length: g.attributes.position.count }, (_, i) => i))
    if (!this.pieces.has(color)) this.pieces.set(color, [])
    this.pieces.get(color)!.push(g)
  }

  oval(p: Point, size: Point, color: string) {
    this.paint(new T.SphereGeometry(1, 24, 16).scale(...size).translate(...p), color)
  }

  line(points: Point[], radius = 0.17, color = black) {
    const curve = new T.CatmullRomCurve3(points.map((p) => new T.Vector3(...p)))
    this.paint(new T.TubeGeometry(curve, Math.max(12, points.length * 2), radius, 6), color)
  }

  finish() {
    for (const [color, pieces] of this.pieces) {
      const detail = color === black
      const paint = detail ? new T.MeshBasicMaterial({ color }) : new T.MeshToonMaterial({
        color: new T.Color(color).multiplyScalar(0.52),
        emissive: new T.Color(color).multiplyScalar(0.43),
        gradientMap: ramp,
      })
      const mesh = new T.Mesh(mergeGeometries(pieces), paint)
      mesh.receiveShadow = true
      if (!detail) mesh.add(new T.Mesh(mesh.geometry, ink))
      this.add(mesh)
    }
    this.pieces.clear()
  }
}

export function addEyes(head: Part, name: string, skin: string, lashes = false) {
  const eyes = []
  for (const s of [-1, 1]) {
    const eye = new T.Group()
    eye.position.set(5.78 * s, 5, 10.48)
    eye.scale.set(4.56, 4.65, 3.26)
    head.add(eye)
    const sclera = new T.Mesh(new T.SphereGeometry(1, 40, 28), new T.MeshBasicMaterial({ color: '#fffefa' }))
    sclera.add(new T.Mesh(sclera.geometry, ink))
    eye.add(sclera)
    const rim = new Part()
    // Trace the eye against the cheek as well as around its outer silhouette.
    rim.line(Array.from({ length: 49 }, (_, i) => {
      const a = PI * i / 24
      let lo = 0, hi = PI
      for (let k = 0; k < 14; k++) {
        const t = (lo + hi) / 2
        const x = 5.78 * s + 4.56 * sin(t) * cos(a), y = 5 + 4.65 * sin(t) * sin(a)
        const z = 10.48 + 3.26 * cos(t)
        if ((x / 12.7) ** 2 + (z / (12.74 - 0.045 * y)) ** 2 > 1) lo = t
        else hi = t
      }
      return [sin(lo) * cos(a), sin(lo) * sin(a), cos(lo) + 0.044]
    }), 0.046)
    const pupil = new T.Mesh(new T.SphereGeometry(0.113, 12, 8), new T.MeshBasicMaterial({ color: black }))
    eye.add(pupil)
    rim.finish()
    eye.add(rim)
    const lid = new Part()
    lid.name = name + (s > 0 ? ' left lid' : ' right lid')
    lid.paint(new T.SphereGeometry(1.015, 40, 14, 0, 2 * PI, 0, PI / 2), skin)
    lid.line(Array.from({ length: 25 }, (_, j) => [1.02 * cos(j * PI / 24), 0, 1.02 * sin(j * PI / 24)]), 0.039)
    if (lashes) {
      for (const x of [-0.62, -0.15, 0.34, 0.76, 0.94]) {
        const z = sqrt(1 - x * x)
        lid.line([[s * x, 0, z], [s * x * 1.07, 0.14, z + 0.095], [s * x * 1.14, 0.35, z + 0.12]], 0.034)
      }
    }
    lid.finish()
    eye.add(lid)
    const closed = new Part()
    closed.line(Array.from({ length: 11 }, (_, i) => {
      const t = (i - 5) / 5
      const x = s * (5.8 + 4.1 * t)
      return [x, 4.6 + 0.6 * t * t, 12.57 * sqrt(1 - (x / 12.78) ** 2) + 0.12]
    }), 0.2)
    closed.finish()
    head.add(closed)
    eyes.push({ eye, lid, pupil, closed })
  }
  return eyes
}

export function contactShadow() {
  return texture(128, 128, (c) => {
    const fade = c.createRadialGradient(64, 64, 0, 64, 64, 64)
    fade.addColorStop(0, '#302034c0')
    fade.addColorStop(0.52, '#30203470')
    fade.addColorStop(1, '#30203400')
    c.fillStyle = fade
    c.fillRect(0, 0, 128, 128)
  })
}
