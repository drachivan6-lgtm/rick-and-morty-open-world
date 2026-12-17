import * as T from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { poster, printTexture } from './gallery'
import type { Workshop } from './workshop'
import type { Solid } from './layout'
import {
  summerCloset,
  summerDresser,
  summerCabinet,
  summerSeat,
  mortySeat,
  hamper,
  trunk,
} from './upstairs-plan'

const wood = '#7e4539',
  dark = '#343541',
  cream = '#fff2d6',
  gold = '#e6ac45',
  turquoise = '#56a6a6',
  red = '#b44343',
  tau = Math.PI * 2
const bags = ['#856097', '#d76475', '#e5b263', '#60949c', '#944662', '#79954c']
function handbag(shop: Workshop, x: number, y: number, z: number, index: number, w: number) {
  const tint = bags[index % bags.length]
  const h = w * (0.54 + 0.064 * (index % 3))
  const { box, wire, part } = shop
  part(new RoundedBoxGeometry(0.184, h, w, 3, 0.048), tint, new T.Matrix4().setPosition(x, y + h / 2, z))
  for (const s of [-1, 1]) {
    wire(
      [
        [x + s * 0.047, y + h * 0.89, z - w * 0.243],
        [x + s * 0.047, y + h * 1.382, z - w * 0.167],
        [x + s * 0.047, y + h * 1.497, z + w * 0.15],
        [x + s * 0.047, y + h * 0.89, z + w * 0.242],
      ],
      0.012,
      wood,
    )
  }
  box(x + 0.092, y + h * 0.712, z, 0.019, h * 0.345, w * 0.91, tint)
  box(x + 0.111, y + h * 0.498, z, 0.017, 0.041, 0.067, gold)
  box(x + 0.121, y + h * 0.498, z, 0.004, 0.022, 0.041, '#7b432f')
  if (w > 0.4) {
    // Brass rings and a different charm on each of the three display bags.
    for (const s of [-1, 1]) {
      const v = z + s * 0.096
      part(new T.TorusGeometry(0.019, 0.005, 6, 14), gold,
        new T.Matrix4().makeRotationY(Math.PI / 2).setPosition(x + 0.074, y + h * 0.92, v))
      box(x + 0.089, y + h * 0.81, v, 0.017, 0.048, 0.024, wood)
    }
    const u = x + 0.122, v = z + 0.108, cy = y + 0.077
    wire([[x + 0.081, y + h * 0.94, v], [u, y + 0.154, v - 0.012], [u, cy, v]], 0.005, gold)
    if (index === 0) {
      shop.oval(u, cy - 0.016, v + 0.021, 0.012, 0.019, 0.026, gold)
      box(u, cy + 0.012, v, 0.015, 0.066, 0.011, gold)
      box(u, cy + 0.035, v - 0.015, 0.015, 0.017, 0.038, gold, 0, -0.3)
    } else if (index === 1) {
      for (const s of [-1, 1])
        part(new T.SphereGeometry(1, 12, 8).scale(0.016, 0.037, 0.021), gold,
          new T.Matrix4().makeRotationX(0.58 * s).setPosition(u, cy, v + s * 0.014))
    } else {
      shop.oval(u, cy, v, 0.026, 0.041, 0.041, cream)
      shop.oval(u + 0.021, cy, v, 0.009, 0.015, 0.015, dark)
      for (let i = 0; i < 5; i++)
        shop.oval(u + 0.009, cy + 0.034 * Math.sin(i * tau / 5), v + 0.034 * Math.cos(i * tau / 5),
          0.013, 0.011, 0.011, dark)
    }
  }
  wire(
    [
      [x + 0.102, y + h * 0.72, z - w * 0.396],
      [x + 0.104, y + h * 0.521, z - w * 0.231],
      [x + 0.104, y + h * 0.521, z + w * 0.231],
      [x + 0.102, y + h * 0.72, z + w * 0.396],
    ],
    0.004,
    wood,
  )
}

