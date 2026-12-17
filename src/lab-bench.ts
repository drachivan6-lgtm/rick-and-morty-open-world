import * as T from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { aerate, kit, mount, pipe, taper, vessel, type Kit } from './lab-kit'
import { disc, knob, tachometer } from './lab-instruments'
import { hose } from './lab-hardware'
import { texture } from './workshop'

const ink = '#142030', steel = '#446273', teal = '#287279', rim = '#9fbcb7'
const brass = '#d6a354', copper = '#ba7042', mint = '+#71ffe2', half = Math.PI / 2

function screw(k: Kit, x: number, y: number, z: number) {
  disc(k, x, y, z, 0.024, 0.014, ink, 10)
  disc(k, x, y, z + 0.008, 0.019, 0.012, brass, 8)
  k.box(x, y, z + 0.015, 0.028, 0.006, 0.003, ink, 0, Math.sin(x * 8 + y * 11))
}

function panel(k: Kit, x: number, enamel: string) {
  k.part(new RoundedBoxGeometry(1.307, 1.415, 0.163, 2, 0.053), steel, x, 2.04, 0.187)
  k.box(x, 2.04, 0.265, 1.288, 1.389, 0.04, ink)
  k.part(new RoundedBoxGeometry(1.262, 1.36, 0.046, 2, 0.022), enamel, x, 2.04, 0.277)
  for (const s of [-1, 1]) for (const t of [-1, 1]) {
    screw(k, x + 0.573 * s, 2.04 + t * 0.626, 0.302)
    screw(k, x + 0.146 + 0.368 * s, 2.357 + t * 0.24, 0.366)
  }
  k.part(new RoundedBoxGeometry(0.827, 0.565, 0.108, 2, 0.05), ink, x + 0.146, 2.357, 0.311)
  for (let i = 0; i < 7; i++) {
    k.box(x - 0.428, 2.195 + 0.057 * i, 0.301, 0.217, 0.03, 0.018, ink)
    k.box(x - 0.428, 2.177 + 0.057 * i, 0.302, 0.205, 0.006, 0.006, rim)
  }
}

function dial(k: Kit, x: number, y: number, angle: number, color: string) {
  for (let i = -6; i <= 6; i++) {
    const a = i * 0.39
    k.box(x + Math.sin(a) * 0.139, y + Math.cos(a) * 0.139, 0.304,
      0.009, i % 3 ? 0.017 : 0.036, 0.009, color, 0, -a)
  }
  knob(k, x, y, 0.319, 0.099, angle)
  disc(k, x, y, 0.436, 0.043, 0.022, brass, 10)
}

