import * as T from 'three'
import { painting, printTexture } from './gallery'
import { shingles, spray } from './garden'
import { pottingBench, shed, shedDoors, shedFront, shedWalls } from './house-plan'
import { foliage } from './lounge'
import type { Workshop } from './workshop'

const [x, , z, width, , depth] = shed
const front = shedFront, timber = '#8f5132', iron = '#42313a', pine = '#38786e', ivory = '#fff0cc'

function pot(shop: Workshop, x: number, y: number, z: number, r: number) {
  shop.cylinder(x, y + r * 0.62, z, r * 0.68, r * 1.24, '#c45e35', r)
  shop.cylinder(x, y + r * 1.16, z, r * 1.06, r * 0.26, '#ec8954')
  shop.cylinder(x, y + r * 1.3, z, r * 0.88, 0.007, '#64342d')
}

function workbench(shop: Workshop) {
  const { box, cylinder, wire, decal } = shop
  for (const s of [-1, 1]) {
    box(x + s * 1.445, 1.303, z - 1.301, 0.093, 2.606, 0.101, timber)
    for (const h of [0.087, 2.479]) box(x + s * 1.466, h, z, 0.054, 0.122, 2.75, maple)
    box(x + s * 1.089, 1.148, front - 0.147, 0.117, 2.295, 0.09, timber)
  }
  box(x, 2.306, front - 0.147, 2.295, 0.136, 0.09, maple)
  for (let i = 1; i < 13; i++)
    box(x, 0.193 * i, z - 1.353, 2.903, 0.009, 0.008, '#d6ac7d', 0, 0, false)
  const [, , v, w, , d] = pottingBench
  for (let i = 0; i < 10; i++) box(x, 0.001, z - 1.305 + i * 0.29, 3.06, 0.036, 0.287, i % 2 ? '#ac7245' : '#bd885d', 0, 0, false)
  for (const a of [-1, 1]) for (const b of [-1, 1])
    box(x + a * 1.253, 0.42, v + b * 0.234, 0.082, 0.84, 0.082, timber)
  for (const h of [0.229, 0.861]) box(x, h, v, w, 0.078, d, '#cc8f50')
  for (let j = 0; j < 3; j++) {
    const u = x - 0.856 + j * 0.855
    box(u, 0.431, v, 0.717, 0.321, 0.449, '#825034')
    for (let k = 0; k < 3; k++) box(u, 0.323 + k * 0.104, v + 0.231, 0.738, 0.086, 0.027, '#ddaa70')
    box(u, 0.526, v + 0.246, 0.183, 0.043, 0.014, iron)
  }
  painting(shop, x - 0.705, 1.79, z - 1.321, 0.933, 0.692, 0, 'barn', 'walnut', 0.024)
  box(x + 0.692, 1.668, z - 1.206, 1.124, 0.047, 0.306, timber)
  for (let j = 0; j < 3; j++) {
    const u = x + 0.367 + j * 0.33
    pot(shop, u, 1.692, z - 1.21, 0.117)
    foliage(shop, u, 1.833, z - 1.21, 0.286 + 0.063 * j)
    const key = (['tomatoes', 'berries', 'oranges'] as const)[j]
    box(u, 1.044, v + 0.031, 0.209, 0.286, 0.022, ivory, 0, -0.181)
    box(u, 0.967, v - 0.033, 0.177, 0.136, 0.112, timber)
    decal(u, 1.059, v + 0.045, 0.18, 0.186, 0, printTexture(key)).rotateX(-0.181)
  }
  // Seed tray, plant labels and spare stakes.
  box(x - 0.637, 0.961, v, 0.76, 0.114, 0.429, pine)
  box(x - 0.637, 1.018, v, 0.716, 0.01, 0.395, '#673d30')
  for (let i = 0; i < 8; i++) {
    const u = x - 0.912 + i % 4 * 0.183, a = v - 0.109 + Math.floor(i / 4) * 0.201
    for (const s of [-1, 1]) box(u + 0.034 * s, 1.062 + i % 3 * 0.013, a, 0.057, 0.124, 0.025, '#88b933', -s * 0.66)
  }
  for (const u of [x + 1.07, x + 1.428]) for (const a of [z - 0.586, z + 0.68])
    box(u, 0.782, a, 0.048, 1.555, 0.048, pine)
  for (let j = 0; j < 4; j++) {
    const h = 0.179 + j * 0.45
    box(x + 1.247, h, z + 0.034, 0.434, 0.052, 1.384, maple)
    for (let i = 0; i < 3; i++) {
      const a = z - 0.365 + i * 0.384
      if ((i + j) % 2) {
        for (let k = 0; k < 3; k++) pot(shop, x + 1.26, h + 0.032 + k * 0.068, a, 0.144)
      } else {
        cylinder(x + 1.26, h + 0.172, a, 0.123, 0.292, [pine, '#e3b03c', ivory][i])
        cylinder(x + 1.26, h + 0.33, a, 0.128, 0.033, iron)
      }
    }
  }
  for (const h of [1.32, 1.81]) {
    box(x - 1.385, h, z, 0.21, 0.042, 1.374, timber)
    for (let i = 0; i < 4; i++) pot(shop, x - 1.362, h + 0.024, z + i * 0.311 - 0.48, 0.114)
  }
  wire([[x, 2.595, z], [x, 2.406, z]], 0.012, iron)
  cylinder(x, 2.394, z, 0.17, 0.125, pine, 0.05)
  shop.oval(x, 2.313, z, 0.079, 0.079, 0.079, '#fff3bf')
}

