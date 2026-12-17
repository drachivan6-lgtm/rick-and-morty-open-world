import * as T from 'three'
import { cladding, type Cladding } from './cladding'
import { panels, stucco, wing, windows } from './house-plan'
import { deckEdge, deckStart, outside, partitions, railHeight, level } from './upstairs-plan'
import { roofline } from './roof'
import { texture, type Workshop } from './workshop'
import { flower, spray } from './garden'

const walnut = '#71372c', oak = '#a55a39', cream = '#fff1cb', iron = '#523139'

function walls({ box }: Workshop, { wall }: Cladding) {
  // Follow the same cutouts as the room shells, including the sliding leaves.
  for (const { solid: [x, y, z, w, h, d], axis, negative, positive } of [...panels, ...partitions]) {
    const upper = y > 3, tint = upper ? outside : stucco
    const lo = y - h / 2, hi = y + h / 2
    if (axis === 'z') {
      if (negative === tint && z === -15.52)
        wall('plaster', 'back', -15.607, x - w / 2, x + w / 2, lo, hi)
      if (positive === tint && (z === -1.68 || z === 0.92 || z === -2.6))
        wall('plaster', 'front', z + 0.087, x - w / 2, x + w / 2, lo, hi)
    } else if (upper && positive === tint && x === wing.east - 0.08) {
      wall('plaster', 'east', wing.east + 0.007, z - d / 2, z + d / 2, lo, hi)
    }
  }
  wall('plaster', 'west', 18.933, -1.6, 1, 0.81, 2.82)
  wall('plaster', 'west', 16.693, -15.6, deckStart, 3.2, 6.11)
  wall('plaster', 'front', deckStart + 0.007, 16.7, wing.west, 3.2, 6.11)
  wall('plaster', 'east', 3.404, -1.6, 4.2, 0.85, 3.25)
  wall('redBrick', 'east', 3.404, -1.6, 4.2, 0, 0.868)
  wall('redBrick', 'east', 26.111, -15.6, 1, 0, 0.823)
  wall('redBrick', 'west', 18.926, -1.6, 1, 0, 0.823)
  for (const [a, b] of [[3.4, 14.85], [16.05, 18.94]]) {
    wall('redBrick', 'front', -1.58, a, b, 0, 0.859)
    box((a + b) / 2, 0.846, -1.563, b - a, 0.059, 0.096, '#853444')
  }
  for (const [a, b] of [[3.32, 11.55], [15.17, 26.1]])
    wall('redBrick', 'back', -15.642, a, b, 0, 0.821)
  wall('redBrick', 'front', 1.014, wing.west, wing.east, 0, 0.81)
  for (const s of [-1, 1]) {
    const x = 2.94 * s
    wall('redBrick', 'front', 4.211, x - 0.458, x + 0.458, 0, 0.918)
    wall('plaster', 'front', 4.211, x - 0.458, x + 0.458, 0.918, 2.74)
  }
  box(18.921, 0.833, -0.3, 0.096, 0.059, 2.6, '#853444')
  box(26.115, 0.833, -7.3, 0.055, 0.059, 16.61, '#853444')
  // Edge boards hide the floor plate and finish the corners under the eaves.
  box(26.113, 3.052, -9.06, 0.084, 0.185, 13.104, '#f4d7a3')
  box(26.141, 2.959, -9.06, 0.062, 0.047, 13.104, '#ba8660')
  box(21.4, 3.095, -15.635, 9.41, 0.203, 0.109, '#f8dbac')
  for (const x of [16.71, 26.077]) {
    box(x, 4.621, -15.602, 0.126, 2.933, 0.12, cream)
    box(x, 4.79, deckStart, 0.104, 2.61, 0.118, cream)
  }
  box(3.449, 3.222, 1.24, 0.145, 0.126, 5.94, '#ffdeaf')
  box(3.427, 1.621, 4.158, 0.077, 3.242, 0.109, cream)
  box(18.939, 1.81, 0.975, 0.155, 1.908, 0.142, cream)
  box(26.082, 1.81, 0.975, 0.128, 1.908, 0.142, cream)
}

