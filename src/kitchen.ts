import { cupboard, drawers, refrigerator } from './house-plan'
import { CircleGeometry } from 'three'
import { houseDoor } from './layout'
import { pendant } from './house'
import { breakfastNook, fridgeArt, pantryDetails } from './kitchen-details'
import { texture, type Workshop } from './workshop'

export function kitchen(shop: Workshop) {
  const { box, cylinder, oval, wire } = shop
  const cream = '#f6e2b2',
    trim = '#966548',
    brass = '#c18d44',
    blue = '#acccc5'
  const { z, width, height } = houseDoor
  const side = z - width / 2 + 0.045
  box(3.86, height / 2, side, 1.08, height, 0.074, '#a58365')
  for (const sign of [-1, 1]) {
    box(3.86, 1.04, side + sign * 0.044, 0.86, 0.018, 0.012, '#8a6046')
    box(4.27, 1.044, side + sign * 0.052, 0.104, 0.242, 0.026, brass)
    cylinder(4.27, 1.045, side + sign * 0.08, 0.031, 0.104, trim, 0.031, 'z')
    oval(4.27, 1.045, side + sign * 0.135, 0.069, 0.069, 0.054, '#ebc376')
    box(3.42, 1.16, z + sign * 0.62, 0.082, 2.32, 0.092, trim)
  }
  box(3.425, height + 0.044, z, 0.12, 0.1, 1.33, trim)
  box(3.3, 0.004, z, 0.38, 0.008, width, '#c7aa7b')
  // Double louvered pantry at the front end of the galley.
  const oak = '#d69e58',
    steel = '#a3afae',
    white = '#f4fbef',
    dark = '#343741'
  box(5.45, 1.18, -1.799, 1.68, 2.36, 0.063, cream)
  for (const s of [-1, 1]) {
    const x = 5.45 + s * 0.388
    box(x, 1.141, -1.842, 0.772, 2.28, 0.071, '#747746')
    for (const center of [0.623, 1.657]) {
      box(x, center, -1.879, 0.64, 0.951, 0.015, '#735333', 0, 0, false)
      for (let i = -6; i <= 6; i++) {
        const cy = center + i * 0.073
        box(x, cy, -1.896, 0.628, 0.071, 0.026, '#e6cd83', 0, -0.39, false)
        box(x, cy + 0.029, -1.921, 0.628, 0.006, 0.004, '#ffe4a0', 0, 0, false)
        box(x, cy - 0.035, -1.903, 0.628, 0.007, 0.006, '#956e3d', 0, 0, false)
      }
    }
    const handle = 5.45 + 0.069 * s
    cylinder(handle, 1.14, -1.89, 0.047, 0.024, trim, 0.047, 'z')
    oval(handle, 1.14, -1.93, 0.042, 0.042, 0.044, '#edaa42')
  }
  pantryDetails(shop, side)
  const glass = texture(4, 4, c => {
    c.fillStyle = '#fff2b0'
    c.fillRect(0, 0, 4, 4)
  })
  for (const [x, z, y] of [[5.43, -4, 2.35], [5.43, -7.41, 2.35], [5.44, -14.29, 2.06]]) {
    pendant(shop, x, z, y)
    const disc = new CircleGeometry(0.313, 32).rotateX(Math.PI / 2).translate(x, y - 0.107, z)
    const diffuser = shop.textured(disc, glass)
    diffuser.material.emissive.set('#ffc861')
    diffuser.userData.circuit = 'kitchen'
  }
  // Matching inset cabinet doors, toe kicks and ceramic counter edges.
  function cabinets(x: number, z: number, length: number, n: number, s: number, upper = false) {
    const y = upper ? 2.135 : 0.493,
      h = upper ? 0.87 : 0.815,
      d = upper ? 0.409 : 0.59,
      f = x + (s * d) / 2
    // Leave the cabinet carcass open behind the two recessed bowls.
    const sink = !upper && s > 0
    if (sink) {
      box(x, 0.389, z, d, 0.607, length, trim)
      box(f - 0.017, 0.789, z, 0.034, 0.219, length, trim)
      for (const end of [-1, 1]) box(x, 0.79, z + end * (length / 2 - 0.022), d, 0.22, 0.044, trim)
    } else if (upper && s > 0) {
      // The middle bay is hollow. Two stacks of dishes sit behind the door.
      box(3.505, y, z, 0.04, h, length, trim)
      for (const sign of [-1, 1]) box(x, y, z + sign * 0.478, d, h, 0.499, trim)
      for (const shelf of [1.737, 2.107, 2.514]) box(x, shelf, z, d, 0.039, 0.461, '#b67a43')
      for (let j = 0; j < 4; j++)
        cylinder(3.69, 1.792 + j * 0.065, z, 0.096, 0.065, j % 2 ? white : blue, 0.144)
      for (const sign of [-1, 1])
        cylinder(3.74, 2.217, z + sign * 0.094, 0.068, 0.174, sign > 0 ? '#df6255' : '#eec249', 0.081)
    } else box(x, y, z, d, h, length, trim)
    if (upper) {
      box(x, 2.569, z, d + 0.034, 0.049, length + 0.016, trim)
      box(x, 1.695, z, d + 0.029, 0.04, length + 0.01, '#814c36')
    }
    for (let i = 0; i < n; i++) {
      const span = length / n,
        mid = z - length / 2 + span * (i + 0.5)
      const panel = () => {
        box(f, y - (upper ? 0 : 0.086), mid, 0.044, h - (upper ? 0.044 : 0.209), span - 0.032, oak)
        const frontY = y - (upper ? 0 : 0.086)
        const insetH = h - (upper ? 0.146 : 0.311)
        const face = f + 0.024 * s
        box(face, frontY, mid, 0.006, insetH, span - 0.117, '#b67a43', 0, 0, false)
        box(face + 0.004 * s, frontY + 0.004, mid, 0.006, insetH - 0.02, span - 0.135, '#dca761', 0, 0, false)
        oval(
          f + s * 0.038,
          upper ? 1.79 : 0.637,
          mid + (i % 2 ? -1 : 1) * (span / 2 - 0.078),
          0.03,
          0.026,
          0.026,
          brass,
        )
      }
      if (upper && s > 0 && i === 1) shop.moving(cupboard, panel)
      else panel()
      if (!upper) {
        box(f, 0.8, mid, 0.044, 0.155, span - 0.032, '#dfa762')
        oval(f + s * 0.038, 0.8, mid, 0.03, 0.024, 0.024, brass)
      }
    }
    if (!upper) {
      box(x, 0.06, z, 0.52, 0.12, length, trim)
      if (sink) {
        for (const [a, b] of [
          [-8.964, -7.91],
          [-6.85, -4.856],
        ]) {
          box(3.8, 0.934, (a + b) / 2, 0.64, 0.077, b - a, '#e5e9e2', 0, 0, false)
        }
        for (const [a, b] of [
          [3.48, 3.623],
          [4.044, 4.12],
        ]) {
          box((a + b) / 2, 0.934, -7.38, b - a, 0.077, 1.06, '#e5e9e2', 0, 0, false)
        }
      } else box(x - 0.015, 0.934, z, 0.67, 0.077, length + 0.008, '#e5e9e2')
      box(x + s * 0.313, 0.907, z, 0.042, 0.028, length, '#98a7a5', 0, 0, false)
      for (let j = 0; j < 2 * n; j++)
        box(
          x - s * 0.279,
          1.037,
          z - length / 2 + ((j + 0.5) * length) / (2 * n),
          0.036,
          0.123,
          length / (2 * n) - 0.004,
          white,
          0,
          0,
          false,
        )
    }
  }
  cabinets(3.78, -6.91, 4.1, 8, 1)
  cabinets(3.679, -5.585, 1.45, 3, 1, true)
  cabinets(7.1, -6.071, 1.29, 3, -1)
  cabinets(7.1, -8.903, 2.73, 5, -1)
  cabinets(7.211, -6.071, 1.29, 3, -1, true)
  cabinets(7.211, -9.2, 3.32, 6, -1, true)
  // Two basins, arched faucet, rack and knife block.
  for (const z of [-7.65, -7.11]) {
    box(3.834, 0.748, z, 0.456, 0.038, 0.535, '#75929b')
    for (const sign of [-1, 1]) {
      box(3.834 + sign * 0.211, 0.862, z, 0.032, 0.218, 0.53, steel, 0, 0, false)
      box(3.834, 0.862, z + sign * 0.261, 0.414, 0.218, 0.026, steel, 0, 0, false)
      box(3.834 + sign * 0.217, 0.977, z, 0.043, 0.016, 0.539, '#becdce')
      box(3.834, 0.977, z + sign * 0.258, 0.398, 0.016, 0.024, '#becdce')
    }
    cylinder(3.8, 0.769, z, 0.053, 0.008, steel)
    cylinder(3.8, 0.775, z, 0.038, 0.006, dark)
    for (let i = -1; i <= 1; i++) box(3.8, 0.78, z + i * 0.016, 0.063, 0.005, 0.005, steel, 0, 0, false)
    cylinder(3.579, 1.029, z, 0.042, 0.131, steel)
    box(3.579, 1.096, z, 0.051, 0.034, 0.134, steel)
    cylinder(3.579, 1.116, z, 0.011, 0.008, z < -7.38 ? '#d34c37' : '#446da5')
  }
  cylinder(3.838, 1.279, -7.38, 0.034, 0.055, steel, 0.027)
  wire(
    [
      [3.57, 0.96, -7.38],
      [3.57, 1.363, -7.38],
      [3.719, 1.44, -7.38],
      [3.838, 1.39, -7.38],
      [3.838, 1.278, -7.38],
    ],
    0.021,
    steel,
  )
  box(3.808, 1.01, -8.354, 0.45, 0.074, 0.615, blue)
  for (let i = 0; i < 6; i++)
    cylinder(3.808, 1.114, -8.15 - 0.071 * i, 0.143, 0.024, i === 1 ? blue : white, 0.139, 'z')
  for (const sign of [-1, 1]) {
    const x = 3.808 + sign * 0.208
    box(x, 1.12, -8.354, 0.03, 0.024, 0.607, '#6da9a0')
    for (let i = 0; i < 8; i++) box(x, 1.07, -8.08 - i * 0.079, 0.025, 0.119, 0.026, '#6da9a0', 0, 0, false)
  }
  // Soap pump and sponge beside the window.
  cylinder(3.61, 1.095, -6.62, 0.065, 0.25, '#58afac', 0.054)
  cylinder(3.61, 1.233, -6.62, 0.029, 0.054, white)
  box(3.636, 1.267, -6.62, 0.104, 0.024, 0.034, white)
  box(3.85, 0.998, -6.565, 0.11, 0.05, 0.162, '#f1cb55')
  box(3.85, 1.027, -6.565, 0.107, 0.011, 0.157, '#438477')
  box(3.754, 1.119, -5.51, 0.21, 0.311, 0.32, trim, -0.21)
  for (let i = 0; i < 4; i++) box(3.819, 1.332, -5.63 + 0.079 * i, 0.05, 0.22, 0.036, dark, -0.315)
  cylinder(3.716, 1.514, -6.01, 0.102, 0.353, white, 0.102, 'z')
  box(3.716, 1.45, -6.01, 0.02, 0.235, 0.31, white)
  for (const z of [-6.19, -5.83]) box(3.716, 1.619, z, 0.04, 0.235, 0.04, trim)
  // Oven, hood and four burners.
  box(7.083, 0.474, -7.126, 0.645, 0.948, 0.816, steel)
  box(6.737, 0.448, -7.126, 0.061, 0.551, 0.732, dark)
  box(6.695, 0.672, -7.126, 0.065, 0.044, 0.704, steel)
  box(7.09, 0.955, -7.126, 0.644, 0.023, 0.8, dark)
  for (const s of [-1, 1])
    for (const j of [-1, 1]) cylinder(7.086 + s * 0.154, 0.975, -7.126 + j * 0.192, 0.121, 0.026, '#565662')
  for (let i = 0; i < 5; i++) cylinder(6.733, 0.84, -7.421 + i * 0.146, 0.047, 0.09, dark, 0.047, 'x')
  box(7.18, 2.26, -7.126, 0.396, 0.614, 0.816, oak)
  box(7.101, 1.935, -7.126, 0.631, 0.117, 0.827, steel)
  box(7.101, 1.868, -7.126, 0.452, 0.024, 0.622, dark)
  box(7.02, 1.851, -7.126, 0.079, 0.014, 0.426, white)
  // Rings, oven window and a folded tea towel over the handle.
  for (const x of [6.932, 7.24])
    for (const z of [-7.318, -6.934]) {
      cylinder(x, 0.99, z, 0.091, 0.009, dark)
      cylinder(x, 0.997, z, 0.056, 0.006, '#737077')
    }
  box(6.7, 0.426, -7.126, 0.02, 0.322, 0.584, '#4e5864')
  box(6.64, 0.54, -6.973, 0.04, 0.345, 0.256, white)
  for (const y of [0.399, 0.428, 0.666]) box(6.618, y, -6.973, 0.006, 0.013, 0.254, '#54869a', 0, 0, false)
  // Enamel kettle on the rear burner.
  oval(7.238, 1.108, -7.32, 0.15, 0.138, 0.15, '#bf4130')
  cylinder(7.238, 1.236, -7.32, 0.098, 0.035, steel, 0.064)
  oval(7.238, 1.268, -7.32, 0.028, 0.027, 0.028, dark)
  wire(
    [
      [7.238, 1.16, -7.45],
      [7.238, 1.35, -7.43],
      [7.238, 1.38, -7.32],
      [7.238, 1.35, -7.21],
      [7.238, 1.16, -7.19],
    ],
    0.02,
    dark,
  )
  wire(
    [
      [7.153, 1.108, -7.32],
      [7.06, 1.17, -7.32],
      [7.037, 1.232, -7.32],
    ],
    0.037,
    steel,
  )
  // Fridge with the family's notes held up by round magnets.
  box(7.34, 1.005, -4.88, 0.134, 2.01, 1.061, '#c4d2d1')
  for (const sign of [-1, 1]) box(7.031, 1.005, -4.88 + sign * 0.501, 0.754, 2.01, 0.058, '#c4d2d1')
  for (const y of [0.05, 0.491, 0.897, 1.363]) box(6.981, y, -4.88, 0.646, 0.054, 0.965, white)
  for (const [j, color] of ['#ee8a49', '#bc5555', '#69a495', '#edb548'].entries()) {
    const z = -5.219 + 0.208 * j
    cylinder(6.854, 0.674, z, 0.083, 0.301, color, 0.074)
    cylinder(6.854, 0.678, z, 0.085, 0.133, cream)
    cylinder(6.854, 0.846, z, 0.065, 0.044, white)
    oval(6.877, 0.166, z, 0.104, 0.083, 0.103, j % 2 ? '#a1c860' : '#df6245')
  }
  // An unlabeled jar of suspicious pickles stands alone on the top shelf.
  cylinder(6.944, 1.064, -4.877, 0.129, 0.277, '#6f9c42')
  cylinder(6.944, 1.207, -4.877, 0.132, 0.045, '#c89841')
  for (let i = 0; i < 5; i++)
    oval(6.823, 0.972 + 0.037 * i, -4.89 + 0.041 * Math.sin(i * 3.8), 0.014, 0.016, 0.018, '#aeda56')
  for (const [y, h] of [
    [0.701, 1.358],
    [1.707, 0.594],
  ]) {
    const door = () => {
      box(6.587, y, -4.88, 0.122, h, 1.056, '#e5f1ee')
      box(6.492, y < 1 ? 1.094 : 1.689, -4.493, 0.082, 0.455, 0.063, dark)
      if (y < 1) {
        // Narrow condiment racks leave clearance between the closed shelves.
        for (const level of [0.249, 0.979]) {
          box(6.704, level, -4.85, 0.109, 0.032, 0.771, blue)
          for (let j = 0; j < 4; j++) {
            const dz = -5.122 + 0.178 * j
            cylinder(
              6.704,
              level + 0.106,
              dz,
              0.044,
              0.182,
              [cream, '#d7563a', '#d7af41', '#658c59'][j],
              0.038,
            )
            cylinder(6.704, level + 0.209, dz, 0.031, 0.028, '#794537')
          }
          box(6.763, level + 0.071, -4.85, 0.018, 0.118, 0.773, white)
        }
        box(6.519, 1, -4.858, 0.009, 0.207, 0.162, '#fce5a4', 0, 0.112)
        cylinder(6.51, 1.08, -4.858, 0.024, 0.027, '#b34c37', 0.024, 'x')
        for (let i = 0; i < 3; i++)
          box(6.51, 1.024 - 0.027 * i, -4.858, 0.004, 0.005, 0.112 - i * 0.017, trim, 0, 0.112, false)
        cylinder(6.512, 0.992, -5.126, 0.032, 0.026, '#fac446', 0.032, 'x')
        cylinder(6.512, 1.29, -5.111, 0.033, 0.026, '#de5036', 0.033, 'x')
      }
    }
    if (y < 1) {
      const panel = shop.moving(refrigerator, door)
      fridgeArt(shop, panel)
    } else door()
  }
  // More notes on the side visible from the breakfast bar.
  box(7.091, 1.299, -5.416, 0.372, 0.478, 0.01, cream)
  shop.decal(
    7.091,
    1.299,
    -5.425,
    0.361,
    0.465,
    Math.PI,
    texture(256, 320, (c) => {
      c.fillStyle = '#fffbda'
      c.fillRect(0, 0, 256, 320)
      c.fillStyle = '#497381'
      c.fillRect(0, 0, 256, 75)
      c.fillStyle = white
      c.font = 'bold 34px sans-serif'
      c.fillText('APRIL', 24, 53)
      c.font = '21px sans-serif'
      for (let i = 0; i < 30; i++) {
        const x = 18 + 33 * ((i + 2) % 7),
          y = 117 + 42 * Math.floor((i + 2) / 7)
        c.fillStyle = '#745044'
        c.fillText(String(i + 1), x, y)
        if (i === 13 || i === 23) {
          c.strokeStyle = '#c14535'
          c.lineWidth = 4
          c.beginPath()
          c.ellipse(x + 10, y - 7, 18, 16, -0.23, 0, Math.PI * 2)
          c.stroke()
        }
      }
    }),
  )
  for (const x of [6.95, 7.24]) cylinder(x, 1.5, -5.44, 0.026, 0.033, '#dda246', 0.026, 'z')
  kitchenCounter(shop)
  box(6.745, 0.48, -10.665, 1.28, 0.901, 0.65, trim)
  for (const s of [-1, 1]) box(5.884, 0.479, -10.665 + s * 0.312, 0.455, 0.881, 0.026, trim)
  for (let i = 0; i < 5; i++) box(5.882, 0.101 + i * 0.192, -10.665, 0.451, 0.018, 0.614, trim)
  box(6.52, 0.946, -10.665, 1.8, 0.082, 0.786, '#edf4ea')
  for (let i = 0; i < 3; i++) {
    box(5.976 + i * 0.552, 0.49, -10.332, 0.528, 0.794, 0.043, oak)
    oval(6.128 + i * 0.552, 0.79, -10.29, 0.031, 0.032, 0.042, brass)
  }
  for (let i = 0; i < 3; i++) {
    box(5.976 + i * 0.552, 0.49, -10.996, 0.519, 0.796, 0.041, oak)
    oval(6.128 + i * 0.552, 0.79, -11.033, 0.031, 0.032, 0.042, brass)
  }
  for (const [i, drawer] of drawers.entries())
    shop.moving(drawer, () => {
      const y = drawer[1]
      box(5.89, y - 0.061, -10.665, 0.4, 0.024, 0.566, '#b2724e')
      for (const s of [-1, 1]) box(5.89, y, -10.665 + s * 0.279, 0.396, 0.124, 0.021, '#deb575')
      box(6.073, y, -10.665, 0.026, 0.13, 0.563, oak)
      for (let j = 0; j < 4; j++) {
        const z = -10.853 + j * 0.119
        if (i === 3) {
          box(5.883, y - 0.014, z, 0.203, 0.016, 0.026, steel)
          oval(5.768, y - 0.014, z, 0.069, 0.018, 0.041, steel)
        } else box(5.858, y - 0.026, z, 0.269, 0.044, 0.079, [blue, cream, '#cf5649'][(i + j) % 3])
      }
      box(5.669, y, -10.665, 0.039, 0.174, 0.594, oak)
      oval(5.627, y, -10.665, 0.028, 0.026, 0.026, brass)
    })
  cylinder(6.07, 1.043, -10.644, 0.111, 0.111, blue, 0.181)
  for (let i = 0; i < 4; i++)
    oval(
      6.02 + i * 0.04,
      1.14 + (i % 2) * 0.04,
      -10.59 - (i % 2) * 0.108,
      0.071,
      0.074,
      0.075,
      i === 1 ? '#e79c27' : '#c33426',
    )
  breakfastNook(shop)
  // Rear window breakfast nook.
  box(5.44, 0.748, -14.29, 1.52, 0.086, 0.92, '#bd8041')
  for (const x of [4.83, 6.05]) for (const z of [-14.67, -13.91]) box(x, 0.363, z, 0.078, 0.726, 0.078, trim)
  for (const [x, z, h] of [
    [5.96, -11.34, 0.71],
    [6.64, -11.34, 0.71],
    [4.43, -14.29, 0.457],
    [6.45, -14.29, 0.457],
  ]) {
    for (const a of [-1, 1])
      for (const b of [-1, 1]) box(x + 0.145 * a, h / 2, z + 0.145 * b, 0.044, h, 0.044, trim)
    cylinder(x, h, z, 0.239, 0.088, '#af643e')
  }
  box(5.751, 0.817, -14.39, 0.22, 0.044, 0.34, '#bd5941')
  box(5.751, 0.841, -14.39, 0.205, 0.007, 0.32, cream)
  cylinder(5.19, 0.875, -14.331, 0.064, 0.167, white, 0.078)
  cylinder(5.19, 0.96, -14.331, 0.06, 0.003, '#583220')
}

