import { CatmullRomCurve3, CircleGeometry, Vector3 } from 'three'
import { printTexture } from './gallery'
import type { Workshop } from './workshop'

const walnut = '#713c30',
  maple = '#a4613d',
  cream = '#fff2d6',
  brass = '#d7a348'

export function hallFurniture({ box, cylinder, oval, wire }: Workshop) {
  // Narrow entry table, with a ceramic planter and a push-button phone.
  for (const x of [13.876, 14.206])
    for (const z of [-7.87, -6.49]) box(x, 0.358, z, 0.067, 0.716, 0.067, walnut)
  box(14.044, 0.775, -7.182, 0.49, 0.074, 1.61, maple)
  box(14.044, 0.641, -7.182, 0.426, 0.205, 1.48, walnut)
  box(14.044, 0.154, -7.182, 0.369, 0.045, 1.424, maple)
  for (const z of [-7.544, -6.82]) {
    box(14.262, 0.642, z, 0.033, 0.164, 0.682, maple)
    oval(14.302, 0.642, z, 0.034, 0.028, 0.03, brass)
  }
  for (let i = 0; i < 3; i++)
    box(
      14.039,
      0.209 + 0.065 * i,
      -6.786 - i * 0.036,
      0.28,
      0.061,
      0.401,
      ['#648c83', '#c47b4e', '#d1aa6c'][i],
    )
  cylinder(14.037, 0.977, -7.587, 0.121, 0.33, '#769d9b', 0.168)
  cylinder(14.037, 1.115, -7.587, 0.176, 0.046, '#476f77')
  cylinder(14.037, 1.143, -7.587, 0.154, 0.014, walnut)
  box(14.064, 0.856, -6.804, 0.236, 0.089, 0.283, '#3c434b')
  box(14.059, 0.907, -6.74, 0.179, 0.013, 0.111, '#829795')
  for (let i = 0; i < 12; i++)
    box(
      14.009 + (i % 4) * 0.034,
      0.918,
      -6.77 + Math.floor(i / 4) * 0.032,
      0.022,
      0.011,
      0.022,
      cream,
      0,
      0,
      false,
    )
  box(14.065, 0.935, -6.873, 0.284, 0.049, 0.071, '#252633')
  for (const x of [13.948, 14.182]) box(x, 0.918, -6.873, 0.074, 0.088, 0.083, '#2d3340')
  const cord = new CatmullRomCurve3([
    new Vector3(14.19, 0.935, -6.872), new Vector3(14.322, 0.906, -6.921),
    new Vector3(14.34, 0.603, -6.818), new Vector3(14.319, 0.916, -6.755),
    new Vector3(14.152, 0.87, -6.744),
  ])
  wire(cord.getSpacedPoints(104).map((p, i) => [
    p.x + 0.009 * Math.cos(i * 1.57), p.y, p.z + 0.009 * Math.sin(i * 1.57),
  ]), 0.005, '#33313b', 164, 5)

  // Hooks and a slotted laundry basket in the recess by the door.
  box(14.255, 1.657, -1.815, 0.834, 0.146, 0.066, walnut)
  for (const x of [13.97, 14.255, 14.535]) {
    wire(
      [
        [x, 1.663, -1.848],
        [x, 1.611, -1.9],
        [x, 1.651, -1.946],
      ],
      0.014,
      '#514847',
    )
    oval(x, 1.655, -1.946, 0.02, 0.019, 0.021, brass)
  }
  box(14.183, 0.047, -2.166, 0.61, 0.089, 0.428, cream)
  box(14.183, 0.211, -2.166, 0.563, 0.314, 0.38, '#5d7892')
  for (const y of [0.202, 0.362]) box(14.183, y, -2.166, 0.638, 0.043, 0.468, cream)
  for (const s of [-1, 1]) {
    for (let i = 0; i < 16; i++)
      box(13.886 + i * 0.0396, 0.216, -2.166 + s * 0.209, 0.019, 0.309, 0.023, cream, 0, 0, false)
    for (let i = 0; i < 10; i++)
      box(14.183 + s * 0.299, 0.216, -2.355 + i * 0.042, 0.02, 0.309, 0.019, cream, 0, 0, false)
  }
  // Mirror, opposite the dining room opening.
  box(17.047, 1.611, -1.794, 0.792, 0.882, 0.063, walnut)
  box(17.047, 1.611, -1.832, 0.717, 0.806, 0.02, '#a4ced2')
  for (const x of [16.988, 17.093]) box(x, 1.611, -1.845, 0.037, 0.729, 0.005, '#d4e5e0', -0.43, 0, false)
}