function windowsAndTrim(shop: Workshop) {
  const { box, decal } = shop
  // Sky reflections on the outside only. The room-side view stays clear.
  const sky = texture(512, 288, c => {
    const g = c.createLinearGradient(0, 0, 0, 288)
    g.addColorStop(0, '#578daa9c')
    g.addColorStop(0.65, '#abe8ff7c')
    g.addColorStop(1, '#d6f1e85e')
    c.fillStyle = g
    c.fillRect(0, 0, 512, 288)
    c.fillStyle = '#fffffa8a'
    c.fill(new Path2D('M0 217L141 0H163L0 251ZM0 274L178 0H186L0 287ZM338 288L512 20V46L355 288Z'))
  })
  for (const { axis, at, center, width, base, top } of windows) {
    if (axis !== 'z') continue
    const s = at < -15 ? -1 : 1
    decal(center, (top + base) / 2, at + s * 0.021, width, top - base, s < 0 ? Math.PI : 0, sky)
    if (s < 0) continue
    box(center, base - 0.048, at + 0.159, width + 0.409, 0.115, 0.299, walnut)
    box(center, base + 0.013, at + 0.164, width + 0.422, 0.042, 0.309, '#c68156')
    box(center, top + 0.061, at + 0.153, width + 0.327, 0.119, 0.199, walnut)
    for (const side of [-1, 1])
      box(center + side * width / 2, (top + base) / 2, at + 0.166, 0.11, top - base, 0.085, oak)
  }
  // Closed shades on the garage and side passage. The garage window fits
  // behind the planter, away from the exposed portalable sections.
  function shaded(x: number, y: number, z: number, w: number, h: number, direction = 1) {
    box(x, y, z, 0.058, h + 0.18, w + 0.18, walnut)
    box(x + direction * 0.031, y, z, 0.038, h, w, '#77adbd')
    for (let i = 0; i < 6; i++)
      box(x + direction * 0.055, y + h * (0.445 - i * 0.084), z, 0.025, h * 0.076, w - 0.026, '#fee1aa', 0, 0, false)
    decal(x + direction * 0.071, y, z, w, h, direction * Math.PI / 2, sky)
    box(x + direction * 0.065, y, z, 0.068, 0.062, w, walnut)
    if (w > 1) box(x + direction * 0.065, y, z, 0.068, h, 0.062, walnut)
    for (const s of [-1, 1]) {
      box(x + direction * 0.058, y, z + s * (w / 2 + 0.029), 0.082, h + 0.163, 0.071, oak)
      box(x + direction * 0.056, y + s * (h / 2 + 0.034), z, 0.142, 0.085, w + 0.268, oak)
    }
  }
  shaded(3.425, 1.845, 1.448, 0.814, 1.295)
  shaded(26.126, 1.714, -7.36, 1.681, 1.014)
  shaded(26.126, 4.794, -9.53, 1.124, 1.27)
  shaded(16.669, 5.358, -3.76, 1.272, 0.835, -1)
  // A pair of closed shutters on the garden elevation balances the open
  // sash. No opening through the headboard wall behind them.
  const rear = 23.625
  box(rear, 4.808, -15.656, 1.853, 1.598, 0.132, walnut)
  for (const s of [-1, 1]) {
    const x = rear + 0.424 * s
    box(x, 4.812, -15.749, 0.832, 1.487, 0.103, '#973933')
    for (let i = 0; i < 12; i++)
      box(x, 4.165 + 0.116 * i, -15.802, 0.709, 0.104, 0.051, '#c4543b', 0, 0.251, false)
    for (const y of [4.227, 5.385])
      box(x + s * 0.374, y, -15.841, 0.237, 0.054, 0.027, iron)
  }
  box(rear, 5.623, -15.699, 2.003, 0.107, 0.229, walnut)
  box(rear, 3.987, -15.812, 2.046, 0.253, 0.394, '#9d5138')
  box(rear, 4.102, -15.812, 2.109, 0.067, 0.456, '#ce8052')
  for (let i = 0; i < 5; i++) spray(shop, rear - 0.76 + i * 0.378, 4.168, -15.932, 0.216, 6)
  // Finish the rear sash with a deep ledge and corbels below the shutters.
  box(19.56, 4.009, -15.746, 2.787, 0.11, 0.327, walnut)
  box(19.56, 4.069, -15.746, 2.806, 0.051, 0.341, '#cf8655')
  decal(19.56, 4.81, -15.572, 1.504, 1.4, Math.PI, sky)
  decal(26.076, 4.81, -13, 1.269, 1.4, Math.PI / 2, sky)
  for (const s of [-1, 1]) {
    box(19.56 + s * 0.873, 3.901, -15.72, 0.116, 0.127, 0.29, oak, 0, 0.673)
    box(26.155, 4.805, -13 + s * 0.911, 0.089, 1.524, 0.393, '#8e392f')
    for (let i = 0; i < 11; i++)
      box(26.214, 4.158 + i * 0.13, -13 + s * 0.911, 0.044, 0.099, 0.322, '#be5a3f', -0.24, 0, false)
  }
}

