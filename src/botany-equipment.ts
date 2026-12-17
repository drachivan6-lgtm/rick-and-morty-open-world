import * as T from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { aerate, kit, mount, pipe, vessel, type Kit } from './lab-kit'
import { disc } from './lab-instruments'

const black = '#14202c', iron = '#2c4050', sea = '#51827e', rim = '#9dbbb0'
const brass = '#da9c48', red = '#d8463c', half = Math.PI / 2

export function casing(k: Kit, x: number, y: number, z: number,
  w: number, h: number, d: number, color: string, radius = 0.024) {
  k.part(new RoundedBoxGeometry(w, h, d, 1, radius), color, x, y, z)
}

// The scale, hand and spindle sit on separate planes inside the bezel.
function pressure(k: Kit, x: number, y: number, z: number, r: number, angle: number) {
  disc(k, x, y, z, r, 0.041, black, 32)
  disc(k, x, y, z + 0.02, r * 0.93, 0.027, brass, 32)
  disc(k, x, y, z + 0.034, r * 0.81, 0.009, black, 32)
  disc(k, x, y, z + 0.039, r * 0.75, 0.006, '+#ffe5ae', 32)
  for (let i = -6; i <= 6; i++) {
    const a = i * 0.32, h = i % 2 ? 0.095 : 0.19
    const radius = r * (0.72 - h / 2)
    k.box(x + Math.sin(a) * radius, y + Math.cos(a) * radius, z + 0.044,
      0.043 * r, h * r, 0.003, i > 3 ? red : black, 0, -a)
  }
  k.part(new T.CylinderGeometry(0.002, r * 0.082, r * 0.83, 6), red,
    x + Math.sin(angle) * r * 0.21, y + Math.cos(angle) * r * 0.21, z + 0.052, 0, -angle)
  disc(k, x, y, z + 0.054, r * 0.125, 0.017, black, 10)
}

export function controls(bed: T.Group, x: number, angle: number) {
  const panel = mount(bed, 'Irrigation controls', x, 0.447, 0.535)
  panel.rotation.x = -0.65
  const k = kit(panel)
  casing(k, 0, 0, 0, 0.726, 0.346, 0.186, sea, 0.04)
  casing(k, 0, 0, 0.092, 0.676, 0.295, 0.042, iron)
  pressure(k, -0.191, 0, 0.116, 0.127, angle)
  for (const s of [-1, 1]) {
    for (const t of [-1, 1]) disc(k, s * 0.307, t * 0.119, 0.114, 0.012, 0.009, rim, 6)
    const u = 0.176 + s * 0.059
    casing(k, u, 0, 0.123, 0.115, 0.137, 0.038, black)
    casing(k, u, 0, 0.151, 0.093, 0.107, 0.051, s > 0 ? '#ffb133' : '#59dbc1', 0.016)
    k.box(u, 0.035, 0.177, 0.054, 0.008, 0.002, '+#fff0bd')
  }
  casing(k, 0.019, 0, 0.124, 0.105, 0.205, 0.044, rim)
  k.box(0.019, 0, 0.148, 0.064, 0.156, 0.009, black)
  const tilt = angle < 0 ? 2.19 : 0.96
  k.part(new T.CylinderGeometry(0.019, 0.017, 0.092, 8), rim,
    0.019, 0.044 * Math.cos(tilt), 0.182, 0, 0, tilt)
  k.part(new T.CapsuleGeometry(0.033, 0.057, 3, 10), red,
    0.019, 0.115 * Math.cos(tilt), 0.239, 0, 0, tilt)
  k.finish(true)
}

