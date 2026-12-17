import * as T from 'three'
import { kit, mount, pipe, type Kit } from './lab-kit'
import { disc, screw } from './lab-instruments'
import { lettering } from './control-lettering'
import { gallery, tankTreads } from './underground-plan'

const ironGate = '#192734', ink = '#0e1722', frame = '#263843', steel = '#47616a', silver = '#728d91'
const copper = '#ce8843'
const teal = '+#71f6e0', ice = '+#c5ffff', amber = '+#ffbb57', half = Math.PI / 2

function lift(room: T.Group) {
  const shaft = mount(room, 'Freight lift', 9.17, 0, -0.94, half)
  const k = kit(shaft)
  const { box } = k
  box(0, 3.076, -0.879, 1.864, 6.15, 0.137, frame)
  box(0, 4.599, 0, 1.869, 3.106, 1.88, '#3f453e')
  box(0, 0.053, 0, 1.895, 0.106, 1.979, frame)
  box(0, 0.117, 0, 1.541, 0.029, 1.812, '+#865136')
  box(0, 1.507, -0.803, 1.588, 2.872, 0.045, '+#604033')
  for (const s of [-1, 1]) {
    const x = s * 0.847
    box(x, 1.537, 0, 0.172, 3.074, 1.832, '#534e40')
    box(s * 0.746, 1.519, -0.027, 0.043, 2.795, 1.594, '+#885039')
    box(x, 1.561, 0.881, 0.214, 3.121, 0.163, frame)
    box(x, 1.588, 0.961, 0.043, 2.84, 0.011, amber)
    box(x, 0.182, 0.923, 0.224, 0.357, 0.187, ink)
    box(x, 0.202, 1.022, 0.098, 0.132, 0.017, amber)
    box(s * 0.661, 1.44, -0.777, 0.039, 2.574, 0.043, '#be8555')
    for (const y of [3.232, 4.645, 5.769]) box(0, y, s * 0.942, 1.904, 0.092, 0.031, ink)
  }
  for (const s of [-1, 1]) {
    for (const y of [0.432, 2.682, 3.021]) screw(k, s * 0.907, y, 0.97, 0.023)
    for (const y of [3.443, 4.675, 5.794]) {
      box(s * 0.851, y, 0.953, 0.128, 0.259, 0.068, ironGate)
      box(s * 0.851, y, 0.992, 0.059, 0.164, 0.018, copper)
      screw(k, s * 0.851, y, 1.002)
    }
    for (const y of [0.371, 2.41]) box(0, y, -0.764, 1.49, 0.051, 0.032, '#ae653a')
    box(s * 0.58, 1.53, -0.76, 0.039, 1.384, 0.042, '+#ffa942')
  }
  for (let j = -5; j <= 5; j++)
    box(j * 0.128, 0.113, 0.939, 0.066, 0.018, 0.091, '#de9e48', 0.41)
  box(0, 1.046, -0.709, 1.49, 0.042, 0.041, '#d68a52')
  box(0, 2.847, 0, 1.813, 0.178, 1.716, ink)
  box(0, 2.741, 0, 0.992, 0.048, 0.608, '+#ffe1a3')
  box(0, 2.916, 0.89, 1.588, 0.393, 0.159, frame)
  for (let i = 0; i < 4; i++) box(0, 2.795 + i * 0.078, 0.981, 1.103, 0.04, 0.032, ink)
  for (let j = -2; j <= 2; j++) {
    box(j * 0.326, 4.533, 0.944, 0.055, 2.528, 0.036, frame)
    box(j * 0.326, 5.323, 0.974, 0.174, 0.351, 0.043, ink)
    for (let i = 0; i < 5; i++) box(j * 0.326, 5.19 + i * 0.065, 0.997, 0.141, 0.023, 0.029, steel)
  }
  k.finish(true)
  const gate = mount(shaft, 'Scissor gate', 0, 0.136, 0.84)
  const g = kit(gate)
  for (const x of [-0.704, 0, 0.704]) g.box(x, 1.278, 0, 0.047, 2.557, 0.065, ironGate)
  for (const y of [0.019, 2.533]) g.box(0, y, 0, 1.471, 0.058, 0.08, ink)
  // Two layers of jointed straps cross at rivets. The gate stays shut.
  for (let i = -4; i < 4; i++) for (let j = 0; j < 6; j++) {
    const x = (i + 0.5) * 0.176, y = 0.238 + j * 0.413
    for (const s of [-1, 1]) g.box(x, y, s * 0.014, 0.024, 0.455, 0.021, '#b48a54', 0, s * 0.403)
    g.part(new T.CylinderGeometry(0.021, 0.021, 0.026, 8), ironGate, x, y, 0.029, 0, 0, half)
  }
  g.box(0, 1.279, 0.051, 0.144, 0.362, 0.043, ink)
  g.box(0, 1.279, 0.078, 0.099, 0.329, 0.039, '#9d7042')
  for (const y of [1.161, 1.397]) screw(g, 0, y, 0.099)
  disc(g, 0, 1.279, 0.1, 0.04, 0.032, ironGate, 8)
  disc(g, 0, 1.279, 0.12, 0.02, 0.013, amber)
  g.finish()
  const call = mount(shaft, 'Lift call plate', 0.826, 1.419, 0.998)
  const c = kit(call)
  c.box(0, 0, 0, 0.259, 0.478, 0.122, ink)
  c.box(0, 0, 0.067, 0.226, 0.438, 0.042, steel)
  c.box(0, 0.044, 0.092, 0.172, 0.273, 0.017, '+#147a62')
  c.box(0, 0.031, 0.107, 0.028, 0.142, 0.013, '+#a5ffae')
  for (const s of [-1, 1]) {
    c.box(s * 0.031, 0.087, 0.107, 0.024, 0.093, 0.014, '+#a5ffae', 0, 0.76 * s)
    c.box(s * 0.049, -0.158, 0.094, 0.055, 0.02, 0.011, s === 1 ? amber : ink)
  }
  for (const x of [-0.089, 0.089]) for (const y of [-0.197, 0.192]) screw(c, x, y, 0.09, 0.01)
  c.finish()
}