// A timber gable with an actual soffit, cedar infill and knee braces.
function porch(shop: Workshop, paint: Cladding) {
  const { box, cylinder, part } = shop
  const x = 15.45, peak = 3.313, outer = -0.36
  const shape = new T.Shape()
  shape.moveTo(-0.88, 2.469)
  shape.lineTo(0.88, 2.469)
  shape.lineTo(0, 3.119)
  shape.closePath()
  part(new T.ExtrudeGeometry(shape, { depth: 1.132, bevelEnabled: false }), oak,
    new T.Matrix4().makeTranslation(x, 0, -1.58))
  paint.face('cedar', [x - 0.885, 2.47, -0.441], [x + 0.885, 2.47, -0.441], [x, 3.126, -0.441])
  box(x, 2.476, -0.457, 1.85, 0.101, 0.112, walnut)
  box(x, 2.795, -0.436, 0.083, 0.595, 0.085, walnut)
  for (const s of [-1, 1]) {
    const u = x + s * 0.832
    box(u, 2.125, -1.536, 0.123, 0.746, 0.15, walnut)
    box(u, 2.409, -1.021, 0.128, 0.13, 1.16, walnut)
    box(u, 2.082, -1.204, 0.097, 0.093, 0.877, oak, 0, -0.771)
    cylinder(u, 1.855, -1.455, 0.03, 0.028, iron, 0.03, 'z')
    box(x + s * 0.544, 2.799, -1.007, 1.434, 0.157, 1.294, walnut, -s * 0.636)
    box(x + s * 0.572, 2.784, outer, 1.449, 0.151, 0.101, '#522c26', -s * 0.636)
    const [a, b] = s > 0 ? [outer, -1.634] : [-1.634, outer]
    const end = x + s * 1.169
    paint.face('chestnut', [end, 2.452, a], [end, 2.452, b], [x, peak, b], [x, peak, a])
  }
  box(x, peak, -1.007, 0.136, 0.092, 1.39, walnut)
  box(x, 0.017, -1.044, 1.782, 0.055, 1.14, '#a54643')
  for (let i = 0; i < 5; i++)
    box(x - 0.696 + i * 0.348, 0.049, -1.045, 0.34, 0.02, 1.096, i % 2 ? '#c36555' : '#ba554b')
  box(x, 0.066, -1.126, 1.061, 0.019, 0.577, '#683a2d')
  box(x, 0.079, -1.126, 0.998, 0.009, 0.509, '#c18b54')
  for (let j = -2; j <= 2; j++) box(x, 0.085, -1.126 + j * 0.091, 0.929, 0.004, 0.019, '#986137', 0, 0, false)
}

