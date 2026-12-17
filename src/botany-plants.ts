import * as T from 'three'
import { kit, mount, type Kit } from './lab-kit'

const tau = Math.PI * 2
const up = new T.Vector3(0, 1, 0)
const stem = '#699134'
type Point = [number, number, number]
function radial(a: number, r: number, y: number): Point {
  return [r * Math.sin(a), y, r * Math.cos(a)]
}

// Sweep a variable radius around the spine. The same construction works for
// hair-thin stamens, tapering roots and the recurved neck of the pitcher.
function shoot(k: Kit, points: Point[], color: string, radius: number | ((t: number) => number), steps = 9, sides = 6) {
  const path = new T.CatmullRomCurve3(points.map(p => new T.Vector3(...p)))
  const g = new T.TubeGeometry(path, steps, 1, sides)
  const { position, normal } = g.attributes
  for (let i = 0; i <= steps; i++) {
    const t = i / steps
    const c = path.getPointAt(t)
    const r = typeof radius === 'number' ? radius : radius(t)
    for (let j = 0; j <= sides; j++) {
      const n = i * (sides + 1) + j
      position.setXYZ(n, c.x + r * normal.getX(n), c.y + r * normal.getY(n), c.z + r * normal.getZ(n))
    }
  }
  g.computeVertexNormals()
  k.part(g, color, 0, 0, 0)
}

function bead(k: Kit, p: Point, r: number, color: string) {
  k.part(new T.SphereGeometry(r, 8, 6), color, ...p)
}

// Each blade has a folded cross-section, a convex underside and a separate midrib.
function leaf(k: Kit, a: number, length: number, rise: number, drop: number, width: number,
  color: string, vein: string, y = 0.045) {
  const blade = new T.SphereGeometry(1, 10, 10)
  const p = blade.attributes.position
  const crest = (t: number) => y + rise * t + drop * Math.sin(t * Math.PI)
  for (let i = 0; i < p.count; i++) {
    const t = (1 + p.getY(i)) / 2
    const x = p.getX(i)
    p.setXYZ(i, width * x * (1.24 - t * 0.55),
      crest(t) - width * (0.32 * Math.abs(x) + 0.115 * p.getZ(i)), t * length)
  }
  blade.computeVertexNormals()
  k.part(blade, color, 0, 0, 0, a)
  const rib = Array.from({ length: 7 }, (_, i) => {
    const t = i / 6
    return radial(a, t * length, crest(t) + width * 0.23 * Math.sqrt(t * (1 - t)))
  })
  shoot(k, rib, vein, t => width * (0.074 - 0.056 * t), 10, 5)
}

function roots(k: Kit, color: string) {
  for (let i = 0; i < 9; i++) {
    const a = i * tau / 9
    shoot(k, [[0, 0.059, 0], radial(a, 0.135, 0.067), radial(a + 0.13, 0.235, 0.019),
      radial(a, 0.305 + 0.044 * Math.sin(i * 5), -0.02)], color, t => 0.038 - 0.033 * t, 7)
  }
}

function orchid(k: Kit) {
  for (let i = 0; i < 7; i++)
    leaf(k, i * 2.4, 0.45 - 0.023 * i, 0.06 + i * 0.047, 0.16, 0.105, i % 2 ? '#239271' : '#278849', '#90cc56')
  shoot(k, [[0, 0, 0], [0.026, 0.43, 0], [-0.12, 0.81, 0]], stem, t => 0.045 - 0.022 * t)
  shoot(k, [[0, 0.344, 0], [0.16, 0.533, 0.06], [0.233, 0.59, 0.12]], stem, 0.023)
  shoot(k, [[-0.05, 0.66, 0], [0.189, 0.91, -0.065], [0.32, 0.88, 0]], stem, 0.014)
  k.oval(0.332, 0.859, 0.001, 0.046, 0.092, 0.048, '#ff8177', 0.66)
  function flower(x: number, y: number, z: number, r: number, angle: number) {
    for (let i = 0; i < 5; i++) {
      const a = i * tau / 5 + angle
      const g = new T.SphereGeometry(1, 10, 10)
      const p = g.attributes.position
      for (let j = 0; j < p.count; j++) {
        const t = (p.getY(j) + 1) / 2
        p.setXYZ(j, 0.389 * r * p.getX(j), t * r,
          r * (0.375 * Math.sin(2.54 * t) + 0.074 * p.getZ(j) + 0.092 * p.getX(j) ** 2))
      }
      g.computeVertexNormals()
      k.part(g, i % 2 ? '#ff777b' : '#ff9878', x, y, z, 0, a)
      const end: Point = [x - r * 0.329 * Math.sin(a), y + r * 0.329 * Math.cos(a), z + 0.594 * r]
      shoot(k, [[x, y, z], [x, y, z + 0.35 * r], end], '#902658', 0.034 * r, 5)
      bead(k, end, 0.068 * r, '+#ffe065')
    }
    k.oval(x, y, z + 0.159 * r, 0.18 * r, 0.19 * r, 0.21 * r, '#9f225b')
  }
  flower(-0.12, 0.81, 0, 0.271, 0.21)
  flower(0.233, 0.59, 0.12, 0.187, -0.41)
}

