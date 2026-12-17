import * as T from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { kit, mount, type Kit } from './lab-kit'
import type { LabActions } from './lab-actions'
import { podContents, switchboard } from './underground-plan'
import { coffee, keybed, receiver, screenArm, toggles } from './control-hardware'
import { disc, knob } from './lab-instruments'
import type { ControlArt } from './control-art'
import { lettering } from './control-lettering'

const navy = '#18243b', alloy = '#465878', silver = '#829cbc'
const mint = '#79ffcf', blue = '#6fdaff', coral = '#ff827a', gold = '#ffbf63'
const half = Math.PI / 2
type Scope = 'route' | 'pulse' | 'orbit' | 'power' | 'tanks' | 'audio'
const scans = { terrain: 0, satellite: 1, galaxy: 2, shell: 3 }
type Display = Scope | keyof typeof scans

// The face is a shallow instrument tray. Model the dials and their moving
// indicators in the same 2-unit frame regardless of the size of the housing.
function instrument(unit: T.Group, kind: Scope, width: number) {
  const panel = new T.Group()
  panel.position.z = 0.047
  panel.scale.setScalar(width / 2)
  panel.name = kind + ' instruments'
  unit.add(panel)
  const k = kit(panel)
  const { box, part } = k
  const accent = { route: blue, orbit: mint, pulse: coral, power: gold, tanks: mint, audio: coral }[kind]
  const tint = '+' + accent
  const under = kind === 'pulse' ? '+#49233c' : kind === 'orbit' ? '+#0c5148' : '+#10314a'
  box(0, 0, 0, 2, 1.125, 0.012, under)
  function frame(x: number, y: number, w: number, h: number, color: string) {
    for (const s of [-1, 1]) {
      box(x, y + s * h / 2, 0.009, w, 0.009, 0.006, color)
      box(x + s * w / 2, y, 0.009, 0.009, h, 0.006, color)
    }
  }
  function ring(x: number, y: number, r: number, color: string) {
    part(new T.TorusGeometry(r, 0.008, 5, 40), color, x, y, 0.018)
  }
  frame(0, 0, 1.94, 1.065, tint)
  for (let i = 0; i < 5; i++) box(0.57 + i * 0.079, 0.471, 0.014, 0.049, 0.023, 0.014, i ? tint : '+' + coral)
  const moving = new T.Group()
  panel.add(moving)
  const m = kit(moving, true)
  let update = (_time: number, _guide: boolean, _lift: number) => {}
  if (kind === 'route') {
    lettering(k, 'RETURN CIRCUIT', -0.366, 0.451, 0.017, 0.063, tint)
    frame(0, 0.138, 1.72, 0.396, tint)
    lettering(k, 'MAIN LAB', -0.51, 0.22, 0.017, 0.066, '+#e5ffff')
    for (const [i, label] of ['CONTROL', 'TANK LAB', 'BOTANY'].entries()) {
      const x = (i - 1) * 0.612
      frame(x, -0.327, 0.491, 0.259, i ? tint : '+' + coral)
      lettering(k, label, x, -0.326, 0.017, 0.048, i ? tint : '+#fff7dd')
      if (i) box(x - 0.306, -0.326, 0.014, 0.108, 0.026, 0.015, '+#578bab')
    }
    for (let i = 0; i < 5; i++) {
      const x = -0.086 + i * 0.18
      const status = podContents[i]
      ring(x, 0.137, 0.055, '+' + (status === 'broken' ? coral : status === 'empty' ? gold : mint))
      if (status !== 'broken' && status !== 'empty') m.box(x, 0.137, 0.017, 0.041, 0.041, 0.016, '+' + mint)
    }
    const route = new T.Group()
    route.name = 'Route indicator'
    panel.add(route)
    const r = kit(route)
    r.box(-0.61, -0.072, 0.025, 0.022, 0.283, 0.021, '+#ffffff')
    r.box(-0.451, 0.059, 0.025, 0.334, 0.021, 0.021, '+#ffffff')
    for (const s of [-1, 1]) r.box(-0.318, 0.059 + s * 0.031, 0.025, 0.092, 0.021, 0.022, '+#ffffff', 0, -s * 0.756)
    r.finish()
    const arrow = route.children[0] as T.Mesh<T.BufferGeometry, T.MeshBasicMaterial>
    update = (_, guide, lift) => {
      arrow.material.color.set(guide ? mint : gold)
      moving.visible = lift > 0.5
    }
  } else if (kind === 'tanks') {
    lettering(k, 'PHOENIX', -0.551, 0.43, 0.017, 0.093, tint)
    for (let j = -2; j <= 2; j++) {
      const x = j * 0.361
      const status = podContents[j + 2]
      const color = status === 'broken' ? '+' + coral : status === 'empty' ? '+' + gold : tint
      frame(x, -0.032, 0.251, 0.65, color)
      if (status === 'broken') {
        for (const s of [-1, 1]) box(x, -0.032, 0.023, 0.022, 0.289, 0.018, color, 0, s * 0.58)
      } else if (status !== 'empty') {
        m.oval(x, 0.129, 0.029, 0.055, 0.055, 0.024, tint)
        m.box(x, -0.083, 0.03, 0.088, 0.271, 0.042, tint)
      }
      box(x, -0.438, 0.019, 0.241, 0.047, 0.021, color)
    }
    update = (_, __, lift) => {
      moving.scale.y = lift
      moving.position.y = -0.31 * (1 - lift)
      moving.visible = lift > 0.01
    }
  } else if (kind === 'orbit') {
    moving.position.x = -0.397
    for (let j = 1; j <= 3; j++) ring(-0.397, 0, j * 0.137, j === 2 ? '+#408a9e' : tint)
    for (let j = 0; j < 20; j++) {
      const a = j * Math.PI / 10
      box(-0.397 + Math.sin(a) * 0.367, Math.cos(a) * 0.367, 0.014, 0.011, 0.038, 0.012, tint, 0, -a)
    }
    m.box(0, 0.187, 0.031, 0.016, 0.385, 0.012, '+' + gold)
    m.oval(0, 0.274, 0.041, 0.034, 0.034, 0.018, '+' + coral)
    m.oval(0, 0, 0.034, 0.041, 0.041, 0.02, tint)
    for (let i = 0; i < 6; i++) {
      const y = 0.332 - i * 0.139
      frame(0.511, y, 0.638, 0.084, tint)
      const w = 0.31 + 0.201 * Math.sin(i * 2.67)
      box(0.219 + w / 2, y, 0.014, w, 0.047, 0.016, i === 3 ? '+' + coral : tint)
    }
    update = t => { moving.rotation.z = -t * 0.83 }
  } else if (kind === 'power' || kind === 'audio') {
    // Separate the frequency bands so they can rise and fall out of phase.
    const live = kind === 'audio'
    const bars = new T.InstancedMesh(new T.BoxGeometry(0.082, 1, 0.012), new T.MeshBasicMaterial(), 24)
    bars.name = 'Frequency bands'
    bars.boundingSphere = new T.Sphere(new T.Vector3(), 1.1)
    bars.instanceMatrix.setUsage(T.DynamicDrawUsage)
    moving.add(bars)
    const matrix = new T.Matrix4()
    const color = new T.Color(live ? coral : gold), peak = new T.Color('#fff1aa')
    for (let i = 0; i < 12; i++) {
      const x = -0.805 + i * 0.146
      bars.setColorAt(i, color)
      bars.setColorAt(12 + i, peak)
      box(x, -0.384, 0.016, 0.086, 0.016, 0.012, tint)
      for (let j = 0; j < 4; j++)
        box(x, -0.22 + j * 0.139, 0.009, 0.108, 0.006, 0.005, '+#36627a')
    }
    for (let i = 0; i < 3; i++)
      box(-0.664 + i * 0.383, 0.447, 0.014, 0.313, 0.032, 0.012, i === 1 ? '+' + mint : tint)
    update = t => {
      for (let i = 0; i < 12; i++) {
        const x = -0.805 + i * 0.146
        const height = 0.15 + 0.47 * Math.abs(Math.sin(i * 0.43 + (live ? 0 : 1) + 0.56 * Math.sin(i + t * (live ? 3 : 1.5))))
        bars.setMatrixAt(i, matrix.makeScale(1, height, 1).setPosition(x, -0.32 + height / 2, 0.018))
        bars.setMatrixAt(i + 12, matrix.makeScale(1, 0.029, 1).setPosition(x, -0.29 + height, 0.018))
      }
      bars.instanceMatrix.needsUpdate = true
    }
    update(0, false, 0)
  } else {
    for (const s of [-1, 1]) {
      frame(0, s * 0.211, 1.761, 0.362, tint)
      for (let j = -8; j <= 8; j++) {
        box(j * 0.1, s * 0.211, 0.009, 0.006, 0.352, 0.004, '+#683048')
        box(j * 0.1, s * 0.211, 0.012, 0.064, 0.007, 0.004, '+#984761')
      }
      const trace = Array.from({ length: 121 }, (_, i) => {
        const a = i * 0.132 + s
        const wave = s > 0 ? Math.cos(a) ** 12 * Math.sin(4 * a) : Math.sin(a) * Math.cos(0.394 * a)
        return new T.Vector3((i - 60) * 0.014, s * 0.211 + wave * 0.147, 0.018)
      })
      part(new T.TubeGeometry(new T.CatmullRomCurve3(trace), 128, 0.009, 5), s > 0 ? tint : '+' + blue, 0, 0, 0)
    }
    m.box(0, 0, 0.03, 0.012, 0.796, 0.009, '+#81b5be')
    update = t => { moving.position.x = ((t * 0.39) % 1 - 0.5) * 1.711 }
  }
  k.finish()
  m.finish()
  return update
}