function lantern({ box, cylinder, oval, light }: Workshop, x: number, y: number, z: number) {
  box(x, y, z + 0.048, 0.153, 0.39, 0.102, iron)
  box(x, y - 0.122, z + 0.157, 0.068, 0.064, 0.248, iron)
  cylinder(x, y - 0.094, z + 0.257, 0.121, 0.086, iron, 0.156)
  light(x, y + 0.086, z + 0.257, 0.19, 0.287, 0.19, '#ffdc88')
  for (const i of [-1, 1]) for (const j of [-1, 1])
    box(x + i * 0.096, y + 0.084, z + 0.257 + j * 0.096, 0.023, 0.281, 0.023, iron, 0, 0, false)
  cylinder(x, y + 0.264, z + 0.257, 0.19, 0.112, walnut, 0.047)
  oval(x, y + 0.339, z + 0.257, 0.042, 0.061, 0.042, iron)
}

export function exterior(shop: Workshop) {
  const { box, wire, oval } = shop
  const paint = cladding(shop)
  roofline(shop, paint)
  walls(shop, paint)
  windowsAndTrim(shop)
  porch(shop, paint)
  for (const s of [-1, 1]) {
    // Match the pitched boards on the two garage slopes.
    const [a, b] = s > 0 ? [4.63, -6.23] : [-6.23, 4.63]
    paint.face('chestnut', [s * 3.754, 3.317, a], [s * 3.754, 3.317, b],
      [0, 5.704, b], [0, 5.704, a])
    lantern(shop, 23.26 + 2.007 * s, 4.946, deckStart)
  }
  box(0, 5.697, -0.8, 0.146, 0.09, 10.909, walnut)
  lantern(shop, 14.163, 1.91, -1.6)
  // End posts, cap boards and metal collars at the rail joints.
  for (let i = 0; i <= 4; i++) {
    const x = wing.west + 0.051 + i * (wing.east - wing.west - 0.102) / 4
    box(x, level + railHeight / 2, deckEdge, 0.132, railHeight, 0.132, walnut)
    box(x, level + railHeight + 0.028, deckEdge, 0.196, 0.074, 0.196, oak)
    box(x, level + 0.546, deckEdge, 0.149, 0.114, 0.149, iron)
  }
  // An espalier softens the blank pantry wall without a false window.
  for (let i = 0; i < 6; i++) {
    box(4.904 + i * 0.322, 1.241, -1.518, 0.059, 2.234, 0.061, '#b57447')
    box(5.709, 0.495 + i * 0.334, -1.485, 1.88, 0.051, 0.043, '#c48550')
  }
  for (let i = 0; i < 4; i++) {
    const vine = []
    for (let j = 0; j < [11, 8, 12, 9][i]; j++) {
      const t = i * 3.83 + j * 0.61, x = 5.07 + 0.432 * i + 0.174 * Math.cos(t)
      const y = 0.28 + j * 0.187
      vine.push([x, y, -1.425])
      oval(x + (j % 2 ? 0.12 : -0.12), y, -1.401, 0.162, 0.097, 0.073,
        ['#467442', '#81a344', '#5a923d'][(i + j) % 3])
      if (j % 4 === i) flower(shop, x, y + 0.056, -1.312, 0.091, i % 2 ? '#f2776b' : '#ffe997')
    }
    wire(vine, 0.024, '#48682c')
    spray(shop, 5.024 + i * 0.46, 0.216, -1.173, 0.313, 8)
  }
  // Brick planter wraps the sides of the projecting bedroom.
  paint.wall('redBrick', 'front', 2.568, 18.96, 26.08, 0, 0.71)
  paint.wall('redBrick', 'west', 18.954, 1.091, 2.56, 0, 0.71)
  paint.wall('redBrick', 'east', 26.086, 1.091, 2.56, 0, 0.71)
  for (let j = 0; j < 16; j++) {
    const x = 19.145 + j * 0.45
    box(x, 0.752, 2.479, 0.443, 0.09, 0.278, j % 3 ? '#c46353' : '#b5524c')
    if (j % 3 !== 2) spray(shop, x, 0.875 + 0.126 * Math.sin(j), 2.299, 0.257, 6)
  }
  paint.finish()
}