function bell(k: Kit) {
  for (let i = 0; i < 6; i++)
    leaf(k, i * 2.4, 0.45 - i * 0.024, 0.064 + i * 0.045, 0.141, 0.12, i % 2 ? '#368d8b' : '#566baa', '#ed95d9')
  shoot(k, [[0, 0, 0], [-0.179, 0.43, 0], [-0.215, 0.854, 0],
    [0.047, 1.029, 0], [0.135, 0.926, 0.024]], '#6da24c', t => 0.034 - t * 0.021, 19)
  for (let i = 0; i < 8; i++) {
    const a = i * tau / 8
    const petal = new T.SphereGeometry(1, 10, 10)
    const p = petal.attributes.position
    for (let j = 0; j < p.count; j++) {
      const t = (1 + p.getY(j)) / 2
      p.setXYZ(j, (0.162 - t * 0.109) * p.getX(j), -0.47 * (1 - t) + 0.066 * Math.cos(t * tau),
        0.301 * (1 - t) ** 1.6 + 0.027 * p.getZ(j) + 0.027)
    }
    petal.computeVertexNormals()
    k.part(petal, i % 2 ? '#ad75e2' : '#cd9aff', 0.135, 0.838, 0.024, a)
    k.oval(0.135 + Math.sin(a) * 0.046, 0.9, 0.024 + Math.cos(a) * 0.046, 0.047, 0.071, 0.053, '#368978')
  }
  shoot(k, [[0.135, 0.9, 0.024], [0.135, 0.262, 0.024]], '#bf4078', 0.007, 2)
  for (let i = 0; i < 5; i++) {
    const y = 0.627 - i * 0.092, r = 0.083 - i * 0.014
    bead(k, [0.135, y, 0.024], r, '+#fa589f')
    bead(k, [0.135 - r * 0.3, y + r * 0.36, 0.024 + r * 0.8], r * 0.25, '+#fff4ef')
  }
}

function eyeBulb(k: Kit) {
  k.oval(0, 0.307, 0, 0.338, 0.28, 0.321, '#952665')
  for (let i = 0; i < 10; i++) {
    const a = tau * i / 10
    k.oval(...radial(a, 0.175, 0.28), 0.164, 0.227, 0.164, '#b13b71')
    const y = 0.381 + 0.048 * Math.sin(24 * i)
    k.oval(...radial(a, 0.196, y), 0.144, 0.201, 0.144, i % 2 ? '#85b41b' : '#a5cf2d')
    const spike = new T.ConeGeometry(0.036, 0.109, 7)
    k.part(spike, '#ffedb9', ...radial(a, 0.288, y + 0.166), a, 0, 0.814)
  }
  k.oval(0, 0.456, 0, 0.239, 0.183, 0.239, '#93bb29')
  for (const [a, y] of [[-0.58, 0.414], [0.71, 0.464], [2.28, 0.337], [3.91, 0.496]]) {
    k.oval(...radial(a, 0.278, y), 0.125, 0.127, 0.125, '#701f54')
    k.oval(...radial(a, 0.347, y + 0.019), 0.093, 0.096, 0.093, '#fff3ce')
    for (const [d, r, color] of [[0.424, 0.059, '#d82439'], [0.438, 0.039, '#281521']] as const)
      k.part(new T.SphereGeometry(1, 12, 8).scale(r, r, 0.018), color, ...radial(a, d, y + 0.025), a)
    bead(k, radial(a - 0.038, 0.453, y + 0.047), 0.013, '+#fffff8')
  }
}

