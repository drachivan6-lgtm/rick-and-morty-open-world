import * as T from 'three'
import { kit, mount, type Kit } from './lab-kit'

// Model in millimetres, facing +Z. The lift animates the parent in metres.
const ink = '#281e32',
  crease = '#755260',
  hair = '#b7dafa',
  skin = '#ffdabd'
const suit = '#89bdc1',
  binding = '#416376'
type Point = [number, number, number]
type Ring = [y: number, width: number, depth: number, z: number]

function surface(k: Kit, rings: Point[][], color: string) {
  const count = rings[0].length
  const indices = []
  for (let i = 0; i < rings.length - 1; i++)
    for (let j = 0; j < count; j++) {
      const a = i * count + j,
        b = i * count + ((j + 1) % count)
      indices.push(a, b, a + count, b, b + count, a + count)
    }
  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.Float32BufferAttribute(rings.flat(2), 3))
  g.setIndex(indices)
  g.computeVertexNormals()
  k.part(g, color, 0, 0, 0)
}

function profile(k: Kit, rings: Ring[], color: string, sides = 24) {
  surface(
    k,
    rings.map(([y, w, d, z]) =>
      Array.from({ length: sides }, (_, i): Point => {
        const a = (i * Math.PI * 2) / sides
        return [w * Math.sin(a), y, z + d * Math.cos(a)]
      }),
    ),
    color,
  )
}

function stroke(k: Kit, points: Point[], radius: number, color = ink) {
  const path = new T.CatmullRomCurve3(points.map(p => new T.Vector3(...p)))
  k.part(new T.TubeGeometry(path, points.length * 3, radius, 8), color, 0, 0, 0)
}

// Draw one continuous swept silhouette around the skull. The outline runs
// clockwise from the nape, with a valley, a curved edge and a tip per lock.
function crown(k: Kit, size: Size) {
  const adult = size === 'adult'
  const crest = adult
    ? [
        [-272, 281], [-115, 227], [-103, 423], [17, 286], [164, 404], [149, 209], [287, 266],
      ]
    : size === 'child'
      ? [
          [-292, 285], [-127, 227], [-169, 465], [26, 294], [97, 411], [171, 207], [304, 231],
        ]
      : [
          [-343, 201], [-161, 202], [-221, 433], [38, 264], [82, 389], [175, 196], [320, 180],
        ]
  const locks = [
    [-63, -169], [-132, -211], [-126, -152], [-220, -179], [-177, -112], [-291, -115], [-217, -48],
    [-349, -9], [-216, 47], [-339, 123], [-194, 152],
    ...crest,
    [210, 111], [352, 85], [217, 19], [313, -48], [193, -71], [241, -156], [146, -133], [151, -210],
    [82, -179], [44, -221],
  ]
  // Stagger the depth of the locks so the silhouette also reads in profile.
  const depths = [-147, -208, -243, -266, -280, -230, -119, -188, -232, -286, -249, -243, -195, -164]
  const rim: Point[] = []
  for (let i = 0; i < locks.length; i++) {
    const [x, y] = locks[i],
      [u, v] = locks[(i + 1) % locks.length]
    const tip = i % 2 === 1
    const z = tip ? depths[(i - 1) / 2] : -91
    const next = tip ? -91 : depths[i / 2]
    for (const t of [0, 0.33, 0.67]) {
      const bend = (tip ? 0.28 : -0.37) * t * (1 - t)
      rim.push([x + (u - x) * t + (v - y) * bend, y + (v - y) * t - (u - x) * bend, z + (next - z) * t])
    }
  }
  // Loft the broad bases into a rounded back, leaving the points sharp.
  const band = (radius: number, mix: number, z: number, height = 0) =>
    rim.map(([x, y, d]): Point => {
      const scale = (radius / Math.hypot(x, y)) * (1 - mix) + mix
      return [x * scale, height + y * scale, z + (d + 93) * mix]
    })
  const patch = (r: number, z: number) =>
    rim.map(([x, y]): Point => {
      const a = Math.atan2(y, x)
      return [r * Math.cos(a), 114 + r * (0.66 * Math.sin(a) - 0.07 * Math.cos(4 * a)), z]
    })
  surface(
    k,
    [
      band(0, 0, 52),
      band(148, 0, 39),
      band(183, 0.15, 0),
      band(184, 0.75, -62),
      rim,
      band(184, 0.62, -132),
      band(174, 0, -176, 21),
      ...(adult ? [patch(83, -212)] : [band(127, 0, -206, 33), band(67, 0, -220, 41), band(0, 0, -224, 44)]),
    ],
    hair,
  )
  if (adult) {
    surface(k, [patch(83, -212), patch(77, -214)], ink)
    surface(k, [patch(77, -214), patch(43, -220), patch(0, -222)], skin)
  }
}

