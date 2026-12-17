import * as T from 'three'
import { kit, mount, pipe } from './lab-kit'
import { disc } from './lab-instruments'
import type { LabActions } from './lab-actions'
import { botanyLight } from './botany-light'
import { greenhouseArt } from './botany-art'
import { pottingStation } from './botany-tools'
import { droppedPetals, pitcher } from './botany-plants'
import { casing, escapee, extractor, lampSwitch, nutrientStation } from './botany-equipment'
import { nurseries } from './botany-racks'
import { floorGrate, growBeds, pitcherBed, plantLadder } from './underground-plan'

const iron = '#26363d', steel = '#557678', lip = '#96ae9e', black = '#111c26'
const ice = '+#a8fff5', amber = '+#ffac49', violet = '+#9b69f5', half = Math.PI / 2

export function plantFloor(c: CanvasRenderingContext2D,
  pool: (x: number, z: number, w: number, d: number, color: string) => void) {
  c.save()
  c.beginPath()
  c.rect(7.08, -19.5, 7.92, 9.92)
  c.clip()
  c.fillStyle = '#425354'
  c.fillRect(7, -19.5, 8, 10)
  for (const [x, z, w, d] of [[7.19, -19.29, 3.78, 4.86], [11.16, -19.29, 3.68, 4.86],
    [7.19, -14.21, 3.78, 4.51], [11.16, -14.21, 3.68, 4.51]]) {
    c.fillStyle = '#637575'
    c.fillRect(x, z, w, d)
    c.fillStyle = '#56696b'
    c.fillRect(x + 0.159, z + 0.159, w - 0.318, d - 0.318)
  }
  pool(11, -14, 5, 7, '#c6fff542')
  for (const { x, z, width, yaw } of growBeds) {
    pool(x, z, yaw ? 1.94 : width, yaw ? width : 1.94, '#081125fe')
    pool(x + 0.49 * Math.sin(yaw), z + 0.49 * Math.cos(yaw),
      yaw ? 0.99 : width * 0.71, yaw ? width * 0.71 : 0.99, '#7622f4a1')
  }
  pool(pitcherBed.x, pitcherBed.z, 1.71, 1.6, '#101029fd')
  pool(pitcherBed.x - 0.705, pitcherBed.z + 0.715, 0.432, 0.407, '#0f1421f7')
  pool(pitcherBed.x - 0.064, pitcherBed.z + 0.943, 0.361, 0.217, '#151420dc')
  pool(7.5, -17.46, 1.49, 1.08, '#ffc47754')
  pool(11.75, -10.298, 1.64, 0.88, '#0c1826d6')
  pool(14.55, -16.12, 1.36, 1.82, '#041223ea')
  pool(plantLadder.x, plantLadder.z, 0.99, 0.49, '#192b35bc')
  c.restore()
}