export function powerSupply(group: T.Group, k: Kit) {
  const x = -3.71, cx = x + 0.146
  panel(k, x, '#c6b184')
  const pin = tachometer(group, cx, 2.193, 0.363)
  const map = texture(768, 384, c => {
    c.fillStyle = '#342936'
    c.font = 'bold 42px monospace'
    c.textAlign = 'center'
    for (let i = 0; i <= 5; i++) {
      const angle = (i - 2.5) * 0.556
      c.fillText(String(i * 20), 384 + 235 * Math.sin(angle), 393 - 235 * Math.cos(angle))
    }
    c.font = 'bold 29px monospace'
    c.fillText('RPM × 100', 384, 285)
  })
  const scale = new T.Mesh(new T.PlaneGeometry(0.64, 0.32), new T.MeshBasicMaterial({ map, transparent: true, depthWrite: false }))
  scale.position.set(cx, 2.353, 0.391)
  group.add(scale)
  dial(k, x + 0.416, 1.841, 0.74, ink)
  for (const s of [-1, 1]) knob(k, x + 0.416 + 0.085 * s, 1.567, 0.32, 0.053, 1.38 * s)
  for (let i = 0; i < 3; i++) {
    const y = 1.583 + 0.179 * i, u = x - 0.454, pitch = i === 1 ? 2.108 : 1
    disc(k, u, y, 0.327, 0.069, 0.062, ink, 10)
    disc(k, u, y, 0.367, 0.053, 0.031, brass, 6)
    k.part(new T.CylinderGeometry(0.021, 0.024, 0.137, 12), steel, u, y + 0.051 * Math.cos(pitch), 0.42, 0, 0, pitch)
    k.part(new T.CapsuleGeometry(0.032, 0.044, 3, 10), '#d74832', u, y + 0.117 * Math.cos(pitch), 0.474, 0, 0, pitch)
    disc(k, u + 0.112, y, 0.308, 0.023, 0.021, ink)
    disc(k, u + 0.112, y, 0.32, 0.014, 0.007, i === 1 ? '#732e33' : mint)
  }
  k.box(x - 0.035, 1.786, 0.323, 0.547, 0.454, 0.075, steel)
  k.box(x - 0.035, 1.786, 0.357, 0.508, 0.414, 0.051, ink)
  for (const [i, color] of ['+#df77e5', mint, '+#ffbd50', '+#ff7352'].entries()) {
    const u = x - 0.212 + 0.118 * i
    k.drum(u, 1.787, 0.408, 0.04, 0.245, color)
    k.box(u - 0.017, 1.809, 0.445, 0.008, 0.143, 0.006, '+#ffffdf')
    for (const s of [-1, 1]) {
      k.drum(u, 1.787 + 0.144 * s, 0.408, 0.05, 0.07, brass, 0.05, 12)
      k.drum(u, 1.787 + 0.116 * s, 0.408, 0.051, 0.012, copper)
    }
    pipe(k, [[u, 1.645, 0.408], [u, 1.522, 0.408], [u + 0.038, 1.482, 0.387],
      [u + 0.049, 1.482, 0.294]], 0.016, copper)
  }
  disc(k, -3.315, 1.432, 0.336, 0.083, 0.083, brass, 6)
  hose(k, [[-3.315, 1.432, 0.381], [-3.285, 1.398, 0.515], [-3.061, 1.188, 0.531],
    [-2.696, 1.142, 0.666], [-2.39, 1.25, 0.605], [-2.264, 1.287, 0.553]], 0.032)
  return pin
}

// Draw one heartbeat three times. The phosphor tip follows the same segments
// as the trace so the two stay together as the centrifuge winds up.
function oscilloscope(group: T.Group, k: Kit) {
  panel(k, 2.5, steel)
  const cx = 2.646, cy = 2.357
  k.box(cx, cy, 0.364, 0.696, 0.46, 0.028, '+#082634')
  for (let i = -6; i <= 6; i++) k.box(cx + i * 0.052, cy, 0.379, 0.003, 0.444, 0.002, '+#195054')
  for (let i = -4; i <= 4; i++) k.box(cx, cy + i * 0.052, 0.379, 0.68, 0.003, 0.002, '+#195054')
  const screen = mount(group, 'Specimen pulse', cx - 0.33, cy, 0.384)
  const line = kit(screen, true)
  const beat = [[0, 0], [0.032, 0], [0.049, 0.028], [0.067, 0], [0.085, 0],
    [0.098, -0.024], [0.118, 0.158], [0.142, -0.111], [0.16, 0.019], [0.175, 0], [0.22, 0]]
  for (let j = 0; j < 3; j++) for (let i = 1; i < beat.length; i++) {
    const [x, y] = beat[i - 1], [u, v] = beat[i]
    line.box(j * 0.22 + (x + u) / 2, (y + v) / 2, 0, Math.hypot(u - x, v - y) + 0.006,
      0.01, 0.004, mint, 0, Math.atan2(v - y, u - x))
  }
  line.finish()
  const dot = new T.Mesh(new T.CircleGeometry(0.016, 12), new T.MeshBasicMaterial({ color: '#ffffc2' }))
  screen.add(dot)
  dial(k, 2.084, 1.87, -0.98, rim)
  knob(k, 2.333, 1.873, 0.317, 0.062, 0.26)
  knob(k, 2.333, 1.645, 0.317, 0.062, -1.42)
  return (time: number, speed: number) => {
    screen.scale.y = 0.76 + 0.42 * speed
    const x = (0.117 + time * 0.269) % 0.66, t = x % 0.22
    let i = 1
    while (t > beat[i][0]) i++
    const [a, b] = beat[i - 1], [u, v] = beat[i]
    dot.position.set(x, b + (v - b) * (t - a) / (u - a), 0.006)
  }
}