export function nutrientStation(room: T.Group) {
  const pumps = mount(room, 'Nutrient station', 14.55, 0, -16.12, -half)
  const k = kit(pumps)
  const { drum, box, part } = k
  const bubbles: ReturnType<typeof aerate>[] = []
  casing(k, 0, 0.392, 0, 1.665, 0.771, 0.81, iron, 0.058)
  casing(k, 0, 0.759, 0, 1.69, 0.097, 0.836, sea)
  for (const s of [-1, 1]) {
    const x = 0.415 * s
    casing(k, x, 0.403, 0.41, 0.745, 0.569, 0.038, sea)
    box(x, 0.393, 0.431, 0.592, 0.411, 0.015, black)
    for (let i = 0; i < 5; i++)
      box(x, 0.247 + i * 0.076, 0.449, 0.561, 0.025, 0.078, iron, 0, 0, 0.43)
    // A colored core leaves an annulus for the aerator and a clear head space.
    const top = s < 0 ? 2.12 : 1.887
    const tint = s < 0 ? '#12b8b4' : '#7fbf3b', foam = s < 0 ? '+#73ffee' : '+#d5ff70'
    vessel(pumps, 0.301, 1.6, tint, false).position.set(x, 0.899, 0)
    drum(x, (top + 0.9) / 2, 0, 0.261, top - 0.9, tint, 0.261, 40)
    drum(x, top, 0, 0.29, 0.026, foam, 0.29, 40)
    drum(x, top + 0.014, 0, 0.267, 0.006, tint, 0.267, 40)
    bubbles.push(aerate(pumps, x, 1.045, 0, 0.28, top - 1.06, foam.slice(1)))
    for (const y of [0.914, 1.269, 2.429]) {
      drum(x, y, 0, 0.33, 0.164, iron, 0.33, 36)
      drum(x, y + 0.067, 0, 0.337, 0.033, sea, 0.337, 36)
      for (let i = -2; i <= 2; i++) {
        const a = i * 0.67
        part(new T.CylinderGeometry(0.021, 0.021, 0.029, 6), rim,
          x + Math.sin(a) * 0.332, y - 0.016, Math.cos(a) * 0.332, a, 0, half)
      }
    }
    drum(x, 2.538, 0, 0.291, 0.114, sea, 0.193)
    drum(x, 2.621, 0, 0.121, 0.093, brass, 0.121, 8)
    pipe(k, [[x, 2.634, 0], [x, 2.842, -0.016], [x * 0.62, 2.966, -0.082],
      [x * 0.21, 2.868, -0.213], [x * 0.21, 2.65, -0.449]], 0.076, '#253948')
    pressure(k, x + 0.047, 2.334, 0.334, 0.154, s < 0 ? 0.85 : -0.54)

    const u = x - 0.172
    for (const y of [1.274, 2.193]) {
      disc(k, u, y, 0.285, 0.054, 0.134, brass, 8)
      drum(u, y, 0.349, 0.058, 0.097, rim, 0.058, 8)
    }
    vessel(pumps, 0.039, 0.91, '#dcfffc', false).position.set(u, 1.279, 0.349)
    drum(u, (top + 1.28) / 2, 0.349, 0.032, top - 1.28, foam)
    for (let i = 0; i < 9; i++)
      box(u + 0.048, 1.383 + i * 0.088, 0.354, i % 2 ? 0.042 : 0.068, 0.011, 0.017, rim)
    pipe(k, [[u, 1.25, 0.349], [u, 1.062, 0.37], [u - 0.083, 0.96, 0.36],
      [u - 0.08, 0.797, 0.349]], 0.034, '#346869')
    const cx = x + 0.058
    disc(k, cx, 1.269, 0.36, 0.064, 0.125, black)
    part(new T.TorusGeometry(0.14, 0.027, 8, 24), red, cx, 1.269, 0.435)
    for (let i = 0; i < 3; i++)
      box(cx, 1.269, 0.435, 0.273, 0.026, 0.03, red, 0, i * Math.PI / 3 + s * 0.24)
    disc(k, cx, 1.269, 0.448, 0.052, 0.062, brass, 8)
    disc(k, cx, 1.269, 0.482, 0.028, 0.018, rim, 6)
  }
  k.finish(true)
  return (time: number) => { bubbles.forEach((rise, i) => rise(time + 7 + i * 4)) }
}

