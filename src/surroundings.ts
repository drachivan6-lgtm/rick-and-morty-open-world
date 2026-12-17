import * as T from 'three'
import { streetLimits } from './block'
import { gardenHedges, gardenTree } from './house-plan'
import { houseDetails, type Puff } from './front-row'
import type { Workshop } from './workshop'

const cream = '#fff0cc',
  timber = '#885045',
  brick = '#b65951'
const paints = ['#ffc19b', '#a1d6b3', '#ffc974', '#ef9d91', '#91c6d3', '#ffe5b8']
const roofs = ['#844957', '#4c6972', '#985548', '#604761', '#3f5871', '#9d4049']
const { rear } = streetLimits

// Set the neighboring back doors well behind the garden wall for parallax at the windows.
export function surroundingLots(shop: Workshop, puff: Puff, tree: (x: number, z: number, h: number) => void) {
  const { box, cylinder, oval, wire } = shop
  const { windowAt, gable, longRoof, chimney } = houseDetails(shop, 1)
  function hedge(x: number, z: number, w: number) {
    for (let i = 0; i < w; i++) {
      const u = x - w / 2 + 0.5 + i,
        h = 0.61 + 0.18 * Math.cos(4 * i + x)
      puff(u, 0.21, z, 0.81, h, 0.67, '#367960')
      puff(u + 0.17, h + 0.063, z + 0.07, 0.66, h * 0.72, 0.51, i % 2 ? '#8fbd50' : '#76b24c')
    }
  }
  function divider(x: number, from: number, to: number) {
    const mid = (from + to) / 2
    box(x, 0.816, mid, 0.142, 1.66, to - from, '#c88366')
    box(x, 1.654, mid, 0.193, 0.085, to - from, timber)
    for (let z = from; z <= to; z += 2.8) box(x, 0.863, z, 0.215, 1.749, 0.18, timber)
  }
  // Facing the house from the road, the left and right lots each have a
  // garage, front path and planting strip. Their private drives end at the walk.
  function cottage(x: number, z: number, style: number, tall: boolean, rear: boolean) {
    const paint = paints[style],
      roof = roofs[style],
      h = tall ? 5.69 : 3.26
    const side = style % 2 ? 1 : -1
    box(x, h / 2, z - 3.5, 9, h, 7, paint)
    box(x, 0.22, z, 9, 0.44, 0.144, brick)
    if (style === 1 || style === 2 || style === 4) {
      gable(x, h, z - 7, 9, 2.14, 7, paint, roof)
      for (let j = 0; j < 3; j++) box(x, h + 0.49 + j * 0.144, z + 0.05, 0.877, 0.074, 0.11, roof)
    } else longRoof(x, h, z - 7, roof)
    chimney(x + side * 2.82, h + 2.434, z - 2.37)
    for (const s of [-1, 1]) {
      box(x + s * 4.418, h / 2, z, 0.165, h, 0.146, cream)
      for (const depth of [2.023, 5.172]) {
        for (const y of tall ? [1.647, 4.34] : [1.647]) {
          box(x + s * 4.513, y, z - depth, 0.15, 1.579, 1.81, cream)
          box(x + s * 4.593, y, z - depth, 0.061, 1.36, 1.573, '#78bbcf')
          box(x + s * 4.633, y, z - depth, 0.056, 1.38, 0.074, cream)
          box(x + s * 4.635, y + 0.25, z - depth, 0.055, 0.073, 1.617, cream)
          box(x + s * 4.614, y - 0.795, z - depth, 0.319, 0.115, 1.962, roof)
        }
      }
    }
    if (tall) {
      for (const dx of [-2.84, 0, 2.84]) windowAt(x + dx, 4.341, z, 1.57, style % 3, roof, true)
      box(x, 2.976, z + 0.401, 9.44, 0.199, 1.196, roof, 0, 0.314)
      box(x, 2.763, z + 0.977, 9.49, 0.128, 0.116, cream)
    }
    const door = x + 0.626 * side
    box(door, 1.266, z + 0.063, 1.435, 2.518, 0.179, cream)
    box(door, 1.226, z + 0.154, 1.214, 2.355, 0.106, roof)
    for (const s of [-1, 1]) box(door + s * 0.236, 1.788, z + 0.223, 0.397, 0.992, 0.048, '#9bdeeb')
    box(door, 1.02, z + 0.239, 0.627, 0.072, 0.062, '#f9b350')
    box(door, 0.088, z + 0.477, 1.778, 0.187, 0.957, cream)
    windowAt(x + 2.933 * side, 1.599, z, 1.974, (style + 1) % 3, roof)
    if (rear) {
      windowAt(x - 2.15 * side, 1.68, z, 2.849, style % 3, roof)
      box(x, 0.029, z + 1.462, 7.53, 0.1, 2.92, '#deac81')
      for (let i = -3; i <= 3; i++) box(x + i, 0.083, z + 1.446, 0.021, 0.01, 2.863, timber, 0, 0, false)
      return
    }
    const garage = x - 2.266 * side
    box(garage, 1.323, z + 0.041, 3.951, 2.672, 0.223, cream)
    box(garage, 1.249, z + 0.162, 3.678, 2.511, 0.071, timber)
    for (let j = 0; j < 5; j++)
      box(garage, 0.253 + j * 0.495, z + 0.21, 3.611, 0.456, 0.062, style % 2 ? '#9ebeb2' : '#dbc094')
    for (let j = -1; j <= 1; j++) box(garage + j * 1.123, 2.241, z + 0.253, 0.857, 0.237, 0.048, '#648696')
    for (const [u, w] of [
      [garage, 3.96],
      [door, 1.24],
    ]) {
      box(u, -0.024, (9.68 + z) / 2, w, 0.043, 9.68 - z, '#e7c7ad')
      for (let v = 8.101; v > z + 1; v -= 1.627) box(u, -0.001, v, w, 0.004, 0.021, '#a4867c', 0, 0, false)
    }
    hedge(x + side * 2.89, z + 1.16, 3)
    hedge(x + side * 3.563, 8.7, 4)
  }
  cottage(-10.869, 2.697, 3, false, false)
  cottage(-23.813, 3.392, 4, true, false)
  cottage(33.64, 2.416, 0, false, false)
  cottage(46.549, 3.204, 1, false, false)
  for (const x of [-30.3, -17.35, 40.13, 53.01]) {
    divider(x, rear, 3.9)
    box(x, 0.27, 6.69, 0.363, 0.554, 5.58, brick)
    hedge(x, 4.397, 1)
    tree(x, 6.272, x < 0 ? 5.32 : 4.68)
  }
  // Back elevations face the residence, with individual gardens between fences.
  for (const [i, x] of [-14, -1, 12, 25, 38].entries()) {
    const z = rear - [11, 8.74, 10.5, 9.12, 11.24][i]
    cottage(x, z, [5, 1, 0, 4, 2][i], i === 1 || i === 3, true)
    divider(x - 6.5, z - 5, rear - 0.24)
    hedge(x - 3.796, rear - 1.38, 4)
    hedge(x + 3.46, z + 3.38, 3)
    tree(x + 5.372, z + 4.784, i % 2 ? 4.21 : 5.342)
  }
  // The upstairs side window sees the next house beyond the pergola.
  cottage(46.43, -8.89, 5, true, true)
  cottage(-23.813, -10.71, 2, true, true)
  tree(-33.1, 21.6, 5.49)
  tree(46.71, 21.89, 4.372)
  // Keep the middle of the playable lawn clear between the patio and back wall.
  for (const [x, , z, width] of gardenHedges) hedge(x, z, width)
  tree(gardenTree[0], gardenTree[2], 5.52)
  for (let i = 0; i < 14; i++) {
    const a = i * 2.4
    puff(gardenTree[0] + 1.98 * Math.cos(a), 4.187 + Math.sin(i) * 0.45,
      gardenTree[2] + 1.65 * Math.sin(a), 1.076, 0.861, 0.945, i % 2 ? '#579d49' : '#83ba44')
  }
  for (const [x, z, h] of [[-6.46, -23.38, 4.86], [-6.63, -21.54, 4.02], [28.54, -20.64, 5.32],
    [28.34, -18.95, 4.21], [28.59, -27.54, 5.18], [1.32, -32.58, 3.49], [3.04, -32.8, 4.42]]) {
    puff(x, h * 0.43, z, 0.987, h * 0.51, 0.972, '#337b62')
    puff(x + 0.135, h * 0.69, z, 0.74, h * 0.36, 0.71, '#69a645')
  }
  // Garden trees frame the breakfast window. A line of towels and a shaded
  // table sit above the fence line when seen from the ground floor.
  tree(7.286, rear - 2.734, 4.464)
  // A flowering vine trails over the wall outside the kitchen sink.
  for (let i = 0; i < 9; i++) {
    const z = -9.68 + i * 0.438
    const h = 2.93 + 0.121 * Math.sin(i)
    puff(-5.141, h, z, 0.391, 0.323, 0.424, i % 2 ? '#8fbd50' : '#76b24c')
    for (let j = 0; j <= i % 4; j++) {
      puff(-4.948, h - 0.179 * j, z, 0.149, 0.241, 0.138, '#438a61')
      if ((j + i) % 2) oval(-4.792, h - 0.179 * j, z, 0.075, 0.069, 0.083, j % 2 ? '#ff785f' : '#ffce42')
    }
  }
  tree(-9.27, -9.443, 5.956)
  tree(32.064, -18.54, 5.392)
  tree(38.304, -7.577, 5.28)
  for (const x of [-12.243, -7.592, 30.42, 36.4]) {
    hedge(x, rear + 1.04, 4)
    hedge(x, -6.56, 3)
  }
  for (const [x, w] of [
    [-13, 15.6],
    [34.6, 14.8],
  ]) {
    box(x, 0.849, rear - 0.108, w, 1.73, 0.167, '#b57261')
    box(x, 1.727, rear - 0.108, w, 0.092, 0.226, timber)
  }
  function washing(x: number, z: number) {
    for (const s of [-1, 1]) {
      box(x + 2.611 * s, 1.326, z, 0.097, 2.656, 0.104, timber)
      box(x + 2.611 * s, 2.526, z, 0.103, 0.096, 0.496, timber)
    }
    wire(
      [
        [x - 2.611, 2.526, z],
        [x, 2.31, z],
        [x + 2.611, 2.526, z],
      ],
      0.022,
      '#59455d',
    )
    for (let i = -2; i <= 2; i++) {
      const u = x + i * 0.918,
        y = 2.31 + 0.027 * i * i,
        h = i % 2 ? 0.84 : 1.199
      const color = ['#f7955d', cream, '#48b9b1', '#fbd459', '#e46a72'][i + 2]
      box(u, y - h / 2, z, 0.803, h, 0.045, color, i * 0.046)
      for (const s of [-1, 1]) {
        box(u + 0.31 * s, y + 0.03, z, 0.06, 0.169, 0.093, '#f1b571')
        box(u, y - h + 0.173 + s * 0.049, z + 0.029, 0.757, 0.043, 0.023, cream, i * 0.046)
      }
    }
  }
  washing(12.72, rear - 3.44)
  function parasol(x: number, z: number, fabric: string) {
    cylinder(x, 1.454, z, 0.046, 2.923, timber)
    cylinder(x, 0.91, z, 0.89, 0.091, cream)
    cylinder(x, 0.446, z, 0.179, 0.899, timber)
    cylinder(x, 2.526, z, 1.866, 0.804, fabric, 0.078)
    cylinder(x, 2.608, z, 1.355, 0.481, cream, 0.229)
    oval(x, 2.934, z, 0.112, 0.12, 0.112, '#ffb134')
    for (const s of [-1, 1]) {
      box(x + s * 1.282, 0.512, z, 0.542, 0.111, 0.689, '#249ca7')
      box(x + s * 1.554, 0.824, z, 0.093, 0.782, 0.674, '#249ca7', -s * 0.137)
      for (const t of [-1, 1]) box(x + s * 1.283, 0.266, z + t * 0.263, 0.427, 0.544, 0.064, timber)
    }
  }
  parasol(21.845, rear - 3.981, '#f05045')
  parasol(31.574, -11.27, '#ffb72f')
  for (const [x, z] of [
    [24.436, rear - 2.29],
    [28.927, -15.67],
    [34.26, -14.474],
    [15.163, rear - 7.137],
    [-8.26, -16.584],
  ]) {
    box(x, 0.21, z, 2.61, 0.427, 1.37, timber)
    box(x, 0.432, z, 2.42, 0.067, 1.177, '#693b38')
    for (let j = 0; j < 6; j++) {
      const u = x + ((j % 3) - 1) * 0.753,
        v = z + (j < 3 ? -0.285 : 0.285)
      puff(u, 0.594, v, 0.345, 0.317, 0.313, j % 2 ? '#60a856' : '#9bc547')
      oval(u, 0.827, v, 0.143, 0.127, 0.144, j % 3 ? '#ed5141' : '#ffaf31')
    }
  }
  // A vine-covered pergola, visible through the east bedroom's side window.
  for (const s of [-1, 1]) {
    for (const t of [-1, 1]) box(36.131 + s * 1.81, 1.465, -12.042 + t * 1.416, 0.139, 2.942, 0.142, timber)
    box(36.131 + s * 1.81, 2.847, -12.042, 0.206, 0.187, 3.564, timber)
  }
  for (let i = 0; i < 8; i++) {
    const z = -13.643 + i * 0.461
    box(36.131, 2.988, z, 4.49, 0.121, 0.121, cream)
    puff(34.314, 3.054, z, 0.556, 0.416, 0.461, i % 2 ? '#59974d' : '#83aa42')
  }
  distanceLots(shop, puff)
}

