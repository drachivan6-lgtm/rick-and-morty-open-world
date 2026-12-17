import * as T from 'three'
import { kit, mount, pipe, type Kit } from './lab-kit'
import { portalPlate } from './lab-passage'
import { exits } from './portals'
import { serviceHatch } from './lab-landing'
import type { LabActions } from './lab-actions'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { hose } from './lab-hardware'
import { knob } from './lab-instruments'
import { chamberPaint } from './lab-paint'
import { phoenix } from './lab-phoenix'
import { equipment } from './lab-equipment'
import { fixtures, pods } from './underground-plan'
import { texture } from './workshop'

const ink = '+#0b1321', metal = '#405165', rim = '#7993a1'
const half = Math.PI / 2
type Pool = (x: number, z: number, w: number, d: number, color: string) => void

// The central lift doors are flush, so the stowed aisle is walkable end to end.
export function mainFloor(c: CanvasRenderingContext2D, pool: Pool) {
  c.save()
  c.beginPath()
  c.rect(-3, -7.5, 10, 16)
  c.clip()
  function rect(x: number, z: number, w: number, d: number, color: string) {
    c.fillStyle = color
    c.fillRect(x, z, w, d)
  }
  rect(-3, -7.5, 10, 16, '#101322')
  for (const s of [-1, 1]) {
    c.save()
    c.translate(2, -7.5)
    c.scale(s, 1)
    for (let i = 0; i < 10; i++) {
      const z = i * 1.6
      for (const [x, w] of [[1.14, 1.84], [2.98, 2.02]]) {
        rect(x, z, w - 0.02, 1.58, i % 2 ? '#20283c' : '#212d41')
        rect(x + 0.02, z, w - 0.06, 0.015, '#495079')
        rect(x, z, 0.014, 1.58, '#3a4b64')
        for (const v of [0.07, 1.5]) rect(x + 0.075, z + v, 0.033, 0.033, '#0f1a28')
      }
      for (let j = 0; j < 5; j++) {
        const x = 1.29 + j * 0.053
        rect(x, z + 0.24, 0.035, 1.13, '#0a1120')
        rect(x, z + 0.24, 0.013, 1.11, '#756aca')
        for (let l = 1; l <= 3; l++) rect(x, z + 0.218 + l * 0.286, 0.04, 0.049, '#202b40')
      }
      rect(0.934, z, 0.175, 1.58, '#070f19')
      rect(1.106, z, 0.017, 1.58, '#576581')
      for (const v of [0.14, 0.94]) {
        c.shadowBlur = 16
        c.shadowColor = '#78f6ff'
        rect(0.996, z + v, 0.052, 0.52, '#bcfff8')
        c.shadowBlur = 0
      }
    }
    c.restore()
  }
  // Flush inspection hatches and rubbed paint beside the heavy stations.
  for (const [x, z, angle] of [[-1.11, -5.06, 0], [4.23, -0.3, Math.PI], [-0.195, 3.04, 0], [4.25, 4.49, Math.PI]]) {
    c.save()
    c.translate(x, z)
    c.rotate(angle)
    c.beginPath()
    for (const [u, v] of [[-0.44, -0.61], [0.46, -0.61], [0.61, -0.44], [0.61, 0.41],
      [0.42, 0.59], [-0.43, 0.59], [-0.61, 0.43], [-0.61, -0.44]]) c.lineTo(u, v)
    c.closePath()
    c.fillStyle = '#283749'
    c.fill()
    c.strokeStyle = '#101b2c'
    c.lineWidth = 0.042
    c.stroke()
    c.translate(0.013, 0.016)
    c.strokeStyle = '#516182'
    c.lineWidth = 0.013
    c.stroke()
    for (const t of [-1, 1]) {
      rect(t * 0.368 - 0.057, -0.59, 0.114, 0.062, '#657888')
      rect(t * 0.343 - 0.055, 0.46, 0.11, 0.049, '#101725')
    }
    for (let j = 0; j < 5; j++) {
      rect(-0.366, -0.245 + 0.089 * j, 0.721, 0.052, '#111e2c')
      rect(-0.358, -0.245 + 0.089 * j, 0.682, 0.016, '#6970a8')
    }
    c.transform(1, 0, -0.37, 1, 0, 0)
    for (let j = 0; j < 6; j++) rect(-0.053 + j * 0.069, 0.39, 0.039, 0.104, '#c59659')
    c.restore()
  }
  for (let j = 0; j < 42; j++) {
    c.save()
    c.translate(2 + (j % 2 ? -1 : 1) * (2.84 + Math.cos(j * 9.1)), -6.5 + (j * 3.71) % 14)
    c.rotate(Math.sin(j * 54) * 1.1)
    for (let i = 0; i <= j % 4; i++) rect(0.033 * i, i * 0.007, 0.009, 0.078 + 0.048 * Math.sin(i + j), '#7ca2b055')
    c.restore()
  }
  for (const [x, , z] of pods) {
    pool(x, z, 1.56, 1.56, '#51ffdf40')
    for (const [r, color] of [[0.815, '#0b1320'], [0.789, '#475569'], [0.746, '#141d2e'], [0.705, '#243449']] as const) {
      c.beginPath()
      c.arc(x, z, r, 0, Math.PI * 2)
      c.fillStyle = color
      c.fill()
    }
    rect(x - 0.725, z - 0.009, 1.45, 0.018, '#091322')
    for (const s of [-1, 1]) {
      rect(x - 0.224, z + s * 0.213, 0.448, 0.029, '#3f526c')
      rect(x - 0.123, z + s * 0.092, 0.246, 0.046, '#121c30')
      for (let j = 0; j < 4; j++) rect(x - 0.101 + j * 0.056, z + s * 0.092, 0.031, 0.046, '#997949')
    }
    for (let i = 0; i < 12; i++) {
      c.save()
      c.translate(x, z)
      c.rotate(i * Math.PI / 6)
      rect(-0.02, 0.74, 0.04, 0.056, '#0a1825')
      if (i % 3 === 1) rect(0.035, 0.758, 0.172, 0.021, '#9deae9')
      c.restore()
    }
  }
  pool(-2.2, 0.3, 3.6, 5.2, '#57daff66')
  pool(-2.2, -6.1, 2.5, 2.3, '#ffb34660')
  pool(6.1, 3.55, 2.9, 2.8, '#ebcc654d')
  pool(1.52, 6.9, 3.5, 3.3, '#46ece850')
  pool(-0.27, 6.79, 1.49, 1.56, '#5bfdef54')
  pool(2.58, 6.79, 1.65, 1.61, '#95ffb54d')
  pool(1.58, 5.85, 1.15, 1.34, '#d7e49b39')
  // A single cast shape under the operating table and two slivers of rim light.
  c.fillStyle = '#090f1ab0'
  c.beginPath()
  c.roundRect(1.04, 5.31, 1.26, 1.93, 0.18)
  c.fill()
  for (const x of [0.84, 2.41]) {
    rect(x, 5.11, 0.044, 1.35, '#547484')
    rect(x, 5.18, 0.044, 0.46, '#acebdf')
  }
  for (let i = 0; i < 5; i++) pool(5.96, -5.95 + 1.8 * i, 2.7, 1.4, '#853dff65')
  for (const [x, , z, w, , d] of fixtures) {
    if (x > 7 || z < -7.5) continue
    pool(x, z, w * 0.78 + 0.55, d * 0.64 + 0.5, '#020615f0')
  }
  c.restore()
}

