import * as T from 'three'
import { kit, mount, pipe, type Kit } from './lab-kit'
import { disc, knob } from './lab-instruments'
import { meter, toggles } from './control-hardware'

const ink = '#121628', steel = '#697f95', shell = '#37465f', copper = '#c07948'
const ice = '+#6adfea', hot = '+#fc715c'
const half = Math.PI / 2

// The drawers and tube tester stay on the rack side of the
// portal strip. Coordinates run from the return jamb towards Containment.
function tester(room: T.Group) {
  const panel = mount(room, 'Tube tester', 9.087, 0, 2.337, half)
  const k = kit(panel)
  const { box, drum, part } = k
  box(0, 1.379, 0.058, 0.718, 2.364, 0.111, ink)
  box(0, 1.439, 0.128, 0.666, 2.154, 0.087, shell)
  for (const s of [-1, 1]) {
    const x = s * 0.244
    drum(x, 2.661, 0.093, 0.039, 0.544, s > 0 ? copper : steel)
    for (const y of [2.474, 2.809]) drum(x, y, 0.093, 0.058, 0.064, ink)
    meter(k, x * 0.639, 2.208, 0.212, 0.128, s * 0.59)
    for (const y of [0.334, 1.271, 2.482]) disc(k, s * 0.301, y, 0.179, 0.018, 0.017, copper, 6)
    box(x, 1.549, 0.242, 0.059, 0.594, 0.069, steel)
  }
  box(0, 1.898, 0.208, 0.611, 0.237, 0.092, ink)
  toggles(k, 0, 1.896, 0.259, 3)
  for (const s of [-1, 1]) knob(k, s * 0.207, 1.896, 0.263, 0.067, s * 1.12)
  box(0, 1.148, 0.226, 0.713, 0.145, 0.445, shell)
  box(0, 1.147, 0.45, 0.556, 0.021, 0.009, ice)
  for (let i = -1; i <= 1; i++) {
    const x = i * 0.147
    drum(x, 1.241, 0.308, 0.068, 0.063, ink)
    drum(x, 1.284, 0.308, 0.059, 0.036, copper)
    part(new T.CapsuleGeometry(0.047, 0.226, 3, 14), i ? ice : hot, x, 1.421, 0.308)
    box(x - 0.018, 1.433, 0.352, 0.009, 0.208, 0.006, '+#e6ffff')
    for (const y of [1.328, 1.507]) drum(x, y, 0.308, 0.05, 0.016, shell)
    drum(x, 1.588, 0.308, 0.027, 0.053, steel)
  }
  for (const y of [0.475, 0.846]) {
    box(0, y, 0.194, 0.672, 0.353, 0.381, '#445467')
    for (const x of [-0.16, 0.16]) disc(k, x, y, 0.416, 0.03, 0.093, ink)
    box(0, y, 0.462, 0.384, 0.044, 0.043, copper)
  }
  k.finish()
}

function patchBay(room: T.Group) {
  const rack = mount(room, 'Patch bay', 14.653, 1.645, 3.009, -half)
  const k = kit(rack)
  const { box, part } = k
  box(0, 0, 0.024, 1.184, 1.138, 0.053, ink)
  box(0, 0, 0.06, 1.128, 1.087, 0.039, '#584254')
  for (const x of [-0.381, 0.381]) {
    meter(k, x, 0.303, 0.103, 0.121, x * 2.71)
    for (let j = 0; j < 5; j++) box(x, -0.371 + j * 0.061, 0.084, 0.205, 0.024, 0.018, ink)
  }
  box(0, 0.305, 0.088, 0.431, 0.266, 0.027, ink)
  for (let i = -2; i <= 2; i++)
    for (let j = 0; j < 3; j++)
      box(i * 0.077, 0.238 + j * 0.064, 0.109, 0.049, 0.032, 0.017, j <= (i + 2) % 3 ? hot : shell)
  for (let i = -1; i <= 1; i++) {
    const x = 0.174 * i
    for (let j = 0; j < 3; j++) {
      const y = 0.046 - j * 0.201
      disc(k, x, y, 0.101, 0.066, 0.066, ink)
      part(new T.TorusGeometry(0.049, 0.01, 6, 18), steel, x, y, 0.136)
    }
    const y = i === 1 ? -0.155 : 0.046
    const end = i === -1 ? 0 : i === 0 ? 0.174 : -0.174
    for (const [u, v] of [[x, y], [end, -0.356]]) {
      disc(k, u, v, 0.165, 0.033, 0.083, copper)
      disc(k, u, v, 0.214, 0.027, 0.054, ink)
    }
    pipe(k, [[x, y, 0.218], [x, y - 0.05, 0.306], [x - 0.094, -0.631 + i * 0.096, 0.31],
      [end + i * 0.025, -0.654 + i * 0.115, 0.342], [end, -0.41, 0.289], [end, -0.356, 0.21]],
      0.018, ['#ab4548', '#212233', '#478897'][i + 1])
  }
  k.finish()
}

