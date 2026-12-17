import * as T from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { kit, type Kit } from './lab-kit'
import { archive, chairYaw, reader } from './underground-plan'

const ink = '#152737'
const ivory = '#fffffc'
const alloy = '#889baa'
const mint = '#93ffcb'
const diode = '+#56ffea'
const half = Math.PI / 2

function hardware(k: Kit) {
  function pad(x: number, y: number, z: number, w: number, h: number, d: number,
    radius: number, color: string, pitch = 0) {
    k.part(new RoundedBoxGeometry(w, h, d, 2, radius), color, x, y, z, 0, 0, pitch)
  }
  function disc(x: number, y: number, z: number, r: number, d: number, color: string, yaw = half) {
    k.part(new T.CylinderGeometry(r, r, d, 24), color, x, y, z, yaw, 0, half)
  }
  function cable(points: number[][], r: number, color: string) {
    const curve = new T.CatmullRomCurve3(points.map(([x, y, z]) => new T.Vector3(x, y, z)))
    k.part(new T.TubeGeometry(curve, 36, r, 8), color, 0, 0, 0)
  }
  return { pad, disc, cable }
}

export function recliner(room: T.Group) {
  const seat = new T.Group()
  seat.rotation.y = chairYaw
  room.add(seat)
  const k = kit(seat)
  const { drum, box } = k
  const { pad, disc } = hardware(k)
  drum(0, 0.045, 0, 0.42, 0.09, ink, 0.41, 48)
  drum(0, 0.124, 0, 0.41, 0.075, '#598189', 0.29, 48)
  drum(0, 0.18, 0, 0.29, 0.05, ink)
  drum(0, 0.205, 0, 0.225, 0.027, diode)
  drum(0, 0.315, 0, 0.19, 0.2, alloy, 0.145)
  drum(0, 0.4, 0, 0.18, 0.06, '#354455')
  drum(0, 0.47, 0, 0.12, 0.09, '#c3e6ee')
  pad(0, 0.548, 0, 0.54, 0.14, 0.57, 0.058, ink)

  // Sweep the shell, piping and cushions along one continuous side profile.
  // Distances on the spline are measured from the shoulders toward the feet.
  const path = new T.CatmullRomCurve3([
    [1.525, -0.738], [1.26, -0.594], [0.87, -0.475], [0.682, -0.265],
    [0.653, 0.041], [0.705, 0.445], [0.672, 0.72], [0.513, 1.113],
  ].map(([y, z]) => new T.Vector3(0, y, z)))
  function strip(from: number, to: number, width: number, thickness: number, lift: number, color: string) {
    const length = path.getLength() * (to - from)
    const g = new T.BoxGeometry(width, thickness, length, 12, 4, Math.ceil(length * 24))
    const { position, normal } = g.attributes
    const radius = Math.min(0.043, thickness * 0.46)
    const inner = new T.Vector3(width, thickness, length).multiplyScalar(0.5).subScalar(radius)
    const low = inner.clone().negate()
    const v = new T.Vector3(), core = new T.Vector3(), n = new T.Vector3()
    for (let i = 0; i < position.count; i++) {
      v.fromBufferAttribute(position, i)
      core.copy(v).clamp(low, inner)
      n.copy(v).sub(core).normalize()
      v.copy(core).addScaledVector(n, radius)
      const u = from + (v.z / length + 0.5) * (to - from)
      const p = path.getPointAt(u), t = path.getTangentAt(u)
      position.setXYZ(i, v.x, p.y + (lift + v.y) * t.z, p.z - (lift + v.y) * t.y)
      normal.setXYZ(i, n.x, n.y * t.z + n.z * t.y, -n.y * t.y + n.z * t.z)
    }
    k.part(g, color, 0, 0, 0)
  }
  strip(0.012, 0.99, 0.822, 0.14, -0.038, '#697583')
  strip(0, 1, 0.844, 0.112, 0.028, ivory)
  strip(0.017, 0.987, 0.735, 0.047, 0.08, '#33575a')
  const seams = [0.024, 0.18, 0.318, 0.466, 0.646, 0.811, 0.98]
  for (let i = 1; i < seams.length; i++)
    strip(seams[i - 1], seams[i], 0.706, 0.098, 0.119, mint)
  // Removable back plate and cooling slots, visible from the far racks.
  pad(0, 1.189, -0.711, 0.554, 0.513, 0.077, 0.038, '#435568', -0.39)
  pad(0, 1.192, -0.727, 0.534, 0.489, 0.067, 0.029, alloy, -0.39)
  for (let i = 0; i < 5; i++)
    box(0, 1.097 + i * 0.041, -0.731 - i * 0.017, 0.344, 0.018, 0.028, ink, 0, 0, -0.39)
  const tilt = -0.49
  for (const s of [-1, 1]) {
    box(s * 0.205, 1.56, -0.75, 0.069, 0.32, 0.068, alloy, 0, 0, tilt)
    for (const [y, z, r] of [[1.292, -0.59, 0.069], [0.676, -0.295, 0.036], [0.681, 0.56, 0.029]]) {
      disc(s * 0.418, y, z, r, 0.023, ink)
      disc(s * 0.431, y, z, r * 0.74, 0.012, diode)
    }
    pad(s * 0.313, 1.352, -0.463, 0.076, 0.223, 0.066, 0.019, '#31656a', tilt)
    for (const offset of [-0.047, 0.047])
      box(s * 0.313, 1.368 + offset, -0.433 - offset * 0.53, 0.037, 0.065, 0.017, diode, 0, 0, tilt)
  }
  pad(0, 1.733, -0.835, 0.726, 0.345, 0.19, 0.074, alloy, tilt)
  pad(0, 1.758, -0.786, 0.731, 0.34, 0.137, 0.062, ivory, tilt)
  pad(0, 1.789, -0.732, 0.622, 0.253, 0.091, 0.043, '#38695f', tilt)
  pad(0, 1.797, -0.718, 0.608, 0.238, 0.106, 0.05, mint, tilt)
  k.finish(true)
}

