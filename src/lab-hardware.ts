import * as T from 'three'
import { kit, mount, pipe, vessel, type Kit } from './lab-kit'
import { disc } from './lab-instruments'
import { preserve, still } from './lab-samples'
import { texture } from './workshop'
import type { FieldBook } from './lab-notes'

const ink = '#152131', rubber = '#2c3748', steel = '#476278', enamel = '#387077', brass = '#c39354', silver = '#96aeaf'
const half = Math.PI / 2

// Rings follow the tangent of the hose. Wide compression fittings at each
// end, narrow ribs on the bends, occasional brass unions along the run.
export function hose(k: Kit, points: number[][], r: number, color = '#2c3748') {
  pipe(k, points, r, color)
  const path = new T.CatmullRomCurve3(points.map(([x, y, z]) => new T.Vector3(x, y, z)))
  const count = Math.ceil(path.getLength() / (r * 1.87))
  const up = new T.Vector3(0, 1, 0)
  for (let i = 0; i <= count; i++) {
    const t = i / count, p = path.getPointAt(t)
    const end = !i || i === count, join = i % 7 === 4
    const radius = r * (end ? 1.34 : join ? 1.16 : 1.043)
    const ring = new T.CylinderGeometry(radius, radius, r * (end ? 0.94 : join ? 0.51 : 0.16), 12)
    ring.applyQuaternion(new T.Quaternion().setFromUnitVectors(up, path.getTangentAt(t)))
    k.part(ring, end ? steel : join ? brass : ink, p.x, p.y, p.z)
  }
  return path
}

function valve(k: Kit, x: number, y: number, z: number, r: number) {
  disc(k, x, y, z - 0.111, r * 0.48, 0.208, ink)
  k.part(new T.TorusGeometry(r, 0.022, 8, 24), brass, x, y, z)
  for (let j = 0; j < 3; j++) k.box(x, y, z, r * 2, 0.023, 0.019, brass, 0, j * Math.PI / 3 + 0.29)
  disc(k, x, y, z, r * 0.27, 0.077, steel, 8)
  disc(k, x, y, z + 0.04, r * 0.14, 0.025, silver, 6)
}

function regulator(parent: T.Group, k: Kit) {
  const line = hose(k, [[0.658, 2.273, -0.176], [1.029, 2.377, -0.239], [1.278, 2.134, -0.219],
    [1.82, 1.951, -0.066], [2.361, 2.207, 0.417]], 0.094, steel)

  const x = 1.643, y = 2.448
  const { box, part } = k
  for (const s of [-1, 1]) {
    const u = x + s * 0.293
    const t = s < 0 ? 0.383 : 0.716
    const tap = line.getPointAt(t)
    const collar = new T.CylinderGeometry(0.113, 0.113, 0.084, 16)
    collar.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), line.getTangentAt(t)))
    part(collar, brass, tap.x, tap.y, tap.z)
    disc(k, tap.x, tap.y, tap.z + 0.109, 0.021, 0.016, rubber, 6)
    disc(k, tap.x, tap.y, tap.z + 0.121, 0.014, 0.009, silver, 6)
    pipe(k, [[x + s * 0.17, y, -0.216], [u, y, -0.216], [tap.x, 2.361, -0.204],
      [tap.x, tap.y + 0.159, tap.z], tap.toArray()], 0.026, '#ad6540')
    part(new T.CylinderGeometry(0.048, 0.048, 0.068, 8), brass, x + s * 0.226, y, -0.216, 0, half)
    k.drum(tap.x, tap.y + 0.126, tap.z, 0.043, 0.053, brass, 0.043, 8)
  }
  for (const [r, z, d, color] of [[0.209, -0.266, 0.117, ink], [0.202, -0.191, 0.076, brass],
    [0.181, -0.152, 0.021, ink], [0.166, -0.142, 0.014, '+#ffdd9b']] as const)
    disc(k, x, y, z, r, d, color, 48)
  part(new T.RingGeometry(0.122, 0.157, 14, 1, -0.516, 0.872), '#c8583b', x, y, -0.133)
  for (let i = -16; i <= 16; i++) {
    const a = i * 0.145, h = i % 4 ? 0.013 : 0.034
    box(x + (0.157 - h / 2) * Math.sin(a), y + (0.157 - h / 2) * Math.cos(a), -0.13,
      i % 4 ? 0.003 : 0.008, h, 0.004, ink, 0, -a)
  }
  part(new T.CylinderGeometry(0.003, 0.014, 0.177, 6), ink, x + 0.024, y + 0.024, -0.113, 0, -0.817)
  disc(k, x, y, -0.105, 0.024, 0.024, ink)
  disc(k, x, y, -0.09, 0.013, 0.009, brass)
  const map = texture(320, 320, c => {
    c.fillStyle = '#38281d'
    c.textAlign = 'center'
    c.textBaseline = 'middle'
    c.font = 'bold 36px "Marker Felt", cursive'
    for (let i = -2; i <= 2; i++)
      c.fillText(String(i + 2), 160 + 96 * Math.sin(i * 1.16), 161 - 96 * Math.cos(i * 1.16))
    c.font = 'italic 31px Georgia'
    c.fillText('bar', 160, 231)
  })
  const scale = new T.Mesh(new T.PlaneGeometry(0.32, 0.32), new T.MeshBasicMaterial({ map, alphaTest: 0.35 }))
  scale.position.set(x, y, -0.131)
  parent.add(scale)
}

