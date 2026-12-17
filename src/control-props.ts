import * as T from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { kit, pipe, type Kit } from './lab-kit'

// Each removable part pivots around its hinge, socket or mounting plate.
const half = Math.PI / 2
const rubber = '#121623', shell = '#293852', steel = '#526982', edge = '#8faec1'
const hot = '+#ff5a47', ice = '+#76eeff', orange = '#e55c33'

function mount(parent: T.Group, name: string, x: number, y: number, z: number, yaw = 0) {
  const part = new T.Group()
  part.name = name
  part.position.set(x, y, z)
  part.rotation.y = yaw
  parent.add(part)
  return part
}

function bolt(k: Kit, x: number, y: number, z: number, size = 0.021) {
  k.part(new T.CylinderGeometry(size, size, 0.012, 8), edge, x, y, z, 0, 0, half)
  k.box(x, y, z + 0.007, size * 1.2, size * 0.32, 0.005, rubber, 0, 0.78)
}

function axle(k: Kit, x: number, y: number, z: number, r: number, width: number, color: string) {
  k.part(new T.CylinderGeometry(r, r, width, 24), color, x, y, z, 0, half)
}

export function headgear(seat: T.Group) {
  const arch = mount(seat, 'Contact halo', 0, 1.707, 0.3)
  const k = kit(arch)
  const y = 0.319
  for (const s of [-1, 1]) {
    k.box(s * 0.426, -0.035, 0, 0.072, 0.206, 0.087, steel)
    k.box(s * 0.48, y / 2, 0, 0.085, 0.353, 0.084, shell, 0, -s * 0.33)
    k.box(s * 0.48, y / 2, -0.044, 0.026, 0.297, 0.006, edge, 0, -s * 0.33)
    for (const [x, h] of [[0.426, 0], [0.534, y]]) {
      for (const [z, r, color] of [[0, 0.077, rubber], [-0.058, 0.064, steel], [-0.076, 0.037, hot]] as const)
        k.part(new T.CylinderGeometry(r, r, z ? 0.026 : 0.109, 20), color, s * x, h, z, 0, 0, half)
    }
  }
  for (const [radius, thickness, color] of [[0.534, 0.051, shell], [0.563, 0.011, ice]] as const)
    k.part(new T.TorusGeometry(radius, thickness, 8, 36, Math.PI), color, 0, y, -0.032 * Number(color === ice), 0)
  for (const s of [-1, 0, 1]) {
    const a = s * 0.755
    const pad = mount(arch, 'Contact pad ' + s, Math.sin(a) * 0.491, y + Math.cos(a) * 0.491, 0)
    pad.rotation.z = -a
    const p = kit(pad)
    p.part(new RoundedBoxGeometry(0.167, 0.097, 0.175, 1, 0.019), steel, 0, 0, 0)
    p.box(0, -0.049, 0, 0.146, 0.041, 0.148, rubber)
    for (const z of [-0.041, 0, 0.041]) p.box(0, -0.071, z, 0.11, 0.011, 0.024, hot)
    p.box(0, 0, -0.088, 0.085, 0.022, 0.009, hot)
    p.finish(true)
  }
  for (const i of [0, 1]) {
    const x = 0.574 + i * 0.052, end = -0.134 + i * 0.094
    pipe(k, [[0.13, 0.862, 0], [0.35, 0.811 + i * 0.041, 0.019], [x, 0.511, 0.094],
      [x - 0.027, 0.221, 0.146], [x, end, 0.12]], 0.014, rubber)
    k.drum(x, end, 0.12, 0.027, 0.089, steel)
    k.drum(x, end - 0.033, 0.12, 0.029, 0.018, hot)
    k.drum(x, end - 0.068, 0.12, 0.015, 0.044, edge)
  }
  k.finish(true)
}

function lever(panel: T.Group, x: number, pitch: number, name: string) {
  const pivot = mount(panel, name, x, 0.005, 0.042)
  pivot.rotation.x = pitch
  const k = kit(pivot)
  k.box(0, 0, 0.151, 0.052, 0.046, 0.3, steel)
  k.box(0, -0.024, 0.188, 0.023, 0.005, 0.185, rubber)
  axle(k, 0, 0, 0.298, 0.046, 0.236, rubber)
  for (const s of [-1, 1]) {
    axle(k, s * 0.045, 0, 0.298, 0.047, 0.055, shell)
    axle(k, s * 0.085, 0, 0.298, 0.047, 0.018, hot)
    axle(k, s * 0.119, 0, 0.298, 0.032, 0.01, steel)
  }
  k.finish(true)
}

