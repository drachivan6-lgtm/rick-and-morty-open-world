import { CircleGeometry } from 'three'
import { drawPrint, poster, printTexture } from './gallery'
import { benchDetails, laundryDetails, rackDetails } from './garage-details'
import { texture, type Workshop } from './workshop'
import { houseDoor } from './layout'

const ink = '#393439',
  steel = '#879496',
  white = '#e1e4e6',
  oak = '#a27b5e',
  putty = '#c3b6a2'
const side = Math.PI / 2

function noticeboard() {
  return texture(840, 490, (c) => {
    c.fillStyle = '#c9ad76'
    c.fillRect(0, 0, 840, 490)
    const sheets = [
      [54, 63, 101, 123],
      [76, 158, 117, 127, 'saturn'],
      [216, 43, 127, 99, 'moon'],
      [212, 181, 137, 156, 'orbits'],
      [454, 53, 134, 157],
      [521, 142, 144, 187],
      [673, 47, 78, 106],
      [672, 166, 122, 134, 'galaxy'],
      [390, 266, 108, 129],
      [567, 199, 71, 79],
      [250, 356, 99, 99, 'stars'],
      [562, 353, 94, 94, 'solar'],
    ] as const
    for (const [i, [x, y, w, h, sketch]] of sheets.entries()) {
      c.save()
      c.translate(x, y)
      c.rotate(0.115 * Math.sin(i * 7.7 + 0.3))
      c.fillStyle = '#6b583c'
      c.fillRect(-2, -2, w + 5, h + 7)
      if (sketch) {
        drawPrint(c, sketch, w, h)
        c.restore()
        continue
      }
      c.fillStyle = [
        '#fffde1',
        '#f5eede',
        '#ffffec',
        '#fffad3',
        '#fdf8ed',
        '#cae7db',
        '#ffed99',
        '#f7f3e7',
        '#f1faaa',
        '#f4bd97',
      ][i]
      c.fillRect(0, 0, w, h)
      c.strokeStyle = '#7b6e61'
      c.lineWidth = 2
      for (let j = 25; j < h - 10; j += 15) {
        c.beginPath()
        c.moveTo(14, j)
        c.quadraticCurveTo(w * 0.45, j - 6, w - 20 + Math.sin(j) * 7, j)
        c.stroke()
      }
      c.restore()
    }
    const pins = [
      [288, 78],
      [483, 99],
      [573, 74],
      [609, 227],
      [718, 77],
      [692, 196],
      [441, 309],
      [244, 210],
      [98, 167],
      [302, 369],
      [612, 363],
    ]
    c.lineWidth = 4
    c.strokeStyle = '#3b3033'
    for (const [a, b] of [
      [0, 1],
      [1, 2],
      [1, 3],
      [2, 3],
      [3, 4],
      [3, 5],
      [3, 6],
      [3, 7],
    ]) {
      c.beginPath()
      c.moveTo(pins[a][0], pins[a][1])
      c.lineTo(pins[b][0], pins[b][1])
      c.stroke()
    }
    for (const [x, y] of pins) {
      c.beginPath()
      c.arc(x, y, 13, 0, Math.PI * 2)
      c.fillStyle = '#d54b40'
      c.fill()
      c.stroke()
    }
  })
}

export function clockFace() {
  return texture(256, 256, (c) => {
    c.translate(128, 128)
    c.fillStyle = '#fffee4'
    c.beginPath()
    c.arc(0, 0, 127, 0, Math.PI * 2)
    c.fill()
    c.strokeStyle = '#393337'
    for (let i = 0; i < 12; i++) {
      c.rotate(Math.PI / 6)
      c.fillStyle = '#393337'
      c.fillRect(-2, -117, 4, 14)
    }
    c.lineWidth = 6
    c.beginPath()
    c.moveTo(0, -95)
    c.lineTo(0, 0)
    c.lineTo(54, -36)
    c.stroke()
  })
}

