import * as T from 'three'
import { ParametricGeometry } from 'three/addons/geometries/ParametricGeometry.js'
import { painting, poster, printTexture } from './gallery'
import { bedroomDoor, bedroomFurniture, telescope } from './house-plan'
import { clockFace } from './lab'
import { texture, type Workshop } from './workshop'

const brass = '#efaf48', bronze = '#a3602c', dark = '#453438', oak = '#955231'
const cream = '#fff0cc', teal = '#27746f', side = Math.PI / 2
const bindings = ['#9a4332', '#437573', '#bb763c', '#574261', '#776c38', '#b35738']

function tripodFoot(i: number, y: number) {
  const a = i * 2 * Math.PI / 3 - 0.33, r = 0.49 - 0.32 * y
  return [telescope[0] + r * Math.cos(a), y, telescope[2] + r * Math.sin(a)]
}

function carpet({ textured }: Workshop) {
  // Paint contact shadows into the pile so the shadows and the window
  // projection stay together at grazing angles and through a portal.
  const map = texture(768, 768, c => {
    c.fillStyle = '#c9b78c'
    c.fillRect(0, 0, 768, 768)
    c.scale(768 / 6.84, 768 / 6.88)
    c.translate(-19.1, 6.04)
    function shade(x: number, z: number, w: number, d: number, strength: number) {
      c.save()
      c.translate(x, z)
      c.scale(w, d)
      const gradient = c.createRadialGradient(0, 0, 0, 0, 0, 1)
      gradient.addColorStop(0, '#392238')
      gradient.addColorStop(0.52, '#392238ba')
      gradient.addColorStop(1, '#39223800')
      c.globalAlpha = strength
      c.fillStyle = gradient
      c.fillRect(-1, -1, 2, 2)
      c.restore()
    }
    for (const solid of bedroomFurniture) {
      if (solid === bedroomDoor) continue
      const [x, , z, w, , d] = solid
      shade(x, z, w * 0.72 + 0.14, d * 0.72 + 0.14, solid === telescope ? 0.19 : 0.45)
    }
    for (let i = 0; i < 3; i++) {
      const [x, , z] = tripodFoot(i, 0.02)
      shade(x, z, 0.115, 0.084, 0.58)
    }
    for (const x of [21.49, 23.55]) for (const z of [0.062, 0.678]) shade(x, z, 0.185, 0.13, 0.55)
    for (const z of [-5.17, -3.05]) shade(19.63, z, 0.65, 0.092, 0.61)
    shade(19.97, -3.72, 0.464, 0.47, 0.46)
  })
  textured(new T.PlaneGeometry(6.84, 6.88).rotateX(-side).translate(22.52, 0.012, -2.6), map)
}

function tripod(shop: Workshop) {
  const { cylinder, part, wire } = shop
  const [x, , z] = telescope
  painting(shop, x, 1.99, 0.804, 1.02, 1.02, Math.PI, 'starChart', 'walnut')
  // Three splayed legs, with brass sliding collars and a triangular spreader.
  const brace: number[][] = []
  for (let i = 0; i < 3; i++) {
    const point = (y: number) => tripodFoot(i, y)
    wire([point(0.055), point(1.24)], 0.034, oak, 1, 8)
    for (const y of [0.065, 0.54, 1.15]) wire([point(y - 0.047), point(y + 0.047)], 0.043, brass, 1, 10)
    brace.push(point(0.54))
  }
  for (let i = 0; i < 3; i++) wire([brace[i], brace[(i + 1) % 3]], 0.012, bronze, 1)
  cylinder(x, 1.24, z, 0.131, 0.072, brass)
  cylinder(x, 1.34, z, 0.047, 0.18, bronze)
  cylinder(x, 1.43, z, 0.089, 0.195, brass, 0.089, 'z')
  cylinder(x, 1.43, z - 0.112, 0.038, 0.041, bronze, 0.038, 'z')
  const tube = (offset: number, length: number, r: number, color: string) => {
    const shape = new T.CylinderGeometry(r, r, length, 20).translate(0, offset, 0)
    part(shape, color, new T.Matrix4().makeRotationFromEuler(new T.Euler(0, -0.65, -1.14)).setPosition(x, 1.53, z), true)
  }
  tube(0.135, 0.91, 0.076, brass)
  tube(-0.43, 0.24, 0.05, bronze)
  tube(-0.61, 0.13, 0.029, dark)
  tube(-0.674, 0.035, 0.042, brass)
  for (const offset of [-0.31, 0.24, 0.54]) tube(offset, 0.033, 0.085, bronze)
  tube(0.59, 0.063, 0.097, brass)
  tube(0.623, 0.006, 0.078, '#2c535c')
}