function growLamp(room: T.Group) {
  const base = mount(room, 'Pitcher light well', pitcherBed.x, 0, pitcherBed.z)
  const toggle = lampSwitch(base)
  escapee(base)
  const k = kit(base)
  const { drum, box, finish } = k
  for (const [r, y, h, color] of [[0.926, 0.043, 0.086, black], [0.861, 0.141, 0.121, '#43566b'],
    [0.847, 0.208, 0.047, iron], [0.813, 0.248, 0.049, lip], [0.697, 0.276, 0.026, '#473322'],
    [0.661, 3.762, 0.384, iron], [0.673, 3.647, 0.119, black], [0.683, 3.559, 0.073, steel],
    [0.593, 3.515, 0.041, black]] as const) drum(0, y, 0, r, h, color, r, 40)
  for (let i = 0; i < 16; i++) {
    const a = i * Math.PI / 8
    if (i !== 0 && i !== 14) {
      box(0.857 * Math.sin(a), 0.143, 0.857 * Math.cos(a), 0.212, 0.107, 0.047, black, a)
      box(0.883 * Math.sin(a), 0.143, 0.883 * Math.cos(a), 0.173, 0.074, 0.021, '+#749dff', a)
      box(0.895 * Math.sin(a), 0.147, 0.895 * Math.cos(a), 0.131, 0.032, 0.008, '+#c9eeff', a)
    }
    const seam = a + Math.PI / 16
    drum(0.761 * Math.sin(seam), 0.276, 0.761 * Math.cos(seam), 0.022, 0.013, iron, 0.022, 6)
    if (i % 2) box(0.762 * Math.sin(a), 0.273, 0.762 * Math.cos(a), 0.009, 0.006, 0.107, iron, a)
  }
  for (let i = 0; i < 20; i++) {
    const a = i * Math.PI / 10
    box(0.677 * Math.sin(a), 3.645, 0.677 * Math.cos(a), 0.059, 0.071, 0.018, amber, a)
    if (!(i % 2)) box(0.665 * Math.sin(a), 3.832, 0.665 * Math.cos(a), 0.025, 0.212, 0.021, black, a)
  }
  for (let i = 0; i < 26; i++) {
    const a = i * 2.4, r = 0.567 + 0.063 * Math.sin(i * 5)
    drum(r * Math.sin(a), 0.296, r * Math.cos(a), 0.071, 0.039, i % 2 ? '#67442e' : '#37221e', 0.036, 6)
  }
  finish(true)
  const bulb = new T.Mesh(new T.CylinderGeometry(0.558, 0.558, 0.04, 40), new T.MeshBasicMaterial())
  bulb.position.y = 3.483
  base.add(bulb)
  const beam = new T.Mesh(new T.CylinderGeometry(0.528, 0.814, 3.155, 48, 1, true),
    new T.MeshBasicMaterial({ color: '#b3ffea', transparent: true, opacity: 0.041, depthWrite: false }))
  beam.position.y = 1.884
  base.add(beam)
  const open = pitcher(base)
  return (state: LabActions, time: number, reduced: boolean) => {
    toggle(state.growing)
    bulb.material.color.set(state.growing ? '#eafffc' : '#82929c')
    beam.visible = state.growing
    open(T.MathUtils.smoothstep(state.bloom, 0, 1), reduced ? 0 : time)
  }
}

