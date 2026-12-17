import * as T from 'three'
import { kit, mount, pipe, type Kit } from './lab-kit'
import { disc, knob } from './lab-instruments'

const ink = '#11172b', shell = '#334260', steel = '#788da5', brass = '#c18b53'
const red = '#b83b3e', ivory = '#e8cea2'
const half = Math.PI / 2

export function meter(k: Kit, x: number, y: number, z: number, r: number, angle: number) {
  disc(k, x, y, z, r * 1.08, 0.045, ink)
  disc(k, x, y, z + 0.022, r, 0.02, brass)
  disc(k, x, y, z + 0.034, r * 0.86, 0.009, '+#ffda98')
  k.part(new T.RingGeometry(0.59 * r, 0.84 * r, 10, 1, -0.29, 0.82), red, x, y, z + 0.04)
  for (let i = -8; i <= 8; i++) {
    const a = i * 0.238, h = r * (i % 2 ? 0.12 : 0.22)
    k.box(x + Math.sin(a) * r * 0.7, y + Math.cos(a) * r * 0.7, z + 0.041,
      0.041 * r, h, 0.003, ink, 0, -a)
  }
  k.part(new T.CylinderGeometry(0.009 * r, 0.087 * r, 0.9 * r, 6), ink,
    x + Math.sin(angle) * r * 0.23, y + Math.cos(angle) * r * 0.23, z + 0.047, 0, -angle)
  disc(k, x, y, z + 0.051, r * 0.125, 0.009, red)
}

export function toggles(k: Kit, x: number, y: number, z: number, count: number) {
  for (let i = 0; i < count; i++) {
    const u = x + (i - (count - 1) / 2) * 0.093
    const a = i % 3 === 1 ? 2.16 : 0.93
    k.box(u, y, z, 0.078, 0.151, 0.016, ink)
    disc(k, u, y, z + 0.017, 0.036, 0.024, brass, 8)
    disc(k, u, y, z + 0.03, 0.026, 0.012, ink)
    for (const [d, r, h, color] of [[0.033, 0.013, 0.078, steel], [0.09, 0.022, 0.056, i === 2 ? ivory : red]] as const)
      k.part(new T.CylinderGeometry(r, r, h, 10), color, u, y + Math.cos(a) * d, z + 0.034 + Math.sin(a) * d, 0, 0, a)
    k.box(u, y + 0.089, z + 0.004, 0.047, 0.011, 0.01, a > 2 ? '+#ff6656' : '+#85f6e2')
  }
}

// A socket at the back of each screen, a two-link arm, and a cable that
// drops behind the elbow. Both links are measured between the pivot pins.
export function screenArm(k: Kit, unit: T.Group, baseX: number, baseZ: number, top: number) {
  const { box, drum, part } = k
  const socket = new T.Vector3(0, 0, -0.245).applyQuaternion(unit.quaternion).add(unit.position)
  const pin = new T.Vector3(baseX, top, baseZ)
  const mid = pin.clone().lerp(socket, 0.49)
  mid.y += 0.112
  mid.z -= 0.064
  const up = new T.Vector3(0, 1, 0)
  function strut(a: T.Vector3, b: T.Vector3) {
    const q = new T.Quaternion().setFromUnitVectors(up, b.clone().sub(a).normalize())
    const p = a.clone().lerp(b, 0.5)
    part(new T.BoxGeometry(0.073, a.distanceTo(b), 0.083).applyQuaternion(q), shell, p.x, p.y, p.z)
  }
  drum(baseX, (top + 1.024) / 2, baseZ, 0.042, top - 1.024, steel, 0.042, 12)
  drum(baseX, 1.08, baseZ, 0.089, 0.103, ink, 0.076)
  for (const p of [pin, mid, socket]) {
    disc(k, p.x, p.y, p.z, 0.075, 0.105, ink)
    disc(k, p.x, p.y, p.z + 0.051, 0.057, 0.032, brass)
    disc(k, p.x, p.y, p.z + 0.073, 0.028, 0.019, steel, 6)
    box(p.x, p.y, p.z + 0.084, 0.032, 0.006, 0.005, ink, 0, 0.64)
  }
  strut(pin, mid)
  strut(mid, socket)
  for (let i = 0; i < 5; i++) drum(baseX, top - 0.095 - 0.039 * i, baseZ, 0.053, 0.025, ink)
  pipe(k, [socket.toArray(), [mid.x, mid.y - 0.19, mid.z - 0.061],
    [baseX, top - 0.118, baseZ - 0.071], [baseX + 0.076, 1.057, baseZ]], 0.016, ink)
}