function features(k: Kit, size: Size) {
  const adult = size === 'adult',
    tiny = size === 'small'
  crown(k, size)
  const skull: Ring[] = [
    [-231, 0, 0, 59], [-225, 46, 40, 59], [-210, 84, 72, 58], [-186, 113, 92, 57], [-151, 135, 110, 55],
    [-100, 146, 123, 52], [-40, 150, 129, 50], [38, 152, 132, 49], [99, 148, 128, 48],
    [143, 136, 118, 46], [178, 114, 99, 44], [205, 83, 73, 42], [222, 46, 41, 40], [229, 0, 0, 39],
  ]
  profile(k, skull, skin, 44)
  // Place the drawn features on the same cross-sections as the cheeks.
  function onFace(x: number, y: number, lift = 1): Point {
    const i = skull.findIndex(([h]) => h >= y)
    const [h, w, d, z] = skull[i - 1],
      [top, a, b, c] = skull[i]
    const t = (y - h) / (top - h)
    const u = x / T.MathUtils.lerp(w, a, t)
    return [x, y, T.MathUtils.lerp(z, c, t) + T.MathUtils.lerp(d, b, t) * Math.sqrt(1 - u * u) + lift]
  }
  function line(points: number[][], width: number, color = ink) {
    stroke(
      k,
      points.map(([x, y]) => onFace(x, y)),
      width,
      color,
    )
  }
  for (const s of [-1, 1]) {
    k.oval(s * 149, -69, 54, 35, 40, 25, skin)
    stroke(
      k,
      [
        [s * 167, -70, 76],
        [s * 163, -54, 77],
        [s * 152, -52, 79],
        [s * 148, -66, 79],
      ],
      3,
      crease,
    )
    // Sleeping lids and eye bags follow the cheek round to the temples.
    line(
      [
        [s * 9, 8],
        [s * 44, 1],
        [s * 89, 0],
        [s * 121, 5],
        [s * 142, 14],
      ],
      5.2,
    )
    if (!tiny)
      line(
        [
          [s * 31, -31],
          [s * 62, -46],
          [s * 95, -45],
          [s * 122, -28],
        ],
        3.4,
      )
    if (adult) {
      line(
        [
          [s * 25, 48],
          [s * 59, 57],
          [s * 87, 56],
          [s * 114, 46],
        ],
        2.8,
        crease,
      )
      line(
        [
          [s * 89, -55],
          [s * 110, -51],
          [s * 131, -35],
        ],
        2.2,
        crease,
      )
      line(
        [
          [s * 75, -118],
          [s * 94, -134],
          [s * 91, -147],
          [s * 77, -152],
        ],
        3,
      )
    }
  }
  // A single arched blue brow with rounded tips and a narrow ink border.
  const brow = (radius: number, lift: number) => {
    const edge: Point[] = []
    for (const s of [1, -1]) {
      for (let i = -10; i <= 10; i++) {
        const x = s * i * 11
        edge.push(onFace(x, 101 - 17 * (x / 110) ** 2 + s * radius, lift))
      }
      for (let j = 1; j < 10; j++) {
        const a = (j * Math.PI) / 10
        edge.push(onFace(s * (110 + radius * Math.sin(a)), 84 + s * radius * Math.cos(a), lift))
      }
    }
    return edge.reverse()
  }
  surface(k, [brow(18, -3), brow(18, 4), brow(13, 7)], ink)
  surface(k, [brow(13, 7), brow(8, 10), brow(0, 11)], hair)
  if (adult)
    line(
      [
        [-65, 149], [-24, 144], [28, 143], [62, 147],
      ],
      2.7,
      crease,
    )
  const length = adult ? 1 : tiny ? 0.56 : 0.78
  const nose: Ring[] = [
    [-99, 0, 0, 212], [-94, 12, 14, 211], [-82, 18, 22, 208], [-65, 19, 29, 200], [-34, 15, 27, 186],
    [-12, 10, 16, 178], [0, 0, 0, 174],
  ]
  profile(
    k,
    nose.map(([y, w, d, z]) => [y * length, w, d, 178 + (z - 178) * length]),
    skin,
  )
  stroke(
    k,
    [
      [-13, -29, 204], [-18, -71, 211], [-12, -92, 220], [0, -98, 218], [13, -92, 218], [18, -72, 212],
      [13, -29, 204],
    ].map(([x, y, z]) => [x, y * length, 178 + (z - 178) * length]),
    3,
  )
  const mouth = adult ? 134 : 119,
    width = adult ? 78 : tiny ? 44 : 68
  line(
    [-1, -0.65, 0, 0.65, 1].map(t => [t * width, -mouth - 8 * t * t]),
    4,
  )
  if (adult)
    line(
      [
        [-27, -167], [0, -170], [30, -166],
      ],
      2.3,
      crease,
    )
  k.finish()
}