function display(bank: T.Group, art: ControlArt, kind: Display, x: number, y: number, z: number,
  width: number, yaw: number, pitch: number, roll: number) {
  const unit = mount(bank, kind + ' display', x, y, z)
  unit.rotation.set(pitch, yaw, roll, 'YXZ')
  const k = kit(unit)
  const h = width * 0.5625
  for (const [border, depth, at, color] of [
    [0.147, 0.22, -0.114, navy], [0.117, 0.081, -0.014, alloy], [0.071, 0.025, 0.021, '#7291a0'],
    [0.056, 0.024, 0.031, '#091423'],
  ] as const)
    k.part(new RoundedBoxGeometry(width + border, h + border, depth, 2, 0.058), color, 0, 0, at)
  for (const s of [-1, 1]) {
    const u = s * (width / 2 + 0.043)
    for (const t of [-1, 1]) disc(k, u, t * (h / 2 + 0.018), 0.03, 0.011, 0.011, '#cd945e', 8)
    for (let i = 0; i < 6; i++)
      k.box(u + s * 0.031, 0, -0.06 - i * 0.024, 0.009, h * 0.62, 0.012, '#0f182a')
  }
  for (let i = 0; i < 3; i++)
    disc(k, width / 2 - 0.033 - i * 0.039, -h / 2 - 0.044, 0.033, 0.01, 0.013, i ? navy : '+' + mint, 10)
  disc(k, 0, 0, -0.225, 0.091, 0.066, alloy)
  k.finish()
  if (kind === 'terrain' || kind === 'satellite' || kind === 'galaxy' || kind === 'shell') {
    art.scan(unit, scans[kind], width)
    return { unit }
  }
  return { unit, animate: instrument(unit, kind, width) }
}

