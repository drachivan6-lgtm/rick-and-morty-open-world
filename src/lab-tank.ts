import * as T from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { kit, mount, pipe, vessel } from './lab-kit'
import type { LabActions } from './lab-actions'
import { tank, sampler } from './underground-plan'
import { galleryRoom } from './tank-gallery'
import { bath } from './tank-bath'
import { tankPaint } from './lab-paint'
import { tankArt, type TankArt } from './tank-art'
import { disc, bezel, screw } from './lab-instruments'
import { machinery } from './tank-machinery'

const ink = '#101925', steel = '#455f69', rim = '#78969b', plate = '#293c4a'
const cyan = '+#71f6fc', brass = '#e0aa48', half = Math.PI / 2

function chamber(room: T.Group) {
  const base = mount(room, 'Sampling chamber', tank.x, 0, tank.z)
  const k = kit(base)
  const { drum, box, part } = k
  for (const [y, r, h, top, color] of [
    [0.045, 1.345, 0.09, 1.32, ink], [0.148, 1.32, 0.121, 1.204, steel],
    [0.222, 1.197, 0.03, 1.188, rim], [0.277, 1.051, 0.082, 1.043, ink],
    [0.362, 1.052, 0.091, 1.042, plate], [0.612, 1.048, 0.411, 0.85, steel],
    [0.837, 0.849, 0.046, 0.833, rim], [0.89, 0.817, 0.064, 0.817, ink],
    [0.942, 0.774, 0.042, 0.769, '+#4ea5ae'], [5.305, 0.766, 0.084, 0.766, rim],
    [5.389, 0.842, 0.086, 0.868, plate], [5.528, 0.89, 0.192, 1.042, steel],
    [5.681, 1.058, 0.12, 1.056, ink], [5.912, 0.826, 0.35, 0.78, plate],
  ] as const) drum(0, y, 0, r, h, color, top, y < 0.32 ? 16 : 24)
  for (let i = 0; i < 16; i++) {
    const a = i * Math.PI / 8, x = Math.sin(a), z = Math.cos(a)
    drum(x * 1.125, 0.247, z * 1.125, 0.033, 0.036, ink, 0.033, 6)
    box(0.934 * x, 0.612, 0.934 * z, 0.029, 0.42, 0.023, plate, a, 0, -0.452)
    box(x * 0.922, 5.51, z * 0.922, 0.076, 0.191, 0.06, ink, a, 0, 0.631)
    if (i % 2) box(x * 0.641, 5.295, z * 0.641, 0.276, 0.08, 0.13, cyan, a)
    if (i % 4 === 2) for (let j = -2; j <= 2; j++)
      box(x * 0.949 + Math.cos(a) * j * 0.051, 0.613, z * 0.949 - Math.sin(a) * j * 0.051,
        0.025, 0.21, 0.016, ink, a, 0, -0.452)
  }
  for (const side of [-1, 1]) {
    const z = side * 1.163
    part(new RoundedBoxGeometry(0.93, 0.248, 0.422, 1, 0.048), steel, 0, 0.221, z, 0, 0, side * 0.241)
    for (const x of [-0.344, 0, 0.344])
      part(new T.CylinderGeometry(0.036, 0.036, 0.025, 8), ink, x, 0.178, side * 1.375, 0, 0, half)
  }
  for (const s of [-1, 1]) {
    const conduit = new T.CatmullRomCurve3([
      new T.Vector3(-0.44, 0.805, s * 0.667), new T.Vector3(-0.493, 1.13, s * 0.749),
      new T.Vector3(-0.464, 3.48, s * 0.714), new T.Vector3(-0.442, 4.806, s * 0.753),
      new T.Vector3(-0.421, 5.535, s * 0.689),
    ])
    part(new T.TubeGeometry(conduit, 36, 0.041, 10), ink, 0, 0, 0)
    for (const t of [0.114, 0.364, 0.637, 0.871]) {
      const collar = new T.CylinderGeometry(0.068, 0.068, 0.093, 12)
      collar.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), conduit.getTangentAt(t)))
      const p = conduit.getPointAt(t)
      part(collar, brass, p.x, p.y, p.z)
    }
  }
  // Luminous seals, locking dogs and amber access lamps on both
  // approaches. The lower castings follow the slope of the plinth.
  drum(0, 5.259, 0, 0.689, 0.025, plate, 0.689, 64)
  drum(0, 5.238, 0, 0.304, 0.041, ink, 0.311, 32)
  drum(0, 5.191, 0, 0.114, 0.066, brass, 0.183, 16)
  drum(0, 5.144, 0, 0.082, 0.063, ink, 0.097, 16)
  for (const y of [0.953, 5.263]) {
    part(new T.CylinderGeometry(0.769, 0.769, 0.028, 64, 1, true), '+#86ffed', 0, y, 0)
    part(new T.TorusGeometry(0.652, 0.015, 8, 64), '+#bcfff8', 0, y < 1 ? 0.976 : 5.231, 0, 0, 0, half)
  }
  for (let i = 0; i < 8; i++) {
    const a = i * Math.PI / 4
    const lug = (y: number, r: number, w: number, h: number, d: number, color: string, pitch = 0) =>
      box(Math.sin(a) * r, y, Math.cos(a) * r, w, h, d, color, a, 0, pitch)
    lug(5.506, 0.97, 0.348, 0.18, 0.098, ink, 0.61)
    lug(5.475, 1.02, 0.292, 0.109, 0.055, '#ba672f', 0.61)
    for (let j = -1; j <= 1; j++) {
      const t = a + j * 0.082
      box(Math.sin(t) * 1.042, 5.452, Math.cos(t) * 1.042, 0.061, 0.059, 0.029, '+#ffce70', t, 0, 0.61)
    }
    if (i % 2) {
      lug(0.138, 1.238, 0.328, 0.149, 0.129, ink, -0.5)
      lug(0.159, 1.288, 0.233, 0.063, 0.044, '+#ffb23f', -0.5)
      continue
    }
    if (i === 2) continue
    lug(0.582, 0.978, 0.336, 0.423, 0.087, plate, -0.45)
    lug(0.683, 0.978, 0.201, 0.15, 0.052, steel, -0.45)
    lug(0.695, 1.006, 0.079, 0.071, 0.024, '+#ffc257', -0.45)
    lug(0.452, 1.084, 0.411, 0.198, 0.185, ink, -0.34)
    lug(0.47, 1.16, 0.34, 0.136, 0.082, '#b57538', -0.34)
    for (let j = -2; j <= 2; j++) {
      const t = a + j * 0.047
      box(Math.sin(t) * 1.204, 0.484, Math.cos(t) * 1.204, 0.039, 0.055, 0.027, '+#ffcd68', t, 0, -0.34)
    }
  }
  for (const a of [0.72, 2.48]) for (let j = 0; j <= 40; j++) {
    box(0.74 * Math.sin(a), 1.11 + 0.1 * j, 0.74 * Math.cos(a),
      j % 5 ? 0.063 : 0.159, j % 5 ? 0.008 : 0.014, 0.006, '+#b0e9da', a)
  }
  k.finish()
  return bath(base)
}