function deck(room: T.Group, name: string, x: number, z: number, length: number, width: number, yaw: number) {
  const walkway = mount(room, name, x, gallery.height, z, yaw)
  const k = kit(walkway)
  for (const s of [-1, 1]) {
    const edge = s * (width / 2 - 0.051)
    k.box(0, -0.104, edge, length, 0.206, 0.102, frame)
    k.box(0, -0.055, edge, length, 0.023, 0.112, silver)
    k.box(0, -0.186, edge, length, 0.029, 0.119, ink)
  }
  const count = Math.floor(length / 0.102)
  for (let i = 0; i < count; i++)
    k.box(-length / 2 + (i + 0.5) * length / count, -0.032, 0, 0.066, 0.064, width - 0.191, steel)
  for (let i = -3; i <= 3; i++) k.box(0, -0.082, width * i / 9, length, 0.054, 0.033, frame)
  // A break in the north rail leads straight onto the staircase.
  const span = yaw ? length : length - 2.8
  const center = yaw ? 0 : -0.26
  const zRail = width / 2 - 0.043
  for (const y of [0.071, 0.557, 1.046])
    k.part(new T.CylinderGeometry(0.028, 0.028, span, 12), y > 1 ? silver : steel, center, y, zRail, 0, half)
  const posts = Math.ceil(span / 1.2)
  for (let i = 0; i <= posts; i++) {
    const u = center + span * (i / posts - 0.5)
    k.drum(u, 0.522, zRail, 0.027, 1.056, silver)
    k.box(u, 0.104, zRail, 0.083, 0.204, 0.073, frame)
    k.drum(u, 0.202, zRail, 0.042, 0.057, copper, 0.042, 10)
    k.part(new T.CylinderGeometry(0.036, 0.036, 0.134, 12), frame, u, 1.046, zRail, 0, half)
    k.box(u, -0.114, zRail + 0.048, 0.095, 0.04, 0.017, i % 2 ? amber : teal)
  }
  k.finish(true)
}

