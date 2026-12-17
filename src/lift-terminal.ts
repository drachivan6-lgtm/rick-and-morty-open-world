import * as T from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { kit, mount, pipe, type Kit } from './lab-kit'
import { bezel, disc, knob, screw } from './lab-instruments'
import { liftScope } from './lift-scope'

const ink = '#121e28', steel = '#8fa7a7', enamel = '#3b626a', light = '#608283'
const ivory = '#e8d2a4', gold = '#c48943', half = Math.PI / 2

// Small triangular chips at exposed corners, where the enamel wears through.
export function chips(k: Kit, x: number, y: number, z: number, size: number, roll = 0) {
  const shape = new T.Shape([[-1,0],[-0.24,-0.05],[-0.17,-0.21],[0.12,-0.16],
    [0.24,-0.51],[0.32,-0.15],[0.52,-0.09],[1,0],[0.09,0.036]].map(([u,v]) => new T.Vector2(u*size,v*size)))
  k.part(new T.ShapeGeometry(shape), '#c99155', x, y, z, 0, roll)
}

function intake(k: Kit) {
  k.box(0, 0.121, 0, 0.91, 0.242, 0.859, ink)
  k.box(0, 0.629, -0.06, 0.834, 0.792, 0.68, enamel)
  k.box(0, 0.607, 0.293, 0.759, 0.69, 0.047, ink)
  bezel(k, 0, 0.615, 0.311, 0.747, 0.657, 0.077, 0.042, 0.079, light)
  for (const s of [-1, 1]) for (const t of [-1, 1])
    screw(k, s*0.342, 0.615+t*0.292, 0.397, 0.017)
  for (let i = 0; i < 7; i++) {
    const y = 0.386 + 0.076*i
    k.box(0, y, 0.363, 0.636, 0.021, 0.109, '#697979', 0, 0, 0.50)
    k.box(0, y-0.025, 0.41, 0.639, 0.017, 0.018, '#b8b596')
  }
}

function keys(terminal: T.Group) {
  const deck = mount(terminal, 'Lift key tray', 0, 1.052, 0.31)
  deck.rotation.x = -1.392
  const k = kit(deck)
  k.box(0, 0, -0.032, 0.949, 0.342, 0.113, enamel)
  k.box(-0.109, 0, 0.024, 0.611, 0.27, 0.03, ink)
  for (let j = -1; j <= 1; j++) for (let i = -3; i <= 3; i++) {
    const space = j === -1 && i === 0
    if (j === -1 && Math.abs(i) === 1) continue
    const x = -0.107+i*0.084+(j ? 0 : 0.008), y = j*0.084
    const key = new T.CylinderGeometry(0.046, 0.056, 0.049, 4)
    key.rotateY(Math.PI/4)
    if (space) key.scale(3.14, 1, 1)
    k.part(key, i === 3 ? '#c06447' : j === 1 ? '#acbfa9' : ivory, x, y, 0.062, 0, 0, half)
    if (!space) k.box(x-0.011, y+0.009, 0.088, 0.023, 0.005, 0.003, '#535049', 0, 0.4*i)
  }
  for (const s of [-1, 1]) {
    screw(k, s*0.434, -0.124, 0.026, 0.013)
    screw(k, s*0.434, 0.124, 0.026, 0.013)
  }
  disc(k, 0.31, -0.006, 0.031, 0.113, 0.034, ink)
  disc(k, 0.31, -0.006, 0.056, 0.099, 0.032, gold)
  disc(k, 0.31, -0.006, 0.073, 0.087, 0.015, ink)
  for (const s of [-1, 1]) {
    k.part(new T.CylinderGeometry(0.016,0.016,0.013,8), gold, 0.403*s, -0.17, -0.034)
  }
  k.finish()
  const cap = mount(deck, 'Lift switch', 0.31, -0.006, 0.085)
  const b = kit(cap, true)
  disc(b, 0, 0, 0, 0.079, 0.071, '#b2632d')
  for (let i = 0; i < 24; i++) {
    const a = i * Math.PI / 12
    b.box(Math.sin(a)*0.079, Math.cos(a)*0.079, 0, 0.009, 0.008, 0.064, gold, 0, -a)
  }
  b.finish()
  const jewel = new T.Mesh(new T.CylinderGeometry(0.077, 0.079, 0.018, 36), new T.MeshBasicMaterial())
  jewel.rotation.x = half
  jewel.position.z = 0.042
  cap.add(jewel)
  return (travel: number) => {
    cap.position.z = 0.095 - 0.028*travel
    jewel.material.color.set(travel > 0.98 ? '#8df9d0' : '#ffba44')
  }
}