function beanbag(shop: Workshop, solid: Solid, tint: string) {
  const [x, , z, w, , d] = solid
  // Flat contact patch, depressed seat and raised fabric at the rear.
  const at = (a: number, t: number) => {
    const r = Math.sin(t * Math.PI) ** 0.62
    const lift = 0.12 * r * Math.sin(a)
    return new T.Vector3(
      x + w * 0.5 * r * Math.cos(a),
      Math.max(0.017, -0.068 + 0.755 * t + lift - 0.217 * t ** 8),
      z + d * 0.5 * r * Math.sin(a),
    )
  }
  const pos: number[] = [],
    tri: number[] = []
  for (let i = 0; i <= 22; i++)
    for (let j = 0; j < 40; j++) {
      pos.push(...at((tau * j) / 40, i / 22).toArray())
      const a = 40 * i + j,
        b = 40 * i + ((j + 1) % 40)
      if (i < 22) tri.push(a, a + 40, b, b, a + 40, b + 40)
    }
  const shape = new T.BufferGeometry()
  shape.setAttribute('position', new T.Float32BufferAttribute(pos, 3))
  shape.setIndex(tri)
  shape.userData.rounded = true
  shape.computeVertexNormals()
  shop.part(shape, tint, new T.Matrix4())
  for (let i = 0; i < 6; i++)
    shop.wire(
      Array.from({ length: 16 }, (_, j) => at((i * tau) / 6, 0.14 + j * 0.055).toArray()),
      0.005,
      '#593658',
    )
  shop.oval(x, 0.481, z, 0.043, 0.015, 0.039, '#482b46')
}