function stairs(room: T.Group) {
  const stair = mount(room, 'Gallery stairs', 0, 0, 0)
  const k = kit(stair)
  const { edge, height, count, run, width, x } = gallery
  const angle = Math.atan2(height, count * run)
  for (const [i, [, y, z, , h]] of tankTreads.entries()) {
    const top = y + h / 2
    k.box(x, top - 0.036, z, width, 0.072, run, frame)
    for (const offset of [-0.089, 0, 0.089]) k.box(x, top - 0.002, z + offset, width - 0.126, 0.009, 0.029, steel)
    k.box(x, top - 0.023, z + run / 2, width - 0.03, 0.045, 0.033, i % 4 ? silver : '#e3b25a')
    if (i % 2) continue
    for (const s of [-1, 1]) {
      const px = x + s * (width / 2 - 0.033)
      k.drum(px, top + 0.477, z, 0.028, 1.133, steel)
      k.drum(px, top + 0.193, z, 0.041, 0.044, copper, 0.041, 10)
      k.part(new T.CylinderGeometry(0.045, 0.045, 0.176, 12), frame, px, top + 1.04, z, 0, 0, half + angle)
      k.part(new T.CylinderGeometry(0.039, 0.039, 0.139, 6), silver, px, top - 0.127, z, 0, half)
      k.box(px, top + 0.096, z, 0.078, 0.242, 0.086, ink)
    }
  }
  for (const s of [-1, 1]) {
    const px = x + s * (width / 2 - 0.033)
    const length = Math.hypot(count * run, height)
    const center = edge + count * run / 2
    k.box(px, height / 2 - 0.036, center, 0.114, 0.223, length, ironGate, 0, 0, angle)
    // Curl the open end of the rail down into the bottom upright.
    pipe(k, [[px, 1.135, edge + count * run], [px, 1.063, edge + count * run + 0.057],
      [px, 0.947, edge + count * run + 0.032], [px, 0.89, edge + count * run - run / 2]], 0.034, silver)
    for (const y of [0.552, 1.04]) {
      k.part(new T.CylinderGeometry(0.034, 0.034, length, 12), silver, px,
        height / 2 + 0.095 + y, center, 0, 0, half + angle)
      k.box(px, height + y, edge, 0.057, 0.061, 0.343, silver)
    }
  }
  k.finish(true)
}

function windows(room: T.Group) {
  const lights = mount(room, 'Gallery light bank', 11.62, 4.583, -9.369)
  const k = kit(lights)
  k.box(0, 0, 0, 3.469, 2.216, 0.13, frame)
  k.box(0, 0, 0.083, 3.317, 2.066, 0.079, ink)
  for (const x of [-1.035, 0, 1.035]) for (const y of [-0.473, 0.473]) {
    k.box(x, y, 0.124, 1.014, 0.925, 0.044, ironGate)
    for (const [z, r, color] of [[0.149, 0.422, ink], [0.185, 0.383, steel],
      [0.219, 0.348, '+#6bd4e3'], [0.234, 0.323, '+#87edf4']] as const)
      k.part(new T.CylinderGeometry(r, r, 0.041, 32), color, x, y, z, 0, 0, half)
    for (const s of [-1, 1]) k.box(x + s * 0.376, y, 0.229, 0.086, 0.115, 0.063, silver)
    k.oval(x - 0.151, y + 0.144, 0.257, 0.047, 0.096, 0.009, '+#ffffff', -0.679)
    k.oval(x - 0.213, y + 0.026, 0.257, 0.021, 0.022, 0.009, '+#ffffff')
    for (const s of [-1, 1]) screw(k, x + s * 0.376, y, 0.262, 0.02)
  }
  k.finish(true)
  const glow = new T.Mesh(new T.PlaneGeometry(5.77, 4), new T.ShaderMaterial({
    transparent: true, depthWrite: false, blending: T.AdditiveBlending,
    vertexShader: `varying vec2 p;
      void main(){p = uv - .5; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.);}`,
    fragmentShader: `varying vec2 p;
      void main(){float a = max(0.,1. - 4. * dot(p,p)); gl_FragColor = vec4(.24,.91,1.,.206*a*a);}`,
  }))
  glow.position.z = 0.341
  lights.add(glow)
}

