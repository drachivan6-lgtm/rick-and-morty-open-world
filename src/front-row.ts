import { disturbedGrass } from './cruiser'
import { wagon } from './wagon'
import * as T from 'three'
import { texture, type Workshop } from './workshop'

const ivory = '#fff3cf',
  shadow = '#603950',
  gold = '#ffbc49'
const lots = [
  { x: -1, z: 23, door: -1.95, height: 3.25, paint: '#ffcb83', roof: '#ac4251', trim: '#238787' },
  { x: 13, z: 25, door: 0, height: 5.59, paint: '#84cfd1', roof: '#425379', trim: '#bc4748' },
  { x: -15, z: 24, door: 2.85, height: 3.28, paint: '#ffa697', roof: '#774663', trim: '#c93756' },
  { x: 28, z: 23, door: -2.85, height: 3.3, paint: '#c0dc9e', roof: '#4e716f', trim: '#80566a' },
  { x: -27.54, z: 24.7, door: 0, height: 5.59, paint: '#ffcb81', roof: '#764352', trim: '#387784' },
  { x: 41.31, z: 23.8, door: 2.85, height: 3.35, paint: '#b7b0dc', roof: '#4b5571', trim: '#bd4b47' },
]

// The folds and reflections share a painting across panes. Frames, sills and
// shutters stand proud of the glass so they also read from down the sidewalk.
function curtains(fabric: string) {
  return texture(512, 256, (c) => {
    const glass = c.createLinearGradient(0, 0, 0, 256)
    glass.addColorStop(0, '#427893')
    glass.addColorStop(0.58, '#95dded')
    glass.addColorStop(1, '#5e9fb7')
    c.fillStyle = glass
    c.fillRect(0, 0, 512, 256)
    for (let i = 0; i < 2; i++) {
      c.save()
      if (i) {
        c.translate(512, 0)
        c.scale(-1, 1)
      }
      c.fillStyle = fabric
      c.fill(new Path2D('M0 0 H235 Q204 100 74 168 Q105 205 114 256 H0Z'))
      c.fillStyle = '#55395c40'
      c.fill(
        new Path2D(
          'M65 0 Q68 78 39 166 Q102 82 90 0 M163 0 Q149 71 60 162 Q161 83 180 0 M58 173 L79 256 H52Z',
        ),
      )
      c.fillStyle = '#f6a452'
      c.fillRect(0, 161, 80, 11)
      c.restore()
    }
    c.fillStyle = '#fcffff70'
    c.fill(
      new Path2D('M55 256 L308 0 H358 L103 256 M135 256 L390 0 H405 L150 256 M332 256 L512 76 V102 L358 256'),
    )
    c.fillStyle = '#36234246'
    c.fillRect(0, 0, 512, 24)
  })
}

export type Puff = (x: number, y: number, z: number, r: number, h: number, d: number, color: string) => void

