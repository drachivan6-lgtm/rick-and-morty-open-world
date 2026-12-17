import * as T from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { kit, pipe, type Kit } from './lab-kit'
import { headgear, controlProps } from './control-props'
import { disc } from './lab-instruments'
import { controlChair } from './underground-plan'

const half = Math.PI / 2
const navyBlue = '#192c49'
const black = '#101424', armor = '#394561', trim = '#647d98', ruby = '+#fa4a4b', cyan = '+#71edff'

// Binding bands follow the tangent even through the bends of a cable.
function cable(k: Kit, points: number[][], r: number) {
  const path = new T.CatmullRomCurve3(points.map(([x, y, z]) => new T.Vector3(x, y, z)))
  const length = path.getLength()
  k.part(new T.TubeGeometry(path, Math.ceil(length * 14), r, 10), '#151729', 0, 0, 0)
  // Narrow contact under the low runs only, fading at the bends.
  const strip = new T.BufferGeometry()
  const vertices = [], index = []
  const segments = Math.ceil(length * 19)
  for (let i = 0; i <= segments; i++) {
    const p = path.getPointAt(i / segments), dir = path.getTangentAt(i / segments)
    const w = r * 1.66 * T.MathUtils.clamp((0.215 - p.y) / 0.13, 0, 1)
    for (const s of [-1, 1]) vertices.push(p.x + s * w * dir.z, 0.002, p.z - s * w * dir.x)
    const a = i * 2
    if (i) index.push(a - 2, a, a - 1, a - 1, a, a + 1)
  }
  strip.setAttribute('position', new T.Float32BufferAttribute(vertices, 3))
  strip.setIndex(index)
  strip.computeVertexNormals()
  k.part(strip, '+#0e1020', 0, 0, 0)
  for (let d = 0.21; d < length; d += 0.611) {
    const t = d / length
    const collar = new T.CylinderGeometry(r * 1.066, r * 1.066, 0.038, 12)
    collar.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), path.getTangentAt(t)))
    const p = path.getPointAt(t)
    k.part(collar, '+#247291', p.x, p.y, p.z)
  }
}