function canopy(room: T.Group, k: Kit) {
  const { box, drum, part } = k
  const map = texture(1280, 2048, c => {
    c.scale(128, 128)
    c.fillStyle = '#0c1323'
    c.fillRect(0, 0, 10, 16)
    for (const [x, width] of [[0, 2], [2, 6], [8, 2]]) {
      for (let i = 0; i < 8; i++) {
        c.fillStyle = '#354157'
        c.fillRect(x, 2 * i, width - 0.02, 1.98)
        c.fillStyle = i % 2 ? '#1c2736' : '#192332'
        c.fillRect(x, 2 * i, width - 0.036, 1.966)
      }
    }
    for (const x of [0, 1.45, 8.55, 10]) {
      const g = c.createLinearGradient(x - 1.25, 0, x + 1.25, 0)
      g.addColorStop(0, 'transparent')
      g.addColorStop(0.5, x === 0 || x === 10 ? '#8648efad' : '#335ebc99')
      g.addColorStop(1, 'transparent')
      c.fillStyle = g
      c.fillRect(x - 1.25, 0, 2.5, 16)
    }
  })
  const ceiling = new T.Mesh(new T.PlaneGeometry(10, 16), new T.MeshBasicMaterial({ map }))
  ceiling.rotation.x = half
  ceiling.position.set(2, 3.993, 0.5)
  room.add(ceiling)
  const fans: T.Group[] = []
  for (const z of [-5.4, 0.4]) {
    drum(2, 3.956, z, 1.19, 0.083, ink, 1.26, 64)
    drum(2, 3.88, z, 1.154, 0.111, metal, 1.18, 64)
    drum(2, 3.81, z, 1.108, 0.043, ink, 1.15, 64)
    drum(2, 3.785, z, 0.982, 0.015, '#283d53', 0.99, 64)
    drum(2, 3.775, z, 0.791, 0.016, ink, 0.79, 64)
    const fan = mount(room, 'Extractor', 2, 3.742, z)
    const blades = kit(fan, true)
    for (let i = 0; i < 6; i++) {
      const a = i * Math.PI / 3
      blades.box(0.438 * Math.sin(a), 0, 0.438 * Math.cos(a), 0.246, 0.023, 0.577, '#364759', a + 0.297, 0.166)
    }
    blades.finish()
    fans.push(fan)
    drum(2, 3.717, z, 0.195, 0.104, metal, 0.226)
    drum(2, 3.659, z, 0.092, 0.023, ink, 0.106, 8)
    for (const r of [0.348, 0.604, 0.791])
      part(new T.TorusGeometry(r, 0.016, 6, 48), '#1b2c3b', 2, 3.679, z, 0, 0, half)
    for (let i = 0; i < 3; i++)
      box(2, 3.689, z, 0.032, 0.036, 1.64, metal, i * Math.PI / 3)
    for (let i = 0; i < 24; i++) {
      const a = i * Math.PI / 12
      box(2 + 0.89 * Math.sin(a), 3.774, z + 0.89 * Math.cos(a),
        0.055, 0.023, 0.168, i % 3 ? ink : '+#4ea5c9', a)
    }
    hose(k, [[3.13, 3.905, z], [3.7, 3.905, z], [4, 3.905, z - 0.27],
      [4.1, 3.905, z - 1], [4.35, 3.905, z - 1.22], [5.53, 3.905, z - 1.22]], 0.067, metal)
    for (const x of [3.32, 4.65, 5.3]) box(x, 3.908, x < 4 ? z : z - 1.22, 0.116, 0.19, 0.17, ink)
  }
  // The return lines meet the two extractors at different heights.
  for (const [j, z] of [-5.4, 0.4].entries()) {
    box(-1.008, 3.883, z + 0.46, 0.598, 0.254, 0.82, metal)
    box(-1.008, 3.741, z + 0.46, 0.511, 0.049, 0.673, ink)
    for (let l = 0; l < 6; l++)
      box(-1, 3.703, z + 0.229 + l * 0.092, 0.418, 0.036, 0.053, rim, 0, 0, 0.36)
    for (const s of [-1, 1]) {
      const v = z + 0.126 * s
      pipe(k, [[-0.736, 3.826, v + 0.48], [-0.29, 3.731, v + 0.482],
        [0.201, 3.615 + j * 0.079, v + 0.189], [0.978, 3.842, v]], 0.045, s > 0 ? '#a4654c' : '#3f5a71')
    }
    box(-0.476, 3.767, z + 0.48, 0.083, 0.119, 0.392, '#96704e', 0, -0.22)
  }
  for (const x of [-1.55, 5.55]) {
    box(x, 3.934, 0.5, 0.33, 0.14, 16, ink)
    for (let i = 0; i < 5; i++) {
      const z = -5.9 + 3.2 * i
      part(new T.CylinderGeometry(0.067, 0.067, 2.46, 12), '+#399df5', x, 3.862, z, 0, 0, half)
      box(x, 3.795, z, 0.048, 0.012, 2.37, '+#96eaff')
      for (const s of [-1, 1]) box(x, 3.861, z + s * 1.205, 0.18, 0.161, 0.12, metal)
      box(x, 3.816, z + 1.46, 0.43, 0.147, 0.15, metal)
      box(x, 3.741, z + 1.46, 0.248, 0.033, 0.098, '+#ffbc40')
    }
  }
  return (time: number) => {
    fans[0].rotation.y = time * 0.57
    fans[1].rotation.y = -time * 0.72
  }
}