function specimen(k: Kit, i: number, x: number, z: number) {
  if (i === 0) {
    // Scalloped bell and trailing filaments.
    k.oval(x, 2.138, z, 0.117, 0.126, 0.105, '#41ccc9')
    for (let j = -2; j <= 2; j++) {
      const u = x + 0.044 * j
      k.oval(u, 2.078 + 0.004 * j * j, z + 0.059, 0.031, 0.037, 0.039, mint)
      taper(k, [[u, 2.074, z], [u - 0.017, 1.982, z + j * 0.022],
        [u + 0.016, 1.861, z], [u - 0.007, 1.715 + 0.039 * j * j, z + 0.03]], 0.014, 0.003, mint)
    }
    for (const s of [-1, 1]) k.oval(x + 0.034 * s, 2.149, z + 0.098, 0.012, 0.02, 0.009, ink)
    k.oval(x - 0.049, 2.211, z + 0.065, 0.032, 0.013, 0.017, '+#caffec', 0.72)
  } else if (i === 1) {
    // Alternating facets of the little crystal fern.
    taper(k, [[x, 1.566, z], [x - 0.023, 1.772, z], [x, 2.114, z]], 0.019, 0.01, '#a958a8')
    for (let j = 0; j < 7; j++) {
      const s = j % 2 ? 1 : -1
      k.part(new T.OctahedronGeometry().scale(0.046, 0.12, 0.039), j % 3 ? '#cd75ef' : '#f7a5ed',
        x + s * 0.049, 1.7 + 0.061 * j, z + 0.023, 0.4, -s * 0.55)
    }
    k.part(new T.OctahedronGeometry().scale(0.063, 0.147, 0.056), '#f89bff', x, 2.183, z, 0.53)
  } else {
    taper(k, [[x + 0.034, 2.146, z], [x + 0.079, 2.062, z], [x - 0.065, 1.942, z],
      [x - 0.072, 1.809, z], [x + 0.062, 1.769, z], [x + 0.066, 1.848, z],
      [x + 0.012, 1.828, z]], 0.046, 0.009, '#ccdb53')
    k.oval(x, 2.176, z, 0.107, 0.094, 0.086, '#c1df57')
    k.oval(x - 0.02, 2.191, z + 0.067, 0.065, 0.061, 0.041, '#fff3bc')
    k.oval(x - 0.039, 2.198, z + 0.102, 0.029, 0.036, 0.017, ink)
    k.oval(x - 0.05, 2.214, z + 0.117, 0.008, 0.009, 0.005, mint)
    for (let j = 0; j < 4; j++)
      k.oval(x + 0.064 - j * 0.035, 2.034 - j * 0.027, z + 0.04, 0.013, 0.012, 0.008, '#718534')
  }
}

