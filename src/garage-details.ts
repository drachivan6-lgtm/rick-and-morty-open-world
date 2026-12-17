import * as T from 'three'
import { ParametricGeometry } from 'three/addons/geometries/ParametricGeometry.js'
import { printTexture } from './gallery'
import { texture, type Workshop } from './workshop'

const steel = '#9aa5a6', dark = '#41414b', cream = '#fff0c8'
const red = '#c94c35', brass = '#ce924d'

function sketchbook({ box, textured, cylinder }: Workshop) {
  // The pages bow up from a shared gutter on the rear counter.
  const x = -1.142, z = -5.095
  box(x, 0.974, z, 0.546, 0.021, 0.351, '#873d35')
  for (const s of [-1, 1]) {
    const center = x + s * 0.131
    box(center, 0.996, z, 0.258, 0.026, 0.332, '#dbc39a')
    const page = new ParametricGeometry((u, v, p) => {
      const curve = 0.021 * Math.sin(Math.PI * u)
      p.set(center + (u - 0.5) * 0.261, 1.01 + curve, z + (0.5 - v) * 0.329)
    }, 16, 1)
    textured(page, printTexture(s < 0 ? 'saturn' : 'orbits', 256, 288))
  }
  cylinder(-0.783, 0.977, -5.082, 0.013, 0.265, '#efa130', 0.013, 'z')
  cylinder(-0.783, 0.977, -4.929, 0.013, 0.041, cream, 0.002, 'z')
  cylinder(-0.783, 0.977, -4.907, 0.004, 0.009, dark, 0.001, 'z')
  cylinder(-0.783, 0.977, -5.221, 0.014, 0.015, steel, 0.014, 'z')
  cylinder(-0.783, 0.977, -5.241, 0.013, 0.026, '#e48885', 0.013, 'z')
}

export function benchDetails(shop: Workshop) {
  const { box, cylinder, part, wire, light, oval } = shop
  sketchbook(shop)
  // Pull cords hang just in front of the olive slats.
  for (const [z, y] of [[-3.082, 1.86], [-3.009, 2.035]]) {
    cylinder(-2.968, (2.813 + y) / 2, z, 0.005, 2.813 - y, '#d6bb87')
    cylinder(-2.968, y, z, 0.022, 0.082, '#e2af62', 0.013)
    cylinder(-2.968, y + 0.033, z, 0.017, 0.009, dark)
  }
  for (const [slat, z, length] of [
    [13, -1.975, 0.56], [11, -2.28, 0.82], [10, -1.946, 0.31],
    [9, -2.656, 0.29], [8, -2.132, 0.492], [3, -1.683, 0.203],
  ]) light(-3.006, 1.111 + slat * 0.099, z, 0.012, 0.009, length, '#ffe498')

  // Two coils and a bin of small fasteners hang off the pegboard.
  for (const [z, color] of [[-3.407, red], [-3.615, '#415876']] as const) {
    cylinder(-2.962, 2.135, z, 0.016, 0.174, steel, 0.017, 'x')
    for (let j = 0; j < 3; j++) {
      const loop = new T.TorusGeometry(0.081 + j * 0.005, 0.012, 6, 28)
      loop.scale(1, 1.55, 1).rotateY(Math.PI / 2)
      part(loop, color, new T.Matrix4().setPosition(-2.926 + j * 0.02, 2, z))
    }
    wire([[-2.9, 1.955, z + 0.082], [-2.9, 1.86, z + 0.048], [-2.897, 1.788, z + 0.043]], 0.011, color)
  }
  box(-2.945, 2.318, -3.539, 0.192, 0.117, 0.306, '#788282')
  box(-2.945, 2.379, -3.539, 0.165, 0.009, 0.274, dark, 0, 0, false)
  wire([[-3.04, 2.463, -3.539], [-2.982, 2.463, -3.539], [-2.967, 2.371, -3.539]], 0.012, steel)
  for (const z of [-3.627, -3.451]) cylinder(-2.842, 2.32, z, 0.012, 0.018, dark, 0.012, 'x')
  for (let j = 0; j < 5; j++) {
    const z = -3.643 + 0.052 * j
    cylinder(-2.948, 2.398, z, 0.024, 0.045, steel)
    cylinder(-2.948, 2.421, z, 0.011, 0.003, dark)
  }
  for (const [x, z] of [[-2.61, -1.67], [-2.545, -1.72], [-2.573, -1.586]]) {
    part(new T.CylinderGeometry(0.032, 0.032, 0.019, 6), steel, new T.Matrix4().setPosition(x, 0.974, z))
    cylinder(x, 0.984, z, 0.015, 0.003, dark)
  }
  // Patch cord between the two machines, tucked behind the glassware.
  for (const x of [-2.47, -2.213]) {
    cylinder(x, 1.079, x < -2.3 ? -4.756 : -4.868, 0.034, 0.053, brass, 0.033, 'z')
    oval(x, 1.079, x < -2.3 ? -4.724 : -4.837, 0.024, 0.024, 0.024, dark)
  }
  wire([[-2.47, 1.079, -4.72], [-2.45, 0.984, -4.635], [-2.36, 0.981, -4.658],
    [-2.222, 1.013, -4.763], [-2.213, 1.079, -4.837]], 0.014, red)
  // The folding rule and lamp socket stay above the long counter, clear of the bay wall.
  for (const s of [-1, 1]) {
    box(-3.066, 2.114, -0.164 + s * 0.064, 0.024, 0.498, 0.047, '#eab95f', 0, -s * 0.265)
    box(-3.064, 1.713, -0.164 + s * 0.069, 0.026, 0.354, 0.047, '#e8d8a8', 0, s * 0.34)
    cylinder(-3.042, 1.878, -0.164 + s * 0.127, 0.022, 0.028, steel, 0.022, 'x')
  }
  cylinder(-3.109, 2.345, -0.164, 0.024, 0.19, dark, 0.026, 'x')
  box(-3.111, 1.541, 0.545, 0.107, 0.253, 0.181, '#a3a879')
  cylinder(-3.045, 1.578, 0.545, 0.051, 0.037, cream, 0.051, 'x')
  cylinder(-3.011, 1.578, 0.545, 0.031, 0.064, dark, 0.024, 'x')
  wire([[-2.98, 1.578, 0.545], [-2.951, 1.491, 0.584], [-2.99, 1.056, 0.845],
    [-2.811, 0.991, 1.19]], 0.011, dark)
  // Leave the return by the open door clear except for a paper and two gears.
  const paper = printTexture('stars', 224, 224)
  shop.decal(-1.32, 0.966, 1.144, 0.303, 0.338, 0, paper, true).rotateZ(-0.22)
  for (const [x, z, r] of [[-1.653, 1.073, 0.069], [-1.583, 1.21, 0.046]]) {
    cylinder(x, 0.979, z, r, 0.031, steel)
    cylinder(x, 0.996, z, r * 0.34, 0.005, dark)
    for (let i = 0; i < 10; i++) {
      const pose = new T.Matrix4().makeRotationY(i * Math.PI / 5).setPosition(x, 0.979, z)
      part(new T.BoxGeometry(0.022, 0.026, 0.018).translate(r, 0, 0), steel, pose)
    }
  }
}