export function liftTerminal(station: T.Group) {
  const terminal = mount(station, 'Lift terminal', -1.03, 0, 0)
  const k = kit(terminal)
  intake(k)
  const press = keys(terminal)
  const { part, box } = k
  part(new RoundedBoxGeometry(0.92, 0.841, 0.567, 3, 0.116), enamel, 0, 1.512, -0.119)
  part(new RoundedBoxGeometry(0.897, 0.802, 0.182, 2, 0.083), light, 0, 1.523, 0.078)
  const x = -0.064, y = 1.523
  bezel(k, x, y, 0.163, 0.726, 0.731, 0.113, 0.043, 0.064, '#d6ad70')
  bezel(k, x, y, 0.169, 0.647, 0.651, 0.083, 0.034, 0.058, ink)
  const scan = liftScope(terminal, x, y, 0.176)
  for (const s of [-1, 1]) {
    for (const t of [-1, 1]) screw(k, s*0.395, y+t*0.344, 0.168, 0.016)
    box(s*0.459, y, -0.131, 0.025, 0.465, 0.282, ink)
    for (let i = -3; i <= 3; i++) box(s*0.47, y+0.056*i, -0.131, 0.045, 0.024, 0.254, light, 0, -s*0.41)
  }
  knob(k, 0.368, 1.273, 0.173, 0.056, -0.73)
  for (let j = 0; j < 5; j++) box(0.368, 1.387+0.031*j, 0.174, 0.095, 0.016, 0.018, ink)
  for (let j = 0; j < 3; j++) {
    const v = 1.589 + j*0.082
    disc(k, 0.369, v, 0.177, 0.037, 0.028, ink)
    disc(k, 0.369, v, 0.191, 0.031, 0.012, gold)
    k.oval(0.369, v, 0.199, 0.026, 0.026, 0.019, ['+#67f9c5', '+#ffb04e', '#994c3c'][j])
    k.oval(0.36, v+0.009, 0.215, 0.007, 0.007, 0.004, '+#fff1c8')
  }
  for (const u of [-0.379, -0.201, 0.084, 0.239]) chips(k, u, 1.046, 0.477, 0.031 + 0.04*Math.abs(u))
  for (const s of [-1, 1]) {
    for (const t of [-1, 1]) screw(k, x+s*0.316, y+t*0.316, 0.235, 0.012)
    chips(k, x+s*0.343, 1.653, 0.236, 0.024, -s*half)
  }
  chips(k, x-0.18, 1.882, 0.236, 0.041)
  chips(k, -0.417, 1.339, 0.234, 0.034, half)
  // Carry handle and the braided jumper from the case to the cabinet.
  pipe(k, [[-0.16,1.917,-0.083],[-0.148,1.996,-0.083], [0,2.01,-0.083],
    [0.148,1.996,-0.083],[0.16,1.917,-0.083]], 0.026, ink)
  for (const s of [-1,1]) {
    k.drum(s*0.16,1.934,-0.083,0.042,0.035,gold)
    part(new T.CylinderGeometry(0.052, 0.052, 0.067, 10), gold, -0.447, 1.069+s*0.172, -0.123, 0, half)
  }
  pipe(k, [[-0.464,1.241,-0.123],[-0.50,1.198,-0.102],[-0.506,0.771,-0.061],
    [-0.495,0.651,-0.025],[-0.451,0.686,-0.02],[-0.462,0.897,-0.123]], 0.024, '#242432')
  k.finish()
  return (travel: number, time: number, reduced: boolean) => {
    press(travel)
    scan(travel, time, reduced)
  }
}
