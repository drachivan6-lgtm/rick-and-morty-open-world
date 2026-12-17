import * as T from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { aerate, kit, mount, pipe, taper, vessel, type Kit } from './lab-kit'
import { disc, knob } from './lab-instruments'

const dark = '#111a2b', armor = '#3a5061', silver = '#93b0b6', aqua = '+#71fce1'
const brass = '#c99a56', half = Math.PI / 2

export function recovery(parent: T.Group) {
  const suite = mount(parent, 'Recovery bays', 0, 0, 0)
  const k = kit(suite)
  const { box, drum } = k
  const critters: T.Group[] = []
  const streams = [] as Array<(time: number) => void>
  for (const x of [-0.2, 2.5]) {
    const light = x < 0 ? '+#5bfdef' : '+#95ffb5'
    box(x, 1.47, 8.263, 2.08, 2.94, 0.461, armor)
    box(x, 1.501, 8.014, 1.936, 2.624, 0.076, dark)
    for (const s of [-1, 1]) {
      box(x + s * 0.836, 1.426, 7.964, 0.05, 2.21, 0.084, light)
      for (let i = 0; i < 7; i++) box(x + s * 0.683, 0.731 + i * 0.268, 7.942, 0.17, 0.056, 0.071, armor)
    }
    for (const y of [0.194, 2.688]) {
      drum(x, y, 7.662, 0.766, 0.352, dark, 0.794, 12)
      drum(x, y, 7.662, 0.8, 0.067, armor, 0.806, 12)
      drum(x, y + (y < 1 ? 0.184 : -0.184), 7.662, 0.661, 0.035, light)
    }
    vessel(suite, 0.655, 2.149, light.slice(1), false).position.set(x, 0.37, 7.662)
    streams.push(aerate(suite, x, 0.406, 7.662, 0.563, 2.063, light.slice(1)))
    critters.push(jelly(suite, x))
    plumbing(k, x, light)
  }
  const pulse = bedside(suite)
  table(k)
  lamp(suite, k)
  k.finish(true)
  return (time: number) => {
    pulse.position.x = -0.216 + 0.428 * ((time * 0.58) % 1)
    for (const [i, body] of critters.entries()) {
      streams[i](time)
      body.position.y = 1.48 + 0.076 * Math.sin(time * 0.85 + i * 3)
      body.rotation.z = 0.089 * Math.sin(time * 0.77 + i * 2)
      body.rotation.y = 0.24 * Math.sin(time * 0.58 + i)
    }
  }
}