function chair(room: T.Group) {
  const seat = new T.Group()
  seat.name = 'Control chair'
  seat.position.set(controlChair.x, 0, controlChair.z)
  room.add(seat)
  const k = kit(seat)
  const { box, part } = k
  const pad = (w: number, h: number, d: number, x: number, y: number, z: number, color: string, pitch = 0) =>
    part(new RoundedBoxGeometry(w, h, d, 2, 0.046), color, x, y, z, 0, 0, pitch)
  // Recessed footwell and the slanted base visible in the side elevation.
  const shape = new T.Shape([[-0.627, 0], [0.519, 0], [0.47, 0.668], [-0.385, 0.668],
    [-0.423, 0.524], [-0.277, 0.513], [-0.478, 0.139], [-0.627, 0.1]].map(([z, y]) => new T.Vector2(z, y)))
  part(new T.ExtrudeGeometry(shape, { depth: 0.986, bevelSize: 0.017, bevelThickness: 0.023, bevelSegments: 1 }),
    armor, 0.493, 0.018, 0, -half)
  box(0, 0.072, -0.524, 0.89, 0.11, 0.353, black, 0, 0, -0.176)
  for (let i = -4; i <= 4; i++) box(i * 0.092, 0.133, -0.517, 0.04, 0.019, 0.302, trim, 0, 0, -0.176)
  // Rubber heel stops and slatted riser follow the rake of the footwell.
  for (const s of [-1, 1]) {
    const x = s * 0.225
    box(x, 0.154, -0.544, 0.337, 0.037, 0.258, black, 0, 0, -0.176)
    for (let j = -2; j <= 2; j++)
      box(x, 0.179 + 0.007 * j, -0.544 + 0.04 * j, 0.293, 0.012, 0.019, trim, 0, 0, -0.176)
    box(x, 0.205, -0.409, 0.331, 0.056, 0.055, '#987150', 0, 0, -0.176)
  }
  box(0, 0.366, -0.402, 0.798, 0.249, 0.043, black, 0, 0, 0.494)
  for (let i = -4; i <= 4; i++)
    box(i * 0.076, 0.379, -0.425, 0.047, 0.181, 0.02, armor, 0, 0, 0.494)
  pad(1.16, 0.182, 0.886, 0, 0.649, 0.008, black)
  pad(0.833, 0.144, 0.762, 0, 0.771, -0.063, '#315063')
  for (const s of [-1, 1]) {
    pipe(k, [[s * 0.384, 0.797, 0.155], [s * 0.397, 0.819, -0.335],
      [s * 0.351, 0.828, -0.42], [s * 0.128, 0.827, -0.438]], 0.009, '#547580')
    for (let j = 0; j < 3; j++) {
      const x = s * 0.304, y = 0.965 + j * 0.253, z = 0.16 + j * 0.036
      box(x, y, z, 0.007, 0.193, 0.009, '#172838', 0, 0, 0.142)
      for (let i = -3; i <= 3; i++)
        box(x + s * 0.014, y + 0.024 * i, z + 0.0034 * i, 0.004, 0.012, 0.011, '#63808a', 0, 0, 0.142)
    }
  }
  pad(0.959, 0.968, 0.211, 0, 1.21, 0.415, armor, 0.142)
  for (let i = 0; i < 3; i++)
    pad(0.808, 0.242, 0.147, 0, 0.958 + i * 0.253, 0.237 + i * 0.036, '#263c50', 0.142)
  pad(0.748, 0.269, 0.239, 0, 1.827, 0.414, black, 0.153)
  pad(0.673, 0.208, 0.123, 0, 1.849, 0.302, '#3a5469', 0.153)
  for (const s of [-1, 1]) {
    const x = s * 0.504
    box(s * 0.226, 1.671, 0.435, 0.065, 0.31, 0.092, trim)
    pad(0.178, 0.883, 0.335, x, 1.168, 0.305, armor, 0.141)
    box(x, 0.886, -0.106, 0.145, 0.378, 0.414, black)
    pad(0.268, 0.127, 0.744, x, 1.073, -0.127, trim)
    pad(0.224, 0.082, 0.659, x, 1.124, -0.124, black)
    box(s * 0.639, 1.07, -0.151, 0.019, 0.045, 0.524, ruby)
    for (const [y, z, r] of [[0.815, 0.189, 0.177], [1.435, 0.35, 0.088]]) {
      const disc = (at: number, radius: number, color: string) =>
        part(new T.CylinderGeometry(radius, radius, 0.039, 32), color, s * at, y, z, 0, half)
      disc(0.589, r, black)
      disc(0.613, r * 0.782, '#9a3946')
      disc(0.634, r * 0.543, ruby)
    }
    for (let i = 0; i < 3; i++) box(s * 0.597, 1.312 - i * 0.049, 0.32, 0.017, 0.025, 0.127, i ? ruby : cyan)
    box(s * 0.45, 0.366, -0.063, 0.177, 0.268, 0.486, black)
    box(s * 0.462, 0.36, -0.057, 0.17, 0.214, 0.412, '#253449')
    box(s * 0.504, 1.282, 0.175, 0.029, 0.621, 0.021, cyan, 0, 0, 0.141)
  }
  // Replaceable tread plate, stitching, and the tape across a split seam.
  pad(1.116, 0.071, 1.206, 0, 0.046, -0.058, black)
  for (const s of [-1, 1]) {
    const x = s * 0.501
    for (const t of [-1, 1]) k.drum(x, 0.084, -0.058 + t * 0.536, 0.029, 0.024, '#c0905c', 0.029, 6)
    box(x, 1.168, -0.352, 0.172, 0.031, 0.298, armor)
    for (let i = 0; i < 3; i++) {
      const z = -0.426 + i * 0.078
      box(x, 1.19, z, 0.147, 0.024, 0.064, navyBlue)
      box(x, 1.21, z, 0.111, 0.031, 0.046, i === 0 ? ruby : trim, 0, 0, i === 1 ? 0.29 : -0.23)
    }
    for (let i = 0; i < 5; i++) box(s * (0.25 + 0.026 * i), 0.778, -0.447, 0.016, 0.006, 0.006, '#b39b78')
    for (let j = 0; j < 5; j++) box(s * 0.556, 0.385, -0.187 + j * 0.065, 0.023, 0.117, 0.032, trim, 0, 0, 0.226)
    for (let i = 0; i < 8; i++) {
      const a = i * Math.PI / 4
      part(new T.CylinderGeometry(0.013, 0.013, 0.016, 8), '#d09254',
        s * 0.629, 0.815 + 0.121 * Math.sin(a), 0.189 + 0.121 * Math.cos(a), 0, half)
    }
    pipe(k, [[s * 0.423, 1.694, 0.394], [s * 0.338, 1.57, 0.619],
      [s * 0.29, 1.404, 0.638], [s * 0.287, 1.277, 0.533]], 0.021, navyBlue)
  }
  for (const [x, a] of [[0.171, -0.296], [0.238, -0.21]]) {
    box(x, 1.846, 0.237, 0.062, 0.167, 0.009, '#ce995f', 0, a, 0.153)
    for (let i = -1; i < 2; i++) box(x, 1.852 + i * 0.028, 0.231 + i * 0.0043,
      0.041, 0.004, 0.005, '#966743', 0, 0.058, 0.153)
  }
  pad(0.863, 0.451, 0.093, 0, 1.341, 0.544, black, 0.142)
  for (let i = -1; i <= 1; i++) {
    const x = i * 0.284
    disc(k, x, 1.35, 0.613, 0.113, 0.067, armor, 8)
    disc(k, x, 1.35, 0.665, 0.086, 0.056, '#b77648')
    disc(k, x, 1.35, 0.716, 0.069, 0.069, black)
    for (let j = -1; j <= 1; j++) box(x + j * 0.051, 1.501, 0.616, 0.036, 0.014, 0.013, j === i ? ruby : trim)
  }
  k.finish(true)
  headgear(seat)
}