function kitchenCounter({ box, cylinder, oval, wire, decal }: Workshop) {
  const cream = '#fff1cb',
    cocoa = '#684234',
    nickel = '#b5c3c0'
  // Toaster, power cable and double outlet.
  box(7.387, 1.329, -8.14, 0.026, 0.204, 0.127, cream)
  for (const y of [1.285, 1.367])
    for (const z of [-8.155, -8.125]) box(7.37, y, z, 0.012, 0.026, 0.008, cocoa, 0, 0, false)
  wire(
    [
      [7.37, 1.285, -8.14],
      [7.312, 1.262, -8.14],
      [7.317, 1.01, -8.08],
      [7.171, 1, -7.964],
    ],
    0.009,
    '#494048',
  )
  box(7.09, 1.002, -7.926, 0.25, 0.055, 0.389, '#4c4849')
  box(7.09, 1.124, -7.926, 0.273, 0.218, 0.412, '#81b5ad')
  box(7.09, 1.238, -7.926, 0.257, 0.018, 0.385, nickel)
  for (const x of [7.03, 7.15]) box(x, 1.249, -7.926, 0.067, 0.009, 0.312, '#392b2c')
  cylinder(6.944, 1.108, -7.835, 0.041, 0.034, nickel, 0.041, 'x')
  box(6.944, 1.11, -8.015, 0.03, 0.129, 0.023, cocoa)
  box(6.908, 1.145, -8.015, 0.08, 0.037, 0.086, '#50403b')
  // Counter tins with printed ceramic labels and wooden lids.
  for (const [i, name] of ['FLOUR', 'SUGAR', 'COFFEE'].entries()) {
    const z = -9.93 + 0.298 * i,
      h = 0.367 - i * 0.05
    cylinder(7.203, 0.973 + h / 2, z, 0.132, h, ['#79aea7', '#eac367', '#c97254'][i])
    cylinder(7.203, 0.985 + h, z, 0.142, 0.04, cocoa)
    oval(7.203, 1.023 + h, z, 0.033, 0.034, 0.033, cocoa)
    const y = 0.976 + h / 2
    box(7.077, y, z, 0.019, 0.092, 0.158, cream)
    decal(
      7.065,
      y,
      z,
      0.151,
      0.081,
      -Math.PI / 2,
      texture(204, 100, (c) => {
        c.textAlign = 'center'
        c.fillStyle = cocoa
        c.font = 'bold 39px serif'
        c.fillText(name, 102, 64)
      }),
    )
  }
  // Wooden spoons in a crock beside the stove.
  cylinder(7.229, 1.079, -6.445, 0.083, 0.216, '#447982', 0.096)
  for (let i = -1; i <= 1; i++) {
    const z = -6.445 + i * 0.102,
      y = 1.392 - 0.057 * Math.abs(i)
    wire(
      [
        [7.222, 1.087, -6.445],
        [7.176, y, z],
      ],
      0.013,
      '#c28c54',
    )
    oval(7.176, y, z, 0.017, 0.063, 0.041, '#d6a467')
  }
  // Breakfast nook. Keep the opposite wall free for the garage link.
  wire(
    [
      [5.24, 0.933, -14.331],
      [5.309, 0.93, -14.331],
      [5.325, 0.868, -14.331],
      [5.243, 0.84, -14.331],
    ],
    0.013,
    cream,
  )
  cylinder(5.54, 0.916, -14.58, 0.081, 0.243, '#6da8a2', 0.046)
  for (let i = -1; i <= 1; i++) {
    const x = 5.54 + i * 0.094,
      y = 1.323 - 0.07 * Math.abs(i)
    wire(
      [
        [5.54, 1.01, -14.58],
        [x, y, -14.58],
      ],
      0.006,
      '#53743c',
    )
    for (let j = 0; j < 6; j++)
      oval(
        x + 0.044 * Math.cos(j * 1.047),
        y + 0.044 * Math.sin(j * 1.047),
        -14.58,
        0.025,
        0.027,
        0.019,
        cream,
      )
    oval(x, y, -14.56, 0.029, 0.03, 0.019, '#ebac2f')
  }
  // The wall clock and little pigeonhole to the right of the pantry.
  cylinder(4.052, 1.823, -1.804, 0.216, 0.075, cocoa, 0.216, 'z')
  cylinder(4.052, 1.823, -1.846, 0.186, 0.016, cream, 0.186, 'z')
  box(4.035, 1.879, -1.866, 0.014, 0.13, 0.012, cocoa, 0.29)
  box(4.096, 1.812, -1.868, 0.102, 0.017, 0.012, cocoa, -0.25)
  box(4.052, 1.282, -1.844, 0.474, 0.207, 0.151, cocoa)
  for (let i = 0; i < 3; i++)
    box(
      3.951 + i * 0.095,
      1.403,
      -1.819 - i * 0.025,
      0.181,
      0.183,
      0.016,
      i === 1 ? '#91bfc2' : cream,
      0.19 - i * 0.22,
    )
}
