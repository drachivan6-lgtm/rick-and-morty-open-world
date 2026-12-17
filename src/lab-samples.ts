import * as T from 'three'
import { type Kit, pipe } from './lab-kit'

const brass = '#b88655', deep = '#273748', pale = '#b4e1dd'
const half = Math.PI / 2

// Swirl the tubing around the upright neck. Keep the return line and
// support on opposite sides so the negative space survives from the aisle.
export function still(k: Kit, x: number, y: number, z: number, tint: string) {
  k.drum(x, y + 0.012, z, 0.133, 0.023, deep)
  k.oval(x, y + 0.113, z, 0.116, 0.107, 0.116, tint)
  k.drum(x, y + 0.318, z, 0.036, 0.228, pale, 0.027, 12)
  k.drum(x, y + 0.444, z, 0.047, 0.032, brass, 0.053, 10)
  const spiral = []
  for (let i = 0; i < 32; i++) {
    const t = i / 31, a = 6.5 * Math.PI * t
    spiral.push([x + 0.075 * Math.cos(a), y + 0.187 + t * 0.221, z + 0.079 * Math.sin(a)])
  }
  spiral.push([x, y + 0.417, z])
  pipe(k, spiral, 0.013, '#e3b582')
  for (const h of [0.049, 0.14])
    k.part(new T.TorusGeometry(0.115, 0.009, 5, 20), brass, x, y + h, z, 0, 0, half)
  k.drum(x - 0.127, y + 0.2, z, 0.009, 0.38, deep, 0.009, 8)
  k.box(x - 0.081, y + 0.362, z, 0.118, 0.022, 0.022, brass)
  k.oval(x - 0.055, y + 0.168, z + 0.086, 0.015, 0.031, 0.009, '+#e8ffff', -0.59)
}

export function preserve(k: Kit, x: number, y: number, z: number, kind: number, warm: boolean) {
  const liquid = warm ? '#ba8855' : '#479195'
  const color = warm ? '#eec477' : '#9ad9cb'
  const r = 0.138
  // Only the back half is opaque. The curved lip, highlights and base
  // enclose the specimen without stacking extra layers of transparency.
  k.part(new T.CylinderGeometry(r, r, 0.336, 22, 1, true, half, Math.PI), liquid, x, y + 0.199, z)
  k.part(new T.CylinderGeometry(r, r, 0.334, 22, 1, true, half, Math.PI).scale(-1, 1, 1),
    liquid, x, y + 0.199, z)
  k.drum(x, y + 0.025, z, 0.127, 0.05, color, 0.139)
  k.drum(x, y + 0.374, z, 0.14, 0.057, color, 0.099)
  k.drum(x, y + 0.411, z, 0.11, 0.022, pale)
  k.drum(x, y + 0.452, z, 0.091, 0.065, '#c6925c', 0.106, 14)
  for (let i = -2; i < 3; i++)
    k.oval(x + 0.093 * Math.sin(i), y + 0.453 + 0.014 * Math.sin(i * 3.5), z + 0.099 * Math.cos(i),
      0.007, 0.006, 0.006, '#704438')
  for (const h of [0.047, 0.347])
    k.part(new T.TorusGeometry(r, 0.007, 6, 24), pale, x, y + h, z, 0, 0, half)
  for (const s of [-1, 1])
    k.box(x + s * 0.131, y + 0.196, z + 0.045, 0.009, 0.299, 0.012, color)
  k.box(x - 0.106, y + 0.258, z + 0.093, 0.012, 0.127, 0.008, '+#e7fff4', -0.68)
  if (kind === 0) {
    // Spiral fossil and its last two feelers.
    const path = []
    for (let i = 0; i < 30; i++) {
      const a = i * 0.378, d = 0.01 + 0.0026 * i
      path.push([x + d * Math.sin(a), y + 0.166 + d * Math.cos(a), z + 0.036])
    }
    pipe(k, path, 0.021, '#edb173')
    for (const s of [-1, 1]) pipe(k, [[x - 0.082, y + 0.18, z], [x - 0.073, y + 0.256, z],
      [x - 0.052 + 0.034 * s, y + 0.31, z]], 0.009, '#cf7854')
  } else if (kind === 1) {
    for (let i = -2; i <= 2; i++) {
      const u = x + 0.044 * i, h = y + 0.306 - 0.04 * Math.abs(i)
      pipe(k, [[x, y + 0.042, z], [u, h - 0.07, z - i * 0.015], [u, h, z]], 0.012, '#d87a68')
      k.oval(u, h, z, 0.019, 0.026, 0.019, '#ffc688')
    }
  } else {
    pipe(k, [[x, y + 0.081, z], [x + 0.074, y + 0.126, z], [x - 0.056, y + 0.196, z],
      [x + 0.021, y + 0.253, z]], 0.037, '#a7c963')
    k.oval(x + 0.02, y + 0.264, z, 0.069, 0.059, 0.065, '#b7d783')
    for (const s of [-1, 1]) k.oval(x + 0.019 + 0.029 * s, y + 0.272, z + 0.059, 0.009, 0.017, 0.012, deep)
  }
}
