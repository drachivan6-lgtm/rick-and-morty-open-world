import * as T from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { armchair, chest, coffeeTable, peach, stairReturn, diningTable, diningClock, chairs, flight, landing, treads } from './house-plan'
import { china, hallFurniture, loungeDetails } from './decor'
import { supper } from './dining'
import { entranceDetails } from './entrance'
import { television, gamepads } from './media'
import { chairThrow, foliage, patioPlant, shelfObjects, sofaPillow } from './lounge'
import { rug } from './textiles'
import { painting } from './gallery'
import { pendant } from './house'
import { texture, type Workshop } from './workshop'

const walnut = '#814930',
  honey = '#b07743',
  cream = '#fff0ce',
  gold = '#d8a044',
  black = '#302d32',
  side = Math.PI / 2
function table({ box }: Workshop, x: number, z: number, w: number, h: number, d: number) {
  for (const a of [-1, 1])
    for (const b of [-1, 1])
      box(
        x + a * (w / 2 - 0.083),
        h / 2,
        z + b * (d / 2 - 0.083),
        0.066,
        h,
        0.066,
        walnut,
        a * 0.064,
        -b * 0.055,
      )
  box(x, h - 0.069, z, w - 0.051, 0.082, d - 0.051, walnut)
  box(x, h - 0.024, z, w, 0.049, d, honey)
}
function dining(shop: Workshop) {
  const { box, oval, cylinder, decal } = shop
  const [cx, , cz, width, height, depth] = diningTable
  table(shop, cx, cz, width, height, depth)
  for (const [x, z, a] of chairs) {
    const dx = Math.round(Math.sin(a)),
      dz = Math.round(Math.cos(a))
    for (const s of [-1, 1])
      for (const b of [-1, 1]) box(x + s * 0.203, 0.227, z + b * 0.203, 0.043, 0.454, 0.043, walnut)
    box(x, 0.455, z, 0.477, 0.081, 0.477, '#337796')
    box(x + dx * 0.209, 0.753, z + dz * 0.209, dx ? 0.064 : 0.474, 0.547, dz ? 0.064 : 0.474, walnut)
    box(x + dx * 0.171, 0.772, z + dz * 0.171, dx ? 0.047 : 0.39, 0.417, dz ? 0.047 : 0.39, '#24627e')
  }
  supper(shop)
  pendant(shop, cx, cz, 2.187)
  // Hutch and china.
  box(7.789, 0.487, -5.6, 0.427, 0.923, 1.582, walnut)
  box(7.629, 1.47, -5.6, 0.077, 1.045, 1.58, walnut)
  box(7.78, 1.764, -5.6, 0.361, 0.502, 1.58, walnut)
  for (const y of [0.94, 1.492, 2.043]) box(7.796, y, -5.6, 0.451, 0.065, 1.634, honey)
  for (let i = 0; i < 4; i++) {
    const z = -6.185 + 0.39 * i
    for (const y of [0.493, 1.756]) {
      const h = y < 1 ? 0.779 : 0.428
      box(7.996, y, z, 0.044, h, 0.361, '#b36b39')
      box(8.018, y, z, 0.009, h - 0.088, 0.271, '#9a532f')
      box(8.023, y, z, 0.005, h - 0.107, 0.254, '#ac6336', 0, 0, false)
      oval(8.043, y + 0.11, z + (i % 2 ? -0.132 : 0.132), 0.032, 0.029, 0.029, gold)
    }
    if (i !== 2)
      for (let j = 0; j < (i === 1 ? 2 : 4); j++)
        cylinder(
          7.837,
          0.994 + 0.041 * j,
          i === 1 ? z - 0.04 : z,
          0.099,
          0.043,
          j === 2 ? '#82aca4' : cream,
          0.13,
        )
  }
  for (let i = 0; i < 6; i++) {
    const z = -6.181 + i * 0.09, h = 0.31 - (i % 3) * 0.018
    box(7.773, 2.075 + h / 2, z, 0.226, h, 0.083, ['#ab4b34', '#335a63', '#7b7940', '#733d32'][i % 4])
    for (const y of [2.119, 2.01 + h, 2.034 + h])
      box(7.887, y, z, 0.004, 0.011, 0.073, gold, 0, 0, false)
  }
  china(shop)
  // The clock backs onto the arch wall and faces down the length of the table.
  const [x, , z, caseDepth, , caseWidth] = diningClock
  box(x + 0.024, 1.134, z, 0.424, 2.26, 0.43, walnut)
  for (const y of [0.13, 0.649, 1.702, 2.262]) box(x, y, z, caseDepth, 0.081, caseWidth, '#603224')
  box(x - 0.201, 1.181, z, 0.032, 0.932, 0.33, '#4e3830')
  for (const s of [-1, 1]) {
    cylinder(x - 0.213, 1.168, z + s * 0.186, 0.033, 0.99, '#a66b3e')
    cylinder(x - 0.229, 1.447, z + s * 0.089, 0.007, 0.461, gold)
    cylinder(x - 0.23, 1.276, z + s * 0.089, 0.026, 0.161, '#c99342')
    oval(x - 0.045, 2.351, z + s * 0.177, 0.051, 0.078, 0.051, walnut)
    box(x - 0.117, 0.056, z + s * 0.175, 0.117, 0.112, 0.087, walnut)
  }
  cylinder(x - 0.199, 1.978, z, 0.216, 0.021, gold, 0.216, 'x')
  box(x - 0.201, 0.376, z, 0.041, 0.357, 0.341, '#9b633e')
  oval(x - 0.238, 0.407, z - 0.096, 0.021, 0.023, 0.024, gold)
  cylinder(x - 0.228, 1.31, z, 0.014, 0.689, gold)
  cylinder(x - 0.246, 0.961, z, 0.118, 0.043, gold, 0.118, 'x')
  decal(
    x - 0.214,
    1.978,
    z,
    0.405,
    0.405,
    -side,
    texture(256, 256, (c) => {
      c.fillStyle = '#ffecd1'
      c.beginPath()
      c.arc(128, 128, 127, 0, 2 * Math.PI)
      c.fill()
      c.translate(128, 128)
      c.fillStyle = '#502c22'
      c.textAlign = 'center'
      c.font = 'bold 22px serif'
      for (let i = 0; i < 12; i++) {
        c.rotate(Math.PI / 6)
        c.fillText(['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII'][i], 0, -93)
      }
      c.fillRect(-3, -90, 6, 99)
      c.rotate(-1.07)
      c.fillRect(-5, -63, 10, 63)
    }),
  )
  // Looking into the kitchen, the butterfly and umbrella flank the arch.
  painting(shop, 8.19, 1.71, -1.797, 0.547, 0.704, Math.PI, 'bay')
  painting(shop, 7.615, 1.642, -2.07, 0.428, 0.541, side, 'butterfly')
  painting(shop, 7.615, 1.642, -4.497, 0.37, 0.478, side, 'umbrella', 'maple', 0.041)
  painting(shop, 12.97, 1.644, -1.797, 0.556, 0.7, Math.PI, 'sunflowers')
  painting(shop, 7.615, 1.642, -7.299, 0.822, 0.56, side, 'pears', 'walnut')
  painting(shop, 13.57, 1.719, -6.94, 0.876, 0.638, -side, 'lemons', 'sage', 0.04)
  painting(shop, 11.87, 1.693, -8.483, 0.901, 0.632, 0, 'orchard')
}
function cornerChest(shop: Workshop) {
  const { part, oval, cylinder } = shop
  const frame = new T.Matrix4().makeRotationY(chest.yaw).setPosition(chest.x, 0, chest.z)
  const point = (x: number, y: number, z: number) => new T.Vector3(x, y, z).applyMatrix4(frame).toArray()
  const panel = (x: number, y: number, z: number, w: number, h: number, d: number, color: string, roll = 0) =>
    part(
      new RoundedBoxGeometry(w, h, d, 1, Math.min(0.014, w * 0.23, h * 0.23, d * 0.23)),
      color,
      frame.clone().multiply(new T.Matrix4().makeRotationZ(roll).setPosition(x, y, z)),
      true,
    )
  panel(0, 0.413, 0, 1.03, 0.826, 0.645, honey)
  panel(0, 0.822, 0, chest.width, 0.071, chest.depth, walnut)
  panel(0, 0.056, 0, 0.988, 0.112, 0.601, '#713c30')
  for (const x of [-0.246, 0.245]) {
    panel(x, 0.381, -0.329, 0.453, 0.548, 0.038, '#a4613d')
    panel(x, 0.695, -0.329, 0.453, 0.037, 0.039, '#713c30')
    oval(...point(x, 0.583, -0.373), 0.028, 0.026, 0.03, '#d7a348')
  }
  panel(-0.325, 0.927, 0.006, 0.217, 0.138, 0.156, '#679aac')
  panel(-0.325, 1.023, 0.006, 0.117, 0.095, 0.027, '#fff2d6', -0.245)
  cylinder(...point(-0.016, 0.999, 0.018), 0.129, 0.294, '#709e93', 0.194)
  cylinder(...point(-0.016, 1.14, 0.018), 0.178, 0.018, '#5e4433')
  foliage(shop, ...point(-0.016, 1.145, 0.018), 0.81)
}

