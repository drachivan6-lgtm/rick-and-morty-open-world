import type { TankArt } from './tank-art'
import { screw, disc } from './lab-instruments'
import { hose } from './lab-hardware'
import * as T from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { kit, mount, pipe, type Kit } from './lab-kit'

const copper = '#c38646'
const half = Math.PI / 2
const ink = '#101822', iron = '#2c3b48', silver = '#82979b', steel = '#51646b'
const blue = '#367fa9', amber = '+#ffb556', yellow = '#efa735', cyan = '+#66deed'

function dial(parent: T.Group, x: number, y: number, z: number, scale = 1) {
  const unit = mount(parent, 'Pressure gauge', x, y, z)
  unit.scale.setScalar(scale)
  const k = kit(unit)
  for (const [r, d, color] of [[0.119, 0, ink], [0.105, 0.027, silver], [0.09, 0.036, '+#e8e1c4']] as const)
    k.part(new T.CylinderGeometry(r, r, 0.043, 28), color, 0, 0, d, 0, 0, half)
  k.part(new T.RingGeometry(0.063, 0.087, 9, 1, -0.57, 0.91), '+#cf4b30', 0, 0, 0.058)
  k.part(new T.RingGeometry(0.063, 0.087, 9, 1, 2.92, 0.8), '+#4aa384', 0, 0, 0.058)
  for (let j = -12; j <= 12; j++) {
    const a = j * 0.181, h = j % 4 ? 0.011 : 0.024
    k.box(Math.sin(a) * (0.084 - h / 2), Math.cos(a) * (0.084 - h / 2), 0.059,
      j % 4 ? 0.003 : 0.006, h, 0.003, ink, 0, -a)
  }
  const angle = scale > 1 ? 0.37 : scale > 0.8 ? -0.76 : 0.96
  k.part(new T.CylinderGeometry(0.002, 0.008, 0.092, 6), ink,
    -0.024 * Math.sin(angle), 0.024 * Math.cos(angle), 0.064, 0, angle)
  disc(k, 0, 0, 0.07, 0.014, 0.01, iron)
  disc(k, 0, 0, 0.077, 0.008, 0.009, copper, 8)
  k.box(0, -0.044, 0.06, 0.031, 0.005, 0.003, iron)
  k.finish(true)
}

function valve(parent: T.Group, x: number, y: number, z: number) {
  const wheel = mount(parent, 'Shutoff wheel', x, y, z)
  const k = kit(wheel)
  k.drum(0, 0.018, 0, 0.037, 0.036, copper, 0.037, 6)
  k.drum(0, 0.038, 0, 0.018, 0.015, silver, 0.018, 8)
  k.drum(0, -0.108, 0, 0.042, 0.271, silver)
  k.drum(0, -0.181, 0, 0.071, 0.115, iron, 0.071, 8)
  k.part(new T.TorusGeometry(0.153, 0.024, 8, 24), '#c34a31', 0, 0, 0, 0, 0, half)
  for (const a of [0, Math.PI / 3, 2 * Math.PI / 3]) k.box(0, 0, 0, 0.296, 0.021, 0.031, '#c34a31', a)
  k.finish(true)
}