function breakers(k: Kit) {
  const { box, part } = k
  box(1.624, 1.58, -0.293, 0.628, 0.283, 0.058, ink)
  box(1.624, 1.587, -0.258, 0.593, 0.249, 0.038, '#917c61')
  for (const s of [-1, 1]) for (const t of [-1, 1])
    disc(k, 1.624 + s * 0.253, 1.587 + t * 0.084, -0.24, 0.016, 0.019, brass, 6)
  for (let j = -1; j <= 1; j++) {
    const u = 1.624 + j * 0.165
    box(u, 1.583, -0.231, 0.108, 0.181, 0.04, ink)
    const a = j === 0 ? 2.01 : 0.853
    disc(k, u, 1.566, -0.205, 0.043, 0.06, brass, 8)
    part(new T.CylinderGeometry(0.022, 0.027, 0.133, 10), silver, u, 1.566 + 0.056 * Math.cos(a),
      -0.175 + 0.056 * Math.sin(a), 0, 0, a)
    part(new T.CapsuleGeometry(0.034, 0.063, 4, 12), '#be503d', u, 1.566 + 0.144 * Math.cos(a),
      -0.175 + 0.144 * Math.sin(a), 0, 0, a)
  }
  box(1.793, 1.331, -0.313, 0.322, 0.137, 0.042, ink)
  for (let j = 0; j < 5; j++) box(1.681 + j * 0.056, 1.331, -0.283, 0.021, 0.127, 0.034, enamel, 0, -0.327)
}

// Brass coil running beside a flat steel arm, pinned through both ends.
function linkage(k: Kit, x: number, y: number, u: number, v: number, z: number) {
  const length = Math.hypot(u - x, v - y)
  const dx = (u - x) / length, dy = (v - y) / length
  const angle = Math.atan2(dy, dx)
  k.box((x + u) / 2, (y + v) / 2, z, length, 0.037, 0.039, steel, 0, angle)
  k.box((x + u) / 2, (y + v) / 2, z + 0.021, length, 0.015, 0.009, brass, 0, angle)
  const coil = []
  for (let i = 0; i <= 80; i++) {
    const a = i * Math.PI / 4, d = 0.052 + 0.013 * Math.cos(a)
    const t = 0.16 + 0.68 * i / 80
    coil.push(new T.Vector3(x + (u - x) * t + dy * d, y + (v - y) * t - dx * d, z + 0.013 * Math.sin(a)))
  }
  k.part(new T.TubeGeometry(new T.CatmullRomCurve3(coil), 80, 0.005, 5), brass, 0, 0, 0)
  for (const t of [0.16, 0.84])
    k.box(x + (u - x) * t + dy * 0.033, y + (v - y) * t - dx * 0.033, z, 0.012, 0.068, 0.015, brass, 0, angle)
}