function writingDesk({ box, cylinder, part, oval, wire, textured, decal }: Workshop) {
  // Anglepoise lamp, with the same tilt on the shade, rim and diffuser.
  cylinder(23.37, 0.817, 0.4, 0.156, 0.052, teal, 0.139)
  const arm = [[23.37, 0.845, 0.4], [23.53, 1.19, 0.4], [23.21, 1.54, 0.4]]
  for (const [x, y, z] of arm) {
    cylinder(x, y, z, 0.043, 0.096, teal, 0.043, 'z')
    cylinder(x, y, z - 0.053, 0.019, 0.015, brass, 0.019, 'z')
  }
  for (const dz of [-0.03, 0.03]) {
    const points = arm.map(([x, y, z]) => [x, y, z + dz])
    for (let i = 0; i < 2; i++) wire(points.slice(i, i + 2), 0.014, teal, 1)
  }
  const shade = new T.Matrix4().makeRotationFromEuler(new T.Euler(0.34, 0, -0.53)).setPosition(23.21, 1.54, 0.4)
  part(new T.CylinderGeometry(0.066, 0.16, 0.197).translate(0, -0.11, 0), teal, shade)
  part(new T.CylinderGeometry(0.164, 0.164, 0.018).translate(0, -0.21, 0), brass, shade)
  part(new T.SphereGeometry(1, 16, 8).scale(0.148, 0.038, 0.148).translate(0, -0.22, 0), '#fff4af', shade)

  cylinder(22.98, 0.882, 0.45, 0.079, 0.179, cream, 0.087)
  cylinder(22.98, 0.973, 0.45, 0.074, 0.004, '#603728')
  wire([[23.04, 0.94, 0.45], [23.13, 0.93, 0.45], [23.11, 0.845, 0.45], [23.04, 0.828, 0.45]], 0.016, cream)
  cylinder(21.57, 0.902, 0.53, 0.083, 0.221, '#cf7443')
  cylinder(21.57, 1.014, 0.53, 0.074, 0.004, dark)
  for (let i = -2; i <= 2; i++) {
    const tip = [21.57 + i * 0.058, 1.23 + 0.053 * Math.sin(i * 5), 0.53 + 0.069 * Math.cos(i * 4)]
    wire([[21.57, 0.88, 0.53], tip], 0.012, [teal, dark, brass, '#b02230', brass][i + 2], 1)
    oval(tip[0], tip[1], tip[2], 0.012, 0.024, 0.012, cream)
  }
  decal(22.63, 0.795, 0.35, 0.355, 0.437, 0, printTexture('orbitStudy', 256, 288), true).rotateZ(3.35)
  decal(22.76, 0.799, 0.265, 0.322, 0.41, 0, printTexture('radioDish', 256, 288), true).rotateZ(2.98)
  box(22.085, 0.809, 0.272, 0.654, 0.034, 0.431, '#923c30')
  for (const s of [-1, 1]) {
    const x = 22.085 + s * 0.153
    box(x, 0.843, 0.272, 0.302, 0.035, 0.406, '#e3b879')
    // Pages face the reader on the carpet side of the window.
    const page = new ParametricGeometry((u, v, p) => {
      p.set(x + (0.5 - u) * 0.305, 0.862 + 0.03 * Math.sin(Math.PI * u), 0.272 + (v - 0.5) * 0.408)
    }, 16, 1)
    textured(page, printTexture(s > 0 ? 'crystals' : 'jellyfish', 288, 336))
  }
}