function calendar() {
  return texture(240, 352, (c) => {
    c.fillStyle = '#d0d5d4'
    c.fillRect(0, 0, 240, 352)
    c.fillStyle = '#92bfd4'
    c.fillRect(13, 14, 214, 178)
    for (const [k, color] of ['#576e72', '#fffeea', '#598569'].entries()) {
      const pts = [
        [
          [13, 132],
          [56, 84],
          [97, 42],
          [122, 31],
          [144, 45],
          [216, 133],
          [226, 192],
          [13, 192],
        ],
        [
          [56, 84],
          [97, 42],
          [122, 31],
          [144, 45],
          [179, 89],
          [142, 73],
          [129, 95],
          [111, 78],
          [83, 99],
          [88, 73],
        ],
        [
          [13, 153],
          [39, 120],
          [58, 139],
          [103, 116],
          [131, 146],
          [190, 127],
          [226, 142],
          [226, 192],
          [13, 192],
        ],
      ][k]
      c.fillStyle = color
      c.beginPath()
      for (const [x, y] of pts) c.lineTo(x, y)
      c.closePath()
      c.fill()
      c.stroke()
    }
    c.strokeStyle = '#485061'
    c.lineWidth = 2
    for (let x = 14; x < 224; x += 30) for (let y = 216; y < 336; y += 24) c.strokeRect(x, y, 30, 24)
  })
}