function reservoirs(room: T.Group) {
  const rack = mount(room, 'Reservoir manifold', 9.365, 0, -8.111)
  const k = kit(rack)
  k.box(0, 0.084, 0, 2.341, 0.168, 2.217, iron)
  const ports: number[][] = []
  for (const [i, [x, z, h, r]] of [[-0.568, -0.451, 1.68, 0.493], [0.528, -0.451, 1.795, 0.473],
    [-0.037, 0.498, 1.919, 0.502]].entries()) {
    const reservoir = mount(rack, 'Blue reservoir ' + (i + 1), x, 0.154, z)
    const b = kit(reservoir)
    b.drum(0, h / 2, 0, r, h, steel, r, 24)
    b.oval(0, h, 0, r, 0.183, r, steel)
    for (const y of [0.193, h * 0.545, h - 0.033]) {
      b.drum(0, y, 0, r + 0.017, 0.153, ink)
      b.drum(0, y, 0, r + 0.029, 0.114, blue)
      for (let j = 0; j < 18; j++) {
        const a = j * Math.PI / 9
        b.part(new T.CylinderGeometry(0.023, 0.023, 0.022, 6), j % 3 ? silver : copper,
          (r + 0.036) * Math.sin(a), y, (r + 0.036) * Math.cos(a), a, 0, half)
      }
    }
    for (let j = 0; j < 8; j++) {
      const a = j * Math.PI / 4 + 0.033
      b.box(Math.sin(a) * r, h * 0.771, Math.cos(a) * r, 0.009, h * 0.319, 0.009, '#77919b', a)
    }
    b.drum(0, h + 0.116, 0, 0.241, 0.071, ink)
    b.drum(0, h + 0.152, 0, 0.205, 0.033, copper)
    b.drum(0, h + 0.168, 0, 0.129, 0.101, iron)
    b.drum(0, h + 0.246, 0, 0.077, 0.061, silver, 0.077, 8)
    ports.push([x, h + 0.412, z])
    for (let j = 0; j < 8; j++) {
      const a = j * Math.PI / 4
      b.box(r * Math.sin(a), h / 2, r * Math.cos(a), 0.026, h - 0.12, 0.018, iron, a)
    }
    if (i === 2) {
      dial(reservoir, 0, 1.512, 0.536, 1.18)
      b.box(0.194, 0.931, 0.482, 0.161, 0.699, 0.141, ink)
      b.drum(0.194, 0.91, 0.572, 0.043, 0.526, '+#408792')
      b.drum(0.194, 0.817, 0.573, 0.045, 0.318, cyan)
      for (const y of [0.65, 1.178]) b.drum(0.194, y, 0.568, 0.067, 0.059, copper)
      for (let j = 0; j <= 8; j++)
        b.box(0.131, 0.691 + j * 0.054, 0.561, j % 2 ? 0.02 : 0.034, 0.006, 0.009, '+#ffe1a1')
      b.box(0.184, 0.833, 0.617, 0.009, 0.244, 0.006, '+#d2fff9')
      pipe(b, [[0.194, 1.19, 0.572], [0.194, 1.408, 0.572], [0.078, 1.472, 0.543]], 0.023, iron)
    }
    b.finish(true)
  }
  for (const [i, [x, y, z]] of ports.entries()) {
    hose(k, [[x, y, z], [x, y + 0.117, z], [x * 0.62, 2.707, z * 0.717], [0, 2.627, 0]], 0.053, iron)
    k.drum(x, y + 0.061, z, 0.071, 0.059, iron)
    if (i !== 2) {
      const s = i ? 1 : -1
      pipe(k, [[x, 0.641, 0], [s * 0.899, 0.628, 0.137], [s * 0.94, 0.26, 0.346],
        [s * 0.94, 0.221, 0.993], [s * 0.47, 0.221, 1.056], [0, 0.221, 1.056]], 0.072, ink)
      disc(k, x, 0.641, 0.015, 0.118, 0.115, iron)
      disc(k, x, 0.641, 0.072, 0.101, 0.042, copper, 12)
      k.box(s * 0.766, 0.206, 1.029, 0.157, 0.206, 0.196, steel)
    }
  }
  k.box(0, 0.241, 1.073, 0.467, 0.253, 0.172, iron)
  k.box(0, 0.253, 1.162, 0.367, 0.141, 0.031, copper)
  for (let j = -2; j <= 2; j++) k.box(j * 0.063, 0.253, 1.185, 0.044, 0.068, 0.025, amber)
  // Pressure bypass mounted over the right-hand vessel.
  const bypass = mount(rack, 'Bypass', 0.528, 0, -0.451, 0.8)
  const tap = kit(bypass)
  disc(tap, 0, 1.427, 0.493, 0.163, 0.088, iron)
  disc(tap, 0, 1.427, 0.546, 0.124, 0.035, copper, 8)
  disc(tap, 0, 1.427, 0.606, 0.065, 0.136, silver)
  tap.part(new T.TorusGeometry(0.15, 0.019, 8, 24), '#d64b34', 0, 1.427, 0.683)
  for (let i = 0; i < 3; i++) tap.box(0, 1.427, 0.683, 0.303, 0.019, 0.027, '#d64b34', 0, i * Math.PI / 3)
  screw(tap, 0, 1.427, 0.709, 0.032)
  tap.finish()
  valve(rack, 0.767, 0.509, 1.019)
  k.finish(true)
}

function wheels(k: Kit, offset: number, radius: number) {
  for (const s of [-1, 1]) for (const [r, w, color] of [[1, 0.083, ink], [0.68, 0.092, steel], [0.3, 0.115, iron]] as const)
    k.part(new T.CylinderGeometry(r * radius, r * radius, w, 20), color, offset * s, radius, 0, 0, half)
}

