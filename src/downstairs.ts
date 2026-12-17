import * as T from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { bedroom, bedroomDoor, passage, stairReturn, study, studyDoor, peach, corridor } from './house-plan'
import { painting, printTexture } from './gallery'
import { manCave } from './man-cave'
import { rickRoomDetails } from './rick-room'
import { rug } from './textiles'
import type { Workshop } from './workshop'

const trim = '#fff0d6',
  oak = '#82513e',
  dark = '#463638',
  brass = '#daab57'

function hall(shop: Workshop) {
  const { box, cylinder, oval } = shop
  painting(shop, 16.88, 1.53, -8.485, 0.82, 0.61, 0, 'gallop', 'walnut')
  // Two jambs frame the short passage below the upper five steps.
  const { z, width, height } = passage
  for (const x of [17.45, 19.02]) {
    for (const side of [-1, 1]) box(x, height / 2, z + side * (width / 2 + 0.012), 0.218, height, 0.084, trim)
    box(x, height, z, 0.224, 0.1, width + 0.11, trim)
  }
  box(18.22, height / 2, stairReturn + 0.048, 1.44, height, 0.108, corridor)
  box(18.22, 0.068, stairReturn - 0.012, 1.44, 0.136, 0.026, trim)
  box(17.42, 1.08, -8.555, 0.16, 2.16, 0.1, peach)
  box(17.42, 2.218, z, 0.16, 0.116, 1.28, peach)
  const frame = (x: number, at: number, w: number, color: string) => {
    for (const s of [-1, 1]) box(x + s * (w / 2 + 0.014), 1.08, at, 0.079, 2.16, 0.224, color)
    box(x, 2.174, at, w + 0.106, 0.089, 0.224, color)
  }
  frame(bedroom.x, bedroom.z, bedroom.width, dark)
  box(bedroom.x, 0.017, bedroom.z, bedroom.width, 0.028, 0.2, oak)
  shop.moving(bedroomDoor, () => {
    const [dx, dy, dz, dw, dh, dd] = bedroomDoor
    box(dx, dy, dz, dw, dh, dd, oak)
    for (const s of [-1, 1]) {
      box(dx + s * 0.039, 1.01, dz + 0.414, 0.019, 0.167, 0.092, dark)
      oval(dx + s * 0.083, 1.024, dz + 0.414, 0.047, 0.06, 0.061, brass)
    }
  })
  const { x, z: at, width: w } = study
  frame(x, at, w, trim)
  box(x, 0.017, at, w, 0.028, 0.2, oak)
  shop.moving(studyDoor, () => {
    const [dx, dy, dz, dw, dh, dd] = studyDoor
    box(dx, dy, dz, dw, dh, dd, '#a6764e')
    for (const s of [-1, 1]) {
      box(dx + s * 0.04, 1.018, dz - 0.404, 0.019, 0.182, 0.096, oak)
      oval(dx + s * 0.092, 1.025, dz - 0.404, 0.05, 0.063, 0.061, brass)
    }
  })
  // Carry the foyer runner and painted woodwork through the bedroom hall.
  rug(shop, 22.46, -7.36, 5.84, 1.06, true)
  const panels = (from: number, to: number, wall: number, sign: number) => {
    const span = to - from, center = (from + to) / 2
    box(center, 0.49, wall + sign * 0.009, span, 0.72, 0.018, '#a7bba5', 0, 0, false)
    box(center, 0.85, wall + sign * 0.026, span, 0.064, 0.052, trim)
    const count = Math.round(span / 0.66)
    for (let i = 1; i < count; i++)
      box(from + span * i / count, 0.48, wall + sign * 0.024, 0.042, 0.69, 0.018, '#d6debf')
  }
  panels(17.54, 18.91, -8.52, 1)
  panels(17.54, 18.91, stairReturn - 0.006, -1)
  panels(19.1, x - w / 2 - 0.05, -8.52, 1)
  panels(x + w / 2 + 0.05, 25.94, -8.52, 1)
  panels(19.1, bedroom.x - 0.61, -6.2, -1)
  panels(bedroom.x + 0.61, 25.94, -6.2, -1)
  box(25.93, 0.49, -7.36, 0.018, 0.72, 2.32, '#a7bba5', 0, 0, false)
  box(25.915, 0.85, -7.36, 0.052, 0.064, 2.32, trim)
  painting(shop, 20.25, 1.57, -8.486, 0.69, 0.51, 0, 'ducks', 'walnut', 0.04)
  painting(shop, 21.12, 1.57, -8.486, 0.69, 0.51, 0, 'orchard', 'walnut', 0.04)
  painting(shop, 23.2, 1.57, -6.234, 0.84, 0.61, Math.PI, 'bridge', 'walnut', 0.05)
  painting(shop, 25.905, 1.56, -7.33, 1.038, 0.762, -Math.PI / 2, 'cabin', 'walnut', 0.05)
  for (const z of [-7.51, -7.15]) cylinder(25.84, 2.037, z, 0.014, 0.2, brass, 0.014, 'x')
  cylinder(25.75, 2.037, -7.33, 0.048, 0.63, brass, 0.048, 'z')
  shop.light(25.75, 1.995, -7.33, 0.062, 0.012, 0.585, '#fff3bd')
  cylinder(22.52, 2.86, -7.37, 0.209, 0.075, oak)
  oval(22.52, 2.79, -7.37, 0.19, 0.089, 0.19, '#fff3c6')
}