// The stepped desk has a sloping instrument shelf on the left and a narrow
// bank that turns down the front of the cabinet below the middle keyboard.
function dashboard(bank: T.Group, name: string, x: number, y: number, z: number,
  width: number, height: number, pitch: number, hue: string) {
  const panel = new T.Group()
  panel.name = name
  panel.position.set(x, y, z)
  panel.rotation.x = pitch
  bank.add(panel)
  const k = kit(panel)
  const { box, part } = k
  const rim = '+' + hue
  part(new RoundedBoxGeometry(width, height, 0.076, 1, 0.024), alloy, 0, 0, -0.035)
  box(0, 0, 0.006, width - 0.035, height - 0.027, 0.024, navy)
  const r = Math.min(height * 0.31, width * 0.189)
  const cx = width * 0.25, cy = height / 2 - r - 0.058
  for (const size of [0.61, 1]) part(new T.TorusGeometry(r * size, 0.005, 5, 28), rim, cx, cy, 0.022)
  knob(k, cx, cy, 0.023, r * 0.48, -0.79)
  for (let j = -4; j <= 4; j++) {
    const a = j * 0.533
    box(cx + r * Math.sin(a) * 0.817, cy + r * Math.cos(a) * 0.817,
      0.025, 0.011, 0.017, 0.008, j === -2 ? '+' + coral : rim, 0, -a)
  }
  for (let i = 0; i < 4; i++) {
    const x = width * (-0.371 + 0.106 * i)
    box(x, cy, 0.029, 0.022, r * 1.858, 0.018, '#09131e')
    const notch = cy + Math.cos(i * 2.162) * r * 0.529
    box(x, notch, 0.051, width * 0.081, 0.044, 0.039, alloy)
    box(x, notch, 0.072, width * 0.073, 0.013, 0.006, i === 1 ? '+' + blue : rim)
    for (let j = -3; j <= 3; j++) box(x - width * 0.034, cy + j * r * 0.27, 0.021, 0.01, 0.004, 0.006, silver)
    box(x, cy + r + 0.013, 0.025, width * 0.073, 0.011, 0.011, rim)
  }
  if (height > 0.4) toggles(k, 0, -height / 2 + 0.107, 0.023, Math.floor(width / 0.11))
  for (let j = 0; j * 0.058 < height - r * 2 - 0.299; j++) {
    for (let i = 0; i < 8; i++) {
      const color = (i + j) % 4 === 1 ? alloy : i === 5 ? '+' + blue : rim
      box(width * (i - 3.5) * 0.109, -height / 2 + 0.232 + j * 0.058,
        0.027, width * 0.081, 0.027, 0.022, color)
    }
  }
  k.finish(true)
}

