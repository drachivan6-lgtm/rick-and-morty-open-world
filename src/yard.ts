import { patioDetails, sideGarden } from './patio'
import * as T from 'three'
import { gardenShed } from './shed'
import { flower, gardenGround, gardenCorner, spray } from './garden'
import { printTexture } from './gallery'
import { streetLimits } from './block'
import { grill, shed, yard } from './house-plan'
import { texture, type Workshop } from './workshop'

export function backyard(shop: Workshop, random: () => number) {
  const { box, oval, cylinder, wire, decal } = shop
  const steps = gardenGround(shop, random)
  gardenCorner(shop)
  gardenShed(shop)
  const wood = '#824935',
    roof = '#744233',
    plaster = '#ffedcd'
  for (const [x, y, z, w, h, d, kind] of yard) {
    if (kind === 'post') box(x, y, z, w, h, d, wood)
  }
  terrace(shop)
  patioDetails(shop)
  // West shortcut and the low front boundary hedge.
  for (const x of [-5.09, 27.09]) {
    box(x, 0.655, -0.768, 0.179, 1.31, 9.562, '#a96250')
    box(x, 1.34, -0.768, 0.215, 0.07, 9.562, plaster)
  }
  sideGarden(shop)
  for (let i = -10; i < 20; i++) box(-4.095, 0.002, -10.549 + i * 0.773, 1.11, 0.025, 0.739, '#c6bca2')
  box(13.246, 0.002, -17.168, 7.372, 0.036, 3.319, '#b5bbc2')
  const shade = texture(768, 352, (c) => {
    c.scale(768 / 7.372, 352 / 3.319)
    c.translate(-9.56, 18.8275)
    for (const [x, , z, w, , d, kind] of yard) {
      if (!['post', 'grill', 'patio pot'].includes(kind)) continue
      c.save()
      c.translate(x, z)
      c.scale(w * 0.67 + 0.15, d * 0.67 + 0.15)
      const g = c.createRadialGradient(0, 0, 0, 0, 0, 1)
      g.addColorStop(0, '#32213499')
      g.addColorStop(1, '#291e3400')
      c.fillStyle = g
      c.fillRect(-1, -1, 2, 2)
      c.restore()
    }
  })
  decal(13.246, 0.024, -17.168, 7.372, 3.319, 0, shade, true)
  for (let i = 0; i < 5; i++)
    box(10.79 + i * 1.231, 0.021, -17.168, 0.012, 0.003, 3.316, '#8e9295', 0, 0, false)
  box(13.246, 2.776, -17.242, 7.358, 0.18, 3.28, roof, 0, -0.106)
  box(13.246, 2.54, -18.44, 7.28, 0.177, 0.155, wood)
  for (let i = 0; i < 8; i++) box(9.956 + i * 0.94, 2.632, -17.23, 0.106, 0.145, 3.26, wood, 0, -0.106)
  for (const x of [10.472, 15.912]) {
    cylinder(x, 1.837, -18.171, 0.109, 0.209, '#b97946', 0.196)
    for (let j = 0; j < 7; j++) {
      const a = j * 2.52
      wire(
        [
          [x, 2.524, -18.171],
          [x + 0.174 * Math.cos(a), 1.914, -18.171 + 0.174 * Math.sin(a)],
        ],
        0.006,
        wood,
      )
      oval(
        x + 0.164 * Math.cos(a),
        1.892 + random() * 0.128,
        -18.171 + 0.164 * Math.sin(a),
        0.115,
        0.139,
        0.11,
        j % 2 ? '#5c9542' : '#80be55',
      )
    }
  }
  // Pair of unmarked, uneven mounds beside the shed.
  const [sx, , sz, sw, , sd] = shed
  const front = sz + sd / 2
  const graveZ = sz + 0.38
  const graves = [sx + sw / 2 + 1.62, sx + sw / 2 + 3.61]
  const soil = printTexture('earth', 512, 512)
  for (const x of graves) {
    const mound = new T.SphereGeometry(1, 38, 12, 0, Math.PI * 2, 0, Math.PI / 2)
    const { position, uv } = mound.attributes
    for (let i = 0; i < position.count; i++) {
      const u = position.getX(i), v = position.getZ(i)
      const r = 1 + 0.067 * Math.cos(9 * u + x) * Math.sin(13 * v)
      uv.setXY(i, 0.5 + 0.5 * u, 0.5 + 0.5 * v)
      position.setXYZ(i, x + u * r * 0.691, 0.264 * position.getY(i) * r - 0.02, graveZ + v * r * 1.344)
    }
    mound.computeVertexNormals()
    shop.textured(mound, soil).castShadow = true
    for (let j = 0; j < 52; j++) {
      const a = j * 2.4, r = Math.sqrt(random())
      const u = x + 0.704 * r * Math.cos(a), v = graveZ + r * 1.359 * Math.sin(a)
      const h = 0.264 * Math.sqrt(1 - r * r) - 0.019
      shop.part(new T.DodecahedronGeometry(1), j % 3 ? '#aa663d' : '#dfa165',
        new T.Matrix4().makeScale(0.044 + 0.053 * random(), 0.045, 0.063).setPosition(u, h, v))
      if (r > 0.76) for (const s of [-1, 1])
        box(u + 0.024 * s, h + 0.055, v, 0.027, 0.12, 0.03, j % 2 ? '#749430' : '#abbc3c', s * -0.56, 0, false)
    }
  }
  const grassStart = streetLimits.rear + 0.11
  const grassDepth = -6.6 - grassStart
  for (let i = 0; i < Math.round(18.8 * grassDepth); i++) {
    const x = -4.89 + 31.61 * random(),
      z = grassStart + grassDepth * random()
    if (z > -15.62 && (x > 3 || x < -3.4)) continue
    if ((x > 9.5 && x < 17 && z > -19.02) || (x < -3.4 && z > -18.7)) continue
    if (steps.some(p => Math.hypot(x - p.x, z - p.z) < 0.55)) continue
    if (Math.abs(x - sx) < sw / 2 + 0.15 && z < front + 0.15) continue
    if (Math.abs(z - graveZ) < 1.4 && graves.some((u) => Math.abs(x - u) < 0.76)) continue
    for (let j = 0; j < 3; j++)
      box(
        x + j * 0.045,
        0.015,
        z,
        0.024,
        0.077 + 0.05 * random(),
        0.021,
        j % 2 ? '#629944' : '#a3d753',
        (1 - j) * 0.49,
        0,
        false,
      )
  }
  // Coil the hose on the house beside the slider.
  const path = []
  for (let i = 0; i <= 87; i++) {
    const a = i * 0.31
    path.push([16.463 + 0.212 * Math.cos(a), 0.865 + 0.291 * Math.sin(a), -15.67 - i * 0.0013])
  }
  wire([...path, [16.62, 0.221, -15.783], [16.299, 0.051, -15.929], [15.94, 0.05, -16.072]], 0.024, '#236348')
  cylinder(15.861, 0.055, -16.072, 0.037, 0.163, '#c59236', 0.04, 'x')
}