// Simpler facades carry both rows towards the vanishing point. Leave the
// street itself clear all the way into the haze, even from the playable ends.
function distanceLots({ box, part }: Workshop, puff: Puff) {
  const end = new T.Shape()
  end.moveTo(-3.5, 0)
  end.lineTo(0, 1.736)
  end.lineTo(3.5, 0)
  const attic = new T.ExtrudeGeometry(end, { depth: 9, bevelEnabled: false })
  attic.rotateY(Math.PI / 2)
  for (const s of [-1, 1]) {
    for (let i = 0; i < 11; i++) {
      const x = 8 + s * (33 + i * 4.85)
      puff(x, 1.27, -22, 5.48, 4.6 + 1.24 * Math.sin(i), 4.531, i % 2 ? '#66a877' : '#62956f')
    }
    for (const facing of [-1, 1]) {
      const first = facing === 1 ? (s < 0 ? -36.95 : 59.36) : s < 0 ? -40.09 : 53.85
      for (let i = 0; i < 2; i++) {
        const x = first + s * i * 12.69,
          z = 13.7 - facing * (10.21 + 1.12 * Math.sin(x)),
          style = (i + (s + 1) + (facing + 1)) % 6
        const height = style % 3 === 0 ? 5.55 : 3.26
        const roof = roofs[style]
        box(x, height / 2, z - facing * 3.5, 9, height, 7, paints[style])
        part(attic, paints[style], new T.Matrix4().makeTranslation(x - 4.5, height, z - facing * 3.5))
        for (const t of [-1, 1]) {
          box(x, height + 0.862, z - facing * 3.5 + t * 1.95, 9.739, 0.224, 4.42, roof, 0, t * 0.437)
          for (const d of [1.71, 5.234]) {
            box(x + t * 4.529, 1.66, z - facing * d, 0.134, 1.49, 1.817, cream)
            box(x + t * 4.599, 1.66, z - facing * d, 0.029, 1.313, 1.609, '#78bbcf')
          }
        }
        box(x, height + 1.87, z - facing * 3.5, 9.74, 0.139, 0.17, roof)
        box(x + 2.716, height + 1.117, z - facing * 4.614, 0.742, 2.553, 0.819, brick)
        box(x, 1.187, z, 1.235, 2.401, 0.314, roof)
        box(x, 1.668, z + facing * 0.17, 0.899, 0.837, 0.054, '#8dcada')
        for (const dx of [-2.793, 2.793]) {
          for (let row = 0; row < (height > 4 ? 2 : 1); row++) {
            const y = 1.594 + 2.622 * row
            box(x + dx, y, z, 2.161, 1.582, 0.254, cream)
            for (const a of [-1, 1])
              box(x + dx + a * 0.48, y, z + facing * 0.147, 0.856, 1.319, 0.072, '#79bbd3')
          }
        }
        const walk = facing === 1 ? 9.68 : 17.75
        box(x, -0.027, (z + walk) / 2, 1.62, 0.05, Math.abs(z - walk), '#e1c0a3')
        for (const a of [-1, 1]) {
          puff(x + a * 2.888, 0.451, z + facing * 1.18, 1.53, 0.768, 0.803, '#6dad58')
          puff(x + a * 3.162, 0.327, walk - facing * 1.394, 1.76, 0.729, 0.771, '#538d5c')
        }
        const u = x + s * 5.973,
          v = z + facing * 2.827
        box(u, 1.971, v, 0.364, 3.988, 0.365, timber)
        puff(u, 3.975, v, 2.343, 2.206, 2.134, '#579753')
        puff(u - 0.78, 4.189, v + 0.892, 1.679, 1.396, 1.368, '#519164')
        puff(u + 0.539, 5.022, v, 1.812, 1.797, 1.967, '#95c456')
        puff(x, 2.631, z - facing * 11.91, 8.225, 5.02 + 2.7 * Math.sin(x), 4.77, '#78ac7b')
      }
    }
  }
  // Soften the far edges of the private gardens seen from the upper floor.
  for (let i = 0; i < 18; i++) {
    const x = -43 + i * 5.75
    puff(x, 1.7, rear - 24.6, 6.83, 6.73 + 2.3 * Math.sin(i * 2.34), 5.86, '#75ae79')
    if (i < 7)
      for (const s of [-1, 1])
        puff(10 + s * 46, 1.37, -24 + i * 3.6, 5.72, 5.116 + 2.2 * Math.sin(i), 4.88, '#629956')
  }
}