function supply(k: Kit) {
  const { box, part, drum } = k
  // Cable ends disappear into an open service panel under the blue cartridge.
  part(new RoundedBoxGeometry(1.161, 1.174, 1.74, 2, 0.064), '#434256', 14.394, 0.589, 1.628)
  box(13.797, 0.586, 1.64, 0.066, 0.793, 1.364, armor)
  box(13.754, 0.486, 1.75, 0.039, 0.466, 0.78, black)
  box(13.661, 0.458, 1.426, 0.045, 0.441, 0.306, trim, -0.711)
  for (let i = 0; i < 5; i++)
    box(13.632, 0.306 + i * 0.069, 1.4, 0.025, 0.031, 0.239, black, -0.711)
  for (const y of [0.384, 0.456, 0.528, 0.861])
    for (let j = 0; j < 3; j++) box(13.753, y, 1.104 + j * 0.059, 0.05, 0.039, 0.04, j ? ruby : cyan)
  box(13.764, 0.869, 1.784, 0.067, 0.114, 0.759, black)
  for (let i = 0; i < 9; i++) box(13.722, 0.881, 1.512 + 0.069 * i, 0.026, 0.037, 0.05, i < 4 ? ruby : '+#ffa451')
  for (const z of [1.227, 2.034]) {
    box(14.364, 1.222, z, 0.998, 0.126, 0.714, black, 0, 0.095)
    box(13.873, 1.184, z, 0.041, 0.022, 0.121, cyan)
  }
  for (const z of [1.1, 2.161])
    for (const t of [-1, 0, 1]) drum(14.562, 1.803, z + t * 0.121, 0.037, 1.134, trim)
  box(14.48, 1.93, 1.632, 0.279, 0.201, 1.561, armor)
  box(14.34, 1.93, 1.632, 0.028, 0.122, 1.46, trim)
  for (const z of [0.97, 2.295]) part(new T.CylinderGeometry(0.031, 0.031, 0.03, 8), black, 14.32, 1.93, z, 0, half)
  drum(14.341, 1.341, 1.605, 0.134, 0.11, black)
  drum(14.341, 1.506, 1.605, 0.074, 0.252, '+#47c4fa')
  drum(14.341, 1.636, 1.605, 0.096, 0.042, trim)
  for (let i = 0; i < 3; i++) {
    const z = 1.673 + 0.134 * i
    for (const [x, radius, color] of [[13.715, 0.076, trim], [13.683, 0.062, black], [13.643, 0.054, '#36778f']] as const)
      part(new T.CylinderGeometry(radius, radius, 0.052, 10), color, x, 0.447, z, 0, half)
  }
  // Hinged service hatch, exposed fuse clips and fasteners around the lid.
  for (const y of [0.304, 0.646]) drum(13.716, y, 1.31, 0.031, 0.09, '#c08e53')
  for (const y of [0.241, 0.718]) for (const z of [1.322, 2.189])
    part(new T.CylinderGeometry(0.019, 0.019, 0.023, 6), trim, 13.739, y, z, 0, half)
  for (const z of [1.227, 2.034]) {
    box(14.373, 1.324, z, 0.377, 0.052, 0.055, trim, 0, 0.095)
    for (const s of [-1, 1]) {
      drum(14.373 + s * 0.158, 1.306 + s * 0.015, z, 0.034, 0.077, black)
      box(14.146, 1.269, z + s * 0.214, 0.361, 0.012, 0.044, armor, 0, 0.095)
    }
  }
  for (const z of [1.31, 1.886]) {
    drum(14.337, 1.52, z, 0.057, 0.431, '#234559')
    drum(14.337, 1.757, z, 0.088, 0.081, black)
    drum(14.337, 1.782, z, 0.091, 0.035, '#b67c44')
    drum(14.337, 1.346, z, 0.094, 0.115, black)
    for (let i = 0; i < 6; i++) drum(14.337, 1.408 + 0.052 * i, z, 0.067, 0.021, trim)
  }
  // Three heavy leads pull away from the access plate and cross the deck.
  for (let j = 0; j < 3; j++) {
    const z = 4.12 + j * 0.221
    const y = 0.047 + 0.004 * j
    box(14.759, 1.666, z, 0.177, 0.31, 0.189, black)
    part(new T.CylinderGeometry(0.086, 0.086, 0.183, 12), trim, 14.642, 1.655, z, 0, half)
    cable(k, [[14.61, 1.661, z], [14.441 - 0.061 * j, 1.683 - 0.107 * j, z],
      [14.378 - 0.068 * j, 0.381, z - 0.103], [14.308 - 0.093 * j, 0.105, z - 0.206],
      [14.042 - 0.149 * j, y, z - 0.49], [13.51 - 0.191 * j, y, 2.845],
      [13.363 - 0.087 * j, y, 1.847 + 0.114 * j], [13.429, 0.288, 1.688 + 0.125 * j],
      [13.522, 0.432, 1.673 + 0.134 * j], [13.68, 0.447, 1.673 + 0.134 * j]], 0.044)
  }
}