function instruments(shop: Workshop) {
  const { box, cylinder, oval, decal, wire, part } = shop
  poster(shop, 25.929, 1.964, -3.32, 1.56, 1.203, -side, 'helix', -0.023)
  for (const [i, key] of (['orbitStudy', 'crystals', 'radioDish', 'jellyfish'] as const).entries()) {
    const y = i % 2 ? 1.753 : 2.244, z = i < 2 ? -4.39 : -2.251
    poster(shop, 25.926, y, z, 0.337, 0.397, -side, key, Math.sin(i * 4 + 0.4) * 0.13)
    box(25.916, y + 0.195, z, 0.009, 0.066, 0.114, '#dbb378', 0, 0.1 * (i - 1))
  }
  // Analog scope, front sockets and patch cords hanging over the drawer fronts.
  box(25.515, 1.097, -4.09, 0.493, 0.428, 0.718, teal)
  box(25.261, 1.097, -4.09, 0.031, 0.391, 0.677, '#ceb588')
  box(25.237, 1.142, -4.196, 0.027, 0.251, 0.392, dark)
  const screen = decal(25.221, 1.142, -4.196, 0.359, 0.219, -side, printTexture('waveform', 320, 192))
  screen.material.emissiveMap = screen.material.map
  screen.material.emissive.setScalar(0.8)
  for (const y of [1.085, 1.21]) for (const z of [-3.938, -3.827]) {
    cylinder(25.219, y, z, 0.044, 0.066, bronze, 0.044, 'x')
    cylinder(25.182, y, z, 0.032, 0.012, brass, 0.032, 'x')
  }
  for (let i = 0; i < 4; i++) cylinder(25.211, 0.958, -4.32 + i * 0.159, 0.024, 0.077, dark, 0.024, 'x')
  for (const s of [-1, 1]) {
    const a = 0.159 * (s < 0 ? 1.5 : 0.5)
    wire([[25.18, 0.958, -4.0815 - a], [25.092, 0.888, -4.0815 - a], [25.106, 0.58 + s * 0.097, -4.08],
      [25.092, 0.888, -4.0815 + a], [25.18, 0.958, -4.0815 + a]], 0.012, s < 0 ? '#be3624' : dark, 28)
  }
  for (const [i, color] of ['#be4d86', '#2ab4b8', '#e69528'].entries()) {
    const z = -3.601 + i * 0.157, h = 0.14 + i * 0.046
    cylinder(25.48, 0.868 + h / 2, z, 0.063, h, color)
    cylinder(25.48, 0.888 + h, z, 0.063, 0.04, color, 0.031)
    cylinder(25.48, 0.935 + h, z, 0.034, 0.054, bronze)
    box(25.418, 0.87 + h / 2, z - 0.021, 0.006, h * 0.6, 0.012, cream, 0, 0, false)
  }
  // A ringed planet on the low bookcase echoes the calendar across the room.
  cylinder(25.61, 1.19, -1.57, 0.16, 0.058, bronze, 0.117)
  cylinder(25.61, 1.3, -1.57, 0.033, 0.174, brass)
  oval(25.61, 1.533, -1.57, 0.205, 0.197, 0.205, brass)
  for (const r of [0.271, 0.311])
    part(new T.TorusGeometry(r, 0.016, 6, 40).rotateX(1.24).rotateZ(0.32), r < 0.3 ? bronze : brass,
      new T.Matrix4().setPosition(25.61, 1.533, -1.57))
}