function sundew(k: Kit) {
  for (let i = 0; i < 9; i++) {
    const a = i * 2.4, r = 0.443 - i * 0.021, h = 0.136 + i * 0.032
    leaf(k, a, r, h, 0.123, 0.119, i % 2 ? '#c35222' : '#f0962e', '#ffdf58')
    for (const side of [-1, 0, 1]) {
      const t = side === 0 ? 1 : 0.75
      const start = radial(a + side * 0.164, r * t, 0.04 + t * h + 0.093 * Math.abs(side))
      const end = radial(a + side * 0.334, r * t + 0.043, start[1] + 0.057)
      shoot(k, [start, end], '#be3622', 0.007, 2, 4)
      bead(k, end, 0.017, '+#ffb126')
    }
  }
  for (const [x, y, z, s] of [[-0.228, 0.58, 0.033, -1], [0.131, 0.836, -0.02, 1], [0.28, 0.51, 0.122, 1]]) {
    const points: Point[] = [[0, 0.09, 0], [x * 0.48, y * 0.5, z]]
    for (let i = 0; i <= 16; i++) {
      const a = i * 0.456 - 0.658, r = 0.157 - i * 0.008
      const p: Point = [x - s * r * Math.cos(a), y + r * Math.sin(a), z]
      points.push(p)
      if (i % 2 === 0) bead(k, [p[0], p[1], z + 0.027 - i * 0.001], 0.014, '#f83b1e')
    }
    shoot(k, points, '#d6ad2e', t => 0.034 - t * 0.022, 38)
  }
}

function fern(k: Kit) {
  for (let i = 0; i < 8; i++) {
    const a = 2.4 * i, r = 0.432 - 0.018 * i, y = 0.144 + i * 0.108
    leaf(k, a, r, y, 0.198, 0.092, i % 2 ? '#077763' : '#0eb997', '#8cfed1')
    const curl: Point[] = [radial(a, r * 0.93, y * 0.93 + 0.092)]
    for (let j = 0; j <= 10; j++) {
      const t = j * 0.539, w = 0.057 - j * 0.004
      curl.push(radial(a, r - 0.042 + w * Math.cos(t), y + 0.045 - w * Math.sin(t)))
    }
    shoot(k, curl, '#2da98c', t => 0.027 - t * 0.022, 16)
  }
  for (let i = 0; i < 4; i++) {
    const a = i * tau / 4
    const base = radial(a, 0.282, 0.525 + 0.094 * Math.sin(i * 5))
    shoot(k, [[0, 0.096, 0], base], stem, 0.014, 3)
    for (let j = -1; j <= 1; j++) {
      const end = radial(a + j * 0.216, 0.32, base[1] + 0.135 - Math.abs(j) * 0.044)
      shoot(k, [base, end], stem, 0.009, 2)
      bead(k, end, 0.039, '#ffcb2e')
    }
  }
}

const flora = { orchid, bell, eyeBulb, sundew, fern }
export type Species = keyof typeof flora

// Share the heavy vertex data, while giving every specimen its own editable
// transform and meshes. The origin of each group is the soil line.
export function nursery() {
  const models = new Map<Species, T.Group>()
  return (bed: T.Group, species: Species, index: number, x: number, y: number, z: number, scale: number) => {
    let model = models.get(species)
    if (!model) {
      model = new T.Group()
      const k = kit(model)
      roots(k, '#925332')
      // A low collar of shoots breaks up the bare soil between larger crowns.
      for (let i = 0; i < 8; i++) {
        const a = 0.68 + i * 2.4
        leaf(k, a, 0.458 + 0.036 * Math.sin(i), 0.038 + 0.027 * Math.cos(5 * i), 0.059, 0.074,
          i % 2 ? '#448132' : '#619b43', '#98bc53', 0.026)
      }
      flora[species](k)
      k.finish(true)
      models.set(species, model)
    }
    const plant = model.clone()
    plant.name = bed.name + ' ' + species + ' ' + (index + 1)
    plant.userData.species = species
    plant.position.set(x, y, z)
    plant.scale.set(scale, scale * (1.03 + 0.104 * Math.sin(17 * x + y)), scale)
    plant.rotation.y = Math.sin(7 * x + 3 * y) * (species === 'orchid' || species === 'sundew' ? 0.43 : 1.24)
    bed.add(plant)
    return plant
  }
}