function sampleLamp(parent: T.Group, k: Kit) {
  const { drum, part } = k
  const joints = [[0.866, 1.29], [0.808, 1.488], [0.911, 1.81], [1.124, 1.906]]
  drum(0.866, 1.183, 0.212, 0.115, 0.039, ink, 0.109)
  drum(0.866, 1.213, 0.212, 0.091, 0.041, steel, 0.075)
  drum(0.866, 1.246, 0.212, 0.066, 0.031, brass)
  for (const [i, [x, y]] of joints.entries()) {
    if (i) linkage(k, joints[i - 1][0], joints[i - 1][1], x, y, 0.212)
    disc(k, x, y, 0.212, 0.046, 0.063, ink)
    disc(k, x, y, 0.248, 0.037, 0.017, brass)
    disc(k, x, y, 0.261, 0.017, 0.016, steel, 6)
    k.box(x, y, 0.27, 0.019, 0.004, 0.003, ink, 0, i * 0.7)
  }
  pipe(k, [[0.866, 1.229, 0.196], [0.833, 1.187, -0.075], [0.76, 1.23, -0.161],
    [0.753, 1.442, -0.173], [0.661, 1.473, -0.167]], 0.014, rubber)
  const shade = mount(parent, 'Enamel task lamp', 1.1, 1.765, 0.212)
  shade.rotation.z = -0.195
  const lamp = kit(shade)
  const profile = [[0.162, -0.051], [0.16, -0.034], [0.137, 0.018], [0.096, 0.067],
    [0.055, 0.08], [0.044, 0.103], [0.04, 0.121], [0, 0.121]]
  lamp.part(new T.LatheGeometry(profile.map(([r, h]) => new T.Vector2(r, h)), 32), enamel, 0, 0, 0)
  lamp.drum(0, 0.112, 0, 0.045, 0.032, brass)
  lamp.drum(0, -0.05, 0, 0.166, 0.019, brass)
  lamp.drum(0, -0.061, 0, 0.154, 0.009, '+#ffdb85')
  lamp.oval(0, -0.062, 0, 0.061, 0.033, 0.061, '+#fff1c1')
  lamp.finish()

  // Backlit specimen slide. A small knot of tendrils matches the monitor.
  const x = 1.087, z = 0.171
  drum(x, 1.187, z, 0.104, 0.048, rubber)
  drum(x, 1.229, z, 0.084, 0.04, brass)
  drum(x, 1.25, z, 0.067, 0.012, '+#ffcf6a')
  vessel(parent, 0.063, 0.286, '#ffc14c', false).position.set(x, 1.248, z)
  drum(x, 1.529, z, 0.068, 0.021, brass)
  drum(x, 1.553, z, 0.061, 0.027, steel)
  drum(x, 1.577, z, 0.054, 0.025, rubber)
  drum(x, 1.594, z, 0.026, 0.014, brass)
  k.oval(x, 1.428, z, 0.042, 0.048, 0.041, '#db8443')
  k.oval(x, 1.428, z + 0.029, 0.026, 0.03, 0.019, '+#ffeb91')
  k.oval(x + 0.008, 1.432, z + 0.044, 0.011, 0.017, 0.008, ink)
  for (let i = -1; i <= 1; i++) {
    const u = x + 0.022 * i
    pipe(k, [[u, 1.41, z], [u + 0.014, 1.363, z], [u - 0.012, 1.324, z + 0.016],
      [u + 0.009, 1.289 + 0.017 * i, z]], 0.006, '#c6663e')
    part(new T.SphereGeometry(0.008, 8, 6), '+#ffde78', u, 1.486 + 0.015 * i, z - 0.026)
  }
}

// The service cavity between the monitor and the jar is visible from
// the ladder. Keep the pressure lines behind the swinging scan ring.
export function diagnostics(parent: T.Group, k: Kit) {
  const { box } = k
  box(1.47, 1.534, -0.404, 1.36, 2.48, 0.116, ink)
  box(1.474, 1.556, -0.347, 1.269, 2.389, 0.055, enamel)
  for (const x of [0.916, 2.02]) for (const y of [0.455, 2.639])
    disc(k, x, y, -0.31, 0.031, 0.029, silver, 6)
  regulator(parent, k)
  breakers(k)
  sampleLamp(parent, k)
  // Two straps hold the signal wires together below the pressure line.
  for (const [x, y, z, a] of [[1.382, 1.913, -0.177, -0.404], [1.804, 1.779, -0.059, 0.053]]) {
    box(x, y, z, 0.048, 0.196, 0.066, brass, 0, a)
    disc(k, x, y, z + 0.035, 0.015, 0.009, ink, 6)
  }
  valve(k, 1.444, 1.254, -0.11, 0.153)
  hose(k, [[1.465, 1.254, -0.23], [1.731, 1.211, -0.235], [1.782, 0.56, -0.21],
    [1.893, 0.414, -0.189], [2.335, 0.341, 0.012]], 0.065)
  hose(k, [[1.432, 1.263, -0.242], [1.13, 1.262, -0.24], [0.916, 1.164, -0.245],
    [0.906, 1.086, -0.239]], 0.043, '#945849')
  for (const s of [-1, 1]) {
    const x = 1.156 + s * 0.051
    pipe(k, [[x, 2.94, -0.311], [x, 2.56, -0.276], [x - 0.171, 2.449, -0.213],
      [0.681, 2.43 + s * 0.028, -0.18]], 0.033, s > 0 ? '#a4654c' : '#263344')
  }
  box(1.156, 2.627, -0.285, 0.205, 0.057, 0.112, brass, 0, -0.076)
  for (let i = 0; i < 3; i++)
    box(-0.946, 1.185 + 0.047 * i, 0.105, 0.427, 0.042, 0.415, [ink, '#d6c494', '#925645'][i], i * 0.11)
}