function table(k: Kit) {
  const { drum, part, box } = k
  const x = 1.58, z = 6.25
  drum(x, 0.071, z, 0.483, 0.142, dark, 0.38)
  drum(x, 0.431, z, 0.264, 0.713, silver, 0.226)
  for (const y of [0.21, 0.597, 0.711]) drum(x, y, z, 0.287, 0.073, armor)
  // Tilt just the head section. The rail pivots and seat stay level.
  for (let i = -1; i <= 1; i++) {
    const tilt = i === 1 ? -0.49 : 0
    const y = 0.822 + (i === 1 ? 0.138 : 0), v = z + i * 0.64
    part(new RoundedBoxGeometry(1.039, 0.154, 0.643, 2, 0.044), armor, x, y, v, 0, 0, tilt)
    part(new RoundedBoxGeometry(0.962, 0.136, 0.616, 2, 0.052), '#398d89',
      x, y + 0.119, v + 0.124 * Math.sin(tilt), 0, 0, tilt)
    part(new RoundedBoxGeometry(0.95, 0.106, 0.606, 2, 0.043), '#60baaa',
      x, y + 0.158, v + 0.167 * Math.sin(tilt), 0, 0, tilt)
  }
  part(new RoundedBoxGeometry(0.659, 0.135, 0.309, 3, 0.064), '#e3efe1', x, 1.247, z + 0.65, 0, 0, -0.49)
  // Repaired vinyl, a crooked split tied up with five short stitches.
  pipe(k, [[1.14, 1.035, 5.52], [1.223, 1.035, 5.56], [1.29, 1.035, 5.537], [1.356, 1.035, 5.561]], 0.006, dark)
  for (let i = 0; i < 5; i++)
    box(1.184 + i * 0.035, 1.04, 5.548, 0.011, 0.009, 0.057 + 0.018 * Math.sin(i), '#ffdf9a', 0.23 + Math.sin(i) * 0.36)
  for (const s of [-1, 1]) {
    const u = x + s * 0.535
    for (const t of [-1, 1]) {
      const v = z + t * 0.32
      part(new T.CylinderGeometry(0.083, 0.083, 0.096, 16), dark, u, 0.826, v, 0, half)
      part(new T.CylinderGeometry(0.037, 0.037, 0.106, 8), brass, u, 0.826, v, 0, half)
      box(u, 0.978, v, 0.042, 0.266, 0.058, armor)
    }
    pipe(k, [[u, 0.94, z + 0.36], [u, 0.949, z - 0.45], [u, 0.99, z - 0.508],
      [u, 1.119, z - 0.44], [u, 1.122, z + 0.37], [u, 1.064, z + 0.45], [u, 0.94, z + 0.36]], 0.032, silver)
    part(new T.CylinderGeometry(0.041, 0.041, 0.278, 12), '#30485d', u, 1.127, z, 0, 0, half)
    part(new T.CylinderGeometry(0.042, 0.042, 0.044, 12), brass, u, 1.128, z - 0.147, 0, 0, half)
  }
  box(x, 0.812, 5.282, 0.51, 0.088, 0.046, dark)
  for (let i = -1; i <= 1; i++) box(x + i * 0.113, 0.812, 5.253, 0.077, 0.032, 0.021, i ? aqua : '+#ffc460')
}

