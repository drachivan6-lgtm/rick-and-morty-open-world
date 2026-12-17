import { horizonX } from './block'
import * as T from 'three'
import type { Workshop } from './workshop'

const enamel = '#fff0c7',
  iron = '#50425b',
  coral = '#df5541',
  teal = '#29baba'

function bicycle({ part, wire, box, cylinder }: Workshop, x: number, z: number) {
  function wheel(y: number, offset: number, r: number, tube: number, color: string) {
    part(
      new T.TorusGeometry(r, tube, 7, 32),
      color,
      new T.Matrix4().makeRotationY(Math.PI / 2).setPosition(x, y, z + offset),
    )
  }
  for (const s of [-1, 1]) {
    const center = 0.54 * s
    wheel(0.338, center, 0.311, 0.031, iron)
    wheel(0.338, center, 0.278, 0.011, enamel)
    cylinder(x, 0.338, z + center, 0.043, 0.115, enamel, 0.043, 'x')
    for (let i = 0; i < 6; i++) {
      box(x, 0.338, z + center, 0.008, 0.56, 0.008, '#c7bab0', 0, (i * Math.PI) / 6, false)
    }
  }
  const rear = [0.338, 0.54],
    crank = [0.29, 0.07],
    seat = [0.765, 0.193],
    stem = [0.76, -0.397]
  for (const pair of [
    [rear, seat],
    [rear, crank],
    [crank, seat],
    [seat, stem],
    [stem, crank],
    [
      [0.338, -0.54],
      [0.92, -0.34],
    ],
  ])
    wire(
      pair.map(([y, u]) => [x, y, z + u]),
      0.027,
      teal,
    )
  wheel(0.29, 0.07, 0.092, 0.017, iron)
  box(x, 0.81, z + 0.184, 0.153, 0.067, 0.258, iron, 0, -0.08, false)
  wire(
    [
      [x - 0.24, 1, z - 0.246],
      [x - 0.155, 0.95, z - 0.39],
      [x, 0.925, z - 0.37],
      [x + 0.155, 0.95, z - 0.39],
      [x + 0.24, 1, z - 0.246],
    ],
    0.016,
    enamel,
  )
  for (const s of [-1, 1]) box(x + s * 0.241, 1, z - 0.24, 0.058, 0.052, 0.134, iron)
}

function waterTower({ box, cylinder, oval, wire }: Workshop, x: number, z: number) {
  for (const s of [-1, 1]) {
    for (const t of [-1, 1]) {
      const leg = (y: number) => [x + s * (2.3 - y * 0.065), y, z + t * (2.3 - y * 0.065)]
      wire([leg(0), leg(11)], 0.127, '#47567a')
      for (const y of [2, 6]) {
        const [u, , v] = leg(y + 4)
        wire([leg(y), [2 * x - u, y + 4, v]], 0.055, iron)
        wire([leg(y), [u, y + 4, 2 * z - v]], 0.055, iron)
      }
    }
  }
  cylinder(x, 10.96, z, 3.01, 0.26, iron)
  cylinder(x, 12.58, z, 2.52, 3.26, '#398fba')
  cylinder(x, 12.59, z, 2.54, 0.89, enamel)
  for (let i = 0; i < 20; i++) {
    const a = (i * Math.PI) / 10
    box(x + 2.92 * Math.cos(a), 11.49, z + 2.92 * Math.sin(a), 0.058, 0.91, 0.058, iron)
  }
  cylinder(x, 11.94, z, 3, 0.059, iron)
  cylinder(x, 14.93, z, 2.88, 1.58, '#517294', 0.19)
  cylinder(x, 16.17, z, 0.05, 1.19, iron)
  oval(x, 15.77, z, 0.2, 0.17, 0.2, coral)
}