function living(shop: Workshop) {
  const { part, box, oval, cylinder, wire } = shop
  loungeDetails(shop)
  const mint = '#c1dfbb',
    shadow = '#84ad8c',
    teal = '#348687'
  function cushion(
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    r: number,
    color: string,
    roll = 0,
    pitch = 0,
  ) {
    part(
      new RoundedBoxGeometry(w, h, d, 4, r),
      color,
      new T.Matrix4().makeRotationFromEuler(new T.Euler(pitch, 0, roll)).setPosition(x, y, z),
    )
  }
  for (const a of [-1, 1])
    for (const b of [-1, 1]) box(12.09 + a * 0.395, 0.085, -12.17 + b * 1.14, 0.073, 0.17, 0.073, walnut)
  cushion(12.09, 0.246, -12.17, 1.032, 0.298, 2.635, 0.082, shadow)
  for (let i = -1; i <= 1; i++) {
    const z = -12.17 + i * 0.746
    cushion(12.207, 0.437, z, 0.821, 0.21, 0.746, 0.079, mint)
    cushion(11.759, 0.701, z, 0.304, 0.756, 0.765, 0.12, mint, 0.122)
    // Welt cord follows the rounded shoulder of each back cushion.
    wire(
      [
        [11.909, 0.613, z - 0.321],
        [11.862, 0.921, z - 0.313],
        [11.823, 1.031, z - 0.256],
        [11.818, 1.043, z],
        [11.823, 1.031, z + 0.256],
        [11.862, 0.921, z + 0.313],
        [11.909, 0.613, z + 0.321],
      ],
      0.006,
      '#81a488',
    )
    wire(
      [
        [12.594, 0.47, z - 0.348],
        [12.613, 0.486, z - 0.24],
        [12.613, 0.487, z + 0.259],
        [12.594, 0.469, z + 0.346],
      ],
      0.006,
      shadow,
    )
    wire(
      [
        [11.899, 0.87, z - 0.048],
        [11.913, 0.773, z - 0.013],
        [11.931, 0.689, z - 0.017],
      ],
      0.005,
      shadow,
    )
  }
  for (const s of [-1, 1]) cushion(12.09, 0.486, -12.17 + s * 1.214, 1.041, 0.658, 0.245, 0.097, mint)
  // Prop the yellow pillow against the armrest under Summer's shoulders.
  cushion(12.25, 0.696, -13.022, 0.562, 0.235, 0.53, 0.115, '#d8dc8f', 0, 0.53)
  sofaPillow(shop)
  // The chair faces diagonally into the seating group, toward the TV.
  const chair = new T.Matrix4().makeRotationY(-0.74).setPosition(armchair[0], 0, armchair[2])
  chairThrow(shop, chair)
  const pad = (
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    r: number,
    color: string,
    pitch = 0,
  ) =>
    part(
      new RoundedBoxGeometry(w, h, d, 3, r),
      color,
      chair.clone().multiply(new T.Matrix4().makeRotationX(pitch).setPosition(x, y, z)),
    )
  pad(0, 0.282, 0, 1.012, 0.42, 0.977, 0.106, teal)
  pad(0, 0.739, 0.339, 1.033, 0.891, 0.314, 0.152, teal, 0.155)
  pad(0, 0.476, -0.109, 0.832, 0.208, 0.788, 0.093, '#53aa9f')
  for (const s of [-1, 1]) {
    pad(s * 0.437, 0.53, -0.05, 0.194, 0.392, 0.902, 0.08, teal)
    pad(s * 0.446, 0.663, -0.07, 0.236, 0.23, 0.961, 0.112, '#429897')
    for (const f of [-1, 1]) pad(s * 0.391, 0.056, f * 0.39, 0.071, 0.112, 0.075, 0.01, walnut)
  }
  const seam = (points: number[][]) =>
    wire(
      points.map((p) => new T.Vector3(...p).applyMatrix4(chair).toArray()),
      0.006,
      '#236464',
    )
  seam([
    [-0.412, 0.642, 0.155],
    [-0.412, 1.028, 0.238],
    [-0.345, 1.115, 0.259],
    [0, 1.127, 0.261],
    [0.345, 1.115, 0.259],
    [0.412, 1.028, 0.238],
    [0.412, 0.642, 0.155],
  ])
  seam([
    [-0.341, 0.505, -0.483],
    [-0.223, 0.51, -0.5],
    [0.227, 0.51, -0.5],
    [0.341, 0.505, -0.483],
  ])
  table(shop, 11.314, -12.17, 0.414, 0.736, 1.93)
  table(shop, 11.65, -10.119, 0.74, 0.688, 0.66)
  oval(11.65, 0.88, -10.119, 0.156, 0.223, 0.156, gold)
  cylinder(11.65, 1.118, -10.119, 0.051, 0.23, walnut)
  cylinder(11.65, 1.304, -10.119, 0.281, 0.354, cream, 0.164)
  rug(shop, 13.75, -12.187, 2.62, 3.45, false)
  const [cx, , cz, width, height, depth] = coffeeTable
  table(shop, cx, cz, width, height, depth)
  box(13.552, 0.474, -11.936, 0.182, 0.046, 0.066, black)
  for (let i = 0; i < 5; i++)
    box(13.497 + 0.029 * i, 0.499, -11.936, 0.018, 0.009, 0.038, i === 4 ? '#ef5f3d' : '#838288')
  // Media cabinet, speakers and receiver.
  box(16.974, 0.35, -12.22, 0.621, 0.541, 3.494, '#6a4328')
  for (const y of [0.151, 0.649]) box(16.94, y, -12.22, 0.748, 0.073, 3.57, honey)
  for (const z of [-13.559, -10.881]) {
    box(16.644, 0.395, z, 0.083, 0.417, 0.81, honey)
    oval(16.584, 0.441, z, 0.038, 0.033, 0.031, walnut)
  }
  for (const z of [-12.894, -11.546]) {
    box(16.623, 0.395, z, 0.109, 0.393, 0.256, black)
    for (const y of [0.471, 0.304]) {
      cylinder(16.557, y, z, 0.073, 0.032, '#696975', 0.073, 'x')
      cylinder(16.538, y, z, 0.056, 0.008, '#232332', 0.061, 'x')
      oval(16.534, y, z, 0.013, 0.025, 0.025, '#505563')
    }
  }
  for (const y of [0.277, 0.485]) {
    box(16.625, y, -12.22, 0.111, 0.169, 1.01, black)
    cylinder(16.557, y, -11.874, 0.063, 0.041, '#7c7f84', 0.063, 'x')
    box(16.561, y, -12.311, 0.029, 0.038, 0.39, '#648d88')
  }
  television(shop)
  gamepads(shop)
  for (const [i, bloom] of (['coral', 'blue', 'pink'] as const).entries())
    painting(shop, 17.303, 1.842, -10.899 + 0.51 * i, 0.412, 0.529, -side, bloom, 'sage')
  cylinder(16.71, 0.053, -15.06, 0.24, 0.101, walnut)
  cylinder(16.71, 0.965, -15.06, 0.023, 1.872, '#515362')
  cylinder(16.71, 1.962, -15.06, 0.079, 0.224, '#fff5ba', 0.303)
  cornerChest(shop)
  patioPlant(shop)
  shelfObjects(shop)
  // Tall bookcase and console with mirror and vase.
  box(7.794, 2.388, -10.375, 0.473, 0.074, 2.574, '#8d5b39')
  box(7.804, 0.045, -10.375, 0.422, 0.09, 2.492, walnut)
  box(7.615, 1.166, -10.375, 0.063, 2.332, 2.46, walnut)
  const bindings = ['#7b873f', '#b57050', '#918257', '#688780', '#bca66c', '#62677a']
  for (const z of [-11.58, -9.17, -10.375]) box(7.805, 1.166, z, 0.387, 2.332, 0.054, honey)
  for (let i = 0; i <= 5; i++) {
    box(7.804, 0.086 + i * 0.447, -10.375, 0.418, 0.061, 2.482, honey)
    if (i === 5) break
    for (let j = 0; j < 20; j++) {
      // Leave four book widths at each end for the plant, globe and ornaments.
      if ((i === 4 || i === 2) && (j < 4 || j >= 16)) continue
      if (i === 3 && j >= 10 && j < 14) continue
      const start = [2, 13, 5, 0, 5][i]
      if (j >= start && j < start + 4) {
        const y = 0.15 + i * 0.447 + (j - start) * 0.071
        const z = -11.481 + 0.111 * (start + 1.5) + (start >= 10 ? 0.109 : 0)
        box(7.797, y, z, 0.284, 0.066, 0.396 - (j % 3) * 0.028, bindings[(i + j) % 6], 0, 0, 'sharp')
        box(7.945, y, z, 0.016, 0.032, 0.275, cream, 0, 0, false)
        continue
      }
      if ((i * 3 + j) % 13 === 1) continue
      const h = 0.256 + 0.108 * Math.abs(Math.sin(j * 31 + i))
      const z = -11.481 + 0.111 * j + (j >= 10 ? 0.109 : 0)
      box(7.796, 0.118 + i * 0.447 + h / 2, z, 0.303, h, 0.104, bindings[(i + j * 5) % 6], 0, 0, 'sharp')
      if (j % 3)
        box(7.95, 0.067 + i * 0.447 + h, z, 0.007, 0.022 + 0.021 * (j % 3), 0.077, '#e5c789', 0, 0, false)
      box(7.95, 0.18 + i * 0.447, z, 0.008, 0.015, 0.096, '#dcc391', 0, 0, false)
    }
  }
  table(shop, 9.04, -15.208, 1.49, 0.918, 0.441)
  for (let i = 0; i < 4; i++) {
    box(8.499 + i * 0.36, 0.76, -15.199, 0.342, 0.21, 0.428, walnut)
    oval(8.499 + i * 0.36, 0.76, -14.965, 0.023, 0.023, 0.023, gold)
  }
  box(8.777, 1.476, -15.34, 0.64, 1.13, 0.053, '#63918c', 0, -0.106)
  box(8.777, 1.476, -15.309, 0.562, 1.043, 0.014, '#bddde1', 0, -0.106)
  oval(9.431, 1.111, -15.2, 0.144, 0.21, 0.144, '#5484a0')
  cylinder(9.431, 1.302, -15.2, 0.057, 0.127, '#5484a0', 0.079)
  for (let i = -2; i <= 2; i++) {
    const x = 9.431 + i * 0.113,
      y = 1.99 - 0.087 * Math.abs(i)
    wire(
      [
        [9.431, 1.301, -15.2],
        [x, y, -15.176],
      ],
      0.008,
      '#776532',
    )
    for (let j = 0; j < 4; j++) {
      const px = x - i * 0.014 * j + (j % 2 ? 0.034 : -0.026),
        py = y - 0.088 * j
      wire(
        [
          [x - i * 0.015 * j, py - 0.037, -15.182],
          [px, py, -15.155],
        ],
        0.005,
        '#776532',
      )
      oval(px, py, -15.155, 0.039, 0.041, 0.032, j % 2 ? '#ffd55d' : gold)
    }
  }
  painting(shop, 10.428, 1.715, -15.404, 0.556, 0.758, 0, 'fairway')
  painting(shop, 16.342, 1.89, -15.408, 0.537, 0.798, 0, 'golfer')
  painting(shop, 12.51, 1.793, -8.718, 1.216, 0.836, Math.PI, 'hills', 'walnut', 0.112)
}
function banister(shop: Workshop) {
  const { x, width, start, run, rise, count } = flight
  const slope = rise / run
  const end = start - count * run
  const edge = x - width / 2
  const railX = edge + 0.055
  const white = '#fffafa'
  const sill = rise + 0.024
  const underside = 0.92

  // Enclose the tread edges, including the ones exposed above the doorway.
  // The painted skirt covers the lower edge on the foyer side.
  const drop = 0.04
  const stringer = new T.Shape()
  stringer.moveTo(start + 0.012, 0)
  stringer.lineTo(start + 0.012, sill - 0.012 * slope)
  stringer.lineTo(end, count * rise + sill)
  stringer.lineTo(end, count * rise - drop)
  stringer.lineTo(start - drop / slope, 0)
  stringer.closePath()
  shop.part(
    new T.ExtrudeGeometry(stringer, { depth: 0.138, bevelEnabled: false }),
    cream,
    new T.Matrix4().makeRotationY(-side).setPosition(railX + 0.06, 0, 0),
  )

  // The handrail ends just beyond the first and last spindles.
  const pitch = Math.atan(slope)
  const thickness = 0.064
  shop.box(
    railX,
    (count * rise) / 2 + underside + thickness / (2 * Math.cos(pitch)),
    (start + end) / 2,
    0.116,
    thickness,
    ((count - 1) * run + 0.15) / Math.cos(pitch),
    white,
    0,
    pitch,
  )

  // Sink each collar far enough to meet the slope across its full diameter.
  const radius = 0.044
  const inset = radius * slope
  const collar = 0.14
  const post = treads[0][2]
  shop.box(railX, 0.655, post, 0.126, 0.84, 0.126, white)
  for (const y of [0.35, 0.96]) {
    shop.box(railX, y, post, 0.154, 0.154, 0.154, white)
    for (const s of [-1, 1]) shop.box(railX, y + s * 0.08, post, 0.182, 0.032, 0.182, cream)
  }
  shop.cylinder(railX, 1.081, post, 0.077, 0.041, white, 0.047)
  shop.oval(railX, 1.172, post, 0.092, 0.092, 0.092, white)
  for (const [, , z] of treads.slice(1)) {
    const height = (start - z) * slope
    const foot = height + sill
    const head = height + underside
    shop.cylinder(railX, (foot + head) / 2, z, 0.031, head - foot - 2 * collar, white)
    shop.cylinder(railX, foot + (collar - inset) / 2, z, radius, collar + inset, white)
    shop.cylinder(railX, head - (collar - inset) / 2, z, radius, collar + inset, white)
    for (const y of [foot + collar, head - collar]) shop.cylinder(railX, y, z, 0.048, 0.024, white)
  }
}
function foyer(shop: Workshop) {
  const { box, cylinder, oval } = shop
  hallFurniture(shop)
  entranceDetails(shop)
  rug(shop, 15.45, -5.04, 1.78, 4.72, true)
  const { x, width, start, run, rise } = flight
  box(18.22, 2.822, -1.781, 1.44, 0.091, 0.052, '#fff3d4', 0, 0, false)
  box(18.919, 2.822, -3.35, 0.052, 0.091, 3.18, '#fff3d4', 0, 0, false)
  box(17.504, 2.954, -3.35, 0.082, 0.11, 3.18, cream, 0, 0, false)
  box(18.22, 2.956, -4.931, 1.44, 0.103, 0.088, cream, 0, 0, false)
  for (const [cx, cy, z, w, thickness, d] of treads) {
    const h = cy + thickness / 2
    box(cx, cy - 0.016, z, w, thickness - 0.032, d, cream, 0, 0, false)
    box(cx, h - 0.015, z, w + 0.02, 0.03, d + 0.018, walnut, 0, 0, false)
    box(cx, h - 0.012, z + d / 2 + 0.01, w + 0.021, 0.02, 0.01, '#cc874b', 0, 0, false)
  }
  // The foyer paint continues across the closed side below the stringer.
  const skirt = new T.Shape()
  skirt.moveTo(start, 0)
  skirt.lineTo(stairReturn, 0)
  skirt.lineTo(stairReturn, ((start - stairReturn) * rise) / run + 0.1)
  skirt.lineTo(start, 0.1)
  skirt.closePath()
  shop.part(
    new T.ExtrudeGeometry(skirt, { depth: 0.03, bevelEnabled: false }),
    peach,
    new T.Matrix4().makeRotationY(-side).setPosition(x - width / 2, 0, 0),
  )
  banister(shop)
  const trimX = x - width / 2 - 0.022
  box(trimX, 0.07, (start + stairReturn) / 2, 0.079, 0.14, start - stairReturn, cream, 0, 0, false)
  cylinder(x, 5.855, -7.89, 0.25, 0.081, walnut)
  oval(x, 5.796, -7.89, 0.224, 0.103, 0.224, '#fff5cf')
  const [lx, ly, lz, lw, thickness, ld] = landing
  const lh = ly + thickness / 2
  box(lx, ly - 0.016, lz, lw, thickness - 0.032, ld, cream, 0, 0, false)
  for (let i = 0; i < 8; i++)
    box(lx, lh - 0.014, lz + ld * ((i + 0.5) / 8 - 0.5), lw, 0.03, ld / 8 - 0.004, '#cf955e', 0, 0, false)
  box(lx, lh + 0.006, lz, 1.092, 0.01, 1.26, '#8e4838')
  box(lx, lh + 0.014, lz, 0.986, 0.008, 1.149, '#ba5341')
  // The stair wall changes between the dinner and front-door shots.
  // Keep the landscape trio at the foot and the path group higher up.
  for (const [y, z, subject] of [
    [1.476, -3.84, 'spruce'],
    [2.28, -3.685, 'aloe'],
    [1.854, -2.996, 'sunset'],
    [2.805, -5.369, 'clouds'],
    [2.608, -6.21, 'cone'],
    [3.409, -6.06, 'trail'],
  ] as const)
    painting(shop, 18.906, y, z, 0.497, 0.643, -side, subject, 'sage')

  painting(shop, 13.794, 1.753, -7.371, 0.834, 0.586, side, 'lighthouse', 'walnut', 0.044)
  pendant(shop, 15.46, -5.132, 2.41)
}
export function rooms(shop: Workshop) {
  dining(shop)
  living(shop)
  foyer(shop)
}
