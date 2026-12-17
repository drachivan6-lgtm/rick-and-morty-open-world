import * as T from 'three'
import { texture, workshop, type Workshop } from './workshop'
import type { Solid } from './layout'
import { summerCollection, mortyCollection, shelfToys } from './bedroom-props'
import { makeBed } from './bedding'
import { summerDetails } from './summer'
import { mortyDetails } from './morty-room'
import { parentsSuite, elephantLamp } from './suite'
import { painting } from './gallery'
import {
  wardrobe,
  hallEnd,
  straw,
  summerDresser,
  desks,
  deskChair,
  deckStart,
  deckWidth,
  deckCenter,
  hallCenter,
  deckEdge,
  railHeight,
  level,
  openings,
  outside,
  partitions,
  shellPink,
  upperCeilings,
  upperFloors,
} from './upstairs-plan'

const ivory = '#fff1d2',
  walnut = '#753e30',
  oak = '#ae7048',
  gold = '#deac51',
  rose = '#a4515a',
  blue = '#538ba8',
  side = Math.PI / 2
function shell(shop: Workshop) {
  const { box } = shop
  for (const [x, y, z, w, h, d, kind] of upperFloors)
    box(x, y, z, w, h, d, kind === 'deck' ? walnut : outside, 0, 0, false)
  for (const [x, y, z, w, h, d] of upperCeilings) box(x, y, z, w, h, d, ivory, 0, 0, false)
  for (const {
    axis,
    negative,
    positive,
    solid: [x, y, z, w, h, d, kind],
  } of partitions) {
    const across = axis === 'x'
    for (const s of [-1, 1]) {
      const paint = s === 1 ? positive : negative
      const strip = (offset: number, cy: number, depth: number, height: number, color: string) =>
        box(
          x + (across ? s * offset : 0),
          cy,
          z + (across ? 0 : s * offset),
          across ? depth : w,
          height,
          across ? d : depth,
          color,
          0,
          0,
          false,
        )
      strip(0.04, y, 0.08, h, paint)
      if (paint === outside) continue
      const trim = paint === shellPink ? blue : paint === straw ? '#b7773f' : ivory
      if (y - h / 2 < level + 0.01 && kind !== 'upper portal wall')
        strip(0.097, level + 0.076, 0.037, 0.152, trim)
      if (y + h / 2 > 5.87) strip(0.102, 5.84, 0.045, 0.112, trim)
    }
  }
  for (const { axis, at, center, width, kind, color } of openings) {
    const cross = axis === 'x',
      window = kind === 'window'
    const bottom = window ? 0.91 : 0,
      top = window ? 2.31 : kind === 'door' ? 2.17 : 2.48
    const frame = (u: number, y: number, w: number, h: number, depth: number, tint: string, offset = 0) =>
      box(
        cross ? at + offset : u,
        level + y,
        cross ? u : at + offset,
        cross ? depth : w,
        h,
        cross ? w : depth,
        tint,
        0,
        0,
        false,
      )
    for (const s of [-1, 1])
      frame(center + (s * width) / 2, (top + bottom) / 2, 0.089, top - bottom, 0.236, color)
    frame(center, top, width + 0.093, 0.107, 0.235, color)
    if (window) {
      frame(center, bottom, width + 0.15, 0.082, 0.326, ivory)
      frame(center, 1.576, width, 0.043, 0.073, ivory)
      frame(center, 1.612, 0.043, 1.42, 0.066, ivory)
    }
    if (kind === 'door') {
      frame(center, 0.023, width, 0.017, 0.19, oak)
      continue
    }
    const offset = cross ? -0.155 : window ? 0.208 : -0.22
    frame(center, 2.526, width + 0.5, 0.039, 0.045, walnut, offset)
    if (cross) continue
    for (const s of [-1, 1])
      for (let i = 0; i < 6; i++) {
        const tint = kind === 'balcony' ? ['#723933', '#9a4e42'] : ['#ecbcc0', '#ffddce']
        const h = window ? 1.84 : 2.428
        if (!window || center === desks.summer[0])
          shop.part(
            new T.TorusGeometry(0.043, 0.008, 6, 16),
            gold,
            new T.Matrix4()
              .makeRotationY(side)
              .setPosition(center + s * (width * 0.5 - 0.151 + i * 0.068), level + 2.526, at + offset),
          )
        frame(
          center + s * (width * 0.5 - 0.151 + i * 0.068),
          2.511 - h / 2,
          0.081,
          h,
          0.041,
          tint[i % 2],
          offset + 0.035 * (i % 2),
        )
      }
  }
  const depth = deckEdge - deckStart
  const plank = depth / 20
  const half = (deckWidth - 0.1) / 2
  for (let i = 0; i < 20; i++)
    box(
      deckCenter,
      level + 0.011,
      deckStart + (i + 0.5) * plank,
      deckWidth,
      0.02,
      plank - 0.004,
      '#a66649',
      0,
      0,
      false,
    )
  for (const y of [level + 0.115, level + railHeight - 0.046]) {
    box(deckCenter, y, deckEdge, deckWidth + 0.02, 0.092, 0.116, walnut)
    for (const s of [-1, 1])
      box(deckCenter + s * half, y, (deckStart + deckEdge) / 2, 0.109, 0.092, depth + 0.08, walnut)
  }
  for (let i = 0; i <= 24; i++)
    box(
      deckCenter + half * (i / 12 - 1),
      level + railHeight / 2,
      deckEdge,
      0.054,
      railHeight - 0.02,
      0.054,
      oak,
    )
  for (const s of [-1, 1])
    for (let i = 0; i < 7; i++)
      box(
        deckCenter + s * half,
        level + railHeight / 2,
        deckStart + 0.076 + (i * depth) / 7,
        0.054,
        railHeight - 0.02,
        0.054,
        oak,
      )
}