export function china({ box, cylinder, oval, wire, textured, decal }: Workshop) {
  box(7.691, 1.141, -5.875, 0.035, 0.337, 0.315, maple)
  decal(7.711, 1.168, -5.875, 0.273, 0.23, Math.PI / 2, printTexture('cabin', 220, 184))
  // Serving pot and handle, saucers, two brass candlesticks and a display plate.
  cylinder(7.843, 0.991, -5.444, 0.078, 0.037, '#638484')
  oval(7.843, 1.134, -5.444, 0.134, 0.144, 0.142, '#dae5d3')
  cylinder(7.843, 1.251, -5.444, 0.106, 0.04, '#638484', 0.06)
  oval(7.843, 1.285, -5.444, 0.031, 0.029, 0.031, brass)
  wire(
    [
      [7.843, 1.217, -5.547],
      [7.843, 1.231, -5.644],
      [7.843, 1.111, -5.665],
      [7.843, 1.072, -5.542],
    ],
    0.018,
    cream,
  )
  wire(
    [
      [7.843, 1.104, -5.351],
      [7.843, 1.145, -5.27],
      [7.843, 1.235, -5.211],
    ],
    0.029,
    cream,
  )
  for (const z of [-5.476, -5.342]) {
    cylinder(7.784, 2.1, z, 0.059, 0.053, brass, 0.021)
    cylinder(7.784, 2.194, z, 0.017, 0.151, brass)
    cylinder(7.784, 2.291, z, 0.017, 0.055, brass, 0.047)
    cylinder(7.784, 2.388, z, 0.021, 0.162, cream)
  }
  cylinder(7.769, 2.26, -5.071, 0.183, 0.032, cream, 0.182, 'x')
  cylinder(7.787, 2.26, -5.071, 0.151, 0.008, '#669598', 0.151, 'x')
  textured(
    new CircleGeometry(0.145, 40).rotateY(Math.PI / 2).translate(7.793, 2.26, -5.071),
    printTexture('sunflowerChina', 256, 256),
  )
  for (const z of [-5.12, -5.004]) box(7.788, 2.111, z, 0.216, 0.068, 0.023, walnut)
}