function jelly(parent: T.Group, x: number) {
  const twin = x < 0
  const body = mount(parent, twin ? 'Twin spot' : 'Crown jelly', x, 1.48, 7.65)
  const k = kit(body, true)
  const hide = twin ? '#67cebf' : '#aedb72', shade = twin ? '#5589b7' : '#568e83'
  const blaze = twin ? '#c5f8bc' : '#f2dc73'
  const mantle = new T.SphereGeometry(1, 28, 20).scale(0.379, twin ? 0.426 : 0.336, 0.33)
  k.part(mantle, hide, 0, 0.011, 0)
  // Freckles follow the dome down toward the gills.
  for (const s of [-1, 1]) for (let j = 0; j < 5; j++) {
    const a = 0.64 + 0.192 * j, b = 0.51 + 0.16 * Math.sin(j * 3.8)
    const r = 0.018 + (j % 3) * 0.008
    k.oval(s * 0.379 * Math.sin(a) * Math.cos(b), 0.011 + (twin ? 0.426 : 0.336) * Math.sin(b),
      -0.33 * Math.cos(a) * Math.cos(b), r, r * 0.91, r, j % 3 ? shade : blaze)
  }
  for (let i = -3; i <= 3; i++) {
    const a = i * 0.57
    if (!twin) {
      const u = Math.sin(a), v = Math.cos(a)
      pipe(k, [[0.299 * u, 0.254 * v, 0], [0.382 * u, 0.349 * v, 0.043],
        [0.514 * u, 0.502 * v, 0.008]], 0.026, hide)
      k.oval(0.514 * u, 0.502 * v, 0.008, 0.058, 0.064, 0.055, shade)
      k.oval(0.517 * u, 0.506 * v, -0.031, 0.044, 0.049, 0.024, blaze)
      k.oval(0.514 * u, 0.506 * v, -0.052, 0.021, 0.029, 0.012, '#6d654b', -a)
      k.oval(0.514 * u + 0.008, 0.517 * v, -0.065, 0.008, 0.009, 0.005, '+#fffddd')
    }
    const dx = 0.108 * i
    k.oval(dx, -0.142, -0.202 * Math.cos(a), 0.111, 0.096, 0.121, shade)
    const end = -0.684 + 0.128 * Math.sin(i * 5 + x)
    const wave = 0.088 * Math.cos(i * 2.13 + x), depth = -0.09 + 0.079 * Math.sin(i * 7.52)
    const path = [[dx, -0.132, depth], [dx * 1.15, -0.284, depth - 0.052],
      [dx + wave, -0.414, depth], [dx * 1.15 + wave, end + 0.061, depth + 0.028],
      [dx * 1.18, end, depth - 0.044]]
    taper(k, path, twin ? 0.057 : 0.051, 0.013, i % 2 ? hide : shade)
    k.oval(dx * 1.18, end, depth - 0.044, 0.021, 0.029, 0.022, blaze, wave * 7)
    const arm = new T.CatmullRomCurve3(path.map(([x, y, z]) => new T.Vector3(x, y, z)))
    for (let j = 0; j < 4; j++) {
      const p = arm.getPointAt(0.34 + 0.117 * j), r = 0.02 - 0.0026 * j
      k.oval(p.x, p.y, p.z - 2.1 * r, r, r, 0.011, blaze)
      k.oval(p.x, p.y, p.z - 2.1 * r - 0.009, r * 0.49, r * 0.49, 0.005, shade)
    }
  }
  if (twin) {
    for (const s of [-1, 1]) for (let j = 0; j < 3; j++) {
      const y = 0.108 - 0.107 * j
      taper(k, [[s * 0.33, y, -0.022], [s * 0.439, y + 0.022, -0.062],
        [s * (0.538 - 0.028 * j), y + 0.117 - 0.044 * j, -0.02]], 0.069, 0.004, j % 2 ? hide : shade)
      k.oval(s * 0.395, y, -0.101, 0.039, 0.019, 0.015, blaze, s * 0.38)
    }
    for (let j = 0; j < 5; j++) {
      const a = (j - 2) * 0.56
      k.oval(0.23 * Math.sin(a), 0.256 + 0.082 * Math.cos(a), -0.194, 0.048, 0.032, 0.054, shade)
    }
  }
  for (const u of twin ? [-0.143, 0.143] : [0]) {
    const r = twin ? 0.135 : 0.194
    k.oval(u, 0.069, -0.289, r * 1.11, r * 1.12, r * 0.78, shade)
    k.part(new T.SphereGeometry(1, 24, 16).scale(r, r, r * 0.76), '#fff3a4', u, 0.072, -0.312)
    k.oval(u - 0.014, 0.072, -0.306 - r * 0.66, r * 0.57, r * 0.81, 0.038, twin ? '#5084a1' : '#7b8b45')
    k.oval(u - 0.014, 0.072, -0.308 - r * 0.73, r * 0.43, r * 0.69, 0.038, '#163342')
    k.oval(u - 0.04, 0.045, -0.344 - r * 0.73, 0.008, 0.011, 0.006, '+#fffddd')
    k.oval(u + 0.005, 0.126, -0.342 - r * 0.73, 0.021, 0.025, 0.012, '+#fffddd')
  }
  k.finish(true)
  return body
}