const maple = '#ce884a'
export function gardenShed(shop: Workshop) {
  const { box, cylinder, wire, textured } = shop
  for (const [u, h, v, w, height, d] of shedWalls) box(u, h, v, w, height, d, ivory, 0, 0, false)
  const tiles = shingles(0.94, 0.79)
  for (const [i, door] of shedDoors.entries()) {
    const sign = i ? 1 : -1, u = door[0], side = x + sign * width / 2
    for (let j = 1; j <= 13; j++) {
      box(side, j * 0.19, z, 0.012, 0.009, depth, '#d4a976', 0, 0, false)
      box(x + sign * 1.32, j * 0.19, front, 0.578, 0.009, 0.014, '#d4a976', 0, 0, false)
    }
    for (const a of [-1, 1]) box(side, 1.29, z + a * 1.439, 0.096, 2.58, 0.096, '#f4d396')
    box(x + sign * 0.862, 2.995, z, 2.017, 0.151, depth + 0.39, '#78382b', -sign * 0.501)
    const roof = new T.PlaneGeometry(depth + 0.39, 2.017).rotateX(-Math.PI / 2)
      .rotateY(-sign * Math.PI / 2).translate(0, 0.078, 0).rotateZ(-sign * 0.501)
      .translate(x + sign * 0.862, 2.995, z)
    textured(roof, tiles)
    for (const a of [-1, 1])
      box(x + sign * 0.862, 2.995, z + a * 1.69, 2.035, 0.162, 0.083, timber, -sign * 0.501)
    box(x + sign * 1.088, 1.12, front + 0.024, 0.102, 2.24, 0.107, timber)
    shop.moving(door, () => {
      for (let k = 0; k < 6; k++)
        box(u + (k - 2.5) * 0.171, 1.117, door[2], 0.169, 2.228, 0.08, k % 3 ? '#aa6338' : '#9d532c')
      box(u, 1.116, front + 0.023, 0.122, 1.785, 0.044, '#cd8146', sign * 0.463)
      for (const h of [0.274, 1.952]) {
        box(u, h, front + 0.025, 1.02, 0.138, 0.052, '#c47c45')
        box(u + sign * 0.353, h, front + 0.066, 0.383, 0.092, 0.039, iron)
        for (const offset of [0.221, 0.445]) cylinder(u + offset * sign, h, front + 0.089, 0.016, 0.019, '#b49868', 0.016, 'z')
      }
      for (const a of [-1, 1]) {
        const handle = x + sign * 0.116, v = door[2] + a * 0.044
        wire([[handle, 1.237, v], [handle, 1.201, v + 0.087 * a],
          [handle, 1.027, v + 0.087 * a], [handle, 0.996, v]], 0.021, iron)
      }
    })
  }
  const gable = new T.Shape()
  gable.moveTo(-1.61, 2.573)
  gable.lineTo(1.61, 2.573)
  gable.lineTo(0, 3.46)
  gable.closePath()
  shop.part(new T.ExtrudeGeometry(gable, { depth, bevelEnabled: false }), ivory,
    new T.Matrix4().makeTranslation(x, 0, z - depth / 2))
  box(x, 2.307, front + 0.058, 2.312, 0.136, 0.14, timber)
  box(x, 2.843, front + 0.03, 0.482, 0.409, 0.063, pine)
  for (let j = 0; j < 5; j++) box(x, 2.706 + j * 0.066, front + 0.071, 0.405, 0.042, 0.044, '#9bae72', 0, 0.46)
  const side = x + width / 2
  // The pane is glazed on both sides of the timber wall.
  for (const [u, s] of [[side + 0.023, 1], [side - 0.142, -1]]) {
    box(u, 1.622, z, 0.06, 1.006, 1.124, pine)
    box(u + 0.035 * s, 1.622, z, 0.018, 0.892, 1.022, '#94c8c9')
    box(u + 0.053 * s, 1.622, z, 0.029, 0.903, 0.044, pine)
    for (const h of [1.139, 1.622, 2.131]) box(u + s * 0.061, h, z, 0.083, 0.054, 1.151, pine)
    for (const offset of [0.216, 0.305]) box(u + 0.047 * s, 1.843, z + offset, 0.005, 0.393, 0.038, '#e6f4d8', 0, 0.46, false)
  }
  const lampX = side + 0.193, lampZ = front - 0.441
  wire([[side, 2, lampZ], [lampX, 2.079, lampZ], [lampX, 1.954, lampZ]], 0.019, iron)
  cylinder(lampX, 1.926, lampZ, 0.149, 0.114, iron, 0.05)
  cylinder(lampX, 1.757, lampZ, 0.079, 0.232, '#ffde8a', 0.114)
  cylinder(lampX, 1.625, lampZ, 0.108, 0.046, iron)
  for (let i = 0; i < 3; i++) pot(shop, -0.794, 0.013 + 0.111 * i, -28.316, 0.253)
  pot(shop, -0.76, 0.008, -27.918, 0.153)
  cylinder(-0.81, 0.217, -28.946, 0.197, 0.434, pine)
  cylinder(-0.81, 0.434, -28.946, 0.209, 0.039, '#9ab257')
  wire([[-0.81, 0.451, -28.809], [-0.81, 0.65, -28.933], [-0.81, 0.453, -29.087]], 0.021, pine)
  wire([[-0.81, 0.084, -29.02], [-0.81, 0.126, -29.214], [-0.81, 0.447, -29.42]], 0.047, pine)
  shop.oval(-0.81, 0.463, -29.435, 0.093, 0.06, 0.089, '#adad68')
  spray(shop, -4.133, 0.18, front + 0.266, 0.219, 9)
  workbench(shop)
}