export function keybed(parent: T.Group, x: number) {
  const tray = mount(parent, 'Keybed', x, 1.094, 0.746)
  tray.rotation.x = -1.425
  const k = kit(tray)
  k.box(0, 0, -0.013, 0.902, 0.361, 0.068, shell)
  k.box(0, 0, 0.023, 0.853, 0.318, 0.019, ink)
  for (let j = 0; j < 4; j++) for (let i = 0; i < 11; i++) {
    if (!j && i > 3 && i < 8) continue
    const space = !j && i === 3
    const u = (space ? 0 : (i - 5) * 0.075) + (j % 2 ? 0.006 : -0.006)
    const v = (j - 1.5) * 0.075, w = space ? 0.362 : 0.067
    const color = i === 10 ? '#d76553' : j === 3 ? '#567289' : '#9aafba'
    k.box(u, v, 0.045, w, 0.066, 0.031, '#384661')
    k.box(u, v, 0.063, w - 0.01, 0.055, 0.013, color)
    if (!space) {
      const a = i * 2.11 + j * 0.78
      k.box(u - 0.01, v + 0.009, 0.071, 0.017, 0.004, 0.003, ink, 0, a)
      k.box(u - 0.01 + 0.006 * Math.sin(i), v + 0.002, 0.071, 0.004, 0.014, 0.003, ink, 0, 0.61 * (i % 3))
    }
  }
  k.finish()
}

export function receiver(bank: T.Group) {
  const rack = mount(bank, 'Receiver', 0.106, 1.169, 0.401)
  rack.rotation.x = -0.69
  rack.scale.set(1, 0.77, 0.9)
  const k = kit(rack)
  k.box(0, 0, -0.079, 0.794, 0.41, 0.156, shell)
  k.box(0, 0, 0, 0.753, 0.36, 0.019, ink)
  for (const s of [-1, 1]) {
    meter(k, 0.061 + s * 0.099, 0.06, 0.018, 0.083, s * 0.87)
    knob(k, 0.053 + s * 0.1, -0.096, 0.02, 0.047, -s * 1.3)
  }
  toggles(k, -0.22, -0.019, 0.022, 3)
  for (let i = 0; i < 7; i++)
    k.box(0.299, -0.117 + i * 0.04, 0.018, 0.069, 0.023, 0.015, i < 4 ? '+#58dbcd' : i === 4 ? '+#ff9b67' : shell)
  k.finish()
}

export function coffee(k: Kit, x: number, z: number) {
  k.drum(x, 1.067, z, 0.125, 0.018, ink)
  k.drum(x, 1.08, z, 0.116, 0.014, '#955647')
  k.drum(x, 1.176, z, 0.077, 0.172, ivory, 0.088)
  k.drum(x, 1.264, z, 0.08, 0.009, '#4e2625')
  k.part(new T.TorusGeometry(0.085, 0.007, 6, 28), '#f6dfb4', x, 1.269, z, 0, 0, half)
  k.part(new T.TorusGeometry(0.048, 0.013, 7, 24), ivory, x + 0.094, 1.183, z)
  k.oval(x, 1.17, z + 0.081, 0.033, 0.033, 0.007, '#306773')
  k.part(new T.TorusGeometry(0.054, 0.005, 6, 24).scale(1, 0.22, 1), '#bb5536', x, 1.17, z + 0.088, 0, 0.38)
}