export function neighborhood(shop: Workshop) {
  const { box, cylinder, oval, wire } = shop
  waterTower(shop, -51, 2)
  bicycle(shop, -23.612, 6.12)
  const x = -24,
    z = 7.59
  box(x, 0.55, z, 0.12, 1.1, 0.12, '#8e5748')
  box(x, 1.05, z, 0.61, 0.09, 0.38, enamel)
  box(x, 1.19, z, 0.565, 0.24, 0.34, coral)
  cylinder(x, 1.3, z, 0.17, 0.565, coral, 0.17, 'x')
  box(x + 0.285, 1.209, z, 0.012, 0.22, 0.295, iron)
  cylinder(x + 0.286, 1.298, z, 0.149, 0.015, iron, 0.149, 'x')
  box(x + 0.42, 1.068, z, 0.3, 0.043, 0.338, coral, -0.24)
  for (let i = 0; i < 4; i++)
    box(
      x + 0.285 + i * 0.043,
      1.137 + i * 0.028,
      z,
      0.315,
      0.026,
      0.228,
      enamel,
      0.22 - i * 0.17,
      i * 0.11,
      false,
    )
  box(x - 0.081, 1.394, z + 0.18, 0.034, 0.327, 0.024, iron)
  box(x - 0.014, 1.527, z + 0.18, 0.166, 0.101, 0.025, coral)
  // Daisy heads turn up above the base of the letterbox.
  for (let i = 0; i < 8; i++) {
    const u = -23.75 + 0.17 * Math.sin(i * 2.7),
      v = 7.6 + 0.44 * Math.cos(i * 2.7)
    const h = 0.19 + 0.095 * Math.sin(i * 4.2)
    cylinder(u, h / 2, v, 0.011, h, '#426f44')
    oval(u, 0.064, v, 0.126, 0.069, 0.094, '#72a143')
    for (let k = 0; k < 5; k++)
      oval(u + 0.042 * Math.cos(k * 1.257), h, v + 0.04 * Math.sin(k * 1.257), 0.043, 0.034, 0.036, enamel)
    oval(u, h + 0.025, v, 0.036, 0.035, 0.036, '#efa832')
  }
  // Bright clumps around the path, leaving the middle of the lawn quiet.
  for (const [u, v] of [
    [4.13, 1.98],
    [8.49, -0.6],
    [12.53, -0.44],
    [18.66, 2.51],
    [25.83, 2.7],
    [-4.8, 6.62],
  ]) {
    for (let i = 0; i < 9; i++) {
      const a = i * 2.4,
        dx = u + 0.37 * Math.sin(a),
        dz = v + 0.28 * Math.cos(a)
      const y = 0.18 + 0.106 * Math.sin(5 * i)
      cylinder(dx, y / 2, dz, 0.012, y, '#54854a')
      oval(dx, y * 0.54, dz, 0.089, 0.045, 0.063, '#7caa36')
      oval(dx, y, dz, 0.078, 0.052, 0.072, i % 3 ? enamel : '#ff9650')
      oval(dx, y + 0.043, dz, 0.034, 0.023, 0.034, '#ffc549')
    }
  }
  // Winding hose reaches the driveway from the coil beside the front door.
  wire(
    [
      [16.96, 0.29, -1.16],
      [17.31, 0.026, -0.57],
      [17.83, 0.023, 1.65],
      [16.73, 0.024, 3.54],
      [17.89, 0.025, 5.2],
      [19.81, 0.026, 4.14],
      [18.51, 0.026, 3.91],
    ],
    0.026,
    '#338177',
  )
  cylinder(18.49, 0.044, 3.91, 0.039, 0.18, '#e58848', 0.054, 'x')
  // Both wires and their supports follow the single road.
  const poles = [horizonX[0], -29, -7, 27.7, 49.7, horizonX[1]]
  for (const [i, x] of poles.entries()) {
    box(x, 3.5, 9.3, 0.16, 7, 0.16, '#784652')
    box(x, 6.4, 9.3, 0.2, 0.13, 2, '#784652')
    if (!i) continue
    const a = poles[i - 1]
    wire(
      [
        [a, 6.42, 9.3],
        [(a + x) / 2, 5.37, 9.3],
        [x, 6.42, 9.3],
      ],
      0.026,
      iron,
    )
  }
}

// Gutter seams, ironwork and windblown leaves along both edges of the street.
export function curbside({ box, cylinder, part }: Workshop) {
  const leaf = new T.SphereGeometry(1, 7, 4).scale(0.094, 0.012, 0.043)
  for (const s of [-1, 1]) {
    const z = s === 1 ? 16.434 : 10.986
    box(7.5, 0.001, z - s * 0.134, 170, 0.006, 0.266, '#807887', 0, 0, false)
    box(7.5, 0.004, z - s * 0.268, 170, 0.005, 0.028, iron, 0, 0, false)
    for (let i = -10; i < 35; i++) {
      const x = -15.3 + i * 2
      box(x, 0.005, z - s * 0.14, 0.021, 0.005, 0.26, '#554852', 0, 0, false)
      if ((i + 10) % 5 === 3) {
        box(x, 0.008, z - s * 0.217, 0.902, 0.012, 0.422, iron)
        for (let k = 0; k < 8; k++)
          box(x - 0.376 + 0.107 * k, 0.017, z - s * 0.214, 0.039, 0.014, 0.366, '#958792', 0, 0, false)
      }
      if (i % 3 === 2 || i < -5 || i > 30) continue
      for (let j = 0; j < 4; j++) {
        const a = i * 2.411 + j * 1.771
        const u = x + Math.sin(a) * 0.689,
          v = z - s * (0.21 + 0.484 * Math.cos(a * 2) ** 2)
        part(leaf, j % 2 ? '#dca456' : '#b4b04d', new T.Matrix4().makeRotationY(a).setPosition(u, 0.019, v))
      }
    }
  }
  for (const x of [-10.772, 1.753, 21.47]) {
    const z = 12.89 + Math.sin(x)
    cylinder(x, 0.003, z, 0.467, 0.011, '#4e455a')
    cylinder(x, 0.011, z, 0.412, 0.009, '#827788')
    for (let j = -3; j <= 3; j++)
      box(x, 0.017, z + j * 0.101, 0.697 - j * j * 0.036, 0.005, 0.036, iron, 0, 0, false)
  }
}