// The trolley sits tight against the original recovery wall, outside the
// two-metre walk from A1. Its outer dimensions also define the collider.
export function trolley(parent: T.Group, book: FieldBook) {
  const cart = mount(parent, 'Recovery supplies', -2.104, 0, 8.066, Math.PI)
  const k = kit(cart)
  const { box, drum, part } = k
  for (const s of [-1, 1]) for (const t of [-1, 1]) {
    const x = s * 0.564, z = t * 0.243
    disc(k, x, 0.107, z, 0.098, 0.074, ink)
    disc(k, x, 0.107, z + 0.041, 0.051, 0.022, silver)
    drum(x, 0.237, z, 0.031, 0.282, steel)
    drum(x, 0.715, z, 0.039, 1.033, silver)
    drum(x, 1.17, z, 0.047, 0.102, brass)
  }
  for (const y of [0.286, 0.853, 1.09]) {
    box(0, y, 0, 1.284, 0.069, 0.662, enamel)
    box(0, y + 0.035, -0.302, 1.208, 0.145, 0.062, steel)
    box(0, y + 0.04, 0.311, 1.231, 0.067, 0.042, silver)
  }
  box(0, 0.973, 0, 1.193, 0.171, 0.593, ink)
  for (const s of [-1, 1]) {
    box(s * 0.29, 0.967, 0.293, 0.565, 0.145, 0.068, steel)
    box(s * 0.29, 0.971, 0.35, 0.207, 0.031, 0.059, brass)
    pipe(k, [[s * 0.565, 1.175, 0.239], [s * 0.566, 1.289, 0.208],
      [s * 0.566, 1.289, -0.213], [s * 0.566, 1.176, -0.239]], 0.024, silver)
  }
  for (let i = 0; i < 3; i++) {
    const x = -0.404 + 0.365 * i
    drum(x, 0.527, 0.012, 0.12, 0.42, ['#896077', '#947054', steel][i], 0.105)
    drum(x, 0.75, 0.012, 0.099, 0.041, ink)
    for (const y of [0.367, 0.673]) drum(x, y, 0.012, 0.125, 0.028, silver)
    book.tag(cart, 8 + i, x, 0.536, 0.13, 0.175, 0.046 * i)
  }
  still(k, -0.338, 1.128, 0.022, '#974d82')
  for (let i = 0; i < 3; i++) {
    part(new T.CylinderGeometry(0.063, 0.063, 0.341, 14), ['#eee1bc', '#82adac', '#ebe9d8'][i],
      0.262, 1.187 + i * 0.111, -0.072, 0, half)
    disc(k, 0.266, 1.187 + i * 0.111, 0.006, 0.026, 0.022, '#b57550')
  }
  // An amber-lit specimen shelf, bolted into the bay above the cart.
  box(0, 2.277, -0.353, 1.459, 1.133, 0.147, ink)
  for (const y of [1.799, 2.791]) box(0, y, -0.131, 1.406, 0.075, 0.491, steel)
  for (const s of [-1, 1]) {
    box(s * 0.664, 2.298, -0.142, 0.087, 0.986, 0.455, enamel)
    box(s * 0.567, 2.686, 0.054, 0.289, 0.105, 0.088, enamel, 0, -s * 0.83)
  }
  box(0, 2.735, -0.126, 0.845, 0.043, 0.163, '+#ffcf73')
  for (let i = 0; i < 3; i++) preserve(k, -0.39 + 0.39 * i, 1.84, -0.092, i, true)
  k.finish()
}
