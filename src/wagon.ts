import * as T from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import type { Workshop } from './workshop'

// Packed for a road trip. Keep the whole car in the same static street batches.
export function wagon({ part }: Workshop, x: number, z: number) {
  const red = '#e84535',
    burgundy = '#922c42',
    cream = '#fff5cf',
    metal = '#c8e0de',
    rubber = '#312a41'
  const pose = new T.Matrix4().makeRotationY(-0.215).setPosition(x, 0, z)
  function piece(
    geometry: T.BufferGeometry,
    u: number,
    y: number,
    v: number,
    color: string,
    pitch = 0,
    roll = 0,
  ) {
    const local = new T.Matrix4().makeRotationFromEuler(new T.Euler(pitch, 0, roll)).setPosition(u, y, v)
    part(geometry, color, pose.clone().multiply(local))
  }
  function panel(
    u: number,
    y: number,
    v: number,
    w: number,
    h: number,
    d: number,
    r: number,
    color: string,
    pitch = 0,
    roll = 0,
  ) {
    piece(r ? new RoundedBoxGeometry(w, h, d, 1, r) : new T.BoxGeometry(w, h, d), u, y, v, color, pitch, roll)
  }
  piece(new T.CircleGeometry(1, 24).rotateX(-Math.PI / 2).scale(1.17, 1, 2.37), 0, 0.005, 0, '#614454')
  panel(0, 0.39, 0, 1.836, 0.245, 4.21, 0.107, burgundy)
  panel(0, 0.691, 0, 1.987, 0.666, 4.217, 0.197, red)
  panel(0, 0.975, -1.315, 1.85, 0.163, 1.381, 0.078, '#fc5d40')
  panel(0, 0.837, 0, 1.998, 0.054, 3.988, 0.021, cream)
  // Pull the windshield back and lean in the side glass at the roof.
  const cabin = new RoundedBoxGeometry(1.814, 0.834, 2.918, 3, 0.149)
  const p = cabin.attributes.position
  for (let i = 0; i < p.count; i++) {
    const t = p.getY(i) / 0.834 + 0.5
    p.setX(i, p.getX(i) * (1 - 0.14 * t))
    p.setZ(i, p.getZ(i) + t * (p.getZ(i) < 0 ? 0.496 : -0.178))
  }
  cabin.computeVertexNormals()
  piece(cabin, 0, 1.317, 0.473, '#38627b')
  const incline = 0.537
  panel(0, 1.353, -0.728, 1.469, 0.584, 0.027, 0.012, '#7cbdd0', incline)
  for (const u of [-0.485, -0.342, 0.585]) {
    panel(u, 1.354, -0.753, u === -0.485 ? 0.138 : 0.045, 0.571, 0.008, 0, '#caf3ee', incline, 0.43)
  }
  panel(0, 1.735, 0.62, 1.731, 0.164, 2.419, 0.08, cream)
  panel(0, 0.636, -2.116, 1.135, 0.338, 0.065, 0.028, rubber)
  for (const y of [0.57, 0.639, 0.708]) panel(0, y, -2.161, 1.021, 0.025, 0.02, 0, metal)
  panel(0, 0.395, -2.11, 2.038, 0.171, 0.194, 0.082, metal)
  panel(0, 0.373, -2.224, 0.543, 0.205, 0.037, 0.017, '#ffbc49')
  for (let i = -2; i <= 2; i++) panel(0.069 * i, 0.377, -2.248, 0.035, 0.092, 0.008, 0, burgundy)
  for (const s of [-1, 1]) {
    for (const v of [-1.338, 1.365]) {
      const wheel = (offset: number, r: number, d: number, color: string) =>
        piece(new T.CylinderGeometry(r, r, d, 24), s * offset, 0.368, v, color, 0, Math.PI / 2)
      piece(
        new T.CircleGeometry(1, 12).rotateX(-Math.PI / 2).scale(0.21, 1, 0.252),
        s * 0.887,
        0.008,
        v,
        '#463044',
      )
      wheel(0.887, 0.373, 0.296, rubber)
      wheel(1.039, 0.245, 0.031, cream)
      wheel(1.059, 0.192, 0.044, red)
      wheel(1.088, 0.115, 0.041, metal)
    }
    for (const [d, r, color] of [
      [2.086, 0.199, burgundy],
      [2.127, 0.163, cream],
      [2.157, 0.112, '#ffe898'],
    ] as const)
      piece(new T.CylinderGeometry(r, r, 0.042, 24), s * 0.736, 0.705, -d, color, Math.PI / 2)
    panel(s * 0.799, 0.511, -2.11, 0.178, 0.076, 0.057, 0.024, '#ffb223')
    panel(s * 0.954, 0.67, 2.005, 0.071, 0.32, 0.137, 0.025, burgundy)
    panel(s * 0.827, 1.362, -0.711, 0.109, 0.851, 0.104, 0.046, red, incline, s * 0.152)
    for (const [center, width] of [
      [-0.092, 0.716],
      [0.78, 0.818],
      [1.516, 0.455],
    ]) {
      panel(s * 0.833, 1.455, center, 0.028, 0.33, width, 0, '#54869b', 0, s * 0.153)
    }
    for (const v of [0.295, 1.156]) panel(s * 0.994, 0.632, v, 0.012, 0.343, 0.023, 0, burgundy)
    for (const v of [0.323, 1.238, 1.78]) {
      panel(s * 0.853, 1.36, v, 0.086, 0.772, 0.104, 0.042, red, v > 1.5 ? -0.21 : 0, s * 0.153)
      if (v < 1.5) panel(s * 1.005, 0.895, v - 0.176, 0.046, 0.054, 0.212, 0.013, metal)
    }
    panel(s * 0.992, 1.062, -0.66, 0.35, 0.064, 0.096, 0.03, rubber)
    panel(s * 1.124, 1.156, -0.665, 0.223, 0.181, 0.151, 0.067, red)
    panel(s * 0.634, 1.868, 0.679, 0.069, 0.113, 2.015, 0.031, rubber)
    panel(0, 1.936, 0.607 + s * 0.611, 1.491, 0.069, 0.091, 0.028, metal)
  }
  panel(0, 2.104, 0.562, 1.274, 0.339, 1.399, 0.13, '#eda846')
  panel(0, 2.106, 0.562, 1.288, 0.046, 1.416, 0.019, burgundy)
  for (const s of [-1, 1]) panel(0.401 * s, 2.11, 0.562, 0.081, 0.357, 1.42, 0.029, '#73444a')
  panel(0, 2.118, -0.172, 0.306, 0.068, 0.07, 0.03, rubber)
}