export function specimenBank(group: T.Group, k: Kit) {
  const trace = oscilloscope(group, k)
  const z = 0.307
  const streams = ['#56ffed', '#de86ff', '#e3ff61'].map((color, i) => {
    const x = 3.385 + i * 0.395, u = 2.55 + i * 0.199
    const light = '+' + color
    disc(k, u, 1.846, 0.323, 0.038, 0.047, ink)
    disc(k, u, 1.846, 0.351, 0.025, 0.02, light)
    disc(k, u, 1.694, 0.337, 0.079, 0.091, brass, 8)
    disc(k, u, 1.694, 0.388, 0.052, 0.053, ink)
    const low = 1.206 + i * 0.069
    pipe(k, [[u, 1.694, 0.404], [u, 1.638, 0.44], [u + 0.011, low + 0.119, 0.414],
      [u + 0.128, low, z], [x - 0.11, low, z], [x, low + 0.037, z], [x, 1.528, z]], 0.024, copper)
    k.drum(u, 1.57, 0.438, 0.038, 0.071, brass, 0.038, 8)
    if (i === 1) k.drum(x, 2.586, z, 0.028, 0.17, copper)
    for (const s of [-1, 1]) {
      const y = 2.001 + 0.469 * s
      k.box(x, y, 0.243, 0.198, 0.077, 0.21, ink)
      k.drum(x, y, z, 0.163, 0.089, brass)
      k.drum(x, y - 0.045 * s, z, 0.164, 0.021, ink)
      k.drum(x, y - 0.059 * s, z, 0.137, 0.01, light)
      k.drum(x, y + 0.061 * s, z, s > 0 ? 0.141 : 0.064, 0.05, copper, s > 0 ? 0.064 : 0.141)
      k.drum(x, y + 0.102 * s, z, 0.056, 0.05, brass, 0.056, 8)
      screw(k, x, y, z + 0.164)
    }
    vessel(group, 0.147, 0.845, color, false).position.set(x, 1.579, z)
    specimen(k, i, x, z)
    return aerate(group, x, 1.589, z, 0.121, 0.824, light)
  })
  pipe(k, [[3.385, 2.55, z], [3.385, 2.608, z], [3.459, 2.663, z],
    [4.1, 2.663, z], [4.175, 2.608, z], [4.175, 2.55, z]], 0.028, copper)
  k.drum(3.78, 2.67, z, 0.048, 0.076, brass, 0.048, 8)
  return (time: number, speed: number) => {
    trace(time, speed)
    for (const bubbles of streams) bubbles(time)
  }
}

// A cast horseshoe base, curved spine and interchangeable objectives.
// Leave daylight between the stage and lens even from the far aisle.
export function microscope(group: T.Group) {
  const scope = mount(group, 'Bench microscope', 0.554, 1.1, 0.61, -0.22)
  const k = kit(scope)
  const { drum, part, box, oval } = k
  oval(0, 0.003, 0, 0.312, 0.003, 0.21, '#33494b')
  for (const s of [-1, 1]) {
    const z = s * 0.134
    box(0.006, 0.026, z, 0.488, 0.05, 0.081, ink)
    box(0.006, 0.054, z, 0.471, 0.052, 0.082, teal)
    box(-0.219, 0.06, z, 0.047, 0.043, 0.084, brass)
    box(0.151, 0.117, z * 0.67, 0.159, 0.158, 0.077, teal, 0, -0.26)
  }
  box(0.16, 0.049, 0, 0.162, 0.076, 0.276, teal)
  pipe(k, [[0.134, 0.154, 0], [0.226, 0.309, 0], [0.21, 0.466, 0],
    [0.099, 0.551, 0], [-0.071, 0.55, 0]], 0.058, teal)
  pipe(k, [[0.137, 0.191, 0.051], [0.206, 0.331, 0.051], [0.177, 0.465, 0.051],
    [0.053, 0.522, 0.051]], 0.009, brass)
  for (const [x, y] of [[0.136, 0.166], [0.049, 0.536]]) {
    disc(k, x, y, 0, 0.069, 0.219, ink)
    disc(k, x, y, 0.116, 0.057, 0.048, brass, 12)
    disc(k, x, y, 0.145, 0.034, 0.015, copper)
    screw(k, x, y, 0.157)
  }
  const x = -0.081
  drum(x, 0.105, 0, 0.079, 0.047, steel, 0.057)
  box(0.024, 0.095, 0, 0.207, 0.035, 0.061, ink)
  drum(x, 0.14, 0, 0.059, 0.036, brass, 0.077)
  drum(x, 0.16, 0, 0.068, 0.011, mint)
  box(-0.034, 0.222, 0, 0.397, 0.046, 0.254, ink)
  box(-0.034, 0.246, 0, 0.403, 0.015, 0.258, brass)
  box(x, 0.26, 0, 0.219, 0.014, 0.107, rim, -0.13)
  for (const s of [-1, 1]) {
    box(x + s * 0.077, 0.273, -0.041, 0.021, 0.013, 0.125, steel, s * 0.16)
    drum(x + s * 0.071, 0.277, -0.092, 0.016, 0.019, ink, 0.016, 8)
  }
  oval(x, 0.273, 0, 0.049, 0.012, 0.044, '+#fe9467')
  for (let i = 0; i < 3; i++)
    oval(x + 0.025 * Math.sin(i * 3.9), 0.286, 0.021 * Math.cos(i * 3.9), 0.009, 0.008, 0.009, '+#fbf8a6')
  drum(x, 0.551, 0, 0.072, 0.219, teal)
  for (const y of [0.459, 0.649]) drum(x, y, 0, 0.081, 0.027, brass)
  drum(x, 0.432, 0, 0.111, 0.033, ink, 0.069)
  drum(x, 0.409, 0, 0.11, 0.019, brass)
  for (let i = -1; i <= 1; i++) {
    part(new T.CylinderGeometry(0.028, 0.022, 0.067, 10), steel, x + i * 0.077, 0.373, 0, 0, i * 0.48)
    part(new T.CylinderGeometry(0.026, 0.026, 0.021, 10), brass, x + i * 0.09, 0.344, 0, 0, i * 0.48)
  }
  drum(x, 0.679, 0, 0.06, 0.051, steel, 0.041)
  part(new T.CylinderGeometry(0.037, 0.04, 0.128, 16), ink, x + 0.029, 0.739, 0, 0, -0.53)
  part(new T.CylinderGeometry(0.056, 0.043, 0.037, 16), brass, x + 0.058, 0.786, 0, 0, -0.53)
  part(new T.CylinderGeometry(0.056, 0.056, 0.028, 16), ink, x + 0.072, 0.811, 0, 0, -0.53)
  k.finish()
}