// The violet band has a meandering bright core behind the window mullions.
function cornice(group: T.Group, length: number) {
  const width = Math.ceil(length * 130)
  const map = texture(width, 72, c => {
    const glass = c.createLinearGradient(0, 0, 0, 72)
    glass.addColorStop(0, '#241a56')
    glass.addColorStop(0.5, '#5331b8')
    glass.addColorStop(1, '#281e65')
    c.fillStyle = glass
    c.fillRect(0, 0, width, 72)
    c.lineCap = 'round'
    c.lineJoin = 'round'
    c.beginPath()
    for (let i = 0; i <= width + 5; i += 5)
      c.lineTo(i, 38 + 4.3 * Math.sin(i * 0.034) + 2.5 * Math.sin(i * 0.118) + 0.93 * Math.sin(i * 0.32))
    c.lineWidth = 16
    c.strokeStyle = '#7243d9'
    c.shadowColor = '#8d4cff'
    c.shadowBlur = 10
    c.stroke()
  })
  const window = new T.Mesh(new T.PlaneGeometry(length, 0.505), new T.MeshBasicMaterial({ map }))
  window.position.set(0, 3.703, 0.291)
  group.add(window)
}

// Local +Z points into the room. Portal surfaces stay flush below the cornice.
function wall(parent: T.Group, x: number, z: number, yaw: number, length: number, bays: number) {
  const group = new T.Group()
  group.position.set(x, 0, z)
  group.rotation.y = yaw
  parent.add(group)
  const { box, part, finish } = kit(group)
  box(0, 1.45, 0, length, 2.9, 0.005, '#344257')
  box(0, 0.164, 0, length, 0.328, 0.006, ink)
  box(0, 0.283, 0, length, 0.028, 0.007, rim)
  box(0, 3.46, 0.124, length, 1.08, 0.26, ink)
  box(0, 3.643, 0.26, length, 0.587, 0.056, '+#382d76')
  cornice(group, length)
  box(0, 3.17, 0.289, length, 0.49, 0.28, metal, 0, 0, 0.47)
  box(0, 3.429, 0.414, length, 0.079, 0.16, ink)
  const span = length / bays
  for (let i = 0; i < bays; i++) {
    const u = (i + 0.5) * span - length / 2
    box(u, 1.58, 0, 0.019, 2.69, 0.006, ink)
    box(u, 3.703, 0.303, 0.035, 0.51, 0.049, ink)
    box(u, 3.735, 0.334, 0.017, 0.341, 0.024, '+#8cb9ed')
    const repaired = bays === 14 && i === 9
    for (const [d, w, h, color] of [[0, 0.857, 0.287, ink], [0.018, 0.781, 0.222, '+#90278e'],
      [0.037, 0.664 + 0.032 * Math.cos(i * 7), 0.127, repaired ? '+#b14b99' : '+#e95ee2']] as const) {
      part(new RoundedBoxGeometry(w * span, h, 0.072, 1, 0.033), color,
        u, 3.12 - d * 0.48, 0.423 + d, 0, 0, 0.47)
    }
    if (repaired) for (const s of [-1, 1])
      box(u + 0.221 + 0.032 * s, 3.1, 0.503, 0.041, 0.32, 0.015, '#ccad7a', 0, s * 0.23, 0.47)
    if (i % 3 === 1) {
      box(u + 0.428 * span, 3.709, 0.373, 0.163, 0.517, 0.165, metal)
      for (const v of [3.578, 3.816])
        box(u + 0.428 * span, v, 0.457, 0.108, 0.058, 0.046, ink)
      box(u + 0.428 * span, 3.776, 0.482, 0.057, 0.154, 0.056, '#997244', 0, 0.13)
    }
  }
  finish()
}