export function summerCollection(shop: Workshop) {
  const { box, oval, cylinder, wire } = shop
  // Collection over the scalloped headboard. The bed faces the wardrobe.
  box(17.029, 1.744, -12.912, 0.328, 0.068, 1.809, '#94433e')
  for (const s of [-1, 1]) box(16.962, 1.617, -12.912 + s * 0.727, 0.075, 0.259, 0.061, wood, 0, 0, false)
  for (let i = 0; i < 3; i++) handbag(shop, 17.039, 1.778, -12.34 - i * 0.569, i, 0.406)
  const [closetX, , closetZ, depth, , span] = summerCloset
  const face = closetX + depth / 2
  box(closetX, 1.355, closetZ, depth - 0.08, 2.71, span, '#eea899', 0, 0, false)
  // Carry the pink wall and cornice flush across the recessed closet header.
  box(face - 0.018, 2.45, closetZ, 0.04, 0.52, span + 0.002, '#eea899', 0, 0, false)
  box(face + 0.024, 2.64, closetZ, 0.045, 0.112, span + 0.002, cream, 0, 0, false)
  box(face, 2.191, closetZ, 0.107, 0.099, span + 0.109, cream)
  for (const s of [-1, 1]) {
    const center = closetZ + s * span * 0.241
    box(face, 1.086, closetZ + (s * span) / 2, 0.107, 2.178, 0.082, cream)
    box(face - 0.009, 1.082, center, 0.069, 2.123, span * 0.475, '#ac6254')
    box(face + 0.029, 1.082, center, 0.017, 2.021, span * 0.417, '#c17d6b')
    oval(face + 0.074, 1.064, closetZ + s * 0.113, 0.046, 0.039, 0.039, gold)
  }
  poster(shop, 16.91, 1.594, -11.618, 0.426, 0.566, Math.PI / 2, 'vest', -0.035)
  poster(shop, 16.91, 1.064, -11.618, 0.31, 0.394, Math.PI / 2, 'spotlight', 0.024)
  poster(shop, 16.869, 1.473, -13.794, 0.202, 0.253, Math.PI / 2, 'lightning', -0.09)
  poster(shop, 18.28, 1.577, -10.567, 0.745, 0.968, Math.PI, 'band', -0.114)
  poster(shop, 19.106, 1.302, -10.567, 0.393, 0.525, Math.PI, 'soccer', 0.11)
  poster(shop, 16.91, 1.292, -10.996, 0.258, 0.333, Math.PI / 2, 'blond', -0.108)
  const [a, , b, , height, d] = summerCabinet
  box(a - 0.216, height / 2, b, 0.054, height, d, wood)
  for (const s of [-1, 1]) box(a, height / 2, b + s * (d / 2 - 0.031), 0.5, height, 0.063, wood)
  for (let j = 0; j < 6; j++) {
    const y = 0.091 + j * 0.396
    box(a, y, b, 0.504, 0.056, d, wood)
    if (j === 0)
      for (let i = 0; i < 12; i++) {
        const z = b - 0.537 + 0.097 * i,
          h = 0.242 + 0.088 * Math.sin(i) ** 2
        box(a + 0.064, 0.121 + h / 2, z, 0.254, h, 0.081, bags[i % 6], 0, 0, 'sharp')
        box(a + 0.194, 0.192, z, 0.009, 0.019, 0.073, cream, 0, 0, false)
      }
    else if (j === 2 || j === 3)
      for (let i = 0; i < 3; i++) {
        const z = b - 0.381 + i * 0.38
        for (let k = 0; k < 3; k++)
          shop.part(new RoundedBoxGeometry(0.31, 0.084, 0.336, 2, 0.039), bags[(j + i + k) % 6],
            new T.Matrix4().setPosition(a + 0.031, y + 0.075 + 0.084 * k, z))
      }
    else if (j < 5)
      for (let i = 0; i < 3; i++)
        handbag(shop, a + 0.081, y + 0.028, b - 0.412 + i * 0.412, (j + i) % 6, 0.312)
  }
  // Hi-fi, perfume, trophy shelf and the football from the packing frame.
  const [x, , z, , h] = summerDresser
  box(x, 1.944, z - 0.169, 1.139, 0.063, 0.331, wood)
  for (const s of [-1, 1]) box(x + s * 0.398, 1.833, z - 0.272, 0.078, 0.221, 0.095, wood)
  box(x - 0.141, h + 0.142, z, 0.662, 0.222, 0.227, '#484550')
  for (const u of [x - 0.351, x + 0.068]) {
    cylinder(u, h + 0.144, z + 0.119, 0.088, 0.018, '#222636', 0.088, 'z')
    cylinder(u, h + 0.144, z + 0.133, 0.051, 0.011, '#61606a', 0.051, 'z')
  }
  box(x - 0.141, h + 0.161, z + 0.117, 0.168, 0.061, 0.012, '#8fb8b6')
  for (let i = 0; i < 6; i++) {
    const u = x - 0.209 + 0.027 * i
    box(u, h + 0.095, z + 0.118, 0.022, 0.024, 0.016, i === 0 ? red : cream)
    box(u, h + 0.161, z + 0.125, 0.005, i % 2 ? 0.027 : 0.018, 0.006, dark)
  }
  for (const u of [x - 0.351, x + 0.068]) {
    cylinder(u, h + 0.144, z + 0.141, 0.028, 0.008, dark, 0.028, 'z')
    shop.part(new T.TorusGeometry(0.079, 0.004, 5, 24), '#ad9677',
      new T.Matrix4().setPosition(u, h + 0.144, z + 0.128))
  }
  for (let i = 0; i < 8; i++) {
    const ang = i * tau / 8
    oval(x + 0.051 * Math.sin(ang), 1.068 + 0.051 * Math.cos(ang), z + 0.295, 0.021, 0.021, 0.013, cream)
  }
  for (const s of [-1, 1]) {
    const u = x + 0.336 + s * 0.078
    oval(u, h + 0.103, z, 0.059, 0.079, 0.062, s > 0 ? '#ab5681' : '#7760a2')
    cylinder(u, h + 0.198, z, 0.026, 0.067, gold)
    oval(u, h + 0.239, z, 0.032, 0.029, 0.032, '#ffdcc4')
    oval(u - 0.02, h + 0.125, z + 0.054, 0.008, 0.019, 0.006, '#ffdfce')
  }
  oval(x - 0.354, 2.117, z - 0.169, 0.146, 0.146, 0.146, cream)
  for (let i = 0; i < 10; i++) {
    const ang = i * 2.4,
      v = (i - 4.5) / 5,
      r = 0.14 * Math.sqrt(1 - v * v)
    oval(
      x - 0.354 + r * Math.cos(ang),
      2.117 + 0.14 * v,
      z - 0.169 + r * Math.sin(ang),
      0.044,
      0.044,
      0.044,
      dark,
    )
  }
  cylinder(x, 2.017, z - 0.148, 0.084, 0.085, '#293684')
  cylinder(x, 2.122, z - 0.148, 0.026, 0.171, gold)
  cylinder(x, 2.244, z - 0.148, 0.032, 0.141, gold, 0.091)
  for (const s of [-1, 1])
    wire(
      [
        [x, 2.279, z - 0.147],
        [x + s * 0.125, 2.284, z - 0.146],
        [x + s * 0.092, 2.196, z - 0.146],
        [x, 2.181, z - 0.147],
      ],
      0.01,
      gold,
    )
  box(x + 0.309, 2.101, z - 0.178, 0.238, 0.256, 0.035, wood)
  shop.decal(x + 0.309, 2.101, z - 0.158, 0.19, 0.226, 0, printTexture('friends'))
  // The narrow green mat parallels the foot of the bed on the plan.
  box(19.832, 0.024, -12.953, 0.937, 0.015, 1.904, '#92954f', 0, 0, false)
  beanbag(shop, summerSeat, '#904696')
}