export function lab(shop: Workshop) {
  const { box, oval, cylinder, wire, decal, light } = shop
  const base = '#374249',
    door = '#525e64'
  // Continuous U counter, including the open-legged return at the driveway end.
  for (const [x, z, w, d] of [
    [-2.77, -2.04, 0.86, 7.12],
    [-1.46, -5.17, 1.76, 0.86],
    [-1.43, 1.09, 1.82, 0.86],
  ]) {
    box(x, 0.88, z, w, 0.09, d, oak)
    box(x, 0.93, z, w + 0.012, 0.066, d + 0.012, '#d7dce5')
  }
  box(-2.81, 0.438, -2.12, 0.73, 0.85, 6.8, base)
  box(-1.51, 0.438, -5.22, 1.85, 0.85, 0.77, base)
  for (let i = 0; i < 11; i++) {
    const z = -4.53 + i * 0.576
    box(-2.42, 0.46, z, 0.042, 0.72, 0.557, door)
    cylinder(-2.368, 0.728, z + (i % 2 ? 0.19 : -0.19), 0.032, 0.065, putty, 0.037, 'x')
  }
  for (let i = 0; i < 3; i++) {
    const x = -2.11 + i * 0.598
    box(x, 0.46, -4.812, 0.574, 0.72, 0.044, door)
    cylinder(x + 0.18, 0.728, -4.755, 0.032, 0.069, putty, 0.036, 'z')
  }
  for (const z of [0.75, 1.43]) box(-0.64, 0.42, z, 0.108, 0.84, 0.105, oak)
  box(-0.64, 0.33, 1.09, 0.075, 0.08, 0.75, oak)
  box(-1.83, 0.21, 1.03, 0.82, 0.39, 0.62, '#988259')
  box(-1.83, 0.397, 1.03, 0.86, 0.06, 0.65, '#c0aa79')
  // Paint soft footprints under the instruments and darken the wall seam.
  decal(
    -2.77,
    0.964,
    -2.04,
    0.86,
    7.12,
    0,
    texture(384, 3072, (c) => {
      const shade = c.createLinearGradient(0, 0, 345, 0)
      shade.addColorStop(0, '#2b1d2c93')
      shade.addColorStop(1, '#291c2400')
      c.fillStyle = shade
      c.fillRect(0, 0, 384, 3072)
      for (const [x, z, w, d] of [
        [-2.57, -3.69, 0.13, 0.14],
        [-2.86, -3.82, 0.16, 0.17],
        [-2.57, -4.09, 0.19, 0.2],
        [-2.79, -4.22, 0.13, 0.12],
        [-2.6, -4.49, 0.18, 0.18],
        [-2.914, -2.36, 0.346, 0.69],
        [-2.914, -3.14, 0.342, 0.464],
        [-2.68, -5.085, 0.57, 0.53],
        [-2.97, -0.5, 0.21, 0.21],
        [-2.97, -0.83, 0.21, 0.21],
        [-2.611, -1.67, 0.039, 0.039],
        [-2.545, -1.72, 0.039, 0.039],
        [-2.573, -1.586, 0.039, 0.039],
      ]) {
        c.save()
        c.translate(((x + 3.2) * 384) / 0.86, ((z + 5.6) * 3072) / 7.12)
        c.scale(w * 440, d * 434)
        const g = c.createRadialGradient(0, 0, 0, 0, 0, 1.38)
        g.addColorStop(0, '#241630cc')
        g.addColorStop(0.52, '#37243488')
        g.addColorStop(1, '#271a2400')
        c.fillStyle = g
        c.fillRect(-2, -2, 4, 4)
        c.restore()
      }
      // Narrow bands of light below the slats, short of the parts drawers.
      c.save()
      c.translate(73, 1689)
      c.transform(1, 0.31, 0, 1, 0, 0)
      const beam = c.createLinearGradient(0, 0, 285, 0)
      beam.addColorStop(0, '#ffbe4800')
      beam.addColorStop(0.28, '#ffdc80bc')
      beam.addColorStop(0.91, '#ffdf91bc')
      beam.addColorStop(1, '#ffdf9100')
      c.fillStyle = beam
      for (const y of [0, 32, 64]) c.fillRect(0, y, 285, 19)
      c.restore()
    }),
    true,
  )
  // Small loose pieces on the near end of the bench.
  box(-2.754, 0.977, -1.203, 0.282, 0.02, 0.359, '#e1cca0')
  box(-2.745, 0.989, -1.202, 0.258, 0.009, 0.309, '#f9efce')
  for (let j = 0; j < 5; j++)
    box(-2.756 + j * 0.033, 0.995, -1.191, 0.005, 0.002, 0.215 - (j % 3) * 0.037, steel, 0, 0, false)
  cylinder(-2.563, 0.977, -1.072, 0.013, 0.284, '#cf7847', 0.013, 'z')
  cylinder(-2.563, 0.977, -1.221, 0.013, 0.022, ink, 0.002, 'z')
  cylinder(-2.554, 1.036, -3.246, 0.065, 0.146, '#d7cdb5', 0.074)
  for (const s of [-1, 0, 1])
    box(-2.554, 1.167, -3.246 + 0.025 * s, 0.014, 0.243, 0.015, s === 0 ? ink : oak, 0.13 * s, 0.133 * s)
  box(-2.55, 1.012, -2.896, 0.059, 0.069, 0.272, '#aa4a34')
  cylinder(-2.55, 1.012, -2.645, 0.014, 0.234, steel, 0.014, 'z')
  // Vise, gooseneck lamp and red lab chair.
  box(-0.63, 0.88, 1.51, 0.44, 0.23, 0.17, '#ad5938')
  cylinder(-0.63, 0.88, 1.65, 0.066, 0.19, steel, 0.066, 'z')
  box(-0.63, 0.87, 1.76, 0.025, 0.42, 0.028, white, 0.49)
  wire(
    [
      [-2.81, 0.99, 1.19],
      [-2.94, 1.58, 1.2],
      [-2.71, 1.77, 1.18],
      [-2.28, 1.65, 1.18],
    ],
    0.026,
    steel,
  )
  box(-2.28, 1.55, 1.18, 0.54, 0.145, 0.29, '#656960', -0.27)
  light(-2.29, 1.462, 1.18, 0.36, 0.02, 0.22, '#fff6bb')
  const chair = [-1.42, -0.19]
  cylinder(chair[0], 0.08, chair[1], 0.32, 0.08, ink, 0.2)
  cylinder(chair[0], 0.34, chair[1], 0.047, 0.54, steel)
  cylinder(chair[0], 0.63, chair[1], 0.34, 0.12, '#713c37')
  box(-1.1, 0.84, -0.19, 0.049, 0.65, 0.065, ink, -0.14)
  box(-1.075, 1.08, -0.19, 0.11, 0.39, 0.61, '#793e3b', -0.14)
  // Corkboard, strings and pushpins, with the calendar above the sink.
  box(-1.49, 1.91, -5.54, 1.96, 1.24, 0.088, '#e1c4a4')
  decal(-1.49, 1.91, -5.49, 1.82, 1.09, 0, noticeboard())
  cylinder(-0.066, 2.38, -5.54, 0.284, 0.109, steel, 0.284, 'z')
  decal(-0.066, 2.38, -5.48, 0.5, 0.5, 0, clockFace())
  box(-0.066, 1.68, -5.55, 0.47, 0.68, 0.069, ink)
  decal(-0.066, 1.68, -5.51, 0.44, 0.65, 0, calendar())
  // The two pinned drawings beside the garage pegboard.
  poster(shop, -3.195, 2.811, -4.58, 0.223, 0.204, side, 'doodle', -0.07)
  poster(shop, -2.803, 1.934, -5.592, 0.312, 0.423, 0, 'sunrise', 0.04)
  // Tool board and the closed green slats on the left wall.
  box(-3.092, 1.9, -4.15, 0.095, 1.59, 1.8, '#beae85')
  decal(
    -3.04,
    1.9,
    -4.15,
    1.79,
    1.57,
    side,
    texture(600, 524, (c) => {
      c.fillStyle = '#695b45'
      for (let i = 13; i < 600; i += 24)
        for (let j = 12; j < 524; j += 24) {
          c.beginPath()
          c.arc(i, j, 3, 0, Math.PI * 2)
          c.fill()
        }
    }),
  )
  for (let i = 0; i < 8; i++) {
    const z = -4.8 + (i % 4) * 0.397,
      y = 1.57 + Math.floor(i / 4) * 0.43,
      r = [0.116, 0.13, 0.09, 0.16, 0.09, 0.12, 0.17, 0.092][i]
    cylinder(-2.999, y, z, r, 0.07, i % 3 === 0 ? steel : base, r, 'x')
    cylinder(-2.957, y, z, r * 0.3, 0.052, ink, r * 0.3, 'x')
  }
  box(-2.977, 2.53, -4.15, 0.43, 0.045, 1.88, '#947e53')
  for (let i = 0; i < 4; i++) {
    const z = -4.37 + i * 0.265
    const color = ['#a53250', '#bf8840', '#446789', '#60734f'][i]
    cylinder(-2.96, 2.66, z, 0.105, 0.2, color)
    for (const y of [2.57, 2.77]) cylinder(-2.96, y, z, 0.115, 0.023, ink)
    if (i < 2)
      wire(
        [
          [-2.95, 2.68, z],
          [-2.72, 2.58, z],
          [-2.78, 2.17, z - 0.13],
          [-2.98, 2.06, z + 0.05],
        ],
        0.019,
        color,
      )
  }
  cylinder(-2.99, 2.78, -4.88, 0.098, 0.44, '#c04337')
  cylinder(-2.99, 3.012, -4.88, 0.04, 0.05, steel)
  box(-3.117, 1.91, -2.28, 0.136, 1.9, 1.77, ink)
  for (let i = 0; i < 18; i++) box(-3.037, 1.062 + i * 0.099, -2.28, 0.058, 0.103, 1.72, '#696b50', 0.34)
  box(-2.98, 2.84, -2.28, 0.16, 0.101, 1.91, putty)
  for (const [z, w, h, rows, cols] of [
    [-2.36, 0.91, 0.412, 3, 5],
    [-3.14, 0.55, 0.363, 3, 1],
  ]) {
    box(-2.914, 0.966 + h / 2, z, 0.33, h, w, ink)
    for (let i = 0; i < cols; i++)
      for (let j = 0; j < rows; j++) {
        const Z = z + w * ((i + 0.5) / cols - 0.5),
          y = 0.966 + (h * (j + 0.5)) / rows
        box(-2.741, y, Z, 0.031, h / rows - 0.01, w / cols - 0.01, cols === 1 ? '#656676' : '#989680')
        box(-2.716, y, Z, 0.038, 0.023, 0.079, putty)
      }
  }
  // Keep the teal lenses beside the two analog meters.
  const dial = printTexture('meter', 192, 192)
  for (const [x, z, w, h, d, paint] of [
    [-2.68, -5.085, 0.64, 0.41, 0.62, '#b1a46e'],
    [-1.99, -5.15, 0.61, 0.279, 0.53, '#609382'],
  ] as const) {
    box(x, 0.966 + h / 2, z, w, h, d, paint)
    const front = z + d / 2, cy = 0.966 + h * 0.57
    cylinder(x - 0.115, cy, front, 0.091, 0.072, ink, 0.091, 'z')
    shop.textured(new CircleGeometry(0.086, 32).translate(x - 0.115, cy, front + 0.037), dial)
    cylinder(x + 0.117, cy, front, 0.054, 0.065, ink, 0.054, 'z')
    cylinder(x + 0.117, cy, front + 0.036, 0.036, 0.024, '#67d3bc', 0.036, 'z')
    for (let j = 0; j < 5; j++)
      box(x + w / 2, cy + (j - 2) * 0.03, z, 0.008, 0.012, d * 0.56, ink, 0, 0, false)
    for (let i = 0; i < 5; i++) box(x + (i - 2) * 0.048, 1.018, z + d / 2 + 0.008, 0.017, 0.041, 0.018, ink)
  }
  // Reagent bottles and conical flasks.
  for (const [x, z, h, color] of [
    [-2.57, -3.69, 0.32, '#f1bc32'],
    [-2.86, -3.82, 0.42, '#57d5a5'],
    [-2.57, -4.09, 0.47, '#d95d69'],
    [-2.79, -4.22, 0.28, '#6be7e2'],
    [-2.6, -4.49, 0.38, '#efaa32'],
    [-1.74, -4.9, 0.26, '#a4dc57'],
  ] as const) {
    const r = h * 0.268
    cylinder(x, 0.963 + h * 0.24, z, r, h * 0.48, color, r * 0.58)
    cylinder(x, 0.963 + h * 0.59, z, r * 0.59, h * 0.22, '#c2e6eb', r * 0.284)
    cylinder(x, 0.963 + h * 0.84, z, r * 0.28, h * 0.28, '#accfd6')
    cylinder(x, 0.963 + h, z, r * 0.37, 0.017, white)
    for (let j = 1; j <= 4; j++) {
      const radius = r * (1.01 - j * 0.084)
      const arc = j % 2 ? 0.11 : 0.22
      wire([-arc, 0, arc].map(a => [
        x + (radius + 0.002) * Math.cos(a + 0.4), 0.963 + h * j * 0.096,
        z + (radius + 0.002) * Math.sin(a + 0.4),
      ]), 0.0026, '#fffbdc', 3, 4)
    }
    oval(x + r * 0.61, 0.963 + h * 0.26, z + r * 0.475, 0.009, h * 0.068, 0.009, '#ffffe9')
  }
  for (const z of [-3.9, -4.22]) cylinder(-2.93, 1.31, z, 0.014, 0.7, ink)
  box(-2.94, 1.664, -4.06, 0.27, 0.024, 0.4, steel)
  oval(-2.93, 1.81, -4.06, 0.154, 0.156, 0.154, '#d5a1dd')
  oval(-2.85, 1.878, -3.945, 0.019, 0.029, 0.018, '#fff4f0')
  cylinder(-2.93, 2.016, -4.06, 0.043, 0.19, '#c5e1e7')
  wire(
    [
      [-2.93, 2.09, -4.06],
      [-2.93, 2.32, -4.29],
      [-2.85, 2.256, -4.58],
      [-2.76, 1.38, -4.86],
    ],
    0.014,
    '#c0d5df',
  )
  benchDetails(shop)
  // Bench vise and small disassembled experiment on the projecting return.
  box(-2.13, 1.05, 1.15, 0.3, 0.18, 0.38, base)
  cylinder(-2.12, 1.24, 1.16, 0.135, 0.44, steel, 0.14, 'x')
  cylinder(-1.893, 1.24, 1.16, 0.09, 0.036, ink, 0.09, 'x')
  for (let i = 0; i < 2; i++)
    wire(
      [
        [-2.19, 1.25, 1.18],
        [-2.24 + 0.12 * i, 1.48, 1.48],
        [-2.41 + 0.24 * i, 0.94, 1.61],
        [-2.24 + 0.19 * i, 0.45, 1.71],
        [-2.32, 0.1, 1.46],
      ],
      0.02,
      i ? '#963132' : '#354c65',
    )
  for (const [z, y] of [
    [-0.5, 1.35],
    [-0.83, 1.23],
  ]) {
    cylinder(-2.97, y, z, 0.11, (y - 0.963) * 2, '#9babb0')
    oval(-2.97, 2 * y - 0.963, z, 0.109, 0.081, 0.109, '#a3b8bd')
    cylinder(-2.97, 2 * y - 0.886, z, 0.04, 0.12, ink)
  }
}