export function loungeDetails({ box, cylinder, oval, wire, decal }: Workshop) {
  // Framed snapshots face the passage behind the couch.
  for (const [z, w, h, tint, subject] of [
    [-12.879, 0.222, 0.278, '#608579', 'dog'],
    [-12.595, 0.277, 0.197, walnut, 'coast'],
  ] as const) {
    box(11.309, 0.736 + h / 2, z, 0.042, h, w, tint)
    box(11.383, 0.814, z, 0.029, 0.185, 0.033, walnut, 0.54)
    decal(11.286, 0.736 + h / 2, z, w - 0.036, h - 0.034, -Math.PI / 2, printTexture(subject, 240, 216))
  }
  for (let i = 0; i < 3; i++) {
    const z = -11.674 + i * 0.128
    cylinder(11.318, 0.759, z, 0.051, 0.046, '#5d9998', 0.033)
    oval(11.318, 0.824, z, 0.053, 0.066, 0.054, '#8dc1b0')
    cylinder(11.318, 0.894, z, 0.029, 0.037, '#528d94', 0.038)
  }
  // Lamp trim and cord.
  for (const [y, r] of [
    [1.14, 0.279],
    [1.468, 0.178],
  ])
    cylinder(11.65, y, -10.119, r, 0.018, '#bb945f')
  cylinder(11.65, 0.714, -10.119, 0.129, 0.045, walnut)
  wire(
    [
      [11.554, 0.713, -10.119],
      [11.252, 0.695, -10.119],
      [11.269, 0.081, -10.126],
      [11.69, 0.033, -10.811],
    ],
    0.008,
    '#584134',
  )
  // Coffee mug, coaster and two magazines.
  cylinder(13.779, 0.459, -11.575, 0.109, 0.016, walnut)
  cylinder(13.779, 0.554, -11.575, 0.067, 0.176, '#457f87', 0.078)
  cylinder(13.779, 0.644, -11.575, 0.067, 0.005, '#542c25')
  wire(
    [
      [13.838, 0.603, -11.575],
      [13.899, 0.593, -11.575],
      [13.907, 0.54, -11.575],
      [13.842, 0.511, -11.575],
    ],
    0.013,
    '#457f87',
  )
  box(13.747, 0.463, -12.728, 0.321, 0.02, 0.215, '#9b453f')
  box(13.71, 0.483, -12.699, 0.318, 0.018, 0.227, cream)
  decal(
    13.71,
    0.494,
    -12.699,
    0.224,
    0.315,
    0,
    printTexture('orbit', 300, 410),
    true,
  ).rotation.set(-Math.PI / 2, 0, Math.PI / 2)

  // Tapered cabinet feet and the disc console.
  for (const z of [-13.776, -10.664])
    for (const x of [16.715, 17.177])
      box(x, 0.071, z, 0.074, 0.142, 0.084, walnut, 0, z < -12 ? -0.136 : 0.136)
  box(16.929, 0.753, -13.534, 0.364, 0.134, 0.524, '#44444e')
  box(16.739, 0.775, -13.53, 0.021, 0.021, 0.364, '#262633')
  cylinder(16.736, 0.728, -13.367, 0.011, 0.02, '#8fdc8b', 0.011, 'x')

  // A couple of rentals from the same collection as the upstairs posters.
  for (const [i, color] of ['#2b2838', '#b13b32', '#383245'].entries()) {
    const z = -13.526 + 0.016 * Math.sin(i * 4)
    box(16.93, 0.834 + i * 0.028, z, 0.229, 0.028, 0.165, color, 0, 0, false)
    box(16.814, 0.834 + i * 0.028, z, 0.004, 0.012, 0.117, cream, 0, 0, false)
  }
  decal(16.93, 0.905, -13.51, 0.154, 0.218, 0, printTexture('devil'), true)
    .rotation.set(-Math.PI / 2, 0, -Math.PI / 2)
  box(17.078, 0.805, -13.88, 0.039, 0.24, 0.17, '#2b2838')
  decal(17.057, 0.805, -13.88, 0.159, 0.224, -Math.PI / 2, printTexture('mollusk'))

  // A lower shelf and a fruit bowl under the mirror.
  box(9.04, 0.216, -15.208, 1.389, 0.049, 0.387, walnut)
  cylinder(8.742, 0.297, -15.208, 0.123, 0.12, '#719993', 0.185)
  for (let i = 0; i < 5; i++)
    oval(
      8.75 + 0.106 * Math.sin(2.4 * i),
      0.367 + i * 0.014,
      -15.21 + 0.096 * Math.cos(2.4 * i),
      0.066,
      0.07,
      0.065,
      i % 2 ? '#c94932' : '#edb445',
    )
  for (let i = 0; i < 3; i++)
    box(
      9.344,
      0.271 + i * 0.057,
      -15.213,
      0.384 - i * 0.021,
      0.055,
      0.268,
      ['#b06543', '#739588', '#ccac71'][i],
    )
}
