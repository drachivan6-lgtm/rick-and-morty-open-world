import * as T from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { kit, mount, vessel, type Kit } from './lab-kit'
import type { LabActions } from './lab-actions'
import { centrifuge } from './underground-plan'

const ink = '#101929', navy = '#283e50', shell = '#456473', rim = '#97b5b6'
const mint = '+#6afadb', orange = '+#ffb74b', half = Math.PI / 2

// Instrument faces point along local +Z. Position the pointer above its scale
// and below the axle cap so they still separate in profile.
export function disc(k: Kit, x: number, y: number, z: number, r: number, d: number, color: string, sides = 24) {
  k.part(new T.CylinderGeometry(r, r, d, sides), color, x, y, z, 0, 0, half)
}

// A pressed lip with an open centre. The glass sits down inside the seal.
export function bezel(k: Kit, x: number, y: number, z: number, width: number, height: number,
  radius: number, border: number, depth: number, color: string) {
  function rounded(path: T.Path, inset: number) {
    const w = width / 2 - inset, h = height / 2 - inset, r = radius - inset
    path.moveTo(-w + r, -h)
    path.lineTo(w - r, -h)
    path.quadraticCurveTo(w, -h, w, -h + r)
    path.lineTo(w, h - r)
    path.quadraticCurveTo(w, h, w - r, h)
    path.lineTo(-w + r, h)
    path.quadraticCurveTo(-w, h, -w, h - r)
    path.lineTo(-w, -h + r)
    path.quadraticCurveTo(-w, -h, -w + r, -h)
  }
  const shape = new T.Shape(), hole = new T.Path()
  rounded(shape, 0)
  rounded(hole, border)
  shape.holes.push(hole)
  const bevel = Math.min(0.008, border / 4)
  k.part(new T.ExtrudeGeometry(shape, { depth, bevelSize: bevel, bevelThickness: bevel,
    bevelSegments: 2, curveSegments: 6 }), color, x, y, z)
}

export function screw(k: Kit, x: number, y: number, z: number, r = 0.016) {
  disc(k, x, y, z, r * 1.23, 0.008, '#111e29')
  disc(k, x, y, z + 0.006, r, 0.009, '#bd8447')
  k.box(x, y, z + 0.011, r * 1.4, r * 0.31, 0.003, '#20333e', 0, Math.sin(x * 13 + y * 97))
}

export function knob(k: Kit, x: number, y: number, z: number, r: number, angle: number) {
  disc(k, x, y, z, r * 1.18, r * 0.39, ink)
  disc(k, x, y, z + r * 0.53, r, r * 0.83, rim, 12)
  disc(k, x, y, z + r, r * 0.86, r * 0.25, navy)
  k.box(x + Math.sin(angle) * r * 0.52, y + Math.cos(angle) * r * 0.52, z + r * 1.14,
    r * 0.14, r * 0.69, r * 0.08, '+#ffeab1', 0, -angle)
}

export function tachometer(parent: T.Group, x: number, y: number, z: number) {
  const meter = mount(parent, 'Centrifuge tachometer', x, y, z)
  const k = kit(meter)
  for (const [r, depth, color] of [[0.35, 0.016, rim], [0.328, 0.023, ink], [0.318, 0.026, '+#ffe5ac']] as const)
    k.part(new T.CircleGeometry(r, 48, 0, Math.PI), color, 0, 0, depth)
  k.box(0, -0.015, 0.016, 0.7, 0.043, 0.03, rim)
  for (let i = -10; i <= 10; i++) {
    const a = i * 0.139, len = i % 2 ? 0.034 : 0.065
    const radius = 0.307 - len / 2
    k.box(Math.sin(a) * radius, Math.cos(a) * radius, 0.03,
      i % 2 ? 0.006 : 0.012, len, 0.004, i > 6 ? '#dd5339' : ink, 0, -a)
  }
  disc(k, 0, 0, 0.057, 0.049, 0.032, ink)
  disc(k, 0, 0, 0.076, 0.029, 0.014, '#d6a35c', 10)
  k.finish()
  const pin = mount(meter, 'Speed needle', 0, 0, 0.039)
  const needle = kit(pin, true)
  needle.part(new T.CylinderGeometry(0.004, 0.022, 0.271, 5), '#b93629', 0, 0.13, 0)
  needle.finish(true)
  return pin
}