function plumbing(k: Kit, x: number, light: string) {
  const s = x < 0 ? 1 : -1
  const u = x + 1.148 * s
  for (const y of [0.194, 2.688]) {
    k.box(x, y, 6.884, 0.423, 0.134, 0.083, dark)
    k.box(x, y, 6.839, 0.324, 0.072, 0.018, light)
    for (const t of [-1, 1]) {
      k.box(x + t * 0.476, y, 7.044, 0.084, 0.354, 0.105, armor, -t * 0.66)
      k.box(x + t * 0.477, y, 7.022, 0.095, 0.076, 0.116, brass, -t * 0.66)
    }
  }
  // Loop up to the ceiling and down through the regulator between the bays.
  pipe(k, [[x, 2.803, 7.537], [x, 3.147, 7.537], [x + 0.21 * s, 3.35, 7.5],
    [u, 3.39, 7.503], [u + 0.165 * s, 3.63, 7.486], [u + 0.165 * s, 4, 7.486]], 0.087, armor)
  for (const y of [2.905, 3.08]) k.drum(x, y, 7.537, 0.112, 0.065, brass, 0.112, 12)
  for (let j = 0; j < 7; j++) {
    k.part(new T.CylinderGeometry(0.093, 0.093, j === 3 ? 0.078 : 0.02, 12),
      j === 3 ? brass : dark, x + s * (0.32 + j * 0.112), 3.39, 7.5, 0, half)
  }
  k.box(u, 1.47, 8.127, 0.387, 2.93, 0.62, dark)
  k.drum(u, 1.578, 7.736, 0.044, 2.602, armor)
  k.box(u, 1.526, 7.745, 0.255, 0.638, 0.255, armor)
  k.drum(u, 1.53, 7.585, 0.071, 0.358, '+#ffc259')
  for (const y of [1.32, 1.74, 2.38, 2.68]) k.drum(u, y, y < 2 ? 7.585 : 7.736, 0.09, 0.073, brass)
  disc(k, u, 2.116, 7.672, 0.184, 0.208, armor)
  disc(k, u, 2.116, 7.556, 0.158, 0.047, dark)
  disc(k, u, 2.116, 7.527, 0.137, 0.018, '+#ffdd98')
  for (let j = -4; j <= 4; j++) {
    const a = j * 0.45
    k.box(u + 0.111 * Math.sin(a), 2.116 + 0.111 * Math.cos(a), 7.512, 0.009, 0.029, 0.009, dark, 0, -a)
  }
  k.box(u + s * 0.028, 2.144, 7.501, 0.016, 0.135, 0.013, '#e05238', 0, -s * 0.771)
  disc(k, u, 2.116, 7.492, 0.024, 0.021, dark)

}

function lamp(parent: T.Group, k: Kit) {
  k.drum(1.58, 3.819, 6.25, 0.293, 0.338, armor, 0.406)
  k.drum(1.58, 3.655, 6.25, 0.206, 0.122, dark)
  k.box(1.958, 3.403, 6.25, 0.937, 0.117, 0.144, silver, 0, -0.562)
  k.box(2.121, 3.035, 6.25, 0.528, 0.096, 0.125, silver, 0, 0.589)
  for (const [x, y] of [[1.58, 3.643], [2.351, 3.16], [1.907, 2.891]]) {
    disc(k, x, y, 6.25, 0.12, 0.215, armor)
    disc(k, x, y, 6.25, 0.076, 0.23, brass, 10)
  }
  pipe(k, [[1.414, 3.716, 6.251], [1.436, 3.425, 6.237], [1.825, 3.219, 6.26],
    [1.764, 3.06, 6.25], [1.867, 2.803, 6.25]], 0.025, dark)
  const head = mount(parent, 'Operating lamp', 1.907, 2.705, 6.25)
  head.rotation.set(0.39, 0, -0.26)
  const lens = kit(head)
  lens.drum(0, 0.14, 0, 0.24, 0.155, armor, 0.134)
  lens.drum(0, 0, 0, 0.64, 0.212, silver, 0.492, 40)
  lens.drum(0, -0.119, 0, 0.65, 0.057, armor, 0.65, 40)
  lens.drum(0, -0.153, 0, 0.593, 0.025, dark, 0.596, 40)
  for (let i = 0; i < 6; i++) {
    const a = i * Math.PI / 3
    const u = 0.396 * Math.sin(a), v = 0.396 * Math.cos(a)
    lens.drum(u, -0.171, v, 0.163, 0.03, silver)
    lens.drum(u, -0.191, v, 0.138, 0.021, '+#fffdd1')
  }
  lens.drum(0, -0.176, 0, 0.165, 0.058, aqua)
  for (const s of [-1, 1]) {
    pipe(lens, [[0.56 * s, -0.057, 0], [0.711 * s, -0.09, 0], [0.751 * s, -0.228, 0],
      [0.751 * s, -0.36, 0]], 0.028, armor)
    lens.drum(0.751 * s, -0.323, 0, 0.044, 0.216, brass)
    for (const y of [-0.411, -0.236]) lens.drum(0.751 * s, y, 0, 0.047, 0.017, dark)
  }
  lens.finish(true)
}