export function mortyCollection(shop: Workshop) {
  const { box, cylinder, oval, wire } = shop
  beanbag(shop, mortySeat, '#514662')
  // Low footlocker under the window, with metal straps and a padlock.
  const [x, , z, w, , d] = trunk
  box(x, 0.218, z, w, 0.369, d, '#49464a')
  box(x, 0.418, z, w + 0.023, 0.095, d + 0.012, '#272835')
  for (const s of [-1, 1]) box(x, 0.254, z + 0.386 * s, w + 0.026, 0.427, 0.054, '#716343')
  box(x - 0.3, 0.35, z, 0.018, 0.172, 0.12, '#332832')
  box(x - 0.32, 0.301, z, 0.038, 0.113, 0.091, gold)
  cylinder(x - 0.344, 0.301, z, 0.012, 0.014, dark, 0.012, 'x')
  const [u, , v] = hamper
  box(u, 0.312, v, 0.394, 0.596, 0.399, '#c7ab82')
  box(u, 0.592, v, 0.44, 0.078, 0.428, '#e1dcca')
  for (let i = 0; i < 3; i++)
    box(u, 0.631 + i * 0.026, v, 0.323, 0.037, 0.293, ['#8ba69f', '#919cbe', cream][i], 0.061 * i)
  // These prints stay flush with the shared portal wall.
  poster(shop, 21.703, 1.561, -12.532, 0.78, 1.036, Math.PI / 2, 'beach', -0.26)
  poster(shop, 21.703, 1.671, -13.745, 0.676, 0.894, Math.PI / 2, 'magnet', 0.185)
  poster(shop, 21.703, 1.324, -14.536, 0.366, 0.478, Math.PI / 2, 'buddha', -0.036)
  poster(shop, 25.935, 1.637, -13.951, 0.269, 0.72, -Math.PI / 2, 'reptiles', 0.006)
  poster(shop, 25.935, 1.703, -11.577, 0.719, 1.087, -Math.PI / 2, 'devil', -0.023)
  poster(shop, 24.835, 1.642, -10.568, 0.81, 1.128, Math.PI, 'mollusk', 0.021)
  // Small vent, outlet and a hinged task lamp with a weighted base.
  box(24.929, 2.449, -15.416, 0.723, 0.207, 0.033, '#786861')
  for (let i = 0; i < 18; i++)
    box(24.606 + i * 0.038, 2.451, -15.393, 0.014, 0.166, 0.012, '#413a3b', 0, 0, false)
  box(22.791, 1.116, -10.581, 0.106, 0.161, 0.032, '#74534a')
  box(22.791, 1.121, -10.608, 0.059, 0.088, 0.024, cream)
  cylinder(25.508, 0.834, -10.918, 0.108, 0.042, dark)
  wire(
    [
      [25.508, 0.834, -10.918],
      [25.494, 1.218, -10.887],
    ],
    0.021,
    dark,
  )
  wire(
    [
      [25.494, 1.218, -10.887],
      [25.251, 1.402, -10.918],
    ],
    0.019,
    dark,
  )
  oval(25.494, 1.218, -10.887, 0.042, 0.044, 0.042, dark)
  shop.part(
    new T.CylinderGeometry(0.045, 0.113, 0.151, 18),
    dark,
    new T.Matrix4().makeRotationZ(-0.617).setPosition(25.22, 1.353, -10.918),
  )
  // Candy-striped rocket pencil holder.
  cylinder(24.622, 0.921, -10.811, 0.051, 0.218, turquoise)
  cylinder(24.622, 1.091, -10.811, 0.059, 0.123, red, 0.001)
  for (const s of [-1, 1]) box(24.622 + s * 0.055, 0.867, -10.811, 0.033, 0.119, 0.029, red, s * 0.31)
  // Ceiling model plane.
  wire(
    [
      [24.675, 2.71, -12.061],
      [24.675, 2.266, -12.061],
    ],
    0.004,
    dark,
  )
  const pose = new T.Matrix4()
    .makeRotationFromEuler(new T.Euler(0.133, 0.57, -0.267))
    .setPosition(24.675, 2.271, -12.061)
  const plane = (u: number, y: number, v: number, w: number, h: number, d: number, tint: string) =>
    shop.part(
      new RoundedBoxGeometry(w, h, d, 2, 0.021),
      tint,
      pose.clone().multiply(new T.Matrix4().makeTranslation(u, y, v)),
    )
  plane(0, 0, 0, 0.114, 0.117, 0.605, '#708556')
  plane(0, 0.014, -0.049, 0.683, 0.032, 0.138, '#788853')
  plane(0, 0.032, 0.237, 0.268, 0.033, 0.077, '#648756')
  plane(0, 0.079, 0.247, 0.028, 0.133, 0.085, '#c5a145')
  plane(0, 0.071, -0.127, 0.087, 0.07, 0.131, '#8cb2ba')
  plane(0, 0, -0.331, 0.031, 0.253, 0.023, dark)
  plane(0, 0, -0.333, 0.049, 0.049, 0.073, gold)
  plane(0, 0.102, -0.134, 0.083, 0.016, 0.013, '#526138')
  for (const s of [-1, 1]) {
    plane(0, s * 0.114, -0.331, 0.032, 0.021, 0.024, gold)
    for (const y of [0.034, -0.006])
      plane(s * 0.232, y, -0.049, 0.047, 0.008, 0.135, '#e5bf49')
    plane(s * 0.057, 0, 0.111, 0.005, 0.081, 0.049, '#ebbd51')
  }
  // Science-fair pieces and a little statuette on the dresser.
  cylinder(25.615, 1.616, -15.042, 0.092, 0.073, '#6d5640')
  cylinder(25.615, 1.746, -15.042, 0.026, 0.208, '#b68a3a')
  cylinder(25.615, 1.897, -15.042, 0.171, 0.171, '#7c9348', 0.122)
  for (let i = 0; i < 5; i++)
    oval(25.472, 1.855 + 0.038 * (i % 3), -15.15 + i * 0.053, 0.012, 0.022, 0.021, '#cf5649')
  shop.part(new T.ConeGeometry(0.134, 0.229, 4), gold, new T.Matrix4().setPosition(25.571, 1.694, -14.692))
  cylinder(25.587, 1.611, -14.328, 0.109, 0.064, dark)
  oval(25.587, 1.772, -14.328, 0.063, 0.137, 0.067, red)
  oval(25.587, 1.941, -14.328, 0.056, 0.065, 0.052, red)
  for (const s of [-1, 1])
    wire(
      [
        [25.587, 1.866, -14.328],
        [25.57, 1.842, -14.328 + s * 0.094],
        [25.536, 1.751, -14.328 + s * 0.148],
      ],
      0.022,
      red,
    )
}