export function pitcher(parent: T.Group) {
  const plant = mount(parent, 'Blue trumpet pitcher', 0, 0.281, 0, -0.26)
  plant.userData.species = 'pitcher'
  const k = kit(plant)
  for (let i = 0; i < 15; i++) {
    const a = i * 2.4
    leaf(k, a, 0.791 - 0.021 * i, 0.054 + 0.029 * i, 0.13, 0.189,
      i % 2 ? '#638b22' : '#406c22', '#b4c736')
  }
  k.oval(0, 0.189, 0, 0.436, 0.214, 0.446, '#759626')
  for (let i = 0; i < 10; i++) {
    const a = i * tau / 10
    shoot(k, [radial(a, 0.168, 0.196), radial(a + 0.15, 0.448, 0.118),
      radial(a, 0.642, -0.009)], '#945f31', t => 0.067 - 0.052 * t)
  }
  const neck: Point[] = [[0, 0.183, 0], [-0.051, 0.429, 0], [0.212, 0.788, 0],
    [0.242, 1.026, 0], [0.043, 1.237, 0], [-0.252, 1.279, 0]]
  shoot(k, neck, '#b4d833', t => 0.432 - 0.28 * t, 32, 24)
  for (const s of [-1, 1]) {
    for (const a of [-0.16, 0, 0.16]) {
      const stripe = neck.map(([x, y], i): Point => {
        const r = 0.433 - 0.28 * i / 5
        return [x + a * Math.cos(i * 0.39), y + a * Math.sin(i * 0.39),
          s * Math.sqrt(r * r - 0.69 * a * a)]
      })
      shoot(k, stripe, '#85ae21', 0.017, 25)
    }
    const p: Point = [s * 0.639, s === 1 ? 0.959 : 0.703, s * 0.127]
    shoot(k, [[0, 0.162, 0], [s * 0.497, 0.407, 0], p], '#658827', 0.031)
    k.oval(...p, 0.089, 0.148, 0.086, '#09c3f6', -s * 0.34)
    k.oval(p[0] - 0.027, p[1] + 0.048, p[2] + 0.07, 0.019, 0.047, 0.012, '+#a3fffc', -s * 0.34)
  }
  // The throat flares into a layered calyx where the three horns diverge.
  for (let i = 0; i < 7; i++) {
    const a = i * tau / 7
    k.part(new T.SphereGeometry(1, 12, 8).scale(0.103, 0.138, 0.054),
      i % 2 ? '#659225' : '#81ac26', -0.23 + Math.sin(a) * 0.185, 1.343, Math.cos(a) * 0.205, a, 0, 0.437)
  }
  k.oval(-0.253, 1.288, 0, 0.233, 0.139, 0.252, '#92b622')
  k.finish(true)
  const crown = mount(plant, 'Trumpet crown', -0.23, 1.338, 0)
  const horns = [-1, 0, 1].map(s => {
    const horn = mount(crown, 'Trumpet ' + (s + 2), 0.102 * s, 0, 0.05 - s * s * 0.09, s * 0.83)
    horn.rotation.order = 'YXZ'
    const b = kit(horn)
    const h = s === 0 ? 1.016 : 0.707 + s * 0.09
    const path: Point[] = [[0, -0.094, 0], [0, h * 0.33, 0.05], [0, h * 0.907, -0.063],
      [0, h, 0.238], [0, h - 0.324, 0.382], [0, h - 0.442, 0.456], [0, h - 0.433, 0.589]]
    shoot(b, path, '#038edb', t => 0.128 - 0.08 * Math.sin(t * Math.PI) + 0.031 * t, 30, 14)
    b.oval(-0.028, h + 0.066, 0.197, 0.017, 0.014, 0.058, '+#83edff')
    for (const s of [-1, 1]) {
      b.oval(s * 0.087, h - 0.31, 0.381, 0.019, 0.048, 0.024, '#5ee4ff')
      b.oval(s * 0.123, h - 0.431, 0.519, 0.017, 0.036, 0.033, '#51cef7')
    }
    // Roll the blue lip back into a golden throat. The recess stays
    // visible in profile as the horns unfurl.
    const mouth = (color: string, profile: number[][]) =>
      b.part(new T.LatheGeometry(profile.map(([r, z]) => new T.Vector2(r, z)), 32),
        color, 0, h - 0.433, 0, 0, 0, Math.PI / 2)
    mouth('#0875b3', [[0.129, 0.535], [0.166, 0.571], [0.177, 0.602], [0.169, 0.625], [0.149, 0.63]])
    mouth('#ffd226', [[0.149, 0.63], [0.139, 0.641], [0.115, 0.639], [0.093, 0.615]])
    mouth('#ef9018', [[0.093, 0.615], [0.067, 0.576], [0.052, 0.529]])
    mouth('#753719', [[0.052, 0.529], [0, 0.516]])
    b.oval(-0.06, h - 0.323, 0.64, 0.028, 0.01, 0.006, '+#fff690', 0.49)
    b.finish(true)
    return horn
  })
  return (bloom: number, time: number) => {
    crown.scale.set(0.82 + 0.18 * bloom, 0.61 + 0.39 * bloom, 0.82 + 0.18 * bloom)
    horns.forEach((horn, i) => {
      horn.rotation.z = -(i - 1) * (0.25 + bloom * 0.27) + 0.041 * Math.sin(time + i)
      horn.rotation.x = 0.337 * (1 - bloom) + 0.038 * Math.sin(1.37 * time + i)
    })
  }
}