export function mainRoom(scene: T.Scene) {
  const room = new T.Group()
  room.name = 'Main laboratory'
  scene.add(room)
  const paint = chamberPaint(room)
  wall(room, -3, 0.5, half, 16, 14)
  wall(room, 6.92, -1.15, -half, 12.7, 11)
  wall(room, 6.92, 7.75, -half, 1.5, 1)
  wall(room, 2, 8.5, Math.PI, 10, 9)
  wall(room, -1.25, -7.5, 0, 3.5, 3)
  wall(room, 5.21, -7.5, 0, 3.42, 3)
  const k = kit(room)
  utilities(room, k)
  const ventilation = canopy(room, k)
  serviceHatch(k, { x: 0, z: -3.09, railZ: -3.5 })
  k.finish(true)
  const update = equipment(room)
  const updateRow = phoenix(room)
  return (state: LabActions, time: number, reduced: boolean) => {
    paint.liftLight.value = state.lift
    updateRow(state.lift, time, reduced)
    ventilation(reduced ? 0 : time)
    update(state, time, reduced)
  }
}

// Keep the marked wall faces within the portal renderer's 6 mm trim allowance.
// The utility rack and compressor occupy separate, solid spaces beside B2.
function utilities(room: T.Group, k: Kit) {
  const { box, drum, part } = k
  for (const gate of exits.lab) {
    if (!/^[AB]/.test(gate.id)) continue
    const plate = portalPlate(gate.id, 1.93)
    plate.position.copy(gate.origin).addScaledVector(gate.normal, 0.005)
    plate.position.y = 1.275
    plate.rotation.y = gate.yaw
    room.add(plate)
  }
  for (const x of [-1.25, 5.19]) {
    box(x, 2.716, -7.43, 2.834, 0.268, 0.163, ink)
    for (let i = 0; i < 6; i++)
      box(x - 1.223 + i * 0.206, 2.716, -7.34, 0.173, 0.106, 0.041,
        ['+#ffa44e', '+#ea6058', '+#f5834c'][i % 3])
    for (let i = 0; i < 12; i++)
      box(x + 0.399 + i * 0.076, 2.716, -7.34, 0.042, 0.132, 0.036, metal, 0, -0.246)
  }
  box(-0.81, 1.194, -7.324, 1.43, 2.388, 0.333, ink)
  for (const x of [-1.136, -0.486]) {
    box(x, 1.231, -7.146, 0.61, 2.096, 0.088, metal)
    for (const y of [0.436, 0.984, 1.538]) {
      box(x, y, -7.098, 0.532, 0.429, 0.045, ink)
      // Slotted cartridges with loop pulls and individual selector knobs.
      box(x - 0.114, y, -7.062, 0.201, 0.326, 0.066, '#536e7e')
      box(x - 0.114, y + 0.094, -7.025, 0.143, 0.069, 0.02, y < 1 ? '+#72be8c' : '+#719ace')
      for (const s of [-1, 1])
        box(x - 0.114 + s * 0.061, y - 0.058, -7.006, 0.022, 0.046, 0.067, metal)
      box(x - 0.114, y - 0.058, -6.969, 0.149, 0.042, 0.023, rim)
      knob(k, x + 0.119, y + 0.039, -7.064, 0.074, Math.sin(x * 5 + y * 4) * 2)
      for (let i = 0; i < 3; i++)
        box(x + 0.119 + (i - 1) * 0.057, y - 0.105, -7.061, 0.037, 0.049, 0.043, i === 1 ? '+#ef9b57' : rim)
    }
    for (let i = 0; i < 5; i++) box(x, 1.878 + i * 0.055, -7.095, 0.425, 0.028, 0.025, ink)
  }
  for (const [i, color] of [metal, '#b36c4c', '#182632'].entries()) {
    const x = -1.329 + 0.107 * i
    drum(x, 2.397, -7.265, 0.046, 0.068, rim, 0.045, 8)
    pipe(k, [[x, 2.394, -7.265], [x, 2.492, -7.265], [x - 0.137, 2.573, -7.272],
      [-1.76, 2.543 - i * 0.066, -7.287], [-2.064, 2.602 - i * 0.082, -7.504]], 0.026, color)
  }
  // Round grille above a pair of supplies.
  for (const [radius, z, color] of [[0.203, -7.365, ink], [0.168, -7.285, '+#82eee7']] as const)
    part(new T.CylinderGeometry(radius, radius, 0.144, 24), color, -0.363, 2.681, z, 0, 0, half)
  for (let j = -2; j <= 2; j++) {
    const span = 2 * Math.sqrt(0.17 ** 2 - (0.059 * j) ** 2)
    box(-0.363 + j * 0.059, 2.681, -7.206, 0.012, span, 0.016, ink)
    box(-0.363, 2.681 + j * 0.059, -7.206, span, 0.012, 0.016, ink)
  }
  const x = 6.358, z = -7.182
  drum(x, 0.051, z, 0.31, 0.102, ink, 0.289, 10)
  drum(x, 1.65, z, 0.213, 0.049, rim, 0.21, 10)
  for (const y of [1.874, 2.064]) drum(x, y, z, 0.069, 0.042, '#bc9057', 0.069, 10)
  part(new T.CylinderGeometry(0.136, 0.136, 0.104, 8), metal, x - 0.261, 2.251, -7.461, 0, 0, half)
  drum(x, 0.339, z, 0.22, 0.661, metal, 0.332, 10)
  drum(x, 0.889, z, 0.329, 0.483, ink, 0.329, 10)
  drum(x, 1.389, z, 0.332, 0.575, metal, 0.186, 10)
  drum(x, 1.743, z, 0.199, 0.175, ink)
  for (const y of [0.653, 1.142]) drum(x, y, z, 0.349, 0.069, rim, 0.349, 10)
  for (const y of [0.746, 1.041]) drum(x, y, z, 0.333, 0.022, '#b88549', 0.333, 10)
  for (let i = 0; i < 10; i++) {
    const a = i * Math.PI / 5
    const u = x + 0.331 * Math.sin(a), v = z + 0.331 * Math.cos(a)
    part(new T.CylinderGeometry(0.081, 0.086, 0.052, 8), metal, u, 0.893, v, a, 0, half)
    part(new T.CylinderGeometry(0.059, 0.068, 0.066, 12), '#ba8649', u, 0.893, v, a, 0, half)
    part(new T.CylinderGeometry(0.045, 0.045, 0.074, 12), '+#ff5546', u, 0.893, v, a, 0, half)
  }
  drum(x, 1.809, z, 0.202, 0.039, '#bd9054')
  for (const s of [-1, 1])
    pipe(k, [[x - 0.16, 1.743, z + 0.08 * s], [x - 0.279, 1.71, z + 0.101 * s],
      [x - 0.34, 1.361, z + 0.143 * s], [x - 0.293, 1.138, z + 0.126 * s]], 0.021, '#b5734e')
  pipe(k, [[x, 1.804, z], [x, 2.151, z], [x - 0.086, 2.243, z], [x - 0.261, 2.251, -7.491]], 0.051, rim)
}