function sock({ textured }: Workshop) {
  // Follow the lid, roll over its front edge, then bend at the ankle.
  const path = new T.CatmullRomCurve3([
    [0.943, 1.068, -4.926], [0.931, 1.068, -4.766], [0.929, 1.048, -4.673],
    [0.935, 0.991, -4.66], [0.956, 0.81, -4.661], [0.946, 0.754, -4.657],
    [0.884, 0.68, -4.645], [0.842, 0.636, -4.632],
  ].map(p => new T.Vector3(...p)))
  const fabric = new ParametricGeometry((u, v, p) => {
    path.getPointAt(v, p)
    const along = path.getTangentAt(v)
    const across = new T.Vector3(1, 0, 0).addScaledVector(along, -along.x).normalize()
    const normal = new T.Vector3().crossVectors(along, across)
    const angle = 2 * Math.PI * u
    const end = Math.sqrt(1 - Math.max(0, (v - 0.91) / 0.09) ** 2)
    const heel = Math.exp(-(((v - 0.74) * 22) ** 2))
    p.addScaledVector(across, (0.068 + heel * 0.01) * end * Math.cos(angle))
    p.addScaledVector(normal, (0.012 + heel * 0.007) * end * Math.sin(angle))
  }, 16, 44)
  const knit = texture(128, 512, c => {
    c.fillStyle = '#fff6da'
    c.fillRect(0, 0, 128, 512)
    c.fillStyle = '#cd493a'
    for (const y of [265, 290]) c.fillRect(0, y, 128, 16)
    c.fillStyle = '#d9b6a2'
    c.fillRect(0, 0, 128, 42)
    c.fillStyle = '#8d654827'
    for (let x = 0; x < 128; x += 8) c.fillRect(x, 0, 1, 512)
  })
  textured(fabric, knit).material.side = T.DoubleSide
}