function consoleWing(room: T.Group, name: string, x: number, z: number, yaw: number) {
  const wing = mount(room, name, x, 0, z, yaw)
  const k = kit(wing)
  k.box(0, 0.475, 0, 0.986, 0.95, 0.445, shell)
  k.box(0, 0.076, 0, 1.032, 0.152, 0.483, rubber)
  k.box(0, 0.578, 0.231, 0.867, 0.533, 0.046, rubber)
  for (let i = 0; i < 7; i++) k.box(0, 0.372 + i * 0.068, 0.256, 0.755, 0.031, 0.029, steel)
  k.part(new RoundedBoxGeometry(1.055, 0.162, 0.559, 1, 0.03), steel, 0, 0.959, 0)
  k.box(0, 0.972, 0.28, 0.616, 0.024, 0.006, hot)
  k.box(0, 1.075, -0.104, 0.98, 0.148, 0.273, shell)
  k.finish(true)
  const panel = mount(wing, 'Sloping control deck', 0, 1.097, 0)
  panel.rotation.x = -1.207
  const p = kit(panel)
  p.part(new RoundedBoxGeometry(1.047, 0.555, 0.128, 1, 0.038), shell, 0, 0, -0.043)
  for (const s of [-1, 1]) {
    for (const t of [-1, 1]) bolt(p, s * 0.475, t * 0.22, 0.025, 0.013)
    p.box(0, s * 0.256, 0.02, 0.93, 0.009, 0.012, edge)
  }
  p.box(-0.299, 0, 0.024, 0.322, 0.439, 0.028, rubber)
  for (let i = 0; i < 3; i++) {
    p.box(-0.299, 0.121 + 0.032 * i, 0.04, 0.249, 0.016, 0.016, hot)
    for (let j = 0; j < 4; j++) {
      const key = mount(panel, 'Key ' + (3 * j + i), -0.389 + i * 0.09, 0.052 - j * 0.073, 0.04)
      const cap = kit(key)
      cap.part(new T.CylinderGeometry(0.041, 0.05, 0.026, 4), steel, 0, 0, 0.012, 0, 0.785, half)
      cap.box(0, 0, 0.028, 0.056, 0.048, 0.009, (i + j) % 3 ? j === 3 ? hot : ice : edge)
      cap.finish()
    }
  }
  for (const [i, dx] of [0.036, 0.318].entries()) {
    p.box(dx, 0, 0.033, 0.243, 0.439, 0.035, rubber)
    axle(p, dx, 0, 0.041, 0.144, 0.166, shell)
    for (const s of [-1, 1]) {
      axle(p, dx + s * 0.069, 0, 0.041, 0.152, 0.04, steel)
      axle(p, dx + s * 0.092, 0, 0.041, 0.082, 0.019, rubber)
      for (let j = -5; j <= 5; j++) {
        const a = j * 0.246
        p.box(dx + s * 0.091, 0.122 * Math.sin(a), 0.041 + 0.122 * Math.cos(a),
          0.011, 0.017, 0.039, j < 3 ? hot : ice, 0, 0, -a)
      }
    }
    lever(panel, dx, i ? 0.437 : -0.264, i ? 'Right lever' : 'Left lever')
  }
  p.finish(true)
}

function servicePlate(room: T.Group, name: string, z: number, yaw: number) {
  const plate = mount(room, name, 8, 1.445, z, yaw)
  const k = kit(plate)
  k.part(new RoundedBoxGeometry(1.308, 1.088, 0.083, 1, 0.046), steel, 0, 0, 0.043)
  k.box(0, 0, 0.081, 1.167, 0.947, 0.018, rubber)
  for (const s of [-1, 1]) {
    for (const t of [-1, 1]) bolt(k, s * 0.601, t * 0.491, 0.085)
    k.box(s * 0.611, 0, 0.086, 0.021, 0.26, 0.019, hot)
    k.box(0, s * 0.496, 0.086, 0.511, 0.016, 0.008, s > 0 ? ice : edge)
  }
  k.finish(true)
  return plate
}