function terminal(room: T.Group, art: TankArt) {
  const station = mount(room, 'Sampling terminal', sampler.x, 0, sampler.z, half)
  const k = kit(station)
  for (const s of [-1, 1]) {
    const x = s * 0.272
    k.box(x, 0.289, 0.037, 0.188, 0.105, 0.32, ink)
    k.box(x, 0.464, 0.062, 0.096, 0.364, 0.098, rim, 0, 0, 0.25)
    k.box(x, 0.801, 0.041, 0.118, 0.422, 0.103, steel, 0, 0, -0.323)
    for (const [y, z] of [[0.35, 0.034], [0.617, 0.103], [0.949, -0.029]]) {
      k.part(new T.CylinderGeometry(0.078, 0.078, 0.137, 16), ink, x, y, z, 0, half)
      k.part(new T.CylinderGeometry(0.042, 0.042, 0.151, 8), brass, x, y, z, 0, half)
    }
    pipe(k, [[x, 0.69, -0.282], [x, 0.937, -0.291], [x, 1.031, -0.144]], 0.024, ink)
  }
  k.finish(true)
  const face = mount(station, 'Sample depth indicator', 0, 1.213, -0.016)
  face.rotation.x = -0.484
  const p = kit(face)
  p.part(new RoundedBoxGeometry(0.941, 0.673, 0.169, 3, 0.061), plate, 0, 0, 0)
  bezel(p, 0, 0, 0.077, 0.901, 0.633, 0.063, 0.039, 0.035, steel)
  bezel(p, 0, 0, 0.109, 0.831, 0.561, 0.041, 0.024, 0.028, ink)
  p.box(0, 0, 0.115, 0.808, 0.538, 0.035, '+#07203a')
  bezel(p, 0, 0, 0.133, 0.759, 0.481, 0.023, 0.004, 0.002, '+#2096ad')
  for (const s of [-1, 1]) for (const t of [-1, 1])
    screw(p, s * 0.419, t * 0.287, 0.124, 0.012)
  art.scope(face)

  // A graduated depth track and a sample trace flank the CRT.
  p.box(-0.253, 0, 0.135, 0.008, 0.409, 0.003, '+#2dbabf')
  for (let j = 0; j <= 24; j++) {
    const w = j % 4 ? 0.025 : 0.057
    p.box(-0.277 - w / 2, 0.198 - j * 0.0165, 0.135, w, j % 4 ? 0.003 : 0.006, 0.003, cyan)
    if (!(j % 4)) p.box(-0.351, 0.198 - j * 0.0165, 0.135, 0.009, 0.009, 0.003, '+#ffa947')
  }
  for (let i = 0; i < 8; i++) {
    const y = 0.069 + i * 0.019
    p.box(0.272, y, 0.135, 0.144, 0.011, 0.003, '+#11516a')
    const w = 0.085 + 0.048 * Math.sin(i * 2.64)
    p.box(0.2 + w / 2, y, 0.138, w, 0.011, 0.003, i === 7 ? '+#ffc255' : '+#56f9db')
  }
  const trace = Array.from({ length: 60 }, (_, i) =>
    [-0.205 + i * 0.006, -0.194 + 0.021 * Math.sin(i * 0.5) * Math.cos(i * 0.19), 0.137])
  pipe(p, trace, 0.0025, cyan)
  for (let j = 0; j < 5; j++) p.box(-0.204 + j * 0.09, -0.191, 0.134, 0.002, 0.059, 0.002, '+#166477')

  disc(p, 0.27, -0.094, 0.141, 0.088, 0.024, ink, 32)
  disc(p, 0.27, -0.094, 0.159, 0.079, 0.024, brass, 32)
  disc(p, 0.27, -0.094, 0.174, 0.064, 0.011, ink, 32)
  for (let i = -10; i <= 10; i++) {
    const a = i * 0.229
    p.box(0.27 + 0.098 * Math.sin(a), -0.094 + 0.098 * Math.cos(a), 0.136,
      0.008, i % 5 ? 0.012 : 0.021, 0.005, i > 7 ? '+#ef5d37' : '+#ffb647', 0, -a)
  }

  p.box(0, -0.374, 0.005, 0.739, 0.127, 0.159, steel)
  p.box(-0.098, -0.374, 0.092, 0.327, 0.097, 0.025, ink)
  for (let i = -1; i <= 1; i++) {
    const x = -0.098 + 0.094 * i
    p.box(x, -0.373, 0.112, 0.074, 0.068, 0.031, plate)
    p.box(x, -0.372, 0.132, 0.048, 0.042, 0.012, i ? '+#ff9b29' : cyan)
    p.box(x, -0.361, 0.14, 0.031, 0.006, 0.004, '+#ffefcc')
    const wheel = 0.201 + i * 0.068
    p.part(new T.CylinderGeometry(0.047, 0.047, 0.039, 16), i ? brass : rim, wheel, -0.374, 0.084, 0, half)
    for (let j = -3; j <= 3; j++)
      p.box(wheel, -0.374 + 0.047 * Math.sin(j * 0.375), 0.084 + 0.047 * Math.cos(j * 0.375),
        0.039, 0.005, 0.004, plate, 0, 0, -j * 0.375)
  }
  for (const s of [-1, 1]) screw(p, s * 0.332, -0.373, 0.085, 0.012)
  // Short, broken strips of bare metal at the rolled edge.
  for (const [x, y, w] of [[-0.314, 0.311, 0.122], [0.169, 0.31, 0.045],
    [0.212, 0.312, 0.017], [-0.356, -0.311, 0.035], [0.39, -0.307, 0.019]])
    p.box(x, y, 0.122, w, 0.004, 0.004, '#dfc294')
  p.finish()
  const cursor = mount(face, 'Probe readout', -0.253, 0, 0.15)
  const c = kit(cursor, true)
  c.box(0, 0, 0, 0.071, 0.029, 0.013, ink)
  c.box(0, 0, 0.009, 0.066, 0.022, 0.007, '+#ffa92e')
  c.box(0, 0.004, 0.013, 0.058, 0.007, 0.002, '+#ffeab0')
  c.finish()
  const button = new T.Mesh(new T.CylinderGeometry(0.052, 0.055, 0.032, 32), new T.MeshBasicMaterial())
  button.rotation.x = half
  button.position.set(0.27, -0.094, 0.193)
  face.add(button)
  const cap = kit(button, true)
  cap.oval(-0.014, 0.016, -0.031, 0.017, 0.002, 0.005, '+#fff0c7')
  for (const s of [-1, 1]) cap.box(0.011 * s, 0.017, 0.007, 0.03, 0.003, 0.009, ink, s * 0.66)
  cap.finish()
  return (depth: number, on: boolean) => {
    cursor.position.y = 0.198 - 0.396 * depth
    button.material.color.set(on ? '#7afece' : '#ffae4f')
    button.position.z = on ? 0.184 : 0.2
    button.rotation.y = on ? Math.PI : 0
  }
}