const poses = {
  adult: {
    hip: -65,
    scale: 1,
    yaw: -1.94,
    head: [0, 899, 135],
    pitch: 0.37,
    roll: 0.18,
    width: 1.055,
    height: 1,
  },
  child: {
    hip: -285,
    scale: 0.64,
    yaw: -2.41,
    head: [-9, 1072, 132],
    pitch: 0.24,
    roll: 0.08,
    width: 1.21,
    height: 1.09,
  },
  small: {
    hip: -159,
    scale: 0.38,
    yaw: -2.71,
    head: [0, 1076, 175],
    pitch: 0.21,
    roll: 0.16,
    width: 0.84,
    height: 0.81,
  },
} as const
type Size = keyof typeof poses

// Taper each straight stretch independently, so even tightly folded knees
// and elbows keep a definite corner.
function limb(k: Kit, a: Point, b: Point, r: number, end: number, color = skin) {
  const axis = new T.Vector3(...b).sub(new T.Vector3(...a))
  const g = new T.CylinderGeometry(end, r, axis.length(), 12, 1, true)
  g.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), axis.normalize()))
  k.part(g, color, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2)
}

function arm(k: Kit, size: Size, s: number) {
  const tiny = size === 'small',
    child = size === 'child'
  const shoulder: Point = [s * 110, 563, 34]
  const elbow: Point = tiny ? [s * 286, 327, 137] : child ? [s * 214, 242, -38] : [s * 241, 252 + s * 22, -74]
  const wrist: Point = tiny
    ? [s * 205, 536 + s * 38, 365]
    : child
      ? [s * 235, -92, -4 + s * 32]
      : [s * 219, -27 + s * 21, 183 + s * 41]
  const r = tiny ? 44 : 33
  limb(k, shoulder, elbow, r + 4, r)
  k.oval(...shoulder, r + 4, r + 4, r + 4, skin)
  k.oval(...elbow, r, r, r, skin)
  limb(k, elbow, wrist, r, r - 5)
  k.oval(...wrist, r - 5, r - 5, r - 5, skin)
  const [x, y, z] = wrist
  if (tiny) {
    k.oval(x - s * 19, y + 16, z + 26, 62, 52, 55, skin)
    for (let i = 0; i < 4; i++) k.oval(x + s * (i * 23 - 63), y + 29, z + 61, 16, 31, 24, skin, -s * 0.36)
    k.oval(x - s * 54, y + 4, z + 50, 23, 23, 38, skin)
    return
  }
  k.oval(x, y - 38, z + 13, 39, 57, 25, skin, -s * 0.06)
  limb(k, [x - s * 21, y - 27, z + 14], [x - s * 58, y - 79, z + 37], 15, 9)
  k.oval(x - s * 58, y - 79, z + 37, 9, 10, 9, skin)
  for (let j = 0; j < 4; j++) {
    const u = s * (j - 1.5)
    const tip: Point = [x + u * 24, y - [142, 154, 144, 122][j], z + 21 - j * 5]
    stroke(k, [[x + u * 19, y - 61, z + 13], [x + u * 23, y - 96, z + 26], tip], 9, skin)
    k.oval(...tip, 9, 10, 9, skin)
  }
}