function batteries(plate: T.Group) {
  const k = kit(plate)
  for (const [i, x] of [-0.382, -0.052].entries()) {
    const cell = mount(plate, 'Power cell ' + (i + 1), x, 0.061, 0.185)
    const c = kit(cell)
    c.drum(0, 0, 0, 0.081, 0.429, '+#18cee3')
    c.box(-0.028, 0, 0.076, 0.018, 0.402, 0.009, '+#b8ffff')
    for (const s of [-1, 1]) {
      c.drum(0, s * 0.216, 0, 0.107, 0.052, rubber)
      c.drum(0, s * 0.273, 0, 0.116, 0.089, steel, 0.116, 12)
      c.drum(0, s * 0.332, 0, 0.078, 0.045, shell)
      c.box(0, s * 0.272, 0.113, 0.109, 0.056, 0.018, rubber)
      c.box(0, s * 0.272, 0.124, 0.076, 0.028, 0.012, hot)
      c.box(0, s * 0.27, -0.073, 0.226, 0.142, 0.101, shell)
    }
    c.finish(true)
    const end = 0.297 + 0.115 * i
    pipe(k, [[x, -0.278, 0.185], [x, -0.35, 0.185], [x + 0.098, -0.424 + i * 0.058, 0.191],
      [end - 0.084, -0.42 + i * 0.061, 0.185], [end, -0.308, 0.173], [end, -0.239, 0.168]], 0.026, rubber)
    k.drum(x, -0.322, 0.185, 0.038, 0.041, edge)
  }
  k.box(0.342, 0.073, 0.144, 0.366, 0.681, 0.139, shell)
  k.box(0.342, 0.024, 0.21, 0.259, 0.458, 0.039, rubber)
  for (let j = 0; j < 3; j++) k.box(0.342, 0.291 + 0.04 * j, 0.217, 0.237, 0.019, 0.02, hot)
  const handle = mount(plate, 'Isolation handle', 0.311, -0.111, 0.249)
  const h = kit(handle)
  h.box(0, 0.124, 0, 0.059, 0.253, 0.052, orange)
  h.box(0.097, 0.248, 0, 0.252, 0.055, 0.057, orange)
  for (const y of [0, 0.248]) {
    h.part(new T.CylinderGeometry(0.048, 0.048, 0.08, 12), orange, 0, y, 0, 0, 0, half)
    bolt(h, 0, y, 0.043)
  }
  handle.rotation.z = -0.158
  h.finish(true)
  k.finish(true)
}

function cableDock(plate: T.Group) {
  const k = kit(plate)
  const spool = mount(plate, 'Cable reel', -0.248, 0.079, 0.214)
  const reel = kit(spool)
  axle(reel, 0, 0, 0, 0.064, 0.584, shell)
  const turns = Array.from({ length: 97 }, (_, i) =>
    new T.Vector3((i - 48) * 0.0038, 0.092 * Math.cos(i * Math.PI / 8), 0.092 * Math.sin(i * Math.PI / 8)))
  reel.part(new T.TubeGeometry(new T.CatmullRomCurve3(turns), 108, 0.029, 8), rubber, 0, 0, 0)
  for (const s of [-1, 1]) {
    axle(reel, s * 0.219, 0, 0, 0.146, 0.039, steel)
    axle(reel, s * 0.218, 0, 0, 0.15, 0.013, hot)
    k.box(-0.248 + s * 0.265, -0.059, 0.167, 0.044, 0.338, 0.08, steel, 0, 0, 0.313)
    bolt(k, -0.248 + s * 0.265, 0.078, 0.252)
  }
  reel.finish(true)
  k.box(-0.248, -0.232, 0.15, 0.577, 0.073, 0.127, shell)
  k.box(0.339, 0.057, 0.128, 0.406, 0.61, 0.097, steel)
  k.part(new T.CylinderGeometry(0.167, 0.167, 0.046, 8), rubber, 0.339, 0.081, 0.192, 0, 0, half)
  const plug = mount(plate, 'Tethered plug', 0.339, 0.08, 0.217)
  const p = kit(plug)
  p.part(new RoundedBoxGeometry(0.181, 0.232, 0.165, 1, 0.028), shell, 0, -0.035, 0.027)
  for (let i = 0; i < 3; i++) p.box(0, 0.022 - i * 0.047, 0.111, 0.111, 0.019, 0.01, i ? steel : hot)
  p.drum(0, -0.172, 0.036, 0.071, 0.063, orange)
  p.drum(0, -0.218, 0.036, 0.053, 0.058, rubber)
  p.finish(true)
  pipe(k, [[-0.088, 0.068, 0.299], [-0.156, -0.143, 0.275], [-0.135, -0.349, 0.251],
    [0.121, -0.417, 0.237], [0.308, -0.346, 0.25], [0.339, -0.158, 0.253]], 0.034, rubber)
  axle(k, 0.118, -0.416, 0.238, 0.041, 0.048, edge)
  k.finish(true)
}

export function controlProps(room: T.Group) {
  consoleWing(room, 'Relay console', 13.865, 6.896, -half - 0.19)
  consoleWing(room, 'Return console', 9.459, 7.748, half + 0.196)
  batteries(servicePlate(room, 'Cell panel', 5.2, 0))
  cableDock(servicePlate(room, 'Cable dock', 7, Math.PI))
}