function canopy(room: T.Group) {
  const roof = mount(room, 'Botany light ceiling', 11.04, 0, -14.54)
  const k = kit(roof)
  const { box, finish } = k
  for (let i = -2; i < 2; i++) {
    const z = (i + 0.5) * 2.035
    for (const x of [-2.32, 0, 2.32]) {
      box(x, 3.974, z, 2.301, 0.045, 2.026, i % 2 ? '+#86c7d0' : '+#83c3cc')
      box(x + 0.017, 3.946, z, 2.253, 0.009, 0.138, '+#9bddde', -0.317)
      box(x - 0.033, 3.946, z + 0.153, 2.253, 0.009, 0.027, '+#acf6ea', -0.317)
    }
    for (const x of [-1.16, 1.16]) box(x, 3.949, z, 0.029, 0.026, 2.035, steel)
  }
  for (let i = -2; i <= 2; i++) {
    box(0, 3.932, i * 2.035, 6.873, 0.061, 0.085, iron)
    box(0, 3.898, i * 2.035, 6.753, 0.013, 0.029, ice)
    for (const x of [-3.046, -1.16, 1.16, 3.046]) {
      casing(k, x, 3.916, i * 2.035, 0.179, 0.086, 0.165, iron)
      k.drum(x, 3.871, i * 2.035, 0.033, 0.019, steel, 0.033, 6)
    }
  }
  for (const s of [-1, 1]) {
    box(3.564 * s, 3.687, 0, 0.939, 0.193, 9.91, iron, 0, -s * 0.74)
    for (const d of [-0.37, 0, 0.37])
      box((3.487 + 0.738 * d) * s, 3.606 - 0.674 * d, 0, 0.048, 0.034, 9.894, ice, 0, -s * 0.74)
    box(0, 3.687, 4.546 * s, 7.414, 0.185, 0.949, steel, 0, 0, s * 0.74)
    for (const d of [-0.37, 0, 0.37])
      box(0, 3.606 - 0.674 * d, (4.471 + d * 0.738) * s, 7.413, 0.036, 0.055, ice, 0, 0, s * 0.74)
  }
  // Stop the cladding at the Containment jambs, leaving the full two metres open.
  for (const x of [-3.264, -2.104, -0.944, 2.314, 3.369]) {
    const w = x < 0 ? 1.146 : 1.037
    box(x, 1.422, 4.897, w, 2.839, 0.035, steel)
    box(x, 1.476, 4.87, w - 0.13, 2.552, 0.027, iron)
    box(x, 1.483, 4.853, w - 0.202, 2.477, 0.014, '#516569')
    box(x, 0.534, 4.84, 0.761, 0.398, 0.018, black)
    for (let j = 0; j < 5; j++) box(x, 0.392 + j * 0.071, 4.813, 0.738, 0.031, 0.083, iron, 0, 0, -0.54)
    for (const y of [0.904, 2.436]) k.drum(x - 0.391, y, 4.83, 0.03, 0.173, steel)
    pipe(k, [[x + 0.32, 1.23, 4.85], [x + 0.32, 1.257, 4.769], [x + 0.32, 1.464, 4.769],
      [x + 0.32, 1.49, 4.85]], 0.018, lip)
  }
  // The spare watering line hangs from a hub beside the west rack.
  const x = -2.104
  for (let i = 0; i < 4; i++)
    k.part(new T.TorusGeometry(0.271 + i * 0.043, 0.024, 8, 40), '#36766e', x, 1.725, 4.68 - i * 0.009)
  for (const a of [0, half]) box(x, 1.725, 4.746, 0.869, 0.061, 0.061, iron, 0, a)
  disc(k, x, 1.725, 4.722, 0.225, 0.266, iron)
  disc(k, x, 1.725, 4.581, 0.184, 0.034, steel)
  disc(k, x, 1.725, 4.546, 0.088, 0.052, '#c68940', 8)
  pipe(k, [[x - 0.369, 1.562, 4.654], [x - 0.393, 1.371, 4.626], [x - 0.116, 1.261, 4.63],
    [x + 0.337, 1.268, 4.588], [x + 0.59, 1.425, 4.662]], 0.024, '#36766e')
  k.drum(x + 0.59, 1.523, 4.662, 0.043, 0.249, iron)
  box(x + 0.59, 1.51, 4.759, 0.119, 0.062, 0.214, steel)
  k.drum(x + 0.59, 1.651, 4.662, 0.049, 0.084, '#cb8f44', 0.098)
  k.drum(x + 0.59, 1.699, 4.662, 0.103, 0.02, lip)
  finish(true)
}