// Nest the switch in the unused corner of the planter's square footprint.
export function lampSwitch(base: T.Group) {
  const panel = mount(base, 'Grow lamp switch', -0.683, 0, 0.683, -Math.PI / 4)
  const k = kit(panel)
  casing(k, 0, 0.042, 0, 0.398, 0.084, 0.349, black)
  casing(k, 0, 0.179, -0.012, 0.353, 0.283, 0.287, sea, 0.041)
  casing(k, 0, 0.314, -0.025, 0.313, 0.038, 0.248, iron)
  casing(k, 0, 0.333, -0.026, 0.113, 0.019, 0.194, black)
  for (const x of [-0.103, 0.103]) {
    k.drum(x, 0.336, -0.106, 0.016, 0.012, rim, 0.016, 6)
    k.drum(x, 0.336, 0.055, 0.016, 0.012, rim, 0.016, 6)
  }
  k.part(new T.CylinderGeometry(0.044, 0.044, 0.159, 16), brass, 0, 0.326, -0.026, 0, half)
  casing(k, 0, 0.181, 0.135, 0.294, 0.202, 0.029, iron)
  for (let i = 0; i < 8; i++) {
    const a = i * Math.PI / 4
    k.part(new T.ConeGeometry(0.014, 0.029, 6), '+#ffbc47', Math.sin(a) * 0.067,
      0.181 + Math.cos(a) * 0.067, 0.15, 0, -a)
  }
  k.finish(true)
  const sun = new T.Mesh(new T.CylinderGeometry(0.041, 0.041, 0.014, 24), new T.MeshBasicMaterial())
  sun.position.set(0, 0.181, 0.151)
  sun.rotation.x = half
  panel.add(sun)
  const handle = mount(panel, 'Grow lamp lever', 0, 0.326, -0.026)
  const lever = kit(handle, true)
  lever.box(0, 0.108, 0, 0.056, 0.217, 0.034, rim)
  lever.part(new T.CapsuleGeometry(0.044, 0.153, 4, 16), red, 0, 0.218, 0, 0, half)
  lever.finish(true)
  return (on: boolean) => {
    sun.material.color.set(on ? '#fff29f' : '#9d592b')
    handle.rotation.x = on ? -0.55 : 0.61
  }
}

// A slipped cover, spilled potting mix and one volunteer seedling.
export function escapee(base: T.Group) {
  const hatch = mount(base, 'Escaped seedling', -0.075, 0, 0.865, -0.09)
  const k = kit(hatch)
  casing(k, 0, 0.132, 0, 0.314, 0.211, 0.068, sea)
  k.box(0, 0.126, 0.036, 0.254, 0.164, 0.018, black)
  k.box(0.119, 0.119, 0.105, 0.181, 0.204, 0.029, sea, -0.53, 0.29, -0.29)
  disc(k, -0.133, 0.207, 0.034, 0.015, 0.009, rim, 6)
  for (let i = 0; i < 9; i++)
    k.oval(-0.069 + 0.082 * Math.sin(i * 2.4), 0.023 + i * 0.006, 0.159 - i * 0.015,
      0.044, 0.027, 0.038, i % 2 ? '#744a30' : '#976137')
  pipe(k, [[-0.058, 0.048, 0.112], [-0.086, 0.132, 0.126], [-0.073, 0.187, 0.129]], 0.009, '#66a52d')
  k.oval(-0.123, 0.193, 0.129, 0.065, 0.028, 0.021, '#94ce30', -0.63)
  k.oval(-0.031, 0.204, 0.122, 0.061, 0.031, 0.022, '#bbdb34', 0.86)
  k.finish(true)
}

// A small extractor sits above the locker pull. The guard stays fixed as
// the cupped blades turn behind it.
export function extractor(room: T.Group) {
  const duct = mount(room, 'Botany extractor', 13.354, 2.084, -9.693, Math.PI)
  const k = kit(duct)
  casing(k, 0, 0, 0.063, 0.727, 0.752, 0.131, iron, 0.051)
  disc(k, 0, 0, 0.129, 0.324, 0.033, black, 40)
  for (const s of [-1, 1]) for (const t of [-1, 1]) {
    disc(k, 0.304 * s, 0.312 * t, 0.136, 0.022, 0.017, brass, 6)
    k.box(0.152 * s, 0.152 * t, 0.214, 0.448, 0.025, 0.018, iron, 0, s * t * Math.PI / 4)
  }
  for (const r of [0.138, 0.201, 0.266, 0.323])
    k.part(new T.TorusGeometry(r, r > 0.3 ? 0.021 : 0.007, 6, 40), r > 0.3 ? rim : iron, 0, 0, 0.221)
  disc(k, 0, 0, 0.208, 0.086, 0.069, sea)
  disc(k, 0, 0, 0.247, 0.042, 0.023, brass, 8)
  const wheel = mount(duct, 'Extractor blades', 0, 0, 0.175)
  const b = kit(wheel, true)
  for (let i = 0; i < 5; i++) {
    const a = i * 2 * Math.PI / 5
    b.part(new T.SphereGeometry(1, 12, 8).scale(0.078, 0.135, 0.019),
      '#7cb3a9', 0.16 * Math.sin(a), 0.16 * Math.cos(a), 0, 0, -a - 0.414)
  }
  b.finish()
  k.finish(true)
  return (time: number) => { wheel.rotation.z = -time * 1.74 }
}