function pump(room: T.Group, art: TankArt) {
  const rig = mount(room, 'Transfer pump', 12.801, 0, -6.31, -0.934)
  const cart = mount(rig, 'Wheeled vacuum pump', -0.29, 0, 0)
  const k = kit(cart)
  wheels(k, 0.312, 0.166)
  for (const x of [0.176, 0.257]) k.box(x, 0.234, 0.206, 0.053, 0.135, 0.105, iron)
  k.box(0, 0.169, 0, 0.589, 0.091, 0.518, yellow)
  k.box(0, 0.675, -0.132, 0.533, 0.946, 0.231, iron)
  for (const x of [-0.239, 0.239]) {
    k.drum(x, 0.746, -0.171, 0.029, 1.202, yellow)
    k.drum(x, 0.102, 0.192, 0.04, 0.203, iron)
    k.drum(x, 0.883, -0.171, 0.041, 0.134, steel)
  }
  pipe(k, [[-0.239, 1.267, -0.171], [-0.213, 1.41, -0.171], [0, 1.427, -0.171],
    [0.213, 1.41, -0.171], [0.239, 1.267, -0.171]], 0.029, yellow)
  k.part(new T.CylinderGeometry(0.044, 0.044, 0.24, 16), ink, 0, 1.426, -0.171, 0, half)
  k.part(new RoundedBoxGeometry(0.458, 0.518, 0.285, 2, 0.034), yellow, -0.033, 0.79, 0.107, 0, 0, -0.243)
  // Recessed louvers and retaining screws follow the sloping cover.
  const cover = mount(cart, 'Pump grille', -0.033, 0.79, 0.107)
  cover.rotation.x = -0.243
  const vent = kit(cover)
  for (const s of [-1, 1]) for (const t of [-1, 1]) screw(vent, 0.177 * s, 0.204 * t, 0.144, 0.014)
  for (let j = -2; j <= 2; j++) {
    vent.box(0, 0.072 * j, 0.145, 0.303, 0.037, 0.014, ink)
    vent.box(0, 0.072 * j - 0.02, 0.152, 0.295, 0.006, 0.006, '#ffdc7f')
  }
  vent.box(-0.078, 0.235, 0.142, 0.152, 0.006, 0.004, '#ffe09c')
  for (let i = 0; i < 3; i++)
    vent.box(0.119 + 0.013 * i, -0.194, 0.144, 0.004, 0.039 - 0.009 * i, 0.003, '#9d5927', 0, -0.52)
  vent.finish()
  for (const s of [-1, 1]) {
    const x = s * 0.213
    screw(k, x, 1.183, 0.104, 0.012)
    k.part(new T.CylinderGeometry(0.047, 0.047, 0.029, 16), steel, s * 0.123, 1.425, -0.171, 0, half)
    k.drum(x, 0.388, -0.247, 0.026, 0.43, copper)
  }
  for (let i = -4; i <= 4; i++)
    k.part(new T.CylinderGeometry(0.045, 0.045, 0.008, 12), iron, i * 0.023, 1.426, -0.171, 0, half)
  // An exposed stack of fins faces the Botany entrance.
  k.box(0, 0.778, -0.25, 0.383, 0.577, 0.026, ink)
  for (let j = 0; j < 8; j++)
    k.box(0, 0.542 + j * 0.066, -0.272, 0.319, 0.024, 0.045, steel)
  k.box(0, 0.378, -0.259, 0.367, 0.116, 0.059, yellow)
  for (let i = -1; i <= 1; i++) k.box(i * 0.085, 0.378, -0.292, 0.059, 0.037, 0.011, i ? amber : cyan)
  k.box(0, 1.144, -0.041, 0.533, 0.14, 0.289, yellow, 0, 0, -0.259)
  for (let j = -1; j <= 1; j++) {
    k.box(0.129 * j, 1.183, 0.106, 0.084, 0.084, 0.037, ink, 0, 0, -0.259)
    k.box(0.129 * j, 1.186, 0.131, 0.044, 0.027, 0.012, j ? amber : cyan)
  }
  for (const [z, r, d, color] of [[0.094, 0.156, 0.339, ink], [0.278, 0.161, 0.037, steel],
    [0.309, 0.114, 0.048, iron], [0.342, 0.059, 0.042, silver]] as const)
    k.part(new T.CylinderGeometry(r, r, d, 20), color, -0.078, 0.378, z, 0, 0, half)
  for (let i = 0; i < 12; i++) {
    const a = i * Math.PI / 6
    k.box(-0.078 + 0.151 * Math.sin(a), 0.378 + 0.151 * Math.cos(a), 0.114, 0.019, 0.032, 0.288, steel, 0, -a)
  }
  screw(k, -0.078, 0.378, 0.365, 0.026)
  for (const y of [0.6, 0.845, 0.882]) k.drum(0.286, y, 0.089, 0.047, 0.028, copper, 0.047, 8)
  dial(cart, 0.287, 1.021, 0.087, 0.85)
  k.drum(0.286, 0.778, 0.089, 0.023, 0.495, silver)
  k.drum(0.286, 0.714, 0.089, 0.061, 0.218, iron)
  k.drum(0.286, 0.712, 0.089, 0.063, 0.129, '+#428899')
  k.finish(true)
  const bottle = mount(rig, 'Yellow gas cylinder', 0.449, 0, -0.087)
  art.mark(bottle)
  const b = kit(bottle)
  wheels(b, 0.189, 0.104)
  b.box(0, 0.109, 0, 0.391, 0.095, 0.407, steel)
  b.part(new T.CapsuleGeometry(0.163, 0.821, 6, 24), yellow, 0, 0.676, 0)
  for (const y of [0.288, 0.942]) b.drum(0, y, 0, 0.174, 0.054, iron)
  for (const y of [0.235, 0.98]) b.drum(0, y, 0, 0.166, 0.012, '#ffcf6a')
  b.drum(0, 1.225, 0, 0.112, 0.063, steel, 0.091, 10)
  b.drum(0, 1.257, 0, 0.097, 0.026, copper)
  b.oval(-0.061, 1.144, 0.135, 0.02, 0.036, 0.009, '#ffdc77', -0.39)
  for (const s of [-1, 1]) screw(b, s * 0.14, 0.105, 0.206, 0.016)
  b.drum(0, 1.286, 0, 0.061, 0.171, iron)
  b.drum(0, 1.372, 0, 0.077, 0.047, yellow)
  b.part(new T.CylinderGeometry(0.028, 0.028, 0.343, 12), steel, 0, 1.318, 0, 0, half)
  dial(bottle, -0.118, 1.338, 0.059, 0.726)
  pipe(b, [[0, 1.387, 0], [0.02, 1.504, -0.056], [0.186, 1.525, -0.112], [0.233, 1.163, -0.115],
    [0.22, 0.398, -0.151], [0.075, 0.169, -0.127]], 0.027, ink)
  b.finish(true)
  const hoses = kit(rig)
  for (const i of [0, 1]) {
    const x = -0.173 + 0.081 * i
    hoses.part(new T.CylinderGeometry(0.037, 0.037, 0.136, 8), silver, x, 0.274, 0.301, 0, 0, half)
    const path = [[x, 0.274, 0.351], [x, 0.043, 0.506 + i * 0.111],
      [0.141, 0.031, 0.591 + i * 0.11], [0.349, 0.047, 0.452 + i * 0.129]]
    if (i) path.push([0.522, 0.092, 0.217], [0.496, 0.168, 0.049])
    else path.push([0.259, 0.203, 0.263], [0.247, 1.189, -0.011], [0.309, 1.317, -0.081])
    pipe(hoses, path, 0.024, i ? '#b43631' : '#e5412f')
    disc(hoses, x, 0.274, 0.35, 0.04, 0.032, copper, 8)
    disc(hoses, x, 0.274, 0.37, 0.032, 0.021, ink)
    pipe(hoses, path.map(([x, y, z]) => [x - 0.01, y + 0.012, z + 0.016]), 0.004, '#f48157')
    hoses.part(new T.CylinderGeometry(0.033, 0.033, 0.049, 8), steel, 0.141, 0.031, 0.591 + i * 0.11, 0, half)
  }
  hoses.finish(true)
}

export function machinery(room: T.Group, art: TankArt) {
  reservoirs(room)
  pump(room, art)
  const bench = mount(room, 'Pump switchgear', 14.035, 0, -8.687)
  const k = kit(bench)
  k.box(0, 0.657, 0, 1.639, 1.314, 1.15, iron)
  k.box(0, 1.341, 0, 1.683, 0.086, 1.171, steel)
  for (let i = -1; i <= 1; i++) {
    const x = i * 0.511
    k.box(x, 0.677, 0.58, 0.464, 1.103, 0.058, steel)
    k.box(x, 0.814, 0.614, 0.348, 0.652, 0.018, ink)
    for (let j = 0; j < 7; j++) k.box(x, 0.579 + j * 0.081, 0.633, 0.309, 0.034, 0.027, iron)
    k.box(x, 0.351, 0.619, 0.232, 0.033, 0.027, i ? cyan : amber)
    valve(bench, x, 1.599, 0)
  }
  k.finish(true)
}