export function houseDetails(shop: Workshop, facing: 1 | -1) {
  const { box, cylinder, part, decal } = shop
  const glass = [curtains('#ffebae'), curtains('#fff9dc'), curtains('#7ddacc')]
  function windowAt(
    x: number,
    y: number,
    z: number,
    w: number,
    fabric: number,
    trim: string,
    shutters = false,
  ) {
    box(x, y - 0.07, z + facing * 0.05, w + 0.24, 1.66, 0.14, shadow)
    box(x, y, z + facing * 0.12, w + 0.17, 1.59, 0.12, ivory)
    decal(x, y, z + facing * 0.19, w, 1.41, facing === 1 ? 0 : Math.PI, glass[fabric])
    const panes = w > 2.45 ? 3 : 2
    for (let i = 1; i < panes; i++)
      box(x + w * (i / panes - 0.5), y, z + facing * 0.22, 0.059, 1.45, 0.07, ivory)
    box(x, y + 0.27, z + facing * 0.221, w, 0.054, 0.072, ivory)
    box(x, y - 0.82, z + facing * 0.18, w + 0.41, 0.123, 0.38, ivory)
    box(x, y + 0.82, z + facing * 0.15, w + 0.36, 0.116, 0.3, trim)
    const louver = new T.Color(trim).multiplyScalar(1.54).getStyle()
    if (shutters)
      for (const s of [-1, 1]) {
        const u = x + s * (w / 2 + 0.328)
        box(u, y, z + facing * 0.11, 0.432, 1.61, 0.14, trim)
        for (let i = 0; i < 6; i++)
          box(
            u,
            y - 0.57 + i * 0.226,
            z + facing * 0.196,
            0.326,
            0.107,
            0.05,
            louver,
            0,
            -facing * 0.4,
            false,
          )
      }
  }
  function gable(
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    depth: number,
    wall: string,
    roof: string,
  ) {
    const profile = new T.Shape()
    profile.moveTo(-w / 2, 0)
    profile.lineTo(0, h)
    profile.lineTo(w / 2, 0)
    const shape = new T.ExtrudeGeometry(profile, { depth, bevelEnabled: false })
    part(shape, wall, new T.Matrix4().makeTranslation(x, y, z))
    const angle = Math.atan2(h, w / 2),
      run = w / 2 + 0.27
    for (const s of [-1, 1]) {
      const u = x + (s * run) / 2,
        v = y + h - (run / 2) * Math.tan(angle)
      box(u, v, z + depth / 2, run / Math.cos(angle) + 0.086, 0.205, depth + 0.72, roof, -s * angle)
      box(
        u,
        v,
        z + (facing === 1 ? depth : 0) + facing * 0.387,
        run / Math.cos(angle) + 0.06,
        0.134,
        0.074,
        ivory,
        -s * angle,
      )
    }
  }
  function chimney(x: number, y: number, z: number) {
    box(x, y - 1.27, z, 0.797, 2.54, 0.793, '#c66454')
    for (let i = 0; i < 7; i++)
      box(
        x + 0.187 * Math.cos(i * 3),
        y - 0.245 - i * 0.22,
        z + facing * 0.41,
        0.313,
        0.139,
        0.043,
        '#994657',
      )
    box(x, y, z, 0.962, 0.192, 0.94, shadow)
    box(x, y + 0.132, z, 0.896, 0.088, 0.883, '#ec9967')
    for (const s of [-1, 1]) cylinder(x + s * 0.193, y + 0.28, z, 0.136, 0.248, '#94475a')
  }
  // A ridge parallel to the street exposes the shingle pattern at eye level.
  function longRoof(x: number, y: number, z: number, roof: string) {
    const pitch = 0.484
    for (const s of [-1, 1]) {
      const u = z + 3.5 + s * 2.027
      box(x, y + 0.987, u, 9.96, 0.204, 4.611, roof, 0, s * pitch)
    }
    const side = new T.Shape()
    side.moveTo(-3.5, 0)
    side.lineTo(0, 1.926)
    side.lineTo(3.5, 0)
    part(
      new T.ExtrudeGeometry(side, { depth: 9, bevelEnabled: false }),
      ivory,
      new T.Matrix4().makeRotationY(Math.PI / 2).setPosition(x - 4.5, y, z + 3.5),
    )
    box(x, y + 2.071, z + 3.5, 10, 0.149, 0.22, shadow)
    box(x, y - 0.116, z + (facing === 1 ? 7 : 0) + facing * 0.498, 9.98, 0.171, 0.187, ivory)
    box(x, y - 0.279, z + (facing === 1 ? 7 : 0) + facing * 0.04, 9, 0.227, 0.098, roof)
    for (const [a, b] of [
      [-4, 0.7],
      [-2.2, 2.68],
      [0.81, 1.29],
      [3.14, 3.24],
      [3.81, 0.52],
    ]) {
      for (let j = 0; j < 3; j++) {
        const d = b + j * 0.304,
          u = x + a + 0.19 * Math.sin(j * 4 + a)
        const v = y + 0.987 + (d - 2.305) * Math.sin(pitch) + 0.103,
          t = z + 3.5 + facing * (2.027 - (d - 2.305) * Math.cos(pitch) + 0.057)
        box(u, v, t, 1.204 - 0.219 * j, 0.018, 0.036, shadow, 0, facing * pitch, false)
        if (j < 2)
          box(u + 0.12, v + 0.071, t - facing * 0.134, 0.034, 0.02, 0.312, shadow, 0, facing * pitch, false)
      }
    }
  }
  return { windowAt, gable, chimney, longRoof }
}

