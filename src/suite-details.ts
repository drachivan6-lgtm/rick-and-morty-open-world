import * as T from 'three'
import { ParametricGeometry } from 'three/addons/geometries/ParametricGeometry.js'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { painting, printTexture } from './gallery'
import { leaf } from './lounge'
import { bench, closets, nightstands, parentsDresser } from './upstairs-plan'
import { texture, type Workshop } from './workshop'

const side = Math.PI / 2, tau = Math.PI * 2
const gold = '#dfa445', walnut = '#76402e', ivory = '#fff0c8', teal = '#287575'

function flowers(shop: Workshop, x: number, y: number, z: number) {
  const { oval, cylinder, wire } = shop
  cylinder(x, y + 0.02, z, 0.091, 0.04, teal)
  oval(x, y + 0.114, z, 0.133, 0.112, 0.133, teal)
  cylinder(x, y + 0.207, z, 0.072, 0.075, teal, 0.081)
  cylinder(x, y + 0.241, z, 0.085, 0.012, gold)
  oval(x + 0.117, y + 0.144, z + 0.045, 0.009, 0.024, 0.011, '#9ccfaf')
  const base = new T.Vector3(x, y + 0.24, z)
  for (let i = 0; i < 7; i++) {
    const a = i * 2.4, r = 0.17 * Math.sqrt(i / 6)
    const u = x + r * Math.cos(a), v = z + r * Math.sin(a)
    const h = y + 0.494 - i * 0.018 + 0.021 * Math.cos(i * 3)
    wire([[x, y + 0.23, z], [(u + x) / 2, h - 0.081, (v + z) / 2], [u, h, v]], 0.006, '#526027', 6)
    leaf(shop, base, a, 0.18 + i * 0.014, i % 2 ? 0.12 : -0.22, i % 2 ? '#7a982e' : '#567724')
    oval(u, h, v, 0.036, 0.054, 0.036, '#ffb431')
    for (let j = 0; j < 3; j++) {
      const t = a + j * tau / 3
      oval(u + 0.026 * Math.cos(t), h - 0.01, v + 0.026 * Math.sin(t), 0.024, 0.052, 0.024,
        ['#ea6042', '#f59336', '#ce3641'][(i + j) % 3])
    }
  }
}

function perfume(shop: Workshop, x: number, y: number, z: number, color: string, h: number) {
  const { cylinder, oval } = shop
  cylinder(x, y + 0.012, z, 0.046, 0.024, gold)
  oval(x, y + h / 2, z, 0.057, h / 2, 0.057, color)
  cylinder(x, y + h, z, 0.027, 0.033, gold)
  oval(x, y + h + 0.038, z, 0.031, 0.029, 0.031, '#f5cd9f')
  oval(x + 0.049, y + h * 0.6, z - 0.02, 0.006, 0.016, 0.008, ivory)
}

function awards(shop: Workshop, z: number, ribbon: string) {
  const { box, cylinder } = shop
  for (const s of [-1, 1]) box(19.15, 1.625, z + s * 0.044, 0.015, 0.277, 0.059, ribbon, 0, -s * 0.238)
  for (let j = 0; j < 12; j++) {
    const a = j * tau / 12
    box(19.166, 1.748 + 0.074 * Math.cos(a), z + 0.074 * Math.sin(a), 0.033, 0.065, 0.042, ribbon, 0, a)
  }
  cylinder(19.184, 1.748, z, 0.06, 0.027, walnut, 0.06, 'x')
  cylinder(19.205, 1.748, z, 0.05, 0.019, gold, 0.046, 'x')
}

