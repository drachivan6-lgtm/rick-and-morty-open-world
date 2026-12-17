import * as T from 'three'
import { casing } from './botany-equipment'
import { kit, mount, pipe, vessel, type Kit } from './lab-kit'
import { disc } from './lab-instruments'
import { pottingShelf } from './underground-plan'

const half = Math.PI / 2
const iron = '#263444', brass = '#c28a43', gold = '#ffcd72', rubber = '#395453'

function jar(parent: T.Group, k: Kit, x: number, h: number, seeds: boolean) {
  const z = 0.252, r = seeds ? 0.118 : 0.14
  const y = 0.939
  k.drum(x, y, z, r + 0.009, 0.009, iron)
  k.drum(x, y + 0.021, z, r, 0.024, '#62878b')
  vessel(parent, r, h, '#aaffec', false).position.set(x, y + 0.024, z)
  k.drum(x, y + h + 0.019, z, r, 0.034, '#84aaa9', r * 0.81)
  k.drum(x, y + h + 0.052, z, r * 0.88, 0.048, brass)
  k.drum(x, y + h + 0.077, z, r * 0.89, 0.012, gold)
  for (let i = 0; i < 12; i++) {
    const a = i * 2.4
    if (seeds) {
      const px = x + 0.061 * Math.cos(a), py = y + 0.062 + i * 0.013, pz = z + 0.057 * Math.sin(a)
      k.oval(px, py, pz, 0.039, 0.034, 0.03, i % 2 ? '#f5bb49' : '#f68735', a)
      k.oval(px + 0.004, py, pz + 0.028, 0.013, 0.021, 0.005, '#732f26', a)
    } else {
      const u = x + 0.079 * Math.cos(a), v = z + 0.082 * Math.sin(a), t = y + 0.141 + i * 0.017
      pipe(k, [[x, y + 0.03, z], [u, (t + y) / 2, v], [u, t, v]], 0.011, '#962c81')
      k.oval(u, t, v, 0.025, 0.04, 0.027, i % 2 ? '#d94a98' : '#9444c7', 0.41 * Math.sin(a))
      k.oval(u, t + 0.024, v + 0.012, 0.013, 0.021, 0.014, '+#ffce87')
    }
  }
}

function hangingTools(k: Kit) {
  for (const [i, x] of [-0.545, -0.291, -0.042].entries()) {
    // Loop over the rail, with a turned handle and a ferrule.
    k.part(new T.TorusGeometry(0.055, 0.01, 7, 18), brass, x, 2.219, 0.14, half)
    k.drum(x, 2.026, 0.14, 0.033, 0.284, i === 1 ? '#aa5137' : rubber, 0.039)
    for (const y of [2.148, 1.905]) k.drum(x, y, 0.14, 0.043, 0.04, brass)
    k.drum(x, 1.822, 0.14, 0.018, 0.173, gold)
    if (i === 0) {
      // A scooped cross-section with a narrow shoulder and a pointed toe.
      const blade = new T.SphereGeometry(1, 16, 16)
      const p = blade.attributes.position
      for (let j = 0; j < p.count; j++) {
        const t = (1 + p.getY(j)) / 2, u = p.getX(j)
        p.setXYZ(j, u * (0.057 + t * 0.076), t * 0.31, 0.051 * u * u + p.getZ(j) * 0.011 + 0.065 * (1 - t) ** 3)
      }
      blade.computeVertexNormals()
      k.part(blade, '#ca914a', x, 1.486, 0.14)
      pipe(k, [[x, 1.79, 0.153], [x, 1.692, 0.154], [x, 1.555, 0.185]], 0.008, '#966236')
    } else if (i === 1) {
      for (const s of [-1, 0, 1]) {
        const u = x + s * 0.074
        pipe(k, [[x, 1.773, 0.14], [u, 1.719, 0.14], [u, 1.562, 0.131], [u, 1.509, 0.169]], 0.012, gold)
      }
    } else {
      k.part(new T.TorusGeometry(0.087, 0.016, 8, 24), brass, x, 1.66, 0.14)
      disc(k, x, 1.66, 0.14, 0.077, 0.009, '#77adb1')
      k.box(x - 0.018, 1.68, 0.147, 0.011, 0.087, 0.006, '+#c9ffff', 0, -0.55)
    }
  }
}

export function pottingStation(room: T.Group) {
  const board = mount(room, 'Potting shelf', pottingShelf.x, 0, pottingShelf.z, half)
  const k = kit(board)
  const { box, drum } = k
  casing(k, 0, 1.715, 0.051, 1.478, 2.013, 0.101, iron, 0.046)
  casing(k, 0, 1.711, 0.1, 1.371, 1.906, 0.038, '#355357')
  for (const s of [-1, 1]) {
    const x = s * 0.649
    for (const y of [0.809, 2.618]) disc(k, x, y, 0.126, 0.022, 0.016, brass, 6)
    box(x, 2.233, 0.138, 0.069, 0.126, 0.09, brass)
    box(x, 0.776, 0.248, 0.048, 0.04, 0.346, brass, 0, 0, -0.643)
    box(x, 0.763, 0.09, 0.062, 0.251, 0.068, rubber)
    box(x * 0.72, 2.523, 0.196, 0.047, 0.08, 0.249, brass)
  }
  casing(k, 0, 2.516, 0.321, 1.203, 0.155, 0.25, rubber, 0.057)
  casing(k, 0, 2.454, 0.321, 1.07, 0.077, 0.204, '+#ffe3a0')
  k.part(new T.CylinderGeometry(0.021, 0.021, 1.316, 12), brass, 0, 2.238, 0.164, 0, half)
  hangingTools(k)
  casing(k, 0, 0.892, 0.24, 1.467, 0.088, 0.47, '#965e36')
  box(0, 0.91, 0.474, 1.413, 0.017, 0.011, '#e5aa5e')
  jar(board, k, -0.464, 0.37, false)
  jar(board, k, -0.121, 0.238, true)
  for (let i = 0; i < 3; i++) {
    const y = 1.002 + i * 0.052
    drum(0.503, y, 0.243, 0.084, 0.13, '#be6442', 0.116)
    drum(0.503, y + 0.056, 0.243, 0.125, 0.038, '#ec9159')
    drum(0.503, y + 0.076, 0.243, 0.099, 0.004, '#592d24')
  }
  k.finish(true)
  return board
}