export function frontRow(shop: Workshop, puff: Puff) {
  const { box, cylinder, oval } = shop
  const { windowAt, gable, chimney, longRoof } = houseDetails(shop, -1)
  function blooms(x: number, y: number, z: number, w: number, accent: string) {
    box(x, y, z, w, 0.3, 0.43, '#a74e42')
    box(x, y + 0.13, z, w + 0.07, 0.087, 0.5, '#e78a58')
    for (let i = 0; i < w * 4; i++) {
      const u = x - w / 2 + 0.11 + i * 0.25,
        h = y + 0.246 + 0.071 * Math.sin(i * 4)
      puff(u, h, z, 0.23, 0.19, 0.22, i % 2 ? '#67ab53' : '#498b51')
      oval(u, h + 0.11, z - 0.141, 0.104, 0.115, 0.098, i % 3 ? accent : ivory)
    }
  }
  function entry(x: number, z: number, wall: string, roof: string, trim: string) {
    const path = z - 2.27 - 17.75
    box(x, -0.027, 17.75 + path / 2, 1.67, 0.05, path, '#efcaab')
    for (let i = 1; i < path; i++) box(x, -0.001, 17.75 + i, 1.67, 0.004, 0.021, '#a27e7c')
    box(x, 0.08, z - 2.05, 2.1, 0.16, 0.51, '#dfae87')
    box(x, 0.159, z - 0.94, 2.82, 0.318, 1.9, '#b76750')
    box(x, 0.318, z - 0.97, 2.93, 0.085, 2, ivory)
    const porchTone = new T.Color(wall).multiplyScalar(0.73).getStyle()
    box(x, 1.45, z - 0.03, 2.79, 2.82, 0.09, porchTone)
    box(x, 1.477, z - 0.113, 1.52, 2.36, 0.147, ivory)
    box(x, 1.44, z - 0.204, 1.29, 2.19, 0.106, shadow)
    box(x, 0.371, z - 0.754, 1.105, 0.023, 0.55, '#875042')
    for (let i = -3; i <= 3; i++)
      box(x + 0.129 * i, 0.386, z - 0.754, 0.049, 0.008, 0.422, '#dca267', 0, 0, false)
    box(x, 1.43, z - 0.262, 1.196, 2.12, 0.04, trim)
    box(x, 1.988, z - 0.302, 0.964, 0.742, 0.051, ivory)
    box(x, 1.988, z - 0.335, 0.855, 0.621, 0.024, '#80cddd')
    for (const s of [-1, 1]) {
      box(x + s * 0.146, 1.988, z - 0.35, 0.037, 0.643, 0.028, ivory)
      box(x + s * 0.247, 0.886, z - 0.295, 0.421, 0.737, 0.033, shadow)
      box(x + s * 0.247, 0.886, z - 0.318, 0.362, 0.664, 0.04, trim)
      const u = x + s * 1.233
      box(u, 1.52, z - 1.6, 0.147, 2.42, 0.15, ivory)
      box(u, 0.64, z - 1.6, 0.263, 0.69, 0.27, wall)
      for (const v of [0.993, 2.6]) box(u, v, z - 1.6, 0.299, 0.105, 0.3, ivory)
      box(u - s * 0.246, 2.445, z - 1.6, 0.111, 0.76, 0.14, ivory, -s * 0.78)
      box(u, 1.093, z - 0.91, 0.096, 0.088, 1.37, ivory)
      for (let i = 0; i < 5; i++) box(u, 0.706, z - 0.4 - i * 0.217, 0.054, 0.718, 0.054, ivory)
    }
    oval(x - 0.43, 1.35, z - 0.381, 0.082, 0.082, 0.085, gold)
    box(x, 1.31, z - 0.323, 0.45, 0.087, 0.088, gold)
    box(x + 0.947, 2.042, z - 0.25, 0.25, 0.427, 0.22, shadow)
    box(x + 0.947, 2.042, z - 0.283, 0.214, 0.314, 0.225, '#ffe898')
    cylinder(x + 0.947, 2.295, z - 0.228, 0.226, 0.139, shadow, 0.069)
    box(x, 2.716, z - 0.867, 2.949, 0.206, 1.95, roof)
    gable(x, 2.81, z - 1.828, 2.94, 0.97, 2.63, wall, roof)
    for (let j = 0; j < 3; j++) box(x, 3.012 + j * 0.123, z - 1.85, 0.803 - j * 0.14, 0.065, 0.066, roof)
  }
  function awning(x: number, z: number, w: number, color: string) {
    for (let i = 0; i < 11; i++) {
      const u = x + (w * (i - 5)) / 11,
        fabric = i % 2 ? ivory : color
      box(u, 2.535, z - 0.6, w / 11, 0.068, 1.193, fabric, 0, -0.339, false)
      box(u, 2.232, z - 1.156, w / 11, 0.246, 0.067, fabric, 0, 0, false)
      oval(u, 2.134, z - 1.156, w / 22, 0.132, 0.038, fabric)
    }
  }
  for (const [index, { x, z, door, height, paint, roof, trim }] of lots.entries()) {
    box(x, height / 2, z + 3.5, 9, height, 7, paint)
    box(x, 0.268, z, 9, 0.54, 0.146, '#b76656')
    for (let i = 0; i < 16; i++) {
      const u = x - 4.1 + ((i * 3.19) % 8.2)
      box(
        u,
        0.096 + 0.159 * (i % 3),
        z - 0.086,
        0.35,
        0.117,
        0.034,
        i % 2 ? '#944658' : '#e78560',
        0,
        0,
        false,
      )
    }
    for (const s of [-1, 1]) {
      box(x + 4.41 * s, height / 2, z, 0.17, height, 0.139, ivory)
      for (const d of [1.73, 5.21]) {
        box(x + s * 4.52, 1.68, z + d, 0.128, 1.54, 1.55, ivory)
        box(x + s * 4.59, 1.68, z + d, 0.041, 1.35, 1.367, '#77bfd2')
        box(x + s * 4.63, 1.68, z + d, 0.068, 1.403, 0.062, ivory)
      }
    }
    if (height > 5) {
      gable(x, height, z, 9, 2.257, 7, paint, roof)
      cylinder(x, 6.353, z - 0.097, 0.559, 0.21, ivory, 0.559, 'z')
      cylinder(x, 6.353, z - 0.222, 0.449, 0.074, roof, 0.449, 'z')
      for (const r of [0, Math.PI / 2]) box(x, 6.353, z - 0.28, 0.867, 0.069, 0.061, ivory, r)
      box(x, 3.278, z - 0.485, 9.5, 0.19, 1.317, roof, 0, -0.297)
      box(x, 3.052, z - 1.106, 9.51, 0.114, 0.113, ivory)
      for (const dx of [-2.897, 0, 2.897]) windowAt(x + dx, 4.59, z, 1.633, 1, roof, true)
      for (const s of [-1, 1]) {
        windowAt(x + s * 2.906, 1.737, z, 2.162, 2, roof)
        blooms(x + s * 2.906, 0.815, z - 0.443, 2.132, gold)
      }
    } else {
      longRoof(x, height, z, roof)
      if (!index) {
        windowAt(x + 1.86, 1.713, z, 3.39, 2, trim, true)
        blooms(x + 1.86, 0.753, z - 0.457, 3.656, '#ff4962')
        // Attic dormer tucked into the long slope.
        box(x + 1.91, 3.806, z + 1.333, 2.054, 1.674, 1.672, paint)
        gable(x + 1.91, 4.643, z + 0.497, 2.054, 0.922, 2.715, paint, roof)
        box(x + 1.91, 4.102, z + 0.461, 1.334, 1.019, 0.156, ivory)
        for (const s of [-1, 1]) box(x + 1.91 + s * 0.291, 4.102, z + 0.356, 0.503, 0.839, 0.07, '#58a1b9')
        box(x + 1.91, 4.092, z + 0.296, 1.166, 0.066, 0.059, ivory)
      } else {
        for (const dx of [-2.866, 0.104]) {
          const u = x + dx * Math.sign(door)
          windowAt(u, 1.618, z, 2.214, index === 2 ? 0 : 1, trim)
          if (index === 2) awning(u, z, 2.677, trim)
          else blooms(u, 0.701, z - 0.421, 2.32, '#ff8370')
        }
      }
    }
    chimney(x + (index % 2 ? 3.12 : -3.24), height + 2.464, z + 2.148)
    entry(x + door, z, paint, roof, trim)
  }
  // Set-back garage and a clear driveway for the family wagon.
  const x = 5.781,
    z = 24.247
  wagon(shop, x, 20.649)
  box(x, 1.474, z + 3, 4.589, 2.95, 6, '#ffe2ac')
  gable(x, 2.949, z, 4.589, 1.379, 6, '#ffcd85', lots[0].roof)
  for (let i = 0; i < 3; i++) box(x, 3.16 + 0.152 * i, z - 0.049, 0.871, 0.089, 0.129, shadow)
  box(x, 1.35, z - 0.069, 3.96, 2.71, 0.169, ivory)
  box(x, 1.296, z - 0.17, 3.704, 2.59, 0.065, shadow)
  for (let i = 0; i < 5; i++) box(x, 0.253 + i * 0.514, z - 0.212, 3.633, 0.483, 0.064, '#71b6a8')
  for (let i = -1; i <= 1; i++) {
    box(x + i * 1.115, 2.306, z - 0.264, 0.894, 0.354, 0.068, ivory)
    box(x + i * 1.115, 2.306, z - 0.309, 0.783, 0.267, 0.043, '#47758d')
  }
  box(x, -0.023, (z + 17.75) / 2, 4.076, 0.042, z - 17.75, '#eacaaa')
  for (const v of [19.68, 21.58, 23.48]) box(x, 0, v, 4.076, 0.004, 0.024, '#987880')
}