function dresser(shop: Workshop) {
  const { box, wire, cylinder, oval } = shop
  const [x, , z, d, h, w] = parentsDresser
  const face = x + d / 2
  box(x - 0.016, 0.485, z, d - 0.06, 0.641, w - 0.086, walnut)
  box(x, h - 0.03, z, d, 0.06, w, '#c48243')
  box(x, h - 0.07, z, d - 0.02, 0.021, w - 0.032, '#995232')
  box(x, 0.166, z, d - 0.03, 0.058, w - 0.045, '#af6736')
  for (const s of [-1, 1]) {
    const v = z + s * 0.5
    for (const f of [-1, 1]) {
      const u = x + f * 0.153, leg = z + s * 0.957
      cylinder(u, 0.089, leg, 0.027, 0.137, walnut, 0.058)
      oval(u, 0.042, leg, 0.034, 0.027, 0.034, gold)
    }
    for (const y of [0.293, 0.495, 0.697]) {
      box(face - 0.034, y, v, 0.051, 0.192, 0.983, '#b36a3c')
      box(face - 0.007, y, v, 0.014, 0.152, 0.941, '#d58a48')
      for (const a of [-1, 1]) cylinder(face + 0.008, y + 0.021, v + 0.071 * a, 0.024, 0.018, gold, 0.02, 'x')
      wire([[face + 0.01, y + 0.021, v - 0.071], [face + 0.037, y - 0.025, v - 0.054],
        [face + 0.037, y - 0.025, v + 0.054], [face + 0.01, y + 0.021, v + 0.071]], 0.011, gold)
    }
    awards(shop, z + s * 0.742, s === 1 ? '#334e89' : '#b63832')
    painting(shop, 19.146, 1.674, z + s * 1.098, 0.396, 0.501, side, s === 1 ? 'peony' : 'daffodils', 'walnut', 0.017)
  }
  flowers(shop, x, h, z + 0.836)
  painting(shop, x - 0.012, h + 0.135, z + 0.435, 0.306, 0.265, side, 'beachChairs', 'maple', 0.01)
  box(x, h + 0.069, z + 0.014, 0.245, 0.138, 0.393, '#793429')
  box(x, h + 0.143, z + 0.014, 0.257, 0.035, 0.404, '#a34728')
  box(x + 0.134, h + 0.104, z + 0.014, 0.014, 0.055, 0.047, gold)
  box(x, h + 0.018, z - 0.427, 0.254, 0.036, 0.389, gold)
  perfume(shop, x + 0.043, h + 0.036, z - 0.302, '#f4a86d', 0.122)
  perfume(shop, x - 0.047, h + 0.036, z - 0.429, '#c0d8c6', 0.222)
  perfume(shop, x + 0.048, h + 0.036, z - 0.533, '#d8757a', 0.156)
  const pot = z - 0.828
  cylinder(x, h + 0.086, pot, 0.093, 0.172, '#bf754f', 0.126)
  cylinder(x, h + 0.17, pot, 0.135, 0.048, '#d89765')
  for (let i = 0; i < 11; i++)
    leaf(shop, new T.Vector3(x, h + 0.198, pot), 2.4 * i, 0.215, (i - 4) * 0.171, i % 2 ? '#9eb135' : '#63832a')
  for (const s of [-1, 1]) {
    const trail = Array.from({ length: s > 0 ? 6 : 8 }, (_, i) =>
      [x + 0.301 - 0.27 * Math.exp(-i * i), h + 0.189 - i * 0.099, pot + s * (0.044 + 0.024 * i)])
    wire(trail, 0.006, '#536929')
    trail.slice(1).forEach(([u, y, v], i) =>
      leaf(shop, new T.Vector3(u, y, v), s * (i % 2 ? -1.32 : 0.497), 0.116, 0.95, i % 2 ? '#769731' : '#a9bd36'))
  }
}

function bedside(shop: Workshop) {
  const { box, cylinder, oval, wire, decal } = shop
  painting(shop, 25.906, 1.862, -6.48, 0.896, 0.697, -side, 'mare', 'maple', 0.028)
  for (const [x, , z] of nightstands) {
    cylinder(x, 0.66, z, 0.116, 0.027, gold)
    cylinder(x, 1.354, z, 0.011, 0.041, gold)
    oval(x, 1.379, z, 0.019, 0.021, 0.019, gold)
    wire([[x, 1.06, z], [x, 1.011, z + 0.131], [x, 0.878, z + 0.139]], 0.004, walnut)
    oval(x, 0.874, z + 0.139, 0.012, 0.02, 0.012, gold)
  }
  const x = 25.373, z = -6.685, y = 0.768
  cylinder(x, y, z, 0.097, 0.074, gold, 0.097, 'x')
  decal(x - 0.039, y, z, 0.176, 0.176, -side, texture(192, 192, c => {
    c.translate(96, 96)
    c.fillStyle = ivory
    c.beginPath()
    c.arc(0, 0, 95, 0, tau)
    c.fill()
    c.fillStyle = '#422b29'
    for (let i = 0; i < 12; i++) {
      c.rotate(tau / 12)
      c.fillRect(-3, -88, 6, i % 3 === 2 ? 18 : 10)
    }
    c.rotate(-0.88)
    c.fillRect(-5, -48, 10, 52)
    c.rotate(1.94)
    c.fillRect(-4, -68, 8, 72)
    c.fillStyle = '#ae3927'
    c.fillRect(-8, -8, 16, 16)
  }))
  for (const s of [-1, 1]) {
    oval(x, 0.667, z + s * 0.061, 0.016, 0.026, 0.016, walnut)
    oval(x, 0.857, z + s * 0.063, 0.041, 0.03, 0.043, gold)
  }
  wire([[x, 0.851, z - 0.055], [x, 0.917, z], [x, 0.851, z + 0.055]], 0.006, walnut)
  for (let i = 0; i < 3; i++) {
    const v = -6.265 + 0.01 * Math.cos(i * 3)
    const b = 0.662 + i * 0.037
    box(25.474, b, v, 0.256, 0.036, 0.185, [walnut, '#bd6547', teal][i])
    box(25.345, b, v, 0.004, 0.022, 0.168, ivory, 0, 0, false)
  }
  painting(shop, 25.474, 0.746, -3.355, 0.16, 0.204, -side, 'foal', 'walnut', 0.009)
  perfume(shop, 25.335, 0.645, -3.446, '#e8ab77', 0.108)
}