function samplingHead(room: T.Group) {
  const probe = mount(room, 'Sampling probe', tank.x, 4.36, tank.z)
  const k = kit(probe, true)
  for (const [y, r, h, color] of [[0.594, 0.081, 0.131, plate], [0.505, 0.143, 0.067, rim],
    [0.287, 0.187, 0.378, steel], [0.081, 0.164, 0.059, brass], [-0.017, 0.131, 0.141, ink],
    [-0.137, 0.177, 0.119, steel], [-0.219, 0.098, 0.079, brass], [-0.341, 0.121, 0.061, plate]] as const)
    k.drum(0, y, 0, r, h, color, r, 12)
  for (let i = 0; i < 6; i++) {
    const a = i * Math.PI / 3
    k.box(Math.sin(a) * 0.186, 0.291, Math.cos(a) * 0.186, 0.074, 0.253, 0.031, ink, a)
    k.box(Math.sin(a) * 0.203, 0.291, Math.cos(a) * 0.203, 0.039, 0.202, 0.011, cyan, a)
  }
  for (const y of [0.489, 0.104, -0.181, -0.321]) {
    const r = y > 0 ? 0.188 : y > -0.2 ? 0.177 : 0.128
    k.drum(0, y, 0, r, 0.024, '#df9744', r, 24)
  }
  for (let j = 0; j < 5; j++) k.drum(0, 0.548 + j * 0.023, 0, 0.087, 0.009, ink)
  const vial = vessel(probe, 0.101, 0.509, '#c2fbff')
  vial.renderOrder = 2
  vial.rotation.x = Math.PI
  vial.position.y = -0.237
  const sample = new T.Mesh(new T.CapsuleGeometry(0.086, 0.193, 5, 16), new T.MeshBasicMaterial({ color: '#49e2cc' }))
  sample.position.y = -0.55
  probe.add(sample)
  for (let i = 0; i < 3; i++) {
    const jaw = mount(probe, 'Probe finger ' + (i + 1), 0, -0.139, 0, i * Math.PI * 2 / 3)
    const j = kit(jaw, true)
    j.box(0, -0.083, 0.196, 0.086, 0.261, 0.087, rim, 0, 0, -0.711)
    j.box(0, -0.245, 0.273, 0.083, 0.171, 0.073, steel)
    j.box(0, -0.387, 0.231, 0.084, 0.159, 0.069, brass, 0, 0, 0.556)
    for (const [y, z] of [[0, 0.121], [-0.169, 0.273]]) {
      j.part(new T.CylinderGeometry(0.062, 0.062, 0.111, 12), plate, 0, y, z, 0, half)
      j.part(new T.CylinderGeometry(0.028, 0.028, 0.119, 8), brass, 0, y, z, 0, half)
    }
    for (const s of [-1, 1]) {
      j.box(s * 0.043, -0.244, 0.273, 0.007, 0.082, 0.026, ink)
      j.box(s * 0.048, -0.244, 0.273, 0.006, 0.059, 0.013, '+#ffc451')
    }
    j.box(0, -0.46, 0.18, 0.088, 0.031, 0.082, ink, 0, 0, 0.556)
    j.finish()
  }
  for (let i = 0; i < 6; i++)
    k.box(0.103, -0.391 - i * 0.042, 0, 0.006, 0.006, i % 2 ? 0.023 : 0.041, '+#aafff8')
  k.finish()
  const tether = new T.Mesh(new T.CylinderGeometry(0.039, 0.039, 1, 12), new T.MeshLambertMaterial({ color: ink }))
  tether.name = 'Probe tether'
  room.add(tether)
  return (depth: number, filled: boolean) => {
    probe.position.y = 4.36 - 2.368 * depth
    const end = probe.position.y + 0.614
    tether.scale.y = 5.411 - end
    tether.position.set(tank.x, end + tether.scale.y / 2, tank.z)
    sample.visible = filled
  }
}

export function tankLab(scene: T.Scene, loader: Pick<T.TextureLoader, 'load'> = new T.TextureLoader()) {
  const room = new T.Group()
  room.name = 'Tank lab'
  scene.add(room)
  tankPaint(room)
  const art = tankArt(room, loader)
  galleryRoom(room)
  machinery(room, art)
  const aerate = chamber(room)
  const readout = terminal(room, art)
  const lower = samplingHead(room)
  return (state: LabActions, time: number, reduced: boolean) => {
    const depth = T.MathUtils.smoothstep(state.probe, 0, 1)
    aerate(reduced ? 0 : time)
    readout(depth, state.sampling)
    lower(depth, state.sampled)
  }
}