function bedside(parent: T.Group) {
  const vitals = mount(parent, 'Bedside monitor', 0.774, 1.497, 6.968, Math.PI - 0.25)
  const k = kit(vitals)
  // A folding support runs from the right rail to the back of the monitor.
  k.box(-0.109, 0, -0.225, 0.317, 0.078, 0.081, armor)
  k.box(-0.269, -0.327, -0.183, 0.057, 0.663, 0.069, silver, 0, 0, -0.136)
  k.box(-0.269, -0.648, 0.148, 0.057, 0.089, 0.614, armor)
  for (const [y, z] of [[0, -0.225], [-0.648, -0.14]]) {
    disc(k, -0.269, y, z, 0.078, 0.112, dark)
    disc(k, -0.269, y, z + 0.062, 0.052, 0.018, brass, 8)
  }
  k.part(new RoundedBoxGeometry(0.856, 0.644, 0.318, 2, 0.063), silver, 0, 0, 0)
  k.part(new RoundedBoxGeometry(0.574, 0.396, 0.081, 2, 0.039), dark, -0.081, 0.065, 0.15)
  k.box(-0.081, 0.065, 0.193, 0.504, 0.322, 0.016, '+#143940')
  for (let i = -2; i <= 2; i++)
    k.box(-0.081 + i * 0.093, 0.065, 0.203, 0.004, 0.301, 0.003, '+#265558')
  const trace = mount(vitals, 'Pulse trace', -0.081, 0.065, 0.208)
  const signal = kit(trace)
  const wave = [[-0.236, 0], [-0.17, 0], [-0.131, 0.047], [-0.106, -0.006], [-0.072, 0],
    [-0.043, 0.121], [-0.021, -0.086], [0.008, 0], [0.083, 0], [0.127, 0.037], [0.16, 0], [0.231, 0]]
  for (let i = 1; i < wave.length; i++) {
    const [x, y] = wave[i], [u, v] = wave[i - 1]
    signal.box((x + u) / 2, (y + v) / 2, 0, Math.hypot(x - u, y - v) + 0.006,
      0.011, 0.005, aqua, 0, Math.atan2(y - v, x - u))
  }
  signal.finish()
  const pulse = new T.Mesh(new T.BoxGeometry(0.008, 0.268, 0.004), new T.MeshBasicMaterial({ color: '#b5fa95' }))
  trace.add(pulse)
  for (const [i, color] of ['#cb8059', '#63578a', '#ad6773'].entries()) {
    const u = -0.293 + i * 0.119
    disc(k, u, -0.221, 0.171, 0.045, 0.048, dark)
    disc(k, u, -0.221, 0.21, 0.031, 0.059, brass)
    pipe(k, [[u, -0.221, 0.223], [u, -0.31, 0.333], [u + 0.123, -0.657 - i * 0.087, 0.279],
      [0.157 + i * 0.119, -0.759 - i * 0.115, 0.214], [0.457, -0.316, 0.11], [0.398, -0.156, 0.063]], 0.017, color)
  }
  for (const i of [-1, 1]) knob(k, 0.297, 0.048 + i * 0.096, 0.176, 0.063, -i * 1.12)
  for (let i = 0; i < 3; i++)
    k.box(0.117 + i * 0.092, -0.213, 0.167, 0.073, 0.048, 0.041, i ? aqua : '+#ffc165')
  k.finish(true)
  return pulse
}