function headset(k: Kit) {
  const { disc, cable } = hardware(k)
  const x = -0.256, y = 1.304, z = -0.018
  // The foam lining is open underneath and rests on a narrow charging stand.
  k.drum(x, 1.037, z, 0.17, 0.046, ink)
  k.drum(x, 1.165, z, 0.052, 0.255, alloy)
  k.drum(x, 1.237, z, 0.09, 0.085, '#28354b', 0.144)
  k.part(new T.SphereGeometry(0.223, 32, 16, 0, Math.PI * 2, 0, half), ivory, x, y, z)
  k.drum(x, y - 0.009, z, 0.221, 0.034, ink)
  k.drum(x, y - 0.029, z, 0.19, 0.02, '#596373')
  for (const [dx, dy, r] of [[0, 0.123, 0.052], [-0.105, 0.09, 0.022], [0.105, 0.09, 0.022], [0, 0.183, 0.019]]) {
    const dz = Math.sqrt(0.223 ** 2 - dx ** 2 - dy ** 2)
    const sensor = new T.CylinderGeometry(r, r, 0.014, 20).rotateX(half)
    sensor.lookAt(new T.Vector3(dx, dy, dz))
    k.part(sensor, '#495161', x + dx, y + dy, z + dz)
  }
  disc(x, y + 0.123, z + 0.191, 0.025, 0.015, ink, 0)
  disc(x, y + 0.123, z + 0.2, 0.013, 0.01, diode, 0)
  for (const s of [-1, 1]) {
    const ear = (d: number, radius: number, width: number, color: string) =>
      disc(x + d * s, 1.222, z, radius, width, color)
    ear(0.17, 0.121, 0.077, '#202645')
    ear(0.218, 0.111, 0.055, ivory)
    ear(0.248, 0.06, 0.015, '#555e6a')
    ear(0.257, 0.039, 0.008, alloy)
    k.box(x + s * 0.213, 1.272, z + 0.089, 0.068, 0.063, 0.042, ink, 0, 0, -0.45)
    for (const dy of [-0.012, 0.012])
      k.box(x + s * 0.213, 1.28 + dy, z + 0.107 - dy * 0.5, 0.044, 0.01, 0.01, diode, 0, 0, -0.45)
  }
  cable([[x, 1.34, -0.21], [-0.4, 1.31, -0.385], [-0.44, 0.71, -0.49],
    [-0.26, 0.548, -0.51], [-0.175, 0.65, -0.43], [-0.175, 0.65, -0.36]], 0.018, ink)
}

function face(parent: T.Group, map: T.Texture, x: number, y: number, z: number,
  width: number, height: number, yaw = 0, pitch = 0) {
  const mesh = new T.Mesh(new T.PlaneGeometry(width, height), new T.MeshBasicMaterial({ map }))
  mesh.position.set(x, y, z)
  mesh.rotation.set(pitch, yaw, 0, 'YXZ')
  parent.add(mesh)
  return mesh
}