// A heart-shaped climber creeping over the corner of the glass case.
export function trailingVine(bed: T.Group) {
  const pot = mount(bed, 'Trailing heart vine', 1.254, 3.38, 0.298)
  const k = kit(pot)
  k.drum(0, 0.092, 0, 0.138, 0.184, '#aa613a', 0.191)
  k.drum(0, 0.177, 0, 0.201, 0.054, '#dc8753')
  k.drum(0, 0.205, 0, 0.173, 0.013, '#4b2d26')
  for (const s of [-1, 1]) {
    const length = s < 0 ? 1.05 : 0.71
    const path: Point[] = [[0, 0.198, 0], [0.118 * s, 0.289, 0.131], [0.227 * s, 0.153, 0.333]]
    for (let i = 0; i <= 7; i++) {
      const t = i / 7
      path.push([s * (0.201 + 0.19 * t + 0.06 * Math.sin(7 * t)), -length * t, 0.404 + 0.061 * Math.sin(i)])
    }
    shoot(k, path, '#46843b', t => 0.016 - 0.011 * t, 42)
    for (let i = 1; i < path.length; i++) {
      const [x, y, z] = path[i]
      const a = (i % 2 ? 1 : -1) * (0.752 + 0.312 * Math.cos(i + s))
      const size = 1.16 - i * 0.058
      const blade = new T.SphereGeometry(1, 12, 12)
      const p = blade.attributes.position
      for (let j = 0; j < p.count; j++) {
        const u = p.getX(j), t = (1 - p.getY(j)) / 2
        p.setXYZ(j, u * (0.153 - 0.107 * t),
          -0.247 * t + 0.074 * u * u * (1 - t), 0.019 + 0.034 * Math.sin(t * Math.PI) - 0.029 * u * u + p.getZ(j) * 0.012)
      }
      blade.computeVertexNormals()
      k.part(blade.scale(size, size, size), i % 3 ? '#4d8c41' : '#80409d', x, y, z, 0, a)
      const vein = [0, 0.28, 0.56, 0.84].map((t): Point => [
        x + size * Math.sin(a) * 0.247 * t, y - size * Math.cos(a) * 0.247 * t,
        z + size * (0.028 + 0.04 * Math.sin(t * Math.PI))])
      shoot(k, vein, i % 3 ? '#bdd34d' : '#e399ee', 0.005, 6, 5)
    }
  }
  k.finish(true)
}

export function droppedPetals(room: T.Group) {
  const k = kit(mount(room, 'Dropped orchid petals', 0, 0, 0))
  for (const [x, z, a] of [[8.39, -11.33, 0.2], [8.52, -11.48, 1.4], [8.49, -11.53, 2.3],
    [8.671, -11.781, -1.02], [8.796, -12.22, 0.717], [8.621, -12.027, -0.59],
    [10.426, -10.436, 0.71], [10.568, -10.573, -1.14], [10.523, -10.493, -0.22]]) {
    k.part(new T.SphereGeometry(1, 8, 5).scale(0.039, 0.002, 0.064), '#304146', x, 0.003, z, a)
    k.part(new T.SphereGeometry(1, 10, 6).scale(0.034, 0.009, 0.057),
      a < 0 ? '#f28485' : '#e24c78', x, 0.015, z, a, 0, 0.17)
  }
  k.finish(true)
}