export function screens(room: T.Group, art: ControlArt) {
  const bank = new T.Group()
  bank.name = 'Control desk'
  bank.position.set(11.82, 0, 8.48)
  bank.rotation.y = Math.PI
  room.add(bank)
  const k = kit(bank)
  const { box, drum } = k
  box(0, 0.457, 0.43, 4.528, 0.913, 0.857, navy)
  box(0, 0.99, 0.487, 4.659, 0.136, 0.992, alloy)
  box(0, 0.956, 0.984, 4.575, 0.065, 0.045, navy)
  for (const s of [-1, 1]) {
    const x = s * 1.739
    box(x, 0.515, 0.865, 0.926, 0.744, 0.074, alloy)
    for (let j = 0; j < 6; j++) box(x, 0.33 + j * 0.058, 0.905, 0.623, 0.026, 0.019, navy)
    for (const t of [-1, 1]) {
      disc(k, x + t * 0.16, 0.773, 0.948, 0.036, 0.095, navy)
      for (const y of [0.193, 0.83]) disc(k, x + t * 0.405, y, 0.903, 0.023, 0.016, silver, 6)
    }
    box(x, 0.776, 0.993, 0.398, 0.047, 0.042, silver)
    box(0, 0.521 + s * 0.359, 0.867, 2.424, 0.032, 0.044, '#455576')
  }
  for (let i = 0; i < 3; i++) {
    const x = -0.979 + i * 0.572
    box(x, 0.51, 0.893, 0.51, 0.565, 0.103, '#364962')
    for (let j = 0; j < 4; j++) box(x, 0.348 + 0.105 * j, 0.954, 0.355, 0.051, 0.03, navy)
    box(x, 0.7, 0.959, 0.245, 0.023, 0.014, i ? '+' + mint : '+' + coral)
  }
  // Recesses under the keys and the console's colored edge lights.
  for (const [x, w] of [[-1.446, 1.189], [-0.518, 0.622], [0.401, 1.077], [1.777, 0.765]]) {
    box(x, 1.055, 0.732, w, 0.019, 0.428, '#20243b')
    box(x, 0.996, 1.009, w * 0.91, 0.015, 0.009, '+#865471')
  }
  for (const x of [-1.482, -1.201, 1.144, 1.441]) {
    box(x, 0.661, 0.932, 0.049, 0.436, 0.041, navy)
    box(x, 0.672, 0.956, 0.017, 0.342, 0.009, '+#de5367')
  }
  // Removable, chamfered lip sections with exposed brass under the enamel.
  for (const [x, w] of [[-1.446, 1.189], [-0.518, 0.622], [0.401, 1.077], [1.617, 1.21]]) {
    box(x, 1.03, 0.976, w, 0.053, 0.066, '#354563')
    for (const s of [-1, 1]) {
      disc(k, x + s * (w / 2 - 0.033), 1.03, 1.011, 0.011, 0.009, '#cf9d68', 8)
      for (let i = 0; i < 3; i++)
        box(x + s * (w * 0.286 + i * 0.022), 1.051 - 0.003 * i, 1.005, 0.034 - 0.008 * i,
          0.006, 0.01, '#a97d5c', 0, -s * i * 0.36)
    }
  }
  box(-0.791, 1.225, 0.187, 0.92, 0.342, 0.138, navy)
  box(-0.791, 1.146, 0.341, 0.92, 0.18, 0.216, navy)
  dashboard(bank, 'Upper telemetry deck', -0.791, 1.293, 0.413, 0.936, 0.527, -0.619, mint)
  dashboard(bank, 'Audio mixer', -0.545, 1.083, 0.788, 0.591, 0.345, -half, coral)
  dashboard(bank, 'Vertical sequencer', -0.189, 0.543, 1.024, 0.62, 0.823, 0.124, coral)
  keybed(bank, -1.4)
  keybed(bank, 0.397)
  receiver(bank)
  coffee(k, 1.491, 0.78)
  art.manual(bank)
  for (let i = 0; i < 5; i++) {
    const x = 1.471 + i * 0.109
    drum(x, 1.079, 0.408, 0.049, 0.042, navy)
    drum(x, 1.108, 0.408, 0.041, 0.019, i === 3 ? '+' + gold : silver)
  }
  const handleX = 11.82 - switchboard.x + 0.401
  drum(handleX, 1.088, 0.731, 0.142, 0.067, navy)
  drum(handleX, 1.124, 0.731, 0.124, 0.029, silver)
  const button = new T.Mesh(new T.CylinderGeometry(0.098, 0.104, 0.071, 32), new T.MeshBasicMaterial())
  button.name = 'Route switch'
  button.position.set(handleX, 1.166, 0.731)
  bank.add(button)
  // Keep the glazing behind the chair clear. Tall instruments wrap around
  // the two side wings. Only the low tank repeater sits on the central sill.
  const instruments: ReturnType<typeof instrument>[] = []
  function scope(kind: Display, x: number, y: number, z: number, width: number,
    yaw: number, pitch: number, roll: number, baseX: number, baseZ: number, pivot: number) {
    const { unit, animate } = display(bank, art, kind, x, y, z, width, yaw, pitch, roll)
    if (animate) instruments.push(animate)
    screenArm(k, unit, baseX, baseZ, pivot)
  }
  scope('terrain', -1.796, 1.613, 0.85, 0.829, 0.395, -0.171, -0.029, -2.046, 0.56, 1.34)
  scope('pulse', -1.859, 2.317, 0.86, 0.979, 0.395, 0.105, -0.043, -2.161, 0.666, 2.868)
  scope('audio', -1.915, 2.087, 1.918, 0.847, 1.155, 0.069, 0.021, -2.189, 1.63, 2.677)
  scope('galaxy', -1.976, 2.751, 1.807, 0.574, 1.096, 0.302, 0.089, -2.181, 2.069, 2.472)
  scope('satellite', -2.046, 2.384, 2.944, 0.652, 1.294, 0.078, -0.045, -2.322, 2.689, 2.799)
  scope('shell', 2.087, 1.958, 0.981, 0.641, -0.776, 0.071, 0.038, 2.328, 0.678, 1.628)
  scope('orbit', 2.053, 2.59, 0.98, 0.788, -0.697, 0.19, 0.066, 2.574, 0.975, 2.175)
  scope('power', -2.104, 2.924, 2.78, 0.414, 1.306, 0.199, 0.031, -2.281, 2.882, 2.687)
  scope('route', 1.132, 1.557, 0.479, 0.894, -0.224, -0.139, 0, 1.348, 0.272, 1.265)
  scope('tanks', 0.238, 1.531, 0.293, 0.514, -0.048, -0.093, 0, 0.166, 0.136, 1.256)
  k.finish(true)
  return ({ guiding, lift }: LabActions, time: number, reduced: boolean) => {
    for (const update of instruments) update(reduced ? 0 : time, guiding, lift)
    button.material.color.set(guiding ? mint : gold)
    button.position.y = guiding ? 1.142 : 1.166
  }
}