function archives({ box, cylinder, oval, wire, decal, part, textured }: Workshop) {
  box(23.508, 2.157, -5.836, 2.883, 0.065, 0.398, oak)
  for (const x of [22.272, 23.534, 24.735]) {
    box(x, 2.011, -6.004, 0.048, 0.23, 0.048, dark)
    wire([[x, 1.94, -6.002], [x, 2.126, -5.703]], 0.019, dark, 1)
    oval(x, 1.931, -5.976, 0.011, 0.011, 0.011, brass)
  }
  for (const x of [22.341, 22.797]) {
    box(x, 2.337, -5.836, 0.417, 0.295, 0.334, '#c48149')
    box(x, 2.467, -5.836, 0.437, 0.056, 0.357, '#e1a15e')
    box(x, 2.365, -5.664, 0.116, 0.032, 0.012, dark)
    box(x, 2.277, -5.664, 0.184, 0.081, 0.012, cream)
  }
  for (let i = 0; i < 8; i++) {
    const x = 23.102 + i * 0.094, h = 0.33 + 0.045 * Math.sin(i * 5)
    box(x, 2.19 + h / 2, -5.828, 0.092, h, 0.289, bindings[i % bindings.length], 0, 0, 'sharp')
    for (const y of [2.242, 2.143 + h]) box(x, y, -5.681, 0.091, 0.01, 0.009, brass, 0, 0, false)
  }
  for (let i = 0; i < 3; i++) {
    const x = 24.066 + 0.027 * Math.sin(i * 4)
    box(x, 2.229 + i * 0.079, -5.824, 0.452, 0.078, 0.284, bindings[i + 1])
    box(x, 2.229 + i * 0.079, -5.677, 0.415, 0.045, 0.012, '#e8c287')
  }
  // Specimen under glass. Keep the base opaque and the highlights on the dome.
  cylinder(24.61, 2.222, -5.836, 0.174, 0.065, bronze, 0.16)
  cylinder(24.61, 2.257, -5.836, 0.159, 0.017, brass)
  for (const s of [-1, 0, 1]) {
    const h = s ? 0.182 : 0.292
    const crystal = new T.OctahedronGeometry().scale(0.06, h * 0.64, 0.06).translate(0, h * 0.44, 0)
    part(crystal.rotateZ(-s * 0.4), s ? '#24cbcb' : '#74ffea', new T.Matrix4().setPosition(24.61 + s * 0.031, 2.26, -5.836))
  }
  const profile = [new T.Vector2(0.148, 0)]
  for (let i = 0; i <= 8; i++) {
    const a = i * Math.PI / 16
    profile.push(new T.Vector2(0.148 * Math.cos(a), 0.21 + 0.148 * Math.sin(a)))
  }
  const glass = new T.LatheGeometry(profile, 24).translate(24.61, 2.265, -5.836)
  const dome = textured(glass, texture(64, 64, c => {
    c.fillStyle = '#acfaff32'
    c.fillRect(0, 0, 64, 64)
    c.fillStyle = '#fff9db99'
    c.fillRect(58, 18, 2, 14)
  }), true)
  wire([[24.518, 2.495, -5.728], [24.533, 2.54, -5.732], [24.569, 2.577, -5.745]], 0.009, cream)

  box(22.841, 1.52, -6.019, 0.511, 0.736, 0.031, dark)
  decal(22.841, 1.52, -5.999, 0.495, 0.718, 0, printTexture('planetCalendar', 352, 410))
  for (let i = -3; i <= 3; i++) cylinder(22.841 + i * 0.064, 1.88, -5.995, 0.009, 0.067, dark)
  wire([[22.722, 1.882, -6.006], [22.841, 1.972, -6.024], [22.96, 1.882, -6.006]], 0.005, dark)
  for (let i = 0; i < 3; i++) {
    const x = 23.299 + (i % 2) * 0.16, y = 1.743 - i * 0.157
    box(x, y, -6.019, 0.149, 0.154, 0.008, '#ffdc71', 0.14 - i * 0.135, 0.19)
    for (const dy of [0.02, 0.046]) box(x, y + dy, -6.003, dy * 2, 0.006, 0.004, bronze, 0, 0, false)
  }
  box(21.86, 1.246, -6.019, 0.121, 0.187, 0.028, cream)
  box(21.86, 1.246, -5.991, 0.033, 0.069, 0.027, bronze, 0, 0.26)
}