export function laundryDetails(shop: Workshop) {
  const { box, cylinder, wire, decal, part } = shop
  // Four sides leave a real recess in the enamel basin.
  const x = -0.04, z = -5.14
  box(x, 0.643, z, 0.994, 0.061, 0.795, '#978f83')
  cylinder(x, 0.675, z, 0.067, 0.006, dark)
  for (const s of [-1, 1]) {
    box(x + s * 0.466, 0.821, z, 0.07, 0.341, 0.796, '#b9b3a5')
    box(x, 0.821, z + s * 0.367, 0.878, 0.341, 0.063, '#b9b3a5')
    box(x + s * 0.471, 0.991, z, 0.096, 0.038, 0.843, '#dacdbb')
    box(x, 0.991, z + s * 0.379, 0.855, 0.038, 0.088, '#dacdbb')
    const tap = -0.05 + s * 0.23
    for (const a of [-1, 1])
      box(tap, 1.13, -5.337, 0.038, 0.163, 0.044, '#77aeae', a * Math.PI / 4)
    cylinder(tap, 1.13, -5.311, 0.023, 0.012, s < 0 ? '#d17868' : '#6898b6', 0.023, 'z')
  }
  wire([[x, 0.62, z], [x, 0.27, z], [x, 0.187, -5.26], [x, 0.351, -5.398],
    [x, 0.364, -5.597]], 0.051, steel, 24, 12)
  for (const y of [0.53, 0.343]) cylinder(x, y, z, 0.065, 0.043, '#67707a')

  for (const machine of [0.994, 1.974]) {
    const knob = machine - 0.263
    for (let j = -4; j <= 4; j++) {
      const t = j * 0.47
      box(knob + 0.082 * Math.sin(t), 1.12 + 0.082 * Math.cos(t), -5.333,
        0.008, 0.021, 0.043, dark, -t, 0, false)
    }
    box(knob + 0.014, 1.142, -5.275, 0.01, 0.053, 0.009, cream, -0.54, 0, false)
  }
  sock(shop)
  for (let i = 0; i < 3; i++) {
    const y = 1.099 + i * 0.084, tx = 1.224 + 0.013 * Math.sin(i * 3.8)
    const tone = ['#89c2b6', '#f7be57', '#e69398'][i]
    box(tx, y, -5.072, 0.359, 0.084, 0.323, tone)
    cylinder(tx - 0.16, y, -5.072, 0.041, 0.321, tone, 0.041, 'z')
    box(tx + 0.022, y, -4.91, 0.296, 0.009, 0.005, '#6d4d47', 0, 0, false)
  }
  // Folded carton top and screw cap, with the printed panel facing the bay.
  const soap = '#2ab8ae'
  box(1.69, 1.214, -4.913, 0.261, 0.354, 0.207, soap)
  const fold = new T.CylinderGeometry(0.12, 0.12, 0.26, 3)
  fold.rotateY(Math.PI / 2).rotateZ(Math.PI / 2).scale(1, 0.667, 1)
  part(fold, soap, new T.Matrix4().setPosition(1.69, 1.43, -4.913))
  box(1.69, 1.523, -4.913, 0.261, 0.032, 0.019, cream)
  part(new T.CylinderGeometry(0.037, 0.037, 0.03, 20).rotateX(0.86), cream,
    new T.Matrix4().setPosition(1.746, 1.46, -4.853))
  decal(1.69, 1.214, -4.807, 0.249, 0.336, 0, printTexture('suds', 224, 256))
}

export function rackDetails({ box, cylinder, wire, textured }: Workshop) {
  // The tub sits high enough to be seen above the time travel box.
  textured(new T.CircleGeometry(0.146, 40).rotateY(-Math.PI / 2).translate(2.466, 2.344, -1.24),
    printTexture('mission', 256, 256))
  for (const [front, top, z, depth, width] of [
    [2.553, 1.164, -2.28, 0.43, 0.606],
    [2.525, 0.56, -1, 0.49, 0.632],
  ]) {
    box(front + depth / 2, top + 0.002, z, depth, 0.006, 0.106, '#d6aa6a', 0, 0, false)
    box(front, top - 0.055, z, 0.006, 0.111, 0.106, '#d6aa6a', 0, 0, false)
    for (const s of [-1, 1]) {
      box(front, top - 0.284, z + s * (width / 2 - 0.045), 0.006, 0.081, 0.064, '#d6aa6a', 0, 0, false)
      box(front + depth / 2, top, z + s * width / 4, 0.006, 0.005, width / 2 - 0.11, '#5d4031', 0, 0, false)
    }
  }
  box(2.512, 0.518, -2.134, 0.041, 0.121, 0.093, steel)
  cylinder(2.482, 0.517, -2.134, 0.012, 0.024, dark, 0.012, 'x')
  wire([[2.77, 0.596, -2.304], [2.77, 0.674, -2.293], [2.77, 0.68, -2.134],
    [2.77, 0.674, -1.975], [2.77, 0.596, -1.964]], 0.016, dark)
  const loop = Array.from({ length: 25 }, (_, i) => {
    const a = i * Math.PI / 12
    return [2.632 + 0.13 * Math.cos(a), 0.174, -1.542 + 0.132 * Math.sin(a)]
  })
  wire(loop, 0.012, red, 28)
  cylinder(2.502, 0.174, -1.542, 0.02, 0.061, steel, 0.02, 'z')
}