function relays(k: Kit) {
  const { box, drum, part } = k
  for (const z of [5.719, 7.79]) {
    drum(14.493, 1.905, z, 0.401, 3.81, armor, 0.401, 12)
    for (const y of [0.168, 1.042, 3.378, 3.706]) {
      drum(14.493, y, z, 0.45, 0.184, black, 0.45, 12)
      drum(14.493, y, z, 0.462, 0.034, y > 3 ? ruby : cyan, 0.462, 12)
    }
    for (const s of [-1, 1]) {
      const u = z + 0.172 * s
      box(14.14, 2.204, u, 0.09, 1.952, 0.147, '+#397fc9')
      box(14.087, 2.204, u, 0.018, 1.952, 0.024, '+#93f5ff')
      for (let i = 0; i < 17; i++) box(14.075, 1.327 + i * 0.106, u, 0.012, 0.008, 0.144, '+#9fc9f9', 0, 0, 0.198)
    }
  }
  box(14.521, 1.57, 6.738, 0.782, 3.14, 1.321, navyBlue)
  box(14.091, 1.819, 6.738, 0.175, 1.729, 1.123, armor)
  for (let i = 2; i < 6; i++) {
    const y = 1.166 + i * 0.257
    box(13.981, y, 6.738, 0.088, 0.216, 1.023, black)
    for (let j = 0; j < 4; j++) box(13.929, y, 6.361 + 0.084 * j, 0.032, 0.07, 0.036, j === i % 4 ? ruby : cyan)
    box(13.924, y, 6.944, 0.072, 0.086, 0.379, trim)
  }
  box(9.306, 1.272, 1.289, 0.441, 2.544, 1.32, armor)
  for (let i = 0; i < 3; i++) {
    const y = 0.52 + i * 0.752
    box(9.532, y, 1.289, 0.056, 0.689, 1.128, black)
    for (let j = 0; j < 5; j++) box(9.569, y - 0.217 + j * 0.104, 1.484, 0.052, 0.065, 0.597, armor)
    part(new T.CylinderGeometry(0.144, 0.144, 0.075, 16), trim, 9.575, y, 0.962, 0, half)
    part(new T.CylinderGeometry(0.095, 0.095, 0.081, 16), i === 1 ? ruby : cyan, 9.596, y, 0.962, 0, half)
  }
}

export function controlEquipment(room: T.Group) {
  chair(room)
  controlProps(room)
  const k = kit(room)
  supply(k)
  relays(k)
  for (const j of [-1, 0, 1]) {
    const x = controlChair.x + j * 0.284
    cable(k, [[x, 1.35, 6.31], [x, 1.34, 6.442], [x, 1.221, 6.51], [x + 0.103, 0.398, 6.445],
      [x + 0.247, 0.064, 6.612], [x + 0.561, 0.048, 6.865 + j * 0.202],
      [13.611 + j * 0.153, 0.052, 6.695 + j * 0.204], [13.821, 0.245, 6.531 + j * 0.212],
      [14.189, 0.562, 6.48 + j * 0.254]], 0.04)
  }
  cable(k, [[12.113, 0.357, 5.841], [11.851, 0.08, 5.742], [11.438, 0.046, 5.284],
    [11.671, 0.045, 3.422], [11.582, 0.046, 2.836], [10.115, 0.045, 2.258],
    [9.714, 0.073, 1.735], [9.473, 0.346, 1.729]], 0.042)
  for (const i of [0, 1, 2]) {
    const x = 10.186 + i * 0.173
    pipe(k, [[x, 3.989, 1.099], [x, 3.067 + i * 0.125, 1.988],
      [x + 0.357, 3.231 + i * 0.124, 3.041], [x + 0.519, 3.911, 3.94]], 0.048, black)
  }
  k.finish(true)
}