function worktop(shop: Workshop) {
  const { box, cylinder, decal, wire, oval } = shop
  const x = 19.161
  box(x - 0.024, 1.619, -3.562, 0.052, 0.735, 1.082, walnut)
  box(x + 0.004, 1.619, -3.562, 0.014, 0.68, 1.025, '#bc8050')
  function pin(key: 'horseSketch' | 'links' | 'planner', z: number, y: number, w: number, h: number, turn: number) {
    box(x + 0.014, y, z, 0.004, h + 0.021, w + 0.021, ivory, 0, turn)
    decal(x + 0.018, y, z, w, h, side, printTexture(key, 320, 288)).rotateZ(turn)
    oval(x + 0.025, y + h * 0.45, z, 0.014, 0.014, 0.014, '#b73731')
  }
  pin('horseSketch', -3.33, 1.724, 0.377, 0.343, 0.06)
  pin('links', -3.809, 1.766, 0.333, 0.214, -0.085)
  pin('planner', -3.721, 1.459, 0.295, 0.214, 0.037)
  for (let i = 0; i < 3; i++) {
    const z = [-3.23, -3.423, -3.968][i]
    box(x + 0.016, 1.419, z, 0.006, 0.16, 0.131, ['#ffee97', '#bbded5', '#efa686'][i], 0, 0.083)
    for (let j = 0; j < 3; j++) box(x + 0.022, 1.45 - j * 0.03, z, 0.004, 0.007, 0.08 - 0.012 * j, walnut, 0, 0.083, false)
  }
  // Ring-bound planner opens toward the chair.
  box(21.118, 0.824, -3.216, 0.35, 0.022, 0.262, walnut)
  for (const s of [-1, 1]) {
    const u = 21.118 + s * 0.082
    box(u, 0.843, -3.216, 0.157, 0.016, 0.245, ivory)
    decal(u, 0.852, -3.216, 0.148, 0.232, 0, printTexture('planner'), true).rotateZ(Math.PI)
  }
  for (let i = 0; i < 9; i++) {
    const v = -3.322 + 0.026 * i
    wire([[21.104, 0.848, v], [21.118, 0.867, v], [21.133, 0.848, v]], 0.003, '#413536', 6, 4)
  }
  wire([[21.221, 0.859, -3.304], [21.244, 0.859, -3.217], [21.263, 0.859, -3.143]], 0.007, teal)
  cylinder(21.183, 0.822, -2.937, 0.116, 0.017, walnut)
  cylinder(21.183, 0.909, -2.937, 0.068, 0.157, ivory, 0.079)
  cylinder(21.183, 0.989, -2.937, 0.069, 0.004, '#573023')
  cylinder(21.183, 0.861, -2.937, 0.073, 0.019, teal)
  wire([[21.247, 0.961, -2.937], [21.311, 0.927, -2.937], [21.246, 0.871, -2.937]], 0.014, ivory)
  cylinder(19.956, 0.884, -3.203, 0.061, 0.142, teal)
  for (let i = 0; i < 5; i++)
    box(19.926 + i * 0.015, 0.974, -3.219 + 0.033 * (i % 2), 0.014, 0.206 + 0.024 * Math.cos(i), 0.014,
      [gold, '#d04825', ivory, '#2b3948', gold][i], 0.3 - i * 0.14)
}

function luggage(shop: Workshop) {
  const { box, wire, cylinder, part } = shop
  const [cx, , cz] = closets[0]
  const x = cx + 0.534, z = cz + 0.09
  part(new RoundedBoxGeometry(0.81, 0.342, 0.452, 2, 0.037), '#82432b', new T.Matrix4().setPosition(x, 0.196, z))
  box(x, 0.263, z, 0.815, 0.018, 0.455, '#532d26')
  wire([[x - 0.101, 0.363, z], [x - 0.083, 0.418, z], [x + 0.083, 0.418, z], [x + 0.101, 0.363, z]], 0.015, walnut)
  for (const s of [-1, 1]) {
    const u = x + s * 0.258
    box(u, 0.202, z, 0.053, 0.342, 0.463, '#bc6e3c')
    box(u, 0.254, z + 0.24, 0.065, 0.084, 0.021, gold)
    box(u, 0.256, z + 0.252, 0.033, 0.033, 0.007, walnut)
    for (const y of [0.063, 0.333])
      box(x + s * 0.374, y, z + 0.197, 0.068, 0.066, 0.066, gold)
    const tie = cx + 0.966 + 0.086 * s
    cylinder(tie, 1.643, cz, 0.03, 0.089, gold, 0.03, 'x')
    box(tie, 1.306, cz + 0.04, 0.085, 0.692, 0.034, s > 0 ? teal : '#8c2535')
    for (let i = 0; i < 6; i++)
      box(tie, 1.022 + 0.107 * i, cz + 0.059, 0.088, 0.011, 0.005, gold, 0.421, 0, false)
  }
}