function relay(room: T.Group, name: string, x: number, z: number, yaw: number) {
  const unit = mount(room, name, x, 4.288, z, yaw)
  const k = kit(unit)
  k.box(0, 0, 0, 1.422, 1.576, 0.218, ironGate)
  for (let i = 0; i < 4; i++) {
    const y = 0.568 - i * 0.372
    k.box(0, y, 0.114, 1.26, 0.334, 0.052, steel)
    k.box(0.291, y, 0.15, 0.502, 0.26, 0.033, ink)
    for (let j = 0; j < 5; j++) {
      k.box(0.291, y + 0.047 * (j - 2), 0.172, 0.377, 0.022, 0.028, frame)
      k.box(-0.541 + j * 0.112, y + 0.054, 0.154, 0.071, 0.095, 0.023, (i + j) % 4 ? teal : amber)
      k.box(-0.541 + j * 0.112, y - 0.061, 0.161, 0.073, 0.058, 0.053, ink)
    }
  }
  k.finish(true)
}

function ducts(k: Kit) {
  // Couplings follow the bend so the bands stay normal to the duct.
  const runs = [
    [[9.55, 5.827, -4.45], [10.923, 5.537, -4.57], [12.138, 5.21, -4.81],
      [13.844, 5.589, -5.7], [15.069, 5.637, -5.76]],
    [[9.55, 5.951, -4.45], [10.72, 5.544, -3.27], [12.477, 5.265, -2.874],
      [14.044, 5.593, -2.093], [15.062, 5.542, -1.997]],
    [[9.55, 5.854, -4.45], [9.671, 5.637, -3.161], [9.505, 5.47, -2.403], [9.356, 5.625, -1.736]],
    [[9.55, 5.883, -4.45], [9.765, 5.59, -6.097], [9.225, 5.567, -7.351], [8.829, 5.784, -9.436]],
  ]
  for (const [i, points] of runs.entries()) {
    const curve = new T.CatmullRomCurve3(points.map(([x, y, z]) => new T.Vector3(x, y, z)))
    const r = i === 1 ? 0.217 : 0.287
    k.part(new T.TubeGeometry(curve, 44, r, 16), frame, 0, 0, 0)
    const length = curve.getLength()
    for (let d = 0.367; d < length; d += 0.681) {
      const t = d / length, center = curve.getPointAt(t)
      const band = new T.CylinderGeometry(r + 0.019, r + 0.019, 0.068, 16)
      band.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), curve.getTangentAt(t)))
      k.part(band, d > 0.96 && d < 1.26 || d > 3.54 && d < 3.86 ? copper : steel, center.x, center.y, center.z)
    }
  }
  for (let j = 0; j < 4; j++) {
    const x = 10.434 + j * 0.183
    pipe(k, [[x, 6.147, -0.61], [x, 5.206 - j * 0.153, -1.643],
      [x + 0.473, 4.784 - j * 0.144, -3.316], [10.128, 5.722, -4.546]], j ? 0.035 : 0.059, ink)
  }
}