// Flat paper, sketches and threads share one transparent surface over the cot.
function researchWall({ decal }: Workshop) {
  decal(19.107, 1.694, -3.86, 4.12, 2.24, Math.PI / 2, printTexture('notes', 1664, 928))
}

function cot(shop: Workshop) {
  const { box, cylinder, oval, part, wire, decal } = shop
  const soft = (y: number, z: number, w: number, h: number, d: number, r: number, color: string) =>
    part(new RoundedBoxGeometry(w, h, d, 3, r), color, new T.Matrix4().makeTranslation(19.63, y, z))
  box(19.63, 0.303, -4.11, 0.917, 0.076, 2.16, '#735962')
  for (const z of [-5.01, -3.21]) {
    const toe = z + (z < -4 ? -0.16 : 0.16)
    wire(
      [
        [19.22, 0.31, z],
        [19.22, 0.043, toe],
        [19.3, 0.028, toe],
        [19.96, 0.028, toe],
        [20.04, 0.043, toe],
        [20.04, 0.31, z],
      ],
      0.023,
      dark,
    )
  }
  soft(0.385, -4.11, 0.902, 0.126, 2.139, 0.055, '#e1d3ac')
  // Subdivide the flat top too, so the creases run across the cot.
  const quilt = new T.BoxGeometry(0.934, 0.146, 1.56, 16, 6, 56)
  const points = quilt.getAttribute('position')
  const core = new T.Vector3(0.403, 0.009, 0.716), min = core.clone().negate()
  const p = new T.Vector3(), q = new T.Vector3()
  for (let i = 0; i < points.count; i++) {
    p.fromBufferAttribute(points, i)
    q.copy(p).clamp(min, core)
    p.sub(q).setLength(0.064).add(q)
    const z = p.z + p.x * 0.11
    const fold = Math.sin(13 * z + 0.8 * Math.cos(5 * p.x) + 0.7 * Math.cos(16 * z))
    points.setXYZ(i, p.x, p.y + 0.028 * fold + 0.009 * Math.sin(24 * z), p.z)
  }
  quilt.computeVertexNormals()
  part(quilt, '#566432', new T.Matrix4().makeTranslation(19.63, 0.432, -4.416))
  soft(0.468, -3.63, 0.925, 0.064, 0.163, 0.03, '#f3e5b7')
  soft(0.526, -3.321, 0.769, 0.162, 0.433, 0.079, '#e9dfc2')
  box(19.67, 0.226, -5.71, 0.79, 0.45, 0.53, oak)
  box(19.67, 0.643, -5.7, 0.49, 0.395, 0.307, '#34303e')
  box(19.635, 0.672, -5.536, 0.334, 0.238, 0.035, '#696e89')
  for (let i = 0; i < 7; i++) box(19.855, 0.59 + i * 0.025, -5.541, 0.056, 0.009, 0.011, '#161724')
  for (const x of [19.57, 19.74]) cylinder(x, 0.503, -5.516, 0.025, 0.054, '#ac9278', 0.025, 'z')
  for (const x of [19.57, 19.74]) oval(x, 0.503, -5.532, 0.031, 0.033, 0.023, dark)
  wire(
    [
      [19.55, 0.837, -5.71],
      [19.38, 1.064, -5.71],
    ],
    0.011,
    dark,
  )
  box(19.71, 1.7, -6.003, 0.85, 1.019, 0.054, dark)
  box(19.71, 1.7, -5.969, 0.742, 0.903, 0.024, '#a58864')
  for (const [i, key] of (['moon', 'solar', 'galaxy'] as const).entries()) {
    const x = 19.53 + i * 0.17, y = 1.92 - i * 0.21, z = -5.947 + i * 0.009
    decal(x, y, z, 0.251, 0.299, 0, printTexture(key)).rotateZ(0.175 * Math.sin(i * 5))
    oval(x, y + 0.127, z + 0.006, 0.021, 0.021, 0.021, '#ca4734')
  }
}