function conduit(k: Kit) {
  // Torn lip of the access panel around the three heavy cable glands.
  const tear = [[-0.408,-0.138], [-0.365,-0.032], [-0.452,0.158], [-0.276,0.199],
    [-0.231,0.174], [-0.166,0.198], [-0.087,0.319], [0.049,0.266], [0.144,0.28],
    [0.207,0.17], [0.358,0.218], [0.347,0.158], [0.411,0.117], [0.351,-0.008],
    [0.385,-0.052], [0.381,-0.214], [0.273,-0.165], [0.129,-0.184], [0.062,-0.271],
    [-0.023,-0.242], [-0.044,-0.197], [-0.127,-0.168], [-0.217,-0.206]]
  for (const [scale, x, color] of [[1.14, 14.656, ink], [1.06, 14.642, '#85403c'], [0.79, 14.627, '#421f35']] as const) {
    const shape = new T.Shape(tear.map(([u, v]) => new T.Vector2(u * scale, v * scale)))
    k.part(new T.ExtrudeGeometry(shape, { depth: 0.014, bevelEnabled: false }), color, x, 1.66, 4.348, -half)
  }
  for (const [u, v, s] of [[-0.45,0.16,1], [0.31,-0.18,-1], [-0.16,-0.16,-1]]) {
    const z = 4.348 + u, y = 1.66 + v
    pipe(k, [[14.643,y,z], [14.643,y+s*0.16,z-0.093], [14.643,y+s*0.179,z-0.071],
      [14.643,y+s*0.281,z-0.162]], 0.008, ink)
  }
  for (let j = 0; j < 3; j++) {
    const z = 4.12 + j * 0.221
    for (const [x, r, color] of [[14.604, 0.124, ink], [14.566, 0.098, copper], [14.538, 0.076, shell]] as const)
      k.part(new T.CylinderGeometry(r, r, 0.048, 12), color, x, 1.655, z, 0, half)
  }
  for (let j = 0; j < 3; j++) {
    const z = 1.448 + j * 1.546
    for (const s of [-1, 1]) for (const y of [1.024, 2.333])
      k.part(new T.CylinderGeometry(0.029, 0.029, 0.028, 6), steel, 14.655, y, z + s * 0.596, 0, half)
    for (const x of [13.988, 14.183]) {
      pipe(k, [[x, 3.798, z - 0.426], [x - 0.07, 3.421, z - 0.32],
        [x, 3.166 - j * 0.07, z + 0.151], [x, 3.488, z + 0.455]], 0.024, ink)
    }
  }
}

export function service(room: T.Group) {
  tester(room)
  patchBay(room)
  const k = kit(room)
  conduit(k)
  // Recess both leaves into the wall. Even the handles and hinge pins
  // sit behind X=9.086, where the film of a player portal is drawn.
  k.box(8.958, 1.509, 3.824, 0.016, 2.716, 2.26, ink)
  for (const s of [-1, 1]) {
    const z = 3.824 + s * 0.564
    const enamel = '#38415b'
    k.box(9.021, 0.449, z, 0.118, 0.171, 1.103, enamel)
    k.box(9.021, 1.938, z + s * 0.154, 0.118, 1.797, 0.795, enamel)
    const latch = z - s * 0.398
    k.box(9.019, 1.175, latch, 0.118, 0.271, 0.29, enamel)
    k.box(9.019, 2.26, latch, 0.118, 1.153, 0.29, enamel)
    for (const t of [-1, 1]) {
      k.box(9.022, 0.788, z + t * 0.48, 0.115, 0.523, 0.137, enamel)
      for (const y of [0.462, 2.747])
        k.part(new T.CylinderGeometry(0.022, 0.022, 0.01, 8), steel, 9.08, y, z + t * 0.47, 0, half)
      const y = 1.676 + t * 0.706
      k.drum(9.042, y, z + s * 0.544, 0.043, 0.199, steel, 0.043, 10)
      k.drum(9.042, y, z + s * 0.544, 0.0435, 0.059, ink)
    }
    for (let j = 0; j < 7; j++) {
      const y = 0.581 + 0.069 * j
      k.box(9.025, y, z, 0.098, 0.018, 0.87, '#556983', 0, -0.59)
    }
    k.box(8.99, 1.497, latch, 0.052, 0.374, 0.3, ink)
    k.part(new T.CylinderGeometry(0.081, 0.081, 0.028, 12), steel, 9.025, 1.497, latch, 0, half)
    k.part(new T.CylinderGeometry(0.047, 0.047, 0.034, 12), ink, 9.048, 1.497, latch, 0, half)
    k.box(9.065, 1.497, latch, 0.034, 0.043, 0.215, copper, 0, 0, 0.32 * s)
    k.box(9.081, 2.424, z, 0.005, 0.091, 0.427, '+#151d2b')
    for (let i = 0; i < 5; i++)
      k.box(9.084, 2.424, z + (i - 2) * 0.073, 0.003, 0.034, 0.049, i > 2 ? shell : s > 0 ? hot : ice)
  }
  k.finish()
}