export function galleryRoom(room: T.Group) {
  lift(room)
  deck(room, 'North catwalk', 11.04, -8.74, 7.92, 1.36, 0)
  deck(room, 'West catwalk', 7.65, -3.82, 8.48, 1.14, half)
  stairs(room)
  windows(room)
  relay(room, 'Gallery relays', 7.19, -5.15, half)
  relay(room, 'Motor relays', 8.863, -9.326, 0)
  const k = kit(room)
  ducts(k)
  // Two return pipes enter the lift shaft above the Control door. The
  // wall below the trim remains flush for walking and portal placement.
  for (let j = 0; j < 2; j++) {
    const y = 4.386 + j * 0.289
    pipe(k, [[10, y, 0.106], [13.15, y, 0.106], [14.43, y, 0.095],
      [14.718, y, -0.169], [14.756, y, -1.319], [14.739, 4.433, -3.427 - j * 0.58],
      [14.757, 4.856, -3.701 - j * 0.58], [14.757, 5.861, -3.701 - j * 0.58]], 0.092, j ? steel : ironGate)
    for (const x of [10.26, 11.73, 13.74])
      k.part(new T.CylinderGeometry(0.118, 0.118, 0.096, 12), x < 11 ? copper : silver, x, y, 0.106, 0, half)
  }
  for (const x of [11.73, 13.74]) {
    k.box(x, 4.53, 0.244, 0.152, 0.824, 0.081, ink)
    k.box(x, 4.53, -0.017, 0.064, 0.629, 0.054, steel)
  }
  const { box } = k
  // Put the destination on the exposed edge of the catwalk above the door.
  box(11.75, 3.007, -8.031, 1.462, 0.303, 0.108, ink)
  lettering(k, 'BOTANY', 11.75, 3.007, -7.965, 0.143, ice)
  // Raised service lines run from the reservoirs under the west gallery.
  box(7.156, 1.64, -4.104, 0.151, 2.844, 4.196, frame)
  box(7.148, 3.369, -4.495, 0.141, 1.226, 9.813, ironGate)
  for (const z of [-5.372, -3.321, -2.251]) {
    box(7.232, 1.403, z, 0.126, 2.798, 0.111, ink)
    for (const y of [0.61, 1.452, 2.395]) box(7.309, y, z, 0.088, 0.087, 0.338, steel)
  }
  for (let i = 0; i < 3; i++) {
    const y = 0.418 + i * 0.235
    pipe(k, [[8.472, y, -8.529], [7.784, y, -8.529], [7.396, y, -8.29], [7.361, y, -6.511],
      [7.361, y, -3.127], [7.372, y + 0.269, -2.636 + i * 0.196],
      [7.364, 1.768, -2.612 + i * 0.181], [7.367, 3.068, -2.618 + i * 0.177]], 0.064, i === 1 ? steel : ink)
    k.part(new T.CylinderGeometry(0.109, 0.109, 0.156, 12), steel, 8.311, y, -8.529, 0, half)
    for (const z of [-3.319, -5.372]) k.part(new T.CylinderGeometry(0.086, 0.086, 0.087, 12),
      silver, 7.361, y, z, 0, 0, half)
    box(7.282, 1.89, -4.273 + i * 0.427, 0.119, 1.347, 0.38, ironGate)
    for (let j = 0; j < 11; j++) box(7.349, 1.389 + j * 0.098, -4.273 + i * 0.427, 0.061, 0.043, 0.29, steel)
  }
  for (const z of [-5.372, -3.321]) {
    for (const y of [0.418, 0.653, 0.888]) {
      k.part(new T.CylinderGeometry(0.088, 0.088, 0.047, 12), copper, 7.361, y, z + 0.065, 0, 0, half)
    }
  }
  box(7.994, 1.461, -5.862, 0.17, 2.922, 0.17, frame)
  for (const s of [-1, 1]) box(7.994, 2.688, -5.862 + s * 0.319, 0.121, 0.881, 0.12, steel, 0, 0, s * 0.763)
  for (let i = 0; i < 6; i++) {
    const z = -8.586 + 1.625 * i
    box(11.04, 6.053, z, 7.824, 0.176, 1.563, frame)
    box(11.04, 5.92, z - 0.749, 7.803, 0.151, 0.163, ink)
    for (const x of [7.865, 14.218]) {
      box(x, 5.854, z, 0.435, 0.198, 1.212, ink)
      for (const s of [-1, 1]) box(x + s * 0.082, 5.743, z, 0.085, 0.034, 0.986, i % 2 ? '+#53999e' : ice)
    }
    for (const x of [7.136, 14.944]) {
      box(x, 4.946, z, 0.122, 1.918, 1.584, frame)
      box(x, 5.226, z, 0.149, 0.541, 1.166, ink)
      for (let j = -2; j <= 2; j++) box(x, 5.226 + 0.091 * j, z, 0.164, 0.043, 1.041, steel)
    }
  }
  for (const z of [-9.36, 0.365]) {
    for (let i = 0; i < 5; i++) box(7.877 + 1.581 * i, 4.957, z, 1.528, 1.941, 0.139, frame)
  }
  k.finish(true)
}