// Objects on the high shelves are built in place, away from the playable
// shared wall. A wire hangs over the edge of the shelf, back to the bedpost.
export function shelfToys({ box, oval, cylinder, wire }: Workshop) {
  const u = 23.506,
    z = -15.233
  box(u, 1.966, z, 0.477, 0.279, 0.257, '#66616a')
  box(u - 0.047, 1.983, z + 0.131, 0.179, 0.119, 0.024, dark)
  box(u - 0.047, 1.986, z + 0.147, 0.141, 0.081, 0.013, '#c1df93')
  for (const a of [-1, 1]) {
    cylinder(u + 0.146, 1.99 + a * 0.049, z + 0.145, 0.031, 0.034, '#382f41', 0.031, 'z')
    cylinder(u + 0.146, 1.99 + a * 0.049, z + 0.169, 0.02, 0.018, a < 0 ? red : '#9bb35b', 0.02, 'z')
  }
  for (let i = 0; i < 5; i++)
    box(u - 0.195 + i * 0.018, 1.951, z + 0.136, 0.008, 0.13, 0.01, '#36323d', 0, 0, false)
  cylinder(u + 0.053, 2.117, z, 0.047, 0.067, dark)
  wire(
    Array.from({ length: 42 }, (_, i) => [
      u + 0.053 + 0.033 * Math.sin(i * 0.68),
      2.13 + i * 0.0057,
      z + 0.033 * Math.cos(i * 0.68),
    ]),
    0.006,
    dark,
  )
  oval(u + 0.066, 2.367, z, 0.024, 0.024, 0.024, red)
  wire(
    [
      [u + 0.179, 1.862, z + 0.082],
      [u + 0.257, 1.819, -15.025],
      [u + 0.225, 1.491, -15.065],
      [u + 0.18, 1.355, -15.289],
      [23.71, 1.228, -15.307],
    ],
    0.009,
    dark,
  )
  // Two little trucks with contrasting cabs, wheels and windscreens.
  for (const [v, color] of [
    [-11.592, '#b55a42'],
    [-11.011, '#b0c94a'],
  ] as const) {
    const y = 2.156,
      x = 21.993
    box(x, y + 0.068, v, 0.227, 0.102, 0.434, color)
    box(x, y + 0.152, v - 0.09, 0.21, 0.115, 0.203, color)
    box(x + 0.107, y + 0.157, v - 0.092, 0.012, 0.069, 0.151, '#91bac6')
    box(x, y + 0.154, v - 0.194, 0.181, 0.074, 0.013, '#91bac6')
    for (const s of [-1, 1])
      for (const t of [-1, 1]) {
        cylinder(x + 0.115 * s, y, v + 0.132 * t, 0.061, 0.042, dark, 0.061, 'x')
        cylinder(x + 0.137 * s, y, v + 0.132 * t, 0.03, 0.008, '#bab5a7', 0.03, 'x')
      }
  }
  // Hooded green coat on the hook to the left of the door.
  const x = 22.389
  cylinder(x, 1.795, -10.604, 0.026, 0.076, gold, 0.026, 'z')
  oval(x, 1.621, -10.636, 0.124, 0.187, 0.079, '#507252')
  oval(x, 1.603, -10.704, 0.085, 0.131, 0.035, '#304d3c')
  oval(x, 1.183, -10.647, 0.163, 0.389, 0.096, '#5e905d')
  for (const s of [-1, 1]) {
    wire(
      [
        [x, 1.471, -10.645],
        [x + 0.121 * s, 1.419, -10.672],
        [x + 0.153 * s, 1.234, -10.72],
        [x + 0.121 * s, 0.974, -10.74],
      ],
      0.058,
      '#5b8553',
    )
    cylinder(x + 0.121 * s, 0.952, -10.739, 0.052, 0.059, '#416341')
  }
  wire(
    [
      [x, 1.53, -10.709],
      [x - 0.027, 1.184, -10.744],
      [x, 0.875, -10.713],
    ],
    0.006,
    '#39563c',
  )
}