export function separator(bench: T.Group, pin: T.Group) {
  const machine = mount(bench, 'Sample centrifuge', centrifuge.z - bench.position.z, 1.1, bench.position.x - centrifuge.x)
  const k = kit(machine)
  const { drum, part, box } = k
  drum(0.024, 0.002, -0.03, 0.387, 0.003, '#2a454b')
  for (const s of [-1, 1]) for (const t of [-1, 1])
    drum(0.213 * s, 0.035, 0.192 * t, 0.047, 0.07, ink, 0.036, 10)
  drum(0, 0.081, 0, 0.372, 0.081, navy, 0.37, 36)
  drum(0, 0.126, 0, 0.371, 0.014, ink, 0.37, 36)
  drum(0, 0.234, 0, 0.369, 0.206, shell, 0.327, 36)
  drum(0, 0.338, 0, 0.336, 0.033, rim, 0.334, 36)
  drum(0, 0.354, 0, 0.309, 0.017, ink, 0.309, 36)
  part(new RoundedBoxGeometry(0.432, 0.195, 0.125, 2, 0.032), navy, 0, 0.228, 0.296)
  box(0.006, 0.088, 0.37, 0.12, 0.021, 0.008, '+#aa72f6')
  for (let i = -4; i <= 4; i++) {
    const a = i * 0.37
    box(-0.109 + 0.078 * Math.sin(a), 0.199 + 0.078 * Math.cos(a), 0.362,
      0.009, 0.022, 0.008, i < 3 ? mint : orange, 0, -a)
  }
  for (let i = 0; i < 5; i++)
    box(0.053 + i * 0.025, 0.257, 0.36, 0.013, 0.046, 0.011, ink)
  box(0.105, 0.186, 0.36, 0.136, 0.048, 0.014, ink)
  box(0.253, 0.129, 0.265, 0.051, 0.12, 0.012, '#d4af75', 0.76, -0.29, -0.19)
  part(new T.CylinderGeometry(0.034, 0.034, 0.297, 12), ink, 0, 0.372, -0.289, 0, half)
  for (const s of [-1, 1])
    part(new T.CylinderGeometry(0.041, 0.041, 0.048, 12), rim, s * 0.102, 0.372, -0.289, 0, half)
  k.finish(true)
  const dial = mount(machine, 'Speed selector', -0.109, 0.199, 0.364)
  const d = kit(dial, true)
  knob(d, 0, 0, 0, 0.05, 0)
  d.finish(true)
  const lamp = new T.Mesh(new T.BoxGeometry(0.108, 0.027, 0.012), new T.MeshBasicMaterial())
  lamp.position.set(0.105, 0.186, 0.37)
  machine.add(lamp)
  const hinge = mount(machine, 'Cover hinge', 0, 0.363, -0.298)
  const cover = mount(hinge, 'Blue safety cover', 0, 0, 0.298)
  vessel(cover, 0.3, 0.308, '#36bffb')
  const seal = kit(cover, true)
  seal.part(new T.TorusGeometry(0.3, 0.012, 8, 48), shell, 0, 0, 0, 0, 0, half)
  seal.box(0, 0.006, 0.3, 0.107, 0.024, 0.043, rim)
  seal.finish(true)

  const rotor = mount(machine, 'Vial carousel', 0, 0.366, 0)
  const wheel = kit(rotor, true)
  wheel.drum(0, 0.033, 0, 0.229, 0.062, shell, 0.17)
  wheel.drum(0, 0.087, 0, 0.097, 0.089, navy, 0.055)
  wheel.drum(0, 0.135, 0, 0.051, 0.016, rim, 0.051, 8)
  for (const [i, color] of [orange, mint, '+#d868bf', '+#80dcff', '+#a3de68', '+#be77ea'].entries()) {
    const a = i * Math.PI / 3
    for (const [r, y, w, h, c] of [[0.161, 0.05, 0.053, 0.078, ink],
      [0.183, 0.093, 0.038, 0.1, color], [0.21, 0.145, 0.044, 0.026, rim]] as const) {
      wheel.part(new T.CylinderGeometry(w, w, h, 12), c, r * Math.sin(a), y, r * Math.cos(a), a, 0, 0.48)
    }
  }
  wheel.finish(true)
  return (state: LabActions, reduced: boolean) => {
    const speed = state.rotorSpeed
    const closed = reduced ? Number(state.spinning || speed > 0) : T.MathUtils.smoothstep(state.lid, 0, 1)
    hinge.rotation.x = -0.69 * (1 - closed)
    rotor.rotation.y = reduced ? 0 : state.rotorAngle
    dial.rotation.z = state.spinning ? -0.95 : 1.29
    lamp.material.color.set(state.spinning ? '#64ffdc' : '#f6ad4e')
    pin.rotation.z = 1.37 - 2.34 * speed
  }
}