export function culturesInGlass(group: T.Group, k: Kit) {
  // Subcultures taken from the three specimens on the wall.
  const tray = 1.478
  k.box(tray, 1.214, 0.542, 1.078, 0.228, 0.56, steel)
  k.box(tray, 1.26, 0.818, 0.81, 0.092, 0.037, ink)
  for (const s of [-1, 1]) {
    screw(k, tray + s * 0.476, 1.265, 0.824)
    k.box(tray + s * 0.464, 1.126, 0.548, 0.137, 0.047, 0.572, ink)
    for (let i = 0; i < 5; i++)
      k.box(tray + s * 0.54, 1.223, 0.46 + i * 0.047, 0.008, 0.09, 0.019, ink, 0, 0, 0.24)
  }
  for (const [i, color] of ['#66e7eb', '#fa89de', '#cced66'].entries()) {
    const x = tray + (i - 1) * 0.302
    k.box(x, 1.254, 0.841, 0.103, 0.04, 0.01, '+' + color)
    k.drum(x, 1.332, 0.59, 0.114, 0.03, ink)
    k.drum(x, 1.35, 0.59, 0.1, 0.018, brass)
    const tube = mount(group, 'Seed culture', x, 1.333, 0.59)
    tube.rotation.set(-0.32, 0, 0.37)
    const sample = kit(tube)
    vessel(tube, 0.084, 0.387, color, false)
    sample.drum(0, 0.038, 0, 0.081, 0.019, '+' + color)
    sample.drum(0, 0.38, 0, 0.094, 0.026, ink)
    sample.drum(0, 0.412, 0, 0.091, 0.044, brass, 0.086, 12)
    sample.drum(0, 0.443, 0, 0.069, 0.019, steel)
    for (let j = 0; j < 5; j++) {
      const t = 0.076 + 0.058 * j, u = 0.033 * Math.sin(j * 3.73 + i)
      sample.oval(u, t, 0, 0.031, 0.028 + i * 0.008, 0.03, color, j * 0.69)
      sample.oval(u - 0.01, t + 0.012, 0.024, 0.008, 0.009, 0.007, '+#fffbcd')
      sample.box(0.046, t, 0.07, j % 2 ? 0.023 : 0.013, 0.005, 0.005, rim, 0.58)
    }
    sample.finish()
  }
}