// Furniture is authored relative to the upper floor. Keep the same world
// coordinates for ambient shading, portal cameras and collision.
function local(shop: Workshop): Workshop {
  return {
    ...shop,
    box: (x, y, z, ...args) => shop.box(x, y + level, z, ...args),
    cylinder: (x, y, z, ...args) => shop.cylinder(x, y + level, z, ...args),
    oval: (x, y, z, ...args) => shop.oval(x, y + level, z, ...args),
    wire: (path, ...args) =>
      shop.wire(
        path.map(([x, y, z]) => [x, y + level, z]),
        ...args,
      ),
    decal: (x, y, z, ...args) => shop.decal(x, y + level, z, ...args),
    textured: (g, ...args) => shop.textured(g.translate(0, level, 0), ...args),
    part: (g, c, m, oriented) => shop.part(g, c, new T.Matrix4().makeTranslation(0, level, 0).multiply(m), oriented),
  }
}
function cloth(shop: Workshop, x: number, z: number, w: number, d: number, color: string) {
  shop.box(x, 0.008, z, w, 0.016, d, color, 0, 0, false)
}
function desk(shop: Workshop, footprint: Solid, paint: string) {
  const { box, cylinder, wire } = shop
  const [x, , z, width, , depth] = footprint
  const facing = footprint === desks.summer ? 1 : -1
  const part = (u: number, y: number, v: number, w: number, h: number, d: number, c: string) =>
    box(x + u, y, z + facing * v, w, h, d, c)
  part(0, 0.775, 0, width, 0.075, depth, paint)
  for (const i of [-1, 1])
    for (const j of [-1, 1]) part((width / 2 - 0.07) * i, 0.389, 0.24 * j, 0.061, 0.758, 0.063, paint)
  part(0, 0.655, 0, width - 0.085, 0.149, depth - 0.084, paint)
  for (const s of [-1, 1]) part(0.309 * s, 0.655, depth / 2 - 0.02, 0.055, 0.036, 0.058, gold)
  part(-0.486, 0.332, 0, 0.389, 0.609, 0.55, paint)
  for (let i = 0; i < 3; i++) {
    part(-0.486, 0.141 + i * 0.188, 0.281, 0.34, 0.165, 0.029, facing === 1 ? '#bd734d' : '#c94d44')
    part(-0.486, 0.144 + i * 0.188, 0.309, 0.052, 0.032, 0.031, walnut)
  }
  part(0, 0.827, 0, 0.346, 0.023, 0.24, ivory)
  const a = x - 0.55,
    b = z - facing * 0.089
  cylinder(a, 0.905, b, 0.058, 0.18, blue)
  for (let i = 0; i < 5; i++)
    box(a - 0.046 + 0.022 * i, 1, b, 0.011, 0.158 + i * 0.011, 0.012, i % 2 ? rose : gold, -0.124 + i * 0.067)
  const [seatX, , seatZ] = deskChair(footprint)
  const back = seatZ + facing * 0.188
  box(seatX, 0.469, seatZ, 0.454, 0.069, 0.422, paint)
  wire(
    [
      [seatX - 0.185, 0.73, back],
      [seatX - 0.185, 0.964, back],
      [seatX, 1.083, back],
      [seatX + 0.185, 0.964, back],
      [seatX + 0.185, 0.73, back],
    ],
    0.022,
    paint,
  )
  box(seatX, 0.781, back, 0.382, 0.046, 0.045, paint)
  for (const s of [-1, 1]) {
    box(seatX + 0.185 * s, 0.48, back, 0.036, 0.959, 0.041, paint)
    box(seatX + 0.185 * s, 0.232, seatZ - facing * 0.161, 0.036, 0.464, 0.036, paint)
  }
  for (let i = 0; i < 3; i++)
    box(seatX + (i - 1) * 0.088, 0.762, back, 0.019, i === 1 ? 0.59 : 0.548, 0.021, paint)
}
function dresser(
  { box, oval }: Workshop,
  x: number,
  z: number,
  w: number,
  h: number,
  paint: string,
  face: string,
  east = false,
) {
  const panel = (y: number, v: number, width: number, height: number, depth: number, color: string) =>
    box(east ? x - v : x, y, east ? z : z + v, east ? depth : width, height, east ? width : depth, color)
  panel(h / 2, 0, w, h, 0.51, paint)
  const rows = east ? 5 : 4
  panel(0.061, 0, w - 0.086, 0.122, 0.489, paint)
  for (let i = 0; i < rows; i++) {
    const y = ((i + 0.55) * (h - 0.06)) / rows
    panel(y, 0.267, w - 0.061, h / rows - 0.045, 0.034, face)
    if (i === rows - 1) {
      for (const sign of [-1, 1])
        box(
          east ? x - 0.285 : x + sign * w * 0.164,
          y,
          east ? z + sign * w * 0.164 : z + 0.285,
          east ? 0.016 : 0.014,
          h / rows - 0.042,
          east ? 0.014 : 0.016,
          paint,
          0,
          0,
          false,
        )
      oval(east ? x - 0.308 : x, y, east ? z : z + 0.307, 0.036, 0.034, 0.034, east ? '#55787c' : '#64ac5e')
    }
    for (const s of [-1, 1]) {
      const offset = s * w * (i === rows - 1 ? 0.313 : 0.264)
      oval(x + (east ? -0.304 : offset), y, z + (east ? offset : 0.304), 0.029, 0.03, 0.032, gold)
    }
  }
  panel(h, 0, w + 0.053, 0.061, 0.57, face)
}
function ceiling(shop: Workshop, x: number, z: number) {
  shop.cylinder(x, 2.634, z, 0.21, 0.115, walnut)
  shop.oval(x, 2.554, z, 0.179, 0.086, 0.179, '#fffad3')
}
function crossHall(shop: Workshop) {
  const { box, decal } = shop
  const top = -10.4,
    bottom = hallEnd - 0.08
  const depth = bottom - top
  const floor = texture(1536, 384, (c) => {
    c.fillStyle = '#956341'
    c.fillRect(0, 0, 1536, 384)
    for (let i = 0; i < 32; i++)
      for (let j = -1; j < 3; j++) {
        const v = 280 * j + ((i * 117) % 280)
        c.fillStyle = ['#dcb279', '#e4bc85', '#deb17b', '#eec792'][(i * 3 + j + 4) % 4]
        c.fillRect(i * 48 + 0.8, v, 46.6, 278.6)
        c.fillStyle = '#9c5d3426'
        c.fillRect(i * 48 + 7, v + 43, 1.5, 148)
      }
    // Paint the runner into the boards. Two transparent decals otherwise
    // change order as the camera moves between the doors.
    c.translate(76, 74)
    c.scale(1, 0.615)
    c.fillStyle = '#a04639'
    c.fillRect(0, 0, 1384, 384)
    for (const [inset, thick, tint] of [
      [5, 10, '#752f2b'],
      [28, 5, '#eaa468'],
      [38, 2, '#ffca91'],
      [58, 3, '#893a2f'],
    ] as const) {
      c.strokeStyle = tint
      c.lineWidth = thick
      c.strokeRect(inset, inset, 1384 - 2 * inset, 384 - 2 * inset)
    }
    for (let i = 0; i < 9; i++) {
      c.save()
      c.translate(116 + 144 * i, 192)
      c.scale(0.81, 1.31)
      c.rotate(Math.PI / 4)
      c.strokeStyle = '#bd6247'
      c.lineWidth = 5
      c.strokeRect(-50, -50, 100, 100)
      c.fillStyle = '#893a32'
      c.fillRect(-18, -18, 36, 36)
      c.restore()
    }
  })
  decal(deckCenter, 0.012, top + depth / 2, deckWidth, depth, 0, floor, true)
  for (const [x, z, sign] of [
    [19.39, -10.4, 1],
    [21.03, hallEnd - 0.08, -1],
    [22.408, -10.4, 1],
    [21.015, -10.56, -1],
  ]) {
    box(x, 1.165, z + 0.017 * sign, 0.122, 0.179, 0.023, ivory)
    box(x, 1.164, z + 0.034 * sign, 0.05, 0.083, 0.024, '#bb966a', 0, 0.19)
  }
  for (const x of [20.45, 24.13]) ceiling(shop, x, hallCenter)
  painting(shop, 25.905, 1.575, hallCenter, 1.19, 0.816, -side, 'canoe', 'walnut', 0.05)
  painting(shop, 18.22, 1.566, -10.365, 0.92, 0.674, 0, 'boat', 'pine', 0.061)
  painting(shop, 21.69, 1.477, -10.365, 0.922, 0.652, 0, 'foal')
  painting(shop, 24.852, 1.58, -10.365, 1.025, 0.721, 0, 'bridge', 'walnut')
  for (const [i, subject] of (['poppies', 'swallowtail', 'wren'] as const).entries())
    painting(
      shop,
      22.13 + i * 0.615,
      i === 1 ? 1.44 : 1.61,
      hallEnd - 0.117,
      0.441,
      0.563,
      Math.PI,
      subject,
      'sage',
      0.022,
    )
  painting(shop, 24.94, 1.538, hallEnd - 0.117, 1.103, 0.785, Math.PI, 'ducks', 'walnut', 0.067)
}
function tuftedCarpet(shop: Workshop, x: number, z: number, w: number, d: number, ink: string) {
  const fibers = texture(768, 768, (c) => {
    c.strokeStyle = ink
    c.lineWidth = 1.6
    c.lineCap = 'round'
    for (let i = 0; i < 182; i++) {
      const u = (i * 677 + Math.sin(i) * 75) % 768,
        v = (i * 431 + i * i * 41) % 768
      c.globalAlpha = 0.31 + 0.29 * (i % 3)
      c.beginPath()
      c.moveTo(u, v)
      c.lineTo(u + 3, v + 2)
      if (i % 2) c.lineTo(u + 6, v - 1)
      c.stroke()
    }
  })
  shop.decal(x, 0.019, z, w, d, 0, fibers, true)
}
function morty(shop: Workshop) {
  const { box, oval, decal } = shop
  cloth(shop, 23.82, -13, 4.24, 4.88, '#899539')
  // Short, broken tufts on the two carpets, like the drawn floor texture.
  tuftedCarpet(shop, 23.82, -13, 4.24, 4.88, '#454725')
  mortyCollection(shop)
  shelfToys(shop)
  ceiling(shop, 23.82, -13)
  mortyDetails(shop)
  makeBed(shop, 'morty')
  elephantLamp(shop)
  desk(shop, desks.morty, '#b34738')
  dresser(shop, 25.62, -14.69, 1.17, 1.55, '#99624a', '#c4875f', true)
  box(21.748, 1.031, -11.28, 0.068, 2.063, 1.168, walnut)
  for (const s of [-1, 1]) box(21.954, 1.036, -11.28 + 0.565 * s, 0.466, 2.067, 0.071, walnut)
  const bindings = ['#b43d48', '#a1b667', '#f5ae51', '#49779b', '#ac637a', '#e3dac6']
  for (let j = 0; j < 6; j++) {
    const h = 0.106 + j * 0.392
    box(21.976, h, -11.28, 0.452, 0.058, 1.144, oak)
    if (j === 5 || j === 2) continue
    for (let k = 0; k < (j === 0 ? 4 : 8); k++) {
      const a = 0.209 + 0.09 * Math.sin(j + 2 * k) ** 2
      const z = -10.826 - k * 0.097
      box(22.055, h + 0.033 + a / 2, z, 0.217, a, 0.081, bindings[(k + 3 * j) % 6])
      box(22.165, h + 0.084, z, 0.01, 0.017, 0.067, ivory, 0, 0, false)
      box(22.165, h + a - 0.026, z, 0.01, 0.044, 0.041, ivory, 0, 0, false)
    }
  }
  // Basketball, books and the alien on the headboard shelf.
  oval(22.061, 0.272, -11.578, 0.134, 0.134, 0.134, '#d27a39')
  for (const tilt of [0.27, 1.84])
    shop.wire(
      Array.from({ length: 25 }, (_, i) => {
        const a = (i * Math.PI) / 12
        return [
          22.061 + 0.134 * Math.cos(a),
          0.272 + 0.134 * Math.sin(a) * Math.sin(tilt),
          -11.578 + 0.134 * Math.sin(a) * Math.cos(tilt),
        ]
      }),
      0.004,
      walnut,
    )
  box(23.24, 1.79, -15.25, 1.28, 0.067, 0.359, walnut)
  for (const x of [22.78, 23.7]) box(x, 1.624, -15.382, 0.058, 0.287, 0.092, walnut)
  for (let i = 0; i < 3; i++) box(23.079, 1.852 + i * 0.055, -15.236, 0.195, 0.054, 0.204, bindings[i])
  oval(22.829, 1.962, -15.28, 0.119, 0.143, 0.12, '#68be88')
  for (const s of [-1, 1]) oval(22.829 + s * 0.055, 1.996, -15.176, 0.022, 0.032, 0.023, '#352537')
  for (const s of [-1, 1])
    for (let i = 0; i < 4; i++)
      box(
        25.79 - 0.028 * (i % 2),
        1.649,
        -13 + s * (0.532 + 0.064 * i),
        0.051,
        1.644,
        0.089,
        i % 2 ? blue : '#709eca',
      )
  // Pennant by the window.
  decal(
    24.6,
    1.973,
    -15.433,
    0.791,
    0.565,
    0,
    texture(480, 320, (c) => {
      const felt = new Path2D('M8 309L427 15L469 209Z')
      c.fillStyle = '#104e40'
      c.fill(felt)
      c.strokeStyle = '#462b23'
      c.lineWidth = 12
      c.stroke(felt)
      c.strokeStyle = '#fabc52'
      c.lineWidth = 6
      c.stroke(felt)
      c.lineWidth = 14
      c.stroke(new Path2D('M403 34L442 214'))
      for (const [x, y] of [[414, 46], [444, 191]]) {
        c.fillStyle = ivory
        c.beginPath()
        c.arc(x, y, 7, 0, Math.PI * 2)
        c.fill()
      }
      c.fillStyle = ivory
      c.font = 'bold 70px serif'
      c.translate(167, 258)
      c.rotate(-0.41)
      c.fillText('SCIENCE', 0, 0, 256)
    }),
  )
  // Recessed rim and alternating double and triple rings.
  shop.cylinder(22.791, 1.619, -10.58, 0.226, 0.036, walnut, 0.226, 'z')
  decal(
    22.791,
    1.619,
    -10.601,
    0.433,
    0.433,
    Math.PI,
    texture(256, 256, (c) => {
      c.translate(128, 128)
      c.rotate(-0.55 * Math.PI)
      for (const [radius, even, odd] of [
        [124, '#2a2632', '#2a2632'], [101, '#ce413a', '#268465'], [91, '#2a2a38', '#e5d7af'],
        [62, '#ce413a', '#268465'], [52, '#2a2a38', '#e5d7af'], [16, '#27835c', '#27835c'],
        [8, '#cf4333', '#cf4333'],
      ] as const) {
        for (let i = 0; i < 20; i++) {
          c.fillStyle = i % 2 ? odd : even
          c.beginPath()
          c.moveTo(0, 0)
          c.arc(0, 0, radius, 0, Math.PI / 10)
          c.fill()
          c.rotate(Math.PI / 10)
        }
      }
      c.fillStyle = ivory
      c.font = 'bold 15px sans-serif'
      c.textAlign = 'center'
      c.rotate(0.55 * Math.PI)
      for (const n of [20, 1, 18, 4, 13, 6, 10, 15, 2, 17, 3, 19, 7, 16, 8, 11, 14, 9, 12, 5]) {
        c.fillText(String(n), 0, -107)
        c.rotate(Math.PI / 10)
      }
    }),
  )
}
function summer(shop: Workshop) {
  const { box, oval } = shop
  cloth(shop, 19.2, -13, 4.68, 4.88, '#d3b797')
  tuftedCarpet(shop, 19.2, -13, 4.68, 4.88, '#896349')
  ceiling(shop, 19.2, -13)
  makeBed(shop, 'summer')
  desk(shop, desks.summer, '#9b533f')
  const [x, , z, w, h] = summerDresser
  dresser(shop, x, z, w - 0.051, h, '#b67e53', '#edbc80')
  const [u, , v, depth, height, d] = wardrobe
  for (const s of [-1, 1]) {
    const at = v + (s * d) / 4
    box(u, height / 2, at, depth - 0.044, height, d / 2, walnut)
    box(u - 0.321, height / 2, at, 0.063, height - 0.129, d / 2 - 0.051, '#c87a76')
    box(u - 0.358, height / 2, at, 0.018, height - 0.31, d / 2 - 0.182, '#d58a81')
    oval(u - 0.392, 1.078, v + s * 0.114, 0.039, 0.04, 0.039, walnut)
  }
  box(u, height, v, depth + 0.029, 0.091, d + 0.071, rose)
  summerCollection(shop)
  summerDetails(shop)
}
export function upstairs(scene: T.Scene) {
  const batch = workshop(scene, true)
  shell(batch)
  const shop = local(batch)
  crossHall(shop)
  summer(shop)
  morty(shop)
  parentsSuite(shop)
  tuftedCarpet(shop, 22.52, -5.6, 6.84, 5.84, '#265d63')
  ceiling(shop, 22.52, -5.02)
  batch.finish()
}