function service(room: T.Group) {
  const ladder = mount(room, 'Botany ladder', plantLadder.x, 0, plantLadder.z)
  const k = kit(ladder)
  for (const y of [0.039, 3.843]) {
    k.drum(0, y, 0, 0.594, 0.078, iron)
    k.drum(0, y + 0.041, 0, 0.495, 0.024, black)
  }
  k.drum(0, 3.902, 0, 0.632, 0.121, steel)
  k.drum(0, 3.787, 0, 0.579, 0.063, violet)
  k.drum(0, 3.752, 0, 0.498, 0.044, black)
  for (const s of [-1, 1]) {
    k.box(s * 0.355, 1.926, 0, 0.093, 3.819, 0.119, iron)
    k.box(s * 0.355, 1.926, 0.063, 0.045, 3.801, 0.013, steel)
    for (const y of [0.163, 3.663]) k.box(s * 0.355, y, 0, 0.135, 0.179, 0.151, black)
  }
  for (let i = 0; i < 12; i++) {
    const y = 0.268 + 0.299 * i
    casing(k, 0, y, 0, 0.634, 0.063, 0.089, iron)
    for (const s of [-1, 1]) {
      disc(k, s * 0.355, y, 0.072, 0.03, 0.015, black)
      disc(k, s * 0.355, y, 0.081, 0.02, 0.01, lip, 6)
      k.box(s * 0.271, y, 0, 0.043, 0.087, 0.097, '#c68940')
    }
    k.box(0, y + 0.031, 0, 0.609, 0.021, 0.091, lip)
  }
  // A runner has wound itself around one stile from the ceiling hatch.
  const vine = Array.from({ length: 41 }, (_, i) => {
    const a = i * 0.42
    const x = -0.355 + Math.sin(a) * 0.093, y = 3.784 - i * 0.038, z = Math.cos(a) * 0.113
    if (i % 5 === 2) {
      const side = i % 2 ? -1 : 1
      k.oval(x + 0.066 * side, y - 0.058, z, 0.113, 0.043, 0.029, i % 3 ? '#41834b' : '#89ae32', -side * 0.69)
      k.oval(x + 0.064 * side, y - 0.053, z + 0.026, 0.083, 0.004, 0.005, '#b8cc65', -side * 0.69)
    }
    return [x, y, z]
  })
  k.part(new T.TubeGeometry(new T.CatmullRomCurve3(vine.map(p => new T.Vector3(...p))), 80, 0.014, 6), '#578231', 0, 0, 0)
  k.finish(true)
  const g = kit(mount(room, 'Service grate', floorGrate.x, 0, floorGrate.z))
  // The continuous ring wraps down into the shaft. Cool return lines
  // cross below the bars, at two depths, with light from the seam below.
  const section = [[0.855, -0.018], [0.855, 0.004], [0.815, 0.031], [0.74, 0.031], [0.74, -0.71]]
  g.part(new T.LatheGeometry(section.map(([r, y]) => new T.Vector2(r, y)), 64), steel, 0, 0, 0)
  g.drum(0, -0.684, 0, 0.745, 0.023, black, 0.745, 64)
  for (const y of [-0.56, -0.055, 0.024])
    g.part(new T.TorusGeometry(0.746, 0.017, 6, 64), y < -0.5 ? '+#3a9586' : iron, 0, y, 0, 0, 0, half)
  for (const z of [-0.259, 0, 0.255]) {
    const y = z === 0 ? -0.381 : -0.263
    g.part(new T.CylinderGeometry(0.089, 0.089, 1.541, 16), z === 0 ? '#3d766d' : '#1f3943', 0, y, z, 0, half)
    for (const x of [-0.457, 0.338])
      g.part(new T.CylinderGeometry(0.104, 0.104, 0.061, 12), '#625244', x, y, z, 0, half)
  }
  for (let i = 0; i < 12; i++) {
    const a = i * Math.PI / 6
    g.drum(0.787 * Math.sin(a), 0.036, 0.787 * Math.cos(a), 0.021, 0.012, lip, 0.021, 6)
  }
  for (let i = -6; i <= 6; i++) {
    const x = i * 0.11
    g.box(x, 0.011, 0, 0.023, 0.06, 2 * Math.sqrt(0.747 ** 2 - x ** 2), iron)
  }
  for (const z of [-0.449, 0, 0.449]) g.box(0, 0.038, z, z === 0 ? 1.51 : 1.219, 0.026, 0.039, steel)
  g.finish(true)
}

export function plantRoom(scene: T.Scene, loader: Pick<T.TextureLoader, 'load'> = new T.TextureLoader()) {
  const room = mount(scene, 'Botany', 0, 0, 0)
  canopy(room)
  service(room)
  droppedPetals(room)
  const fan = extractor(room)
  const irrigate = nurseries(room)
  const aerate = nutrientStation(room)
  const lamp = growLamp(room)
  greenhouseArt(room, pottingStation(room), loader)
  const light = botanyLight(room)
  return (state: LabActions, time: number, reduced: boolean) => {
    light.value = state.growing ? 1 : 0
    const clock = reduced ? 0 : time
    fan(clock)
    irrigate(clock)
    aerate(clock)
    lamp(state, time, reduced)
  }
}