// Sweep a folded throw over the seat, around its rolled edge and down to the fringe.
function readingBench(shop: Workshop) {
  const { wire, decal, part } = shop
  const [x, , z] = bench
  function fold(u: number, v: number, p: T.Vector3) {
    const t = v * 0.693, bend = T.MathUtils.clamp((t - 0.315) / 0.102, 0, side)
    const ripple = 0.011 * Math.cos(23 * u + 2 * v) + 0.006 * Math.sin(43 * u - 3 * v)
    const radius = 0.102 + ripple
    p.set(x + 0.162 - Math.min(t, 0.315) - radius * Math.sin(bend),
      0.432 + radius * Math.cos(bend) - Math.max(t - 0.315 - 0.102 * side, 0) + 0.018 * (u - 0.5),
      z - 0.216 - 0.415 * u + 0.053 * Math.cos(v * 3.4))
  }
  const knit = texture(256, 512, c => {
    c.fillStyle = '#344f42'
    c.fillRect(0, 0, 256, 512)
    c.fillStyle = '#dda953'
    for (const y of [26, 43, 456, 473]) c.fillRect(0, y, 256, 9)
    c.strokeStyle = '#f6e5ad4a'
    c.lineWidth = 2
    c.beginPath()
    for (let y = 0; y < 512; y += 8)
      for (let x = 0; x <= 256; x += 16) {
        c.moveTo(x, y)
        c.lineTo(x + 8, y + 6)
        c.lineTo(x + 16, y)
      }
    c.stroke()
  })
  shop.textured(new ParametricGeometry(fold, 48, 36), knit).material.side = T.DoubleSide
  const p = new T.Vector3()
  for (const u of [0, 1]) wire(Array.from({ length: 28 }, (_, j) => {
    fold(u, j / 27, p)
    return p.toArray()
  }), 0.007, '#29362c')
  for (let j = 0; j <= 16; j++) {
    fold(j / 16, 1, p)
    wire([p.toArray(), [p.x, p.y - 0.041, p.z], [p.x - 0.012, p.y - 0.077, p.z + 0.018 * Math.sin(j)]],
      0.007, j % 4 ? '#32503d' : gold, 6, 5)
  }
  const angle = -side - 0.194
  part(new T.BoxGeometry(0.264, 0.018, 0.328), ivory, new T.Matrix4().makeRotationY(angle).setPosition(x, 0.519, z + 0.139))
  decal(x, 0.529, z + 0.139, 0.266, 0.331, 0, printTexture('horseMagazine', 384, 408), true).rotateZ(angle)
  const v = z + 0.514
  for (const s of [-1, 1]) {
    wire(Array.from({ length: 17 }, (_, i) => {
      const t = i * tau / 16
      return [x - 0.106 + 0.018 * Math.sin(t), 0.548 + 0.031 * Math.sin(t), v + s * 0.062 + 0.051 * Math.cos(t)]
    }), 0.005, '#522c22', 18, 5)
    wire([[x - 0.105, 0.55, v + s * 0.112], [x + 0.021, 0.516, v + s * 0.106], [x + 0.087, 0.515, v + s * 0.065]], 0.005, walnut)
  }
  wire([[x - 0.102, 0.552, v - 0.015], [x - 0.1, 0.56, v], [x - 0.102, 0.552, v + 0.015]], 0.005, gold)
}

export function suiteDetails(shop: Workshop) {
  dresser(shop)
  bedside(shop)
  worktop(shop)
  luggage(shop)
  readingBench(shop)
  const rug = new T.PlaneGeometry(1.83, 2.66).rotateX(-side).translate(21.75, 0.027, -5.765)
  shop.textured(rug, printTexture('medallion', 768, 1152))
  for (const s of [-1, 1])
    for (let i = 0; i < 64; i++)
      shop.box(20.861 + 0.0282 * i, 0.022, -5.765 + s * 1.354, 0.018, 0.007, 0.064 + 0.015 * Math.sin(i), '#e6bf84', 0, 0, false)
}