export function cart(room: T.Group, details: T.Texture, frames: T.Texture) {
  const cart = new T.Group()
  cart.position.set(reader.x - archive.x, 0, reader.z - archive.z)
  cart.rotation.y = 0.22
  room.add(cart)
  const k = kit(cart)
  const { pad, disc, cable } = hardware(k)
  const { box, drum } = k
  for (const s of [-1, 1]) {
    for (const t of [-1, 1]) {
      const x = s * 0.438, z = t * 0.23
      drum(x, 0.164, z, 0.031, 0.119, '#455765')
      disc(x, 0.085, z, 0.084, 0.062, ink)
      disc(x, 0.085, z, 0.047, 0.066, alloy)
      disc(x, 0.085, z, 0.02, 0.074, ink)
    }
    const panel = details.clone()
    panel.repeat.set(0.486, 0.486)
    panel.offset.set(s < 0 ? 0.507 : 0.007, 0.507)
    panel.needsUpdate = true
    face(cart, panel, s * 0.552, 0.606, 0, 0.533, 0.533, s * half)
  }
  pad(0, 0.224, 0, 1.102, 0.089, 0.65, 0.024, ink)
  pad(0, 0.589, 0, 1.1, 0.719, 0.658, 0.028, '#91c4c0')
  pad(0, 0.563, 0.324, 1, 0.495, 0.043, 0.019, '#395860')
  pad(0, 0.563, 0.342, 0.981, 0.472, 0.04, 0.018, '#84b1af')
  pad(-0.15, 0.637, 0.365, 0.501, 0.13, 0.022, 0.011, '#364e59')
  box(-0.15, 0.634, 0.38, 0.443, 0.069, 0.012, ink)
  for (const dx of [-0.271, -0.135, -0.02]) box(dx, 0.64, 0.389, 0.069, 0.025, 0.01, diode)
  for (let i = 0; i < 7; i++) box(0.192 + i * 0.035, 0.51, 0.366, 0.015, 0.191, 0.012, '#345563')
  pad(0, 0.929, 0, 1.141, 0.07, 0.686, 0.027, '#375360')
  pad(0, 0.98, 0, 1.157, 0.074, 0.699, 0.023, '#e8ffff')
  headset(k)
  pad(0.272, 1.148, -0.145, 0.523, 0.372, 0.268, 0.039, '#679497', -0.38)
  pad(0.272, 1.186, -0.038, 0.528, 0.367, 0.067, 0.026, ivory, -0.38)
  pad(0.262, 1.2, 0, 0.448, 0.303, 0.041, 0.02, ink, -0.38)
  frames.repeat.set(0.49, 0.49)
  face(cart, frames, 0.262, 1.209, 0.021, 0.423, 0.278, 0, -0.38)
  const colors = ['+#1be6ff', '+#fa274c', '+#dc59fc']
  for (const [i, color] of colors.entries()) {
    const x = 0.09 + i * 0.167
    drum(x, 1.038, 0.224, 0.064, 0.044, ink)
    drum(x, 1.049, 0.224, 0.065, 0.008, diode)
    drum(x, 1.143, 0.224, 0.043, 0.164, color)
    k.oval(x, 1.224, 0.224, 0.043, 0.045, 0.043, color)
    k.oval(x - 0.018, 1.151, 0.263, 0.006, 0.077, 0.004, '+#fffafa')
  }
  pad(0, 0.588, -0.334, 0.964, 0.543, 0.031, 0.015, '#517583')
  pad(0, 0.588, -0.351, 0.93, 0.51, 0.031, 0.015, '#8bb0b5')
  for (const [x, y] of [[-0.175, 0.65], [0.29, 0.49]]) {
    disc(x, y, -0.367, 0.076, 0.037, ink, 0)
    disc(x, y, -0.39, 0.059, 0.029, alloy, 0)
    disc(x, y, -0.404, 0.043, 0.028, ink, 0)
  }
  for (let i = 0; i < 4; i++) {
    box(0.246, 0.672 + i * 0.033, -0.37, 0.239, 0.013, 0.014, ink)
    box(0.274, 1.173 + i * 0.026, -0.299 - i * 0.01, 0.287, 0.011, 0.017, ink, 0, 0, -0.38)
  }
  // Slack umbilical from the recessed rear port to the chair pedestal.
  cable([[0.29, 0.49, -0.32], [0.29, 0.49, -0.44], [0.39, 0.089, -0.58], [0.82, 0.028, -0.68],
    [1.116, 0.028, -0.41], [1.26, 0.057, -0.31], [1.34, 0.27, -0.204]], 0.026, ink)
  // A fan of light spreads from the slot in the top of the monitor.
  pad(0.257, 1.357, -0.168, 0.278, 0.042, 0.07, 0.014, ink)
  box(0.257, 1.38, -0.168, 0.222, 0.012, 0.029, diode)
  k.finish(true)

  const projection = new T.Group()
  cart.add(projection)
  const image = face(projection, frames, 0, 2.096, -0.218, 1.45, 0.96)
  image.material.side = T.DoubleSide
  const fan = new T.BufferGeometry()
  fan.setAttribute('position', new T.Float32BufferAttribute([
    0.14, 1.38, -0.168, 0.37, 1.38, -0.168, 0.73, 1.61, -0.218, -0.73, 1.61, -0.218,
  ], 3))
  fan.setIndex([0, 1, 2, 0, 2, 3])
  const beam = new T.MeshBasicMaterial({
    transparent: true, opacity: 0.29, side: T.DoubleSide, depthWrite: false, blending: T.AdditiveBlending,
  })
  projection.add(new T.Mesh(fan, beam))
  const frame = kit(projection)
  for (const s of [-1, 1]) {
    frame.box(0, 2.096 + s * 0.486, -0.218, 1.488, 0.014, 0.016, diode)
    frame.box(s * 0.734, 2.096, -0.218, 0.012, 0.96, 0.016, diode)
  }
  frame.finish()
  return (selected: number) => {
    frames.offset.set(0.005 + 0.5 * (selected % 2), selected < 2 ? 0.505 : 0.005)
    projection.visible = selected !== 0
    if (selected) beam.color.set(colors[selected - 1].slice(1))
  }
}