export function gardens(shop: Workshop, puff: Puff) {
  const { box, oval, cylinder, part } = shop
  const disc = new T.CircleGeometry(1, 16).rotateX(-Math.PI / 2)
  const bud = new T.SphereGeometry(1, 7, 5)
  function patch(x: number, z: number, w: number, d: number, color: string, y = -0.016) {
    part(disc, color, new T.Matrix4().makeScale(w, 1, d).setPosition(x, y, z))
  }
  function flower(x: number, z: number, h: number, color: string) {
    box(x, h / 2, z, 0.014, h, 0.014, '#51803e', 0, 0, false)
    for (const s of [-1, 1]) {
      const transform = new T.Matrix4()
        .makeRotationZ(s * 0.585)
        .scale(new T.Vector3(0.088, 0.037, 0.049))
        .setPosition(x + s * 0.071, h * 0.43, z)
      part(bud, s > 0 ? '#99c53e' : '#559432', transform)
    }
    for (let i = 0; i < 5; i++) {
      const a = i * Math.PI * 0.4
      part(
        bud,
        color,
        new T.Matrix4()
          .makeScale(0.044, 0.045, 0.045)
          .setPosition(x + 0.046 * Math.cos(a), h + 0.032 * Math.sin(a), z + 0.033 * Math.sin(a)),
      )
    }
    part(bud, gold, new T.Matrix4().makeScale(0.04, 0.04, 0.04).setPosition(x, h + 0.022, z - 0.025))
  }
  // Short runs of pickets follow the individual planting beds, behind the public walk.
  for (const [x, w] of [
    [-16.49, 6.17],
    [-9.062, 3.546],
    [0.866, 3.978],
    [10.49, 2.487],
    [16.746, 4.354],
    [28.936, 5.134],
    [-24.18, 3.615],
    [39.277, 5.369],
  ]) {
    const z = 18.308
    for (const y of [0.231, 0.543]) box(x, y, z + 0.058, w, 0.079, 0.077, '#cf986c')
    for (const s of [-1, 1]) {
      const u = x + (s * w) / 2
      box(u, 0.474, z, 0.149, 0.95, 0.156, ivory)
      box(u, 0.943, z, 0.215, 0.081, 0.217, ivory)
      cylinder(u, 1.04, z, 0.109, 0.131, ivory, 0.015)
    }
    const n = Math.round(w / 0.235)
    for (let i = 1; i < n; i++) {
      const u = x + w * (i / n - 0.5),
        h = 0.89 - 0.187 * Math.sin((Math.PI * i) / n)
      box(u, h / 2, z, 0.146, h, 0.071, ivory, 0, 0, false)
      box(u, h, z, 0.103, 0.103, 0.069, ivory, 0.785, 0, false)
    }
    for (let i = 0; i < w / 0.58; i++) {
      const u = x - w / 2 + 0.24 + i * 0.58,
        h = 0.451 + 0.176 * Math.cos(i * 1.35 + x)
      patch(u, z + 0.784, 0.848, 0.696, '#39674c', -0.015 + 0.001 * (i % 3))
      puff(u, h * 0.632, z + 0.887, 0.614, h, 0.506, '#32816b')
      puff(u - 0.133, h * 1.274, z + 0.789, 0.446, h * 0.688, 0.426, i % 2 ? '#8fbd4c' : '#6eae4b')
    }
    for (let i = 0; i < 8; i++)
      flower(
        x + w * 0.243 + 0.119 * i,
        18.061 + 0.087 * Math.sin(i * 3),
        0.181 + 0.184 * Math.cos(i * 2.311) ** 2,
        i % 3 ? ivory : '#ff6856',
      )
  }
  for (const [x, z, r] of [
    [-8.3, 21.5, 1.61],
    [9.05, 21.72, 1.333],
    [19.1, 22.64, 1.77],
    [-5.21, 22.19, 0.67],
    [3.038, 22.21, 0.551],
    [-17, 23.14, 1.537],
    [10.226, 24.07, 0.766],
    [16.34, 24.127, 0.916],
    [30, 22.06, 1.612],
    [-30.66, 23.49, 1.24],
    [37.623, 22.931, 1.067],
  ]) {
    patch(x, z, r + 0.29, r * 0.72, '#467847')
    for (let j = 0; j < 7; j++) {
      const a = j * 2.4,
        h = 0.313 + 0.186 * Math.sin(a) ** 2
      puff(
        x + Math.cos(a) * r * 0.744,
        0.284,
        z + Math.sin(a) * r * 0.364,
        0.616,
        h,
        0.548,
        j % 3 ? '#5a9940' : '#97c353',
      )
    }
  }
  for (const [i, lot] of lots.entries()) {
    const x = lot.x + lot.door + (lot.door > 0 ? 1.13 : -1.152),
      z = 18.116
    const paint = ['#ef5343', '#397ea2', '#74af88', '#da7849', '#639778', '#e9453b'][i]
    patch(x, z, 0.284, 0.244, '#49793c')
    box(x, 0.545, z, 0.128, 1.101, 0.129, '#96544a')
    box(x, 0.986, z, 0.436, 0.089, 0.701, ivory)
    box(x, 1.15, z, 0.398, 0.254, 0.611, paint)
    cylinder(x, 1.268, z, 0.199, 0.611, paint, 0.199, 'z')
    box(x, 1.25, z - 0.313, 0.265, 0.069, 0.023, shadow)
    box(x + 0.217, 1.393, z, 0.031, 0.309, 0.041, shadow)
    box(x + 0.217, 1.524, z - 0.059, 0.044, 0.106, 0.161, gold)
    for (let j = 0; j < 5; j++)
      flower(
        x + 0.247 * Math.cos(j * 2.46),
        z + 0.171 * Math.sin(j * 2.46),
        0.199 + 0.154 * Math.cos(j) ** 2,
        j % 2 ? '#ff7850' : ivory,
      )
  }
  // Grass breaks and loose clusters along the house side of the driveway.
  for (const [x, z] of [
    [3.27, 8.925],
    [2.784, 6.6],
    [-3.315, 7.648],
    [-4.448, 9.186],
    [6.556, 9.263],
    [14.194, 8.21],
    [16.791, 9.09],
  ]) {
    patch(x, z, 0.416, 0.344, '#689c44')
    for (let i = 0; i < 7; i++)
      flower(
        x + 0.31 * Math.cos(i * 2.38),
        z + 0.245 * Math.sin(i * 2.38),
        0.142 + 0.112 * Math.sin(3.2 * i + x) ** 2,
        i % 3 ? ivory : '#ff7845',
      )
  }
  for (let i = 0; i < 196; i++) {
    const x = -4.89 + 31.71 * ((i * 0.618034) % 1),
      z = 5.81 + 3.785 * ((i * 0.41385) % 1)
    if (Math.abs(x) < 2.64 || Math.abs(x - 15.45) < 1.07 || disturbedGrass(x, z)) continue
    patch(
      x,
      z,
      0.071 + 0.079 * Math.cos(i) ** 2,
      0.056,
      i % 3 ? '#95d05b' : '#73b54e',
      -0.018 + 0.0005 * (i % 4),
    )
    if (i % 3 === 0)
      for (const s of [-1, 0, 1])
        box(x + s * 0.041, 0.031, z, 0.024, 0.153, 0.019, s ? '#70a330' : '#96c842', -s * 0.659, 0, false)
  }
}