function storage(shop: Workshop) {
  const { box, oval, cylinder, decal, wire } = shop
  const carton = (x: number, y: number, z: number, w: number, h: number, d: number) => {
    box(x, y, z, w, h, d, '#b36d46')
    box(x, y + h / 2 - 0.032, z, w + 0.026, 0.071, d + 0.026, '#945538')
    box(x, y + h / 2 + 0.006, z, 0.112, 0.008, d + 0.035, '#deb272')
    for (const s of [-1, 1]) {
      box(x, y + h / 2 - 0.069, z + s * (d / 2 + 0.018), 0.112, 0.148, 0.009, '#deb272')
      box(x, y - 0.04, z + s * (d / 2 + 0.007), 0.249, 0.137, 0.012, '#fae1ac')
      box(x, y - 0.04, z + s * (d / 2 + 0.015), 0.135, 0.023, 0.006, '#755744')
    }
    const label = y < 0.6 ? 'radioDish' : y < 1.1 ? 'crystals' : 'orbitStudy'
    decal(x - w / 2 - 0.005, y - 0.025, z, 0.351, 0.288, -Math.PI / 2, printTexture(label, 192, 160))
    for (const s of [-1, 1])
      box(x - w / 2 - 0.012, y + 0.114 * s, z + 0.155 * s, 0.01, 0.056, 0.121, '#eab675', 0, 0.68)
  }
  carton(25.42, 0.297, -5.43, 0.874, 0.594, 0.953)
  carton(25.38, 0.844, -5.39, 0.821, 0.5, 0.89)
  carton(25.47, 1.321, -5.47, 0.696, 0.454, 0.864)
  // A retired robot peeks over the lid of the cartons by the door.
  box(25.44, 1.746, -5.44, 0.365, 0.357, 0.429, '#799295')
  oval(25.44, 1.899, -5.44, 0.182, 0.101, 0.21, '#799295')
  wire([[25.44, 1.988, -5.44], [25.44, 2.178, -5.368]], 0.012, dark, 1)
  oval(25.44, 2.178, -5.368, 0.038, 0.038, 0.038, '#e74735')
  for (const s of [-1, 1]) {
    const z = -5.44 + s * 0.102
    cylinder(25.44, 1.776, -5.44 + s * 0.227, 0.079, 0.044, '#b84832', 0.079, 'z')
    cylinder(25.238, 1.802, z, 0.078, 0.055, dark, 0.078, 'x')
    cylinder(25.204, 1.802, z, 0.054, 0.017, '#ffcb54', 0.054, 'x')
  }
  box(25.248, 1.667, -5.44, 0.025, 0.059, 0.26, dark)
  for (let i = -3; i <= 3; i++) box(25.231, 1.667, -5.44 + i * 0.032, 0.011, 0.045, 0.014, brass)
  box(25.55, 0.423, -3.47, 0.652, 0.845, 2.23, '#655039')
  box(25.55, 0.838, -3.47, 0.69, 0.06, 2.26, '#c2af70')
  for (let i = 0; i < 4; i++) {
    box(25.211, 0.147 + i * 0.185, -3.47, 0.047, 0.164, 2.137, '#a18850')
    for (const z of [-4.18, -2.76]) oval(25.173, 0.149 + i * 0.185, z, 0.029, 0.025, 0.055, brass)
  }
  for (let i = 0; i < 4; i++) {
    const x = 25.48 + 0.026 * Math.sin(i * 5), y = 0.899 + i * 0.062
    box(x, y, -2.812, 0.366, 0.062, 0.483, i % 2 ? '#a64836' : '#59684f')
    box(x - 0.182, y, -2.812, 0.009, 0.039, 0.45, '#e2c699')
  }
  for (const z of [-2.156, -0.98]) box(25.63, 0.582, z, 0.56, 1.16, 0.069, dark)
  for (let i = 0; i < 4; i++) {
    box(25.63, 0.062 + i * 0.355, -1.57, 0.56, 0.061, 1.25, dark)
    if (i === 3) break
    for (let k = 0; k < 10; k++) {
      const z = -2.051 + k * 0.106, y = 0.093 + i * 0.355
      const h = 0.269 + 0.021 * Math.cos(k * 8 + i)
      const x = 25.61 + 0.018 * Math.sin(k * 6.7 + i)
      box(x, y + h / 2, z, 0.387, h, 0.098, ['#aa543a', '#46756f', '#b88041', '#804545', '#706483'][(k + i) % 5], 0, 0, 'sharp')
      for (const band of [y + 0.042, y + h - 0.039])
        box(x - 0.195, band, z, 0.006, 0.011, 0.094, brass, 0, 0, false)
    }
  }
  for (const x of [21.49, 23.55]) for (const z of [0.062, 0.678]) box(x, 0.36, z, 0.095, 0.72, 0.095, oak)
  box(22.52, 0.751, 0.37, 2.28, 0.08, 0.83, oak)
  for (let i = 0; i < 3; i++) {
    box(21.81 + i * 0.71, 0.622, 0.028, 0.674, 0.17, 0.13, '#986850')
    oval(21.81 + i * 0.71, 0.619, -0.046, 0.043, 0.043, 0.037, brass)
  }
  for (let i = 0; i < 3; i++)
    carton(24.514, 0.256 + i * 0.512, -0.07, 1.03 - i * 0.08, 0.512, 1.42 - i * 0.18)
}

export function downstairs(shop: Workshop) {
  hall(shop)
  manCave(shop)
  const { box, cylinder, oval } = shop
  box(21.83, 0.019, -3.93, 1.25, 0.014, 3.71, '#51551e', 0, 0, false)
  box(21.83, 0.028, -3.93, 1.208, 0.008, 3.665, '#777e31', 0, 0, false)
  cylinder(22.38, 2.854, -2.97, 0.215, 0.09, dark)
  oval(22.38, 2.78, -2.97, 0.189, 0.085, 0.189, '#fff0c8')
  researchWall(shop)
  cot(shop)
  storage(shop)
  rickRoomDetails(shop)
}