function bedside({ box, cylinder, oval, wire, decal, part }: Workshop) {
  cylinder(19.83, 0.061, -2.62, 0.19, 0.094, '#eee3d1', 0.12)
  cylinder(19.83, 0.169, -2.62, 0.12, 0.128, '#eee3d1', 0.066)
  cylinder(19.83, 0.31, -2.62, 0.066, 0.162, '#eee3d1', 0.168)
  cylinder(19.83, 0.401, -2.62, 0.168, 0.038, '#eee3d1', 0.241)
  cylinder(19.83, 0.438, -2.62, 0.249, 0.055, cream)
  cylinder(19.828, 0.617, -2.705, 0.119, 0.098, brass, 0.119, 'x')
  cylinder(19.88, 0.617, -2.705, 0.109, 0.009, bronze, 0.109, 'x')
  decal(19.887, 0.617, -2.705, 0.207, 0.207, side, clockFace())
  for (const s of [-1, 1]) {
    const z = -2.705 + s * 0.074
    wire([[19.829, 0.467, z], [19.829, 0.524, z - s * 0.022]], 0.01, bronze, 1)
    oval(19.828, 0.722, z, 0.045, 0.033, 0.049, brass)
  }
  wire([[19.828, 0.719, -2.75], [19.828, 0.782, -2.705], [19.828, 0.719, -2.66]], 0.008, bronze)
  cylinder(19.86, 0.539, -2.478, 0.052, 0.146, '#91bdc3', 0.061)
  cylinder(19.86, 0.614, -2.478, 0.063, 0.008, '#e4fbff')
  cylinder(19.86, 0.619, -2.478, 0.054, 0.005, '#68979e')
  // An open disk box slides partway out from beneath the folding cot.
  box(19.89, 0.036, -3.72, 0.497, 0.041, 0.585, oak)
  for (const s of [-1, 1]) {
    box(19.89 + s * 0.234, 0.105, -3.72, 0.034, 0.146, 0.585, '#c17a48')
    box(19.89, 0.105, -3.72 + s * 0.276, 0.439, 0.146, 0.034, '#b36c3f')
  }
  for (let i = 0; i < 12; i++) {
    const x = 19.705 + i * 0.033
    for (const z of [-3.84, -3.611]) box(x, 0.148, z, 0.027, 0.18, 0.195, [dark, '#906c5d', '#474560'][i % 3])
  }
  const floppy = printTexture('floppy', 160, 160)
  decal(20.088, 0.153, -3.84, 0.186, 0.172, side, floppy)
  for (const [x, z, turn] of [[20.422, -3.625, 0.37], [20.274, -4.053, -0.29]]) {
    part(new T.BoxGeometry(0.193, 0.012, 0.19), dark, new T.Matrix4().makeRotationY(turn).setPosition(x, 0.019, z))
    decal(x, 0.026, z, 0.19, 0.187, 0, floppy, true).rotateZ(turn)
  }
}

export function rickRoomDetails(shop: Workshop) {
  const { box, wire } = shop
  carpet(shop)
  for (const x of [19.124, 25.916]) box(x, 2.856, -2.6, 0.048, 0.086, 6.88, oak)
  for (const z of [-6.015, 0.815]) box(22.52, 2.856, z, 6.748, 0.086, 0.05, oak)
  for (const s of [-1, 1]) {
    for (const inset of [0.057, 0.105]) {
      box(21.83 + s * (0.625 - inset), 0.033, -3.93, 0.014, 0.002, 3.71 - inset * 2, brass, 0, 0, false)
      box(21.83, 0.033, -3.93 + s * (1.855 - inset), 1.25 - inset * 2, 0.002, 0.014, brass, 0, 0, false)
    }
    const z = -3.93 + s * 1.849
    for (let i = -19; i <= 19; i++) {
      const x = 21.83 + i * 0.031
      wire([[x, 0.022, z], [x + 0.009 * Math.cos(i * 7), 0.022, z + s * (0.097 + Math.sin(i) * 0.007)]], 0.01, '#edbc73', 1, 6)
    }
  }
  writingDesk(shop)
  tripod(shop)
  instruments(shop)
  archives(shop)
  bedside(shop)
}