function leg(k: Kit, size: Size, s: number) {
  const tiny = size === 'small',
    child = size === 'child'
  const hip: Point = [s * 65, 16, -42]
  const knee: Point = tiny
    ? [s * 150, 214 + s * 73, 351]
    : child
      ? [s * 111, -309 + s * 36, 218]
      : [s * 118, -412 + s * 18, 109 + s * 21]
  const ankle: Point = tiny
    ? [s * 152, -72 + s * 93, 329 + s * 83]
    : child
      ? [s * 105, -667 + s * 35, -9]
      : [s * 145, -847 + s * 14, 56 + s * 53]
  const r = tiny ? 61 : child ? 51 : 43
  const hem = new T.Vector3(...hip).lerp(new T.Vector3(...knee), 0.32).toArray()
  const trim = new T.Vector3(...hip).lerp(new T.Vector3(...knee), 0.36).toArray()
  limb(k, hip, hem, 65, r + 10, suit)
  limb(k, hem, trim, r + 10, r + 5, binding)
  limb(k, trim, knee, r + 5, r)
  k.oval(...knee, r, r, r, skin)
  limb(k, knee, ankle, r, r - 7)
  const [x, y, z] = ankle
  k.oval(x, y - 8, z, r - 6, r, r - 6, skin)
  k.oval(x + s * 14, y - 32, z + 52, r + 5, 31, 91, skin)
  for (let j = 0; j < 5; j++) {
    k.oval(x + s * (j * 17 - 11), y - 42, z + 137 - j * 6, 14 - j, 17 - j, 24 - j * 2, skin)
  }
}

export function sleeper(row: T.Group, size: Size, x: number, z: number) {
  const pose = poses[size]
  const figure = mount(row, 'Clone ' + size, x, 1.38, z, pose.yaw)
  const body = mount(figure, 'Sleeper body', 0, pose.hip / 1000, 0)
  body.scale.setScalar(pose.scale / 1000)
  const k = kit(body, true)
  // A slouch through the shoulders and waist, with a close-fitting suit.
  profile(
    k,
    [
      [-65, 0, 0, -38], [-53, 85, 62, -41], [-25, 116, 82, -42], [30, 128, 95, -42], [108, 117, 86, -32],
      [236, 109, 80, -24], [406, 126, 91, 2], [538, 139, 96, 26], [583, 137, 87, 36], [612, 116, 75, 43],
      [635, 58, 51, 53], [639, 0, 0, 53],
    ],
    suit,
  )
  limb(k, [0, 608, 48], [0, pose.head[1], pose.head[2]], 48, 45)
  k.drum(0, 632, 53, 64, 16, binding)
  for (const s of [-1, 1]) {
    // Paired telemetry contacts from the suspension study.
    k.oval(s * 61, 532, 112, 23, 23, 10, binding)
    k.oval(s * 61, 532, 119, 16, 16, 7, '+#a0fff0')
    k.oval(s * 61, 532, 124, 9, 9, 5, ink)
    stroke(
      k,
      [
        [s * 61, 531, 124],
        [s * 59, 489, 109],
        [s * 67, 434, 86],
        [s * 82, 382, 55],
      ],
      3,
      binding,
    )
    arm(k, size, s)
    leg(k, size, s)
  }
  k.finish()
  const head = mount(body, 'Sleeper head', pose.head[0], pose.head[1], pose.head[2])
  head.rotation.set(pose.pitch, 0.11, pose.roll, 'YXZ')
  head.scale.set(pose.width, pose.height, pose.width).divideScalar(pose.scale)
  features(kit(head, true), size)
  return figure
}