function terrace(shop: Workshop) {
  const { box, cylinder, oval, wire } = shop
  const brick = '#ae4446',
    wood = '#824632',
    iron = '#42414a',
    steel = '#a6abac'
  // Continue the low brick skirt up to each side of the glass.
  for (const [a, b] of [
    [3.32, 11.55],
    [15.17, 26.1],
  ]) {
    box((a + b) / 2, 0.418, -15.615, b - a, 0.836, 0.041, brick, 0, 0, false)
    box((a + b) / 2, 0.829, -15.65, b - a, 0.062, 0.122, '#90393c')
  }
  for (const [x, w] of [
    [5.492, 3.682],
    [21.8, 7.98],
  ]) {
    for (let i = 0; i < 11; i++) {
      const u = x + w * (i / 10 - 0.5) * 0.86
      oval(u, 0.299, -15.903, w * 0.086, 0.351 + 0.145 * Math.sin(i * 2.326), 0.364, '#457b43')
      oval(
        u - 0.06,
        0.479 + 0.108 * Math.sin(i * 2.326),
        -16.004,
        w * 0.066,
        0.212,
        0.234,
        i % 3 ? '#689e46' : '#78ad50',
      )
    }
  }
  // Trellis beside the breakfast window and climbing vines.
  for (let i = 0; i < 6; i++) {
    box(7.857 + 0.277 * i, 1.317, -15.701, 0.044, 2.249, 0.051, '#efe0b3')
    box(8.55, 0.496 + i * 0.344, -15.73, 1.601, 0.048, 0.035, '#efe0b3')
  }
  for (let i = 0; i < 3; i++) {
    const path = []
    for (let j = 0; j < 12 - i * 2; j++) {
      const x = 8.037 + i * 0.475 + 0.146 * Math.sin(j * 0.75 + i)
      path.push([x, 0.104 + j * 0.183, -15.793])
      oval(
        x + (j % 2 ? 0.065 : -0.073),
        0.121 + j * 0.183,
        -15.821,
        0.132,
        0.083,
        0.068,
        j % 2 ? '#568843' : '#689e4d',
      )
    }
    wire(path, 0.019, '#437548')
  }
  for (const [x, n] of [[5.47, 5], [21.8, 10]]) for (let i = 0; i < n; i++) {
    const u = x + (i - (n - 1) / 2) * 0.74
    spray(shop, u, 0.451 + 0.085 * Math.sin(i), -16.253, 0.363, 9)
    for (let j = 0; j < 4; j++) {
      const t = i * 4 + j
      flower(shop, u + 0.172 * (j - 1.5), 0.433 + 0.187 * Math.sin(t * 2.4), -16.523 + 0.048 * Math.sin(t),
        0.103, ['#ff4c3a', '#ffbc19', '#fff39a', '#ff7356', '#e23535'][t % 5])
    }
  }
  // Grill under the awning. Keep the handle and shelves out of the sliding path.
  const [x, , z] = grill
  for (const s of [-1, 1]) {
    const u = x + s * 0.343
    for (const f of [-1, 1]) box(u, 0.462, z + f * 0.213, 0.051, 0.812, 0.054, iron)
    cylinder(u, 0.127, z - 0.232, 0.119, 0.076, iron, 0.119, 'z')
    cylinder(u, 0.127, z - 0.276, 0.051, 0.021, steel, 0.051, 'z')
    box(x + s * 0.527, 0.89, z, 0.213, 0.055, 0.466, steel)
  }
  box(x, 0.241, z, 0.725, 0.047, 0.474, iron)
  box(x, 0.818, z, 0.866, 0.239, 0.535, iron)
  box(x, 0.841, z - 0.281, 0.864, 0.161, 0.061, steel)
  for (let i = -1; i <= 1; i++) cylinder(x + i * 0.213, 0.846, z - 0.332, 0.046, 0.069, iron, 0.047, 'z')
  cylinder(x, 0.951, z, 0.265, 0.844, '#465055', 0.265, 'x')
  wire(
    [
      [x - 0.277, 1.059, z - 0.217],
      [x - 0.263, 1.093, z - 0.324],
      [x + 0.263, 1.093, z - 0.324],
      [x + 0.277, 1.059, z - 0.217],
    ],
    0.023,
    steel,
  )
  cylinder(x, 1.146, z - 0.192, 0.046, 0.019, '#ebe0c9', 0.046, 'z')
  // Potted fern and flowers by the posts.
  for (const [u, v, r] of [
    [10.456, -16.153, 0.296],
    [10.136, -18.095, 0.192],
    [16.399, -18.079, 0.188],
  ]) {
    cylinder(u, r * 0.78, v, r * 0.681, r * 1.46, '#b46745', r)
    cylinder(u, r * 1.47, v, r * 1.061, 0.087, '#da8857')
    cylinder(u, r * 1.64, v, r, 0.014, '#67422e')
    for (let i = 0; i < 10; i++) {
      const a = i * 2.4,
        dx = r * Math.sin(a),
        dz = r * Math.cos(a)
      wire(
        [
          [u, r * 1.55, v],
          [u + dx * 0.7, r * (2.5 + 0.49 * Math.sin(i)), v + dz * 0.7],
          [u + dx * 1.2, r * 2.04, v + dz * 1.2],
        ],
        r * 0.132,
        i % 2 ? '#6ea247' : '#468248',
      )
      if (i % 3 === 0)
        oval(
          u + dx * 0.7,
          r * (2.53 + 0.49 * Math.sin(i)),
          v + dz * 0.7,
          r * 0.23,
          r * 0.23,
          r * 0.23,
          '#ffc156',
        )
    }
  }
}