export function utility(shop: Workshop) {
  const { box, cylinder, oval, wire, decal, light } = shop
  // Back wall, left to right from the driveway.
  for (const x of [-0.47, 0.38]) for (const z of [-5.47, -4.88]) box(x, 0.31, z, 0.056, 0.62, 0.065, steel)
  laundryDetails(shop)
  box(-0.04, 1.104, -5.518, 1.025, 0.254, 0.067, putty)
  wire(
    [
      [-0.05, 1.13, -5.455],
      [-0.05, 1.27, -5.34],
      [-0.05, 1.245, -5.099],
      [-0.05, 1.165, -5.099],
    ],
    0.033,
    '#afccc2',
  )
  for (const x of [-0.28, 0.18]) cylinder(x, 1.129, -5.42, 0.051, 0.119, steel, 0.059, 'z')
  for (const x of [0.994, 1.974]) {
    box(x, 0.526, -5.127, 0.954, 1.022, 0.88, x < 1 ? '#e4e0c3' : '#b8c5b4')
    box(x, 1.111, -5.447, 0.954, 0.202, 0.176, '#c7c7b5', 0, -0.17)
    cylinder(x - 0.263, 1.12, -5.323, 0.065, 0.09, steel, 0.065, 'z')
    for (let j = 0; j < 3; j++) box(x + 0.035 + j * 0.1, 1.11, -5.34, 0.055, 0.049, 0.04, '#f2e7ca')
    if (x < 1) box(x, 1.043, -5.027, 0.738, 0.025, 0.53, '#f5f0d9')
    else {
      box(x, 0.564, -4.674, 0.789, 0.782, 0.051, '#cdd5c4')
      box(x + 0.302, 0.648, -4.641, 0.048, 0.22, 0.036, steel)
      box(x + 0.15, 1.128, -5, 0.34, 0.18, 0.212, '#d794a1')
      oval(x + 0.15, 1.224, -5, 0.092, 0.063, 0.034, white)
    }
  }
  const z = houseDoor.z
  for (const s of [-1, 1]) box(3.117, 1.185, z + s * 0.618, 0.153, 2.37, 0.114, oak)
  box(3.115, 2.302, z, 0.157, 0.117, 1.18, oak)
  box(3.069, 1.76, -4.63, 0.204, 0.175, 0.174, steel)
  wire(
    [
      [3.08, 1.76, -4.63],
      [2.935, 1.78, -4.63],
      [2.9, 2.13, -4.63],
    ],
    0.027,
    steel,
  )
  cylinder(2.9, 2.11, -4.63, 0.211, 0.242, '#e49c34', 0.143)
  light(2.9, 1.982, -4.63, 0.176, 0.022, 0.19, '#ffe383')
  // Slotted steel uprights and four shelves along the kitchen wall.
  rackDetails(shop)
  for (const x of [2.406, 3.086])
    for (const Z of [-2.734, -0.448]) {
      box(x, 1.14, Z, 0.069, 2.28, 0.072, '#948f79')
      for (let i = 0; i < 13; i++) box(x - 0.036, 0.18 + i * 0.16, Z, 0.008, 0.072, 0.022, ink, 0, 0, false)
    }
  for (const y of [0.123, 0.788, 1.446, 2.104]) box(2.747, y, -1.59, 0.763, 0.075, 2.345, '#b5ae93')
  box(2.77, 0.362, -2.134, 0.477, 0.393, 0.739, '#43584b')
  box(2.77, 0.57, -2.134, 0.493, 0.066, 0.779, '#64776b')
  box(2.77, 0.36, -1, 0.49, 0.4, 0.632, '#997853')
  box(2.73, 2.346, -1.24, 0.523, 0.384, 0.82, '#536268')
  box(2.73, 2.56, -1.24, 0.552, 0.06, 0.866, '#798380')
  oval(2.78, 2.65, -1.23, 0.177, 0.155, 0.184, '#819061')
  cylinder(2.71, 2.37, -2.366, 0.155, 0.457, '#a09b64')
  cylinder(2.71, 2.61, -2.366, 0.158, 0.035, '#c4c6b7')
  box(2.715, 1.673, -2.238, 0.516, 0.374, 0.636, '#af956a')
  decal(
    2.452,
    1.675,
    -2.238,
    0.588,
    0.348,
    -side,
    texture(512, 320, (c) => {
      c.translate(25, 2)
      c.rotate(-0.045)
      c.font = 'bold 92px Chalkboard SE, sans-serif'
      c.fillStyle = '#372f25'
      ;['TIME', 'TRAVEL', 'STUFF'].forEach((word, i) => c.fillText(word, 16, 98 + 99 * i, 418))
    }),
  )
  for (let i = 0; i < 6; i++)
    box(2.68, 1.889, -2.48 + 0.071 * i, 0.141, 0.233, 0.047, '#57807a', 0, 0.52 * Math.sin(i * 3))
  wire(
    [
      [2.694, 1.9, -2.14],
      [2.49, 1.919, -1.925],
      [2.427, 1.644, -1.849],
      [2.426, 1.561, -1.72],
    ],
    0.043,
    '#df9f9e',
  )
  oval(2.42, 1.55, -1.72, 0.071, 0.071, 0.071, '#e994c4')
  oval(2.36, 1.55, -1.72, 0.016, 0.034, 0.032, ink)
  box(2.729, 1.697, -1.091, 0.42, 0.424, 0.742, '#656563')
  box(2.73, 1.987, -1.091, 0.06, 0.062, 0.36, ink)
  for (const Z of [-1.25, -0.927]) box(2.73, 1.934, Z, 0.05, 0.131, 0.045, ink)
  for (const Z of [-1.23, -1.104]) cylinder(2.478, 1.798, Z, 0.039, 0.1, ink, 0.039, 'x')
  box(2.48, 1.654, -1.147, 0.06, 0.05, 0.32, ink, 0, -0.24)
  for (let j = 0; j < 4; j++) cylinder(2.71, 2.226 + 0.09 * j, -2.366, 0.157, 0.01, '#625f36')
  oval(2.735, 1.084, -1.57, 0.231, 0.269, 0.274, '#889443')
  for (const s of [-1, 1]) {
    oval(2.534, 1.168, -1.57 + s * 0.11, 0.047, 0.061, 0.084, '#bf5674')
    oval(2.488, 1.163, -1.57 + s * 0.11, 0.018, 0.036, 0.014, ink)
  }
  box(2.51, 0.991, -1.57, 0.045, 0.055, 0.24, ink)
  cylinder(2.704, 0.987, -0.923, 0.223, 0.318, '#dfcdb2')
  cylinder(2.704, 1.17, -0.923, 0.237, 0.081, '#a33040')
  for (let j = 0; j < 7; j++) {
    const a = (2 * Math.PI * j) / 7
    oval(
      2.704 + 0.207 * Math.cos(a),
      1.11,
      -0.923 + 0.207 * Math.sin(a),
      0.035,
      0.072 + 0.015 * (j % 3),
      0.038,
      '#a33040',
    )
    box(2.482, 0.993, -1.661 + 0.031 * j, 0.012, 0.026, 0.014, '#eee4b3', 0, j % 2 ? 0.28 : -0.28)
  }
  box(2.768, 0.995, -2.28, 0.43, 0.337, 0.606, '#886858')
  cylinder(2.86, 0.19, -2.957, 0.164, 0.38, '#54646c', 0.201)
  wire(
    [
      [2.762, 0.29, -2.96],
      [2.816, 0.525, -2.952],
      [2.971, 0.542, -2.963],
    ],
    0.018,
    ink,
  )
}
