import * as T from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { ParametricGeometry } from 'three/addons/geometries/ParametricGeometry.js'
import { television as caveDisplay } from './jerry-routine'
import { officeChair, studyFurniture } from './house-plan'
import { drawPrint, painting, printTexture } from './gallery'
import { denDetails, reclinerThrow, readingLamp, golfTable } from './den-details'
import { texture, type Workshop } from './workshop'

const side = Math.PI / 2
const walnut = '#81452e', oak = '#ae6841', dark = '#392935', brass = '#ebaa39', ivory = '#fff0bd'
const books = ['#495f56', '#91453a', '#396771', '#c69350', '#485174', '#8d9255', '#552e40']

function carpet({ decal, box }: Workshop) {
  const floor = texture(1024, 832, c => {
    c.fillStyle = '#ffdf9f'
    c.fillRect(0, 0, 1024, 832)
    c.scale(1024 / 8.44, 832 / 6.76)
    c.translate(-17.5, 15.44)
    for (const [x, , z, w, , d] of studyFurniture) {
      c.save()
      c.translate(x, z)
      c.scale(0.7 * w + 0.13, 0.7 * d + 0.13)
      const g = c.createRadialGradient(0, 0, 0, 0, 0, 1)
      g.addColorStop(0, '#4d263c88')
      g.addColorStop(0.57, '#50243c64')
      g.addColorStop(1, '#50243c00')
      c.fillStyle = g
      c.fillRect(-1, -1, 2, 2)
      c.restore()
    }
  })
  decal(21.72, 0.008, -12.06, 8.44, 6.76, 0, floor, true)
  const pile = texture(736, 640, c => {
    c.fillStyle = '#de9c47'
    c.fillRect(0, 0, 736, 640)
    c.strokeStyle = '#85472b'
    c.lineWidth = 6
    c.strokeRect(0, 0, 736, 640)
    for (let i = 0; i < 1400; i++) {
      const x = (193 * i) % 736, y = (19 * i * i + 37 * i) % 641
      c.fillStyle = i % 2 ? '#fedd8870' : '#a0582e52'
      c.fillRect(x, y, 4, 2)
      if (i % 23 || x < 42 || x > 680 || y < 42 || y > 594) continue
      c.strokeStyle = '#904820aa'
      c.lineWidth = 2
      c.beginPath()
      c.moveTo(x, y)
      c.lineTo(x + 5, y - 4)
      c.lineTo(x + 7, y)
      c.lineTo(x + 11, y - 3)
      c.stroke()
    }
    c.strokeStyle = '#ffe098'
    for (const inset of [15, 27]) {
      c.lineWidth = inset === 15 ? 3 : 5
      c.strokeRect(inset, inset, 736 - 2 * inset, 640 - 2 * inset)
    }
    for (const x of [44, 692]) for (const y of [44, 596]) {
      c.save()
      c.translate(x, y)
      c.rotate(Math.PI / 4)
      c.fillStyle = '#ad602b'
      c.fillRect(-18, -18, 36, 36)
      c.strokeRect(-18, -18, 36, 36)
      c.fillStyle = '#ffde8a'
      c.fillRect(-6, -6, 12, 12)
      c.restore()
    }
  })
  box(20.1, 0.017, -11.88, 2.92, 0.018, 2.6, '#824829', 0, 0, false)
  decal(20.1, 0.027, -11.88, 2.92, 2.6, 0, pile, true)
}

function upholstery({ part }: Workshop) {
  return (x: number, y: number, z: number, w: number, h: number, d: number,
    r: number, color: string, roll = 0, pitch = 0) => {
    const m = new T.Matrix4().makeRotationFromEuler(new T.Euler(pitch, 0, roll)).setPosition(x, y, z)
    part(new RoundedBoxGeometry(w, h, d, 3, r), color, m, !!(roll || pitch))
  }
}

function loveseat(shop: Workshop) {
  const { box, oval, cylinder, wire } = shop
  const soft = upholstery(shop)
  const honey = '#efb351', butter = '#ffd578'
  soft(20.05, 0.255, -14.81, 2.76, 0.31, 1.07, 0.075, honey)
  for (const s of [-1, 1]) {
    const x = 20.05 + s * 0.552, arm = 20.05 + s * 1.229
    for (const z of [-14.39, -15.21]) box(arm, 0.077, z, 0.22, 0.14, 0.17, walnut)
    soft(x, 0.799, -15.125, 1.125, 0.91, 0.384, 0.136, butter, 0, -0.112)
    soft(x, 0.47, -14.643, 1.102, 0.224, 0.796, 0.088, butter)
    // The seams turn around the cushion corners instead of sinking into the foam.
    const edge = [-0.53, -0.5, -0.4, -0.21, 0, 0.21, 0.4, 0.5, 0.53]
    wire(edge.map(dx => [x + dx, 0.472, -14.244 - 3.4 * Math.max(Math.abs(dx) - 0.46, 0) ** 2]),
      0.006, '#ae6433', 24)
    wire(edge.map(dx => [x + dx, 0.97 - 0.062 * dx ** 2, -14.949 - 4 * Math.max(Math.abs(dx) - 0.425, 0) ** 2]),
      0.005, '#c38136', 24)
    soft(arm, 0.421, -14.77, 0.32, 0.61, 1.045, 0.071, honey)
    soft(arm, 0.725, -14.77, 0.432, 0.169, 1.11, 0.084, butter)
  }
  soft(19.206, 0.793, -14.71, 0.424, 0.422, 0.166, 0.08, '#ef5732', 0.32, -0.24)
  oval(19.206, 0.806, -14.626, 0.026, 0.027, 0.012, '#ffb346')
  const seam = []
  const pose = new T.Matrix4().makeRotationFromEuler(new T.Euler(-0.24, 0, 0.32))
    .setPosition(19.206, 0.793, -14.71)
  for (let i = 0; i <= 48; i++) {
    const t = i * Math.PI / 24
    const curve = (a: number) => 0.196 * Math.sign(a) * Math.abs(a) ** 0.42
    seam.push(new T.Vector3(curve(Math.cos(t)), curve(Math.sin(t)), 0.048).applyMatrix4(pose).toArray())
  }
  wire(seam, 0.005, '#ffbc68', 52)
  // Continue the woven diamond over the roll at the top of the back cushion.
  const cloth = texture(384, 512, c => {
    c.fillStyle = '#ffdd6a'
    c.fillRect(0, 0, 384, 512)
    c.translate(192, 335)
    for (const [i, color] of ['#227674', '#ffe6a2', '#349d87', '#ff874f'].entries()) {
      c.fillStyle = color
      c.strokeStyle = dark
      c.lineWidth = 5
      const r = [300, 240, 178, 80][i]
      c.beginPath()
      c.moveTo(0, -r * 0.69)
      c.lineTo(r, 0)
      c.lineTo(0, r * 0.69)
      c.lineTo(-r, 0)
      c.closePath()
      c.fill()
      c.stroke()
    }
    c.fillStyle = dark
    c.fillRect(-192, 147, 384, 7)
  })
  const fold = new T.CatmullRomCurve3([
    [-15.349, 1.113], [-15.27, 1.252], [-15.091, 1.267], [-14.975, 1.195], [-14.91, 0.775],
  ].map(([z, y]) => new T.Vector3(20.685, y, z)))
  function drape(u: number, v: number, p: T.Vector3) {
    fold.getPointAt(1 - v, p)
    p.x += (u - 0.5) * 0.736
    p.y += 0.012 * Math.sin(12 * u)
    p.z += 0.009 * Math.cos(24 * u)
  }
  shop.textured(new ParametricGeometry(drape, 28, 26), cloth)
  for (let i = 0; i <= 30; i++) {
    const p = new T.Vector3()
    drape(i / 30, 0, p)
    cylinder(p.x, p.y - 0.041, p.z, 0.006, 0.083 + 0.02 * Math.sin(i), '#734a31')
  }
}

function recliner(shop: Workshop) {
  const { box, cylinder, wire, oval } = shop
  const soft = upholstery(shop)
  const plum = '#733d53', leather = '#985268', rose = '#c87f84'
  box(22.36, 0.082, -12.08, 1.014, 0.15, 0.96, dark)
  soft(22.36, 0.281, -12.08, 1.196, 0.411, 1.103, 0.05, plum)
  soft(21.757, 0.271, -12.08, 0.126, 0.308, 0.842, 0.057, leather)
  soft(22.236, 0.491, -12.08, 1.039, 0.199, 0.816, 0.071, leather)
  soft(22.811, 0.847, -12.08, 0.322, 1.055, 1.088, 0.13, plum, -0.253)
  soft(22.621, 0.856, -12.08, 0.197, 0.605, 0.893, 0.092, leather, -0.253)
  soft(22.742, 1.204, -12.08, 0.272, 0.334, 0.996, 0.123, leather, -0.253)
  reclinerThrow(shop)
  for (const z of [-12.559, -11.601]) {
    soft(22.319, 0.422, z, 1.09, 0.557, 0.206, 0.047, plum)
    soft(22.242, 0.704, z, 1.142, 0.27, 0.279, 0.134, leather)
    cylinder(22.164, 0.706, z, 0.142, 0.47, rose, 0.142, 'x')
  }
  cylinder(22.548, 0.243, -11.51, 0.046, 0.08, dark, 0.046, 'z')
  wire([[22.548, 0.243, -11.467], [22.409, 0.372, -11.442]], 0.021, rose, 1)
  oval(22.409, 0.372, -11.442, 0.052, 0.04, 0.035, rose)
}

function tables(shop: Workshop) {
  const { box, cylinder } = shop
  for (const [x, z, color] of [[18.07, -14.83, walnut], [22.18, -11.02, '#d69834']] as const) {
    cylinder(x, 0.552, z, 0.36, 0.066, color)
    cylinder(x, 0.168, z, 0.277, 0.037, color)
    for (const s of [-1, 1]) for (const t of [-1, 1])
      cylinder(x + s * 0.199, 0.268, z + t * 0.199, 0.026, 0.529, color)
  }
  readingLamp(shop)
  box(22.2, 0.198, -11.033, 0.252, 0.021, 0.177, '#984431')
  box(22.18, 0.221, -11.01, 0.235, 0.026, 0.164, '#ffc664')
  golfTable(shop)
}

function office(shop: Workshop) {
  const { box, cylinder, oval, wire } = shop
  const soft = upholstery(shop)
  // Desk and overhead hutch. The desk faces east.
  box(25.46, 0.785, -12.95, 0.887, 0.074, 2.84, oak)
  for (const z of [-14.286, -11.614]) {
    box(25.49, 0.38, z, 0.784, 0.76, 0.094, walnut)
    box(25.671, 1.53, z, 0.455, 1.43, 0.077, walnut)
  }
  for (const y of [1.672, 2.222]) box(25.668, y, -12.95, 0.511, 0.073, 2.82, oak)
  box(25.489, 0.39, -11.974, 0.744, 0.732, 0.626, walnut)
  for (let i = 0; i < 3; i++) {
    box(25.101, 0.176 + 0.222 * i, -11.974, 0.054, 0.212, 0.579, oak)
    oval(25.055, 0.175 + 0.222 * i, -11.974, 0.037, 0.033, 0.033, brass)
  }
  for (let i = 0; i < 19; i++) {
    if (i === 6 || i === 7) continue
    const z = -14.134 + i * 0.112 + (i > 6 ? 0.28 : 0)
    const h = 0.363 + 0.086 * Math.cos(i * 5)
    box(25.665, 1.71 + h / 2, z, 0.352, h, 0.103, books[i % books.length], 0, 0, 'sharp')
    for (const y of [1.764, 1.785, 1.655 + h])
      box(25.485, y, z, 0.01, 0.009, 0.102, brass, 0, 0, false)
  }
  for (let i = 0; i < 4; i++) {
    box(25.637, 2.297 + i * 0.073, -12.226, 0.343, 0.072, 0.481, books[i])
    box(25.462, 2.297 + i * 0.073, -12.226, 0.009, 0.049, 0.452, ivory)
  }
  // Small two-handled cup on the top shelf.
  box(25.61, 2.304, -13.855, 0.223, 0.092, 0.271, dark)
  box(25.496, 2.304, -13.855, 0.009, 0.05, 0.161, brass)
  cylinder(25.61, 2.416, -13.855, 0.089, 0.135, brass, 0.029)
  cylinder(25.61, 2.569, -13.855, 0.058, 0.208, brass, 0.144)
  cylinder(25.61, 2.677, -13.855, 0.152, 0.026, '#ffdc6b')
  for (const s of [-1, 1])
    wire([[25.61, 2.637, -13.855 + s * 0.12], [25.61, 2.63, -13.855 + s * 0.204],
      [25.61, 2.517, -13.855 + s * 0.169], [25.61, 2.49, -13.855 + s * 0.061]], 0.019, brass)

  box(25.533, 0.847, -13.06, 0.286, 0.051, 0.383, '#6d6c6d')
  box(25.568, 1.047, -13.06, 0.082, 0.39, 0.112, '#737575')
  box(25.528, 1.244, -13.06, 0.161, 0.621, 1.012, '#797275')
  box(25.441, 1.274, -13.06, 0.025, 0.492, 0.919, '#b8d5d8')
  const monitor = shop.decal(25.426, 1.274, -13.06, 0.914, 0.489, -side, printTexture('course', 480, 288))
  monitor.material.emissiveMap = monitor.material.map
  monitor.material.emissive.set('#898e86')
  oval(25.44, 0.984, -12.659, 0.013, 0.014, 0.014, '#ff7241')
  box(25.551, 1.292, -13.917, 0.061, 0.505, 0.582, walnut)
  box(25.515, 1.292, -13.917, 0.016, 0.446, 0.526, '#bc8050')
  for (let i = 0; i < 3; i++) {
    const z = -14.079 + i * 0.161
    box(25.497, 1.411 - i * 0.115, z, 0.018, 0.174, 0.158, '#ffdf74', 0, i * 0.062)
    for (let j = 0; j < 3; j++) box(25.486, 1.454 - i * 0.115 - j * 0.035, z, 0.005, 0.009, 0.102, walnut)
  }
  box(25.176, 0.843, -13.058, 0.208, 0.043, 0.579, '#413942')
  for (let i = 0; i < 4; i++) for (let j = 0; j < 13; j++)
    box(25.112 + i * 0.044, 0.87, -13.31 + j * 0.042, 0.036, 0.014, 0.034, '#999594', 0, 0, false)
  oval(25.217, 0.84, -12.596, 0.074, 0.038, 0.051, '#43444c')
  cylinder(25.296, 0.906, -13.776, 0.078, 0.166, '#ffcf51')
  cylinder(25.296, 0.991, -13.776, 0.067, 0.006, walnut)
  wire([[25.29, 0.96, -13.846], [25.29, 0.909, -13.918], [25.29, 0.856, -13.846]], 0.014, brass)

  shop.moving(officeChair, () => {
    const teal = '#41565a'
    cylinder(24.44, 0.274, -12.9, 0.055, 0.381, '#35353e')
    for (let i = 0; i < 5; i++) {
      const x = 24.44 + 0.345 * Math.cos(i * 1.257), z = -12.9 + 0.345 * Math.sin(i * 1.257)
      wire([[24.44, 0.18, -12.9], [x, 0.09, z]], 0.034, teal, 1)
      oval(x, 0.06, z, 0.053, 0.054, 0.045, dark)
    }
    soft(24.44, 0.51, -12.9, 0.594, 0.162, 0.643, 0.079, teal)
    soft(24.148, 0.894, -12.9, 0.131, 0.661, 0.615, 0.065, teal, 0.106)
    for (const z of [-12.57, -13.23]) {
      wire([[24.437, 0.44, z], [24.505, 0.581, z], [24.45, 0.711, z]], 0.025, dark)
      soft(24.45, 0.734, z, 0.345, 0.068, 0.082, 0.033, teal)
    }
  })
  cylinder(25.61, 0.037, -11.07, 0.224, 0.064, dark)
  cylinder(25.61, 0.895, -11.07, 0.024, 1.7, '#887765')
  cylinder(25.61, 1.781, -11.07, 0.061, 0.211, ivory, 0.239)
  painting(shop, 25.902, 1.519, -10.262, 0.861, 0.843, -side, 'strike', 'maple', 0.034)
}

function golfBag({ cylinder, oval, wire }: Workshop) {
  const teal = '#31938b'
  cylinder(25.42, 0.446, -14.93, 0.221, 0.86, teal, 0.191)
  for (const y of [0.07, 0.24, 0.782, 0.874]) cylinder(25.42, y, -14.93, 0.23, 0.058, '#96c8a9')
  cylinder(25.42, 0.906, -14.93, 0.189, 0.006, dark)
  wire([[25.236, 0.199, -14.91], [25.082, 0.614, -14.91], [25.257, 0.847, -14.91]], 0.029, teal)
  for (let i = 0; i < 6; i++) {
    const dx = Math.sin(i * 1.047), dz = Math.cos(i * 1.047)
    const x = 25.42 + dx * 0.211, z = -14.93 + dz * 0.197, y = 1.302 + 0.14 * Math.sin(i * 4.2)
    wire([[25.42 + dx * 0.127, 0.9, -14.93 + dz * 0.127], [x, y, z]], 0.014, '#94999d', 1)
    oval(x - 0.04, y, z, 0.089, 0.054, 0.055, '#aec4ce')
  }
}

export function golfChannel() {
  const { x, y, z, width, height } = caveDisplay
  const map = texture(768, 432, c => {
    drawPrint(c, 'golfer', 768, 630)
    c.fillStyle = '#13383b'
    c.fillRect(0, 351, 768, 81)
    c.fillRect(28, 23, 202, 53)
    c.fillStyle = ivory
    c.font = 'bold 29px sans-serif'
    c.fillText('18   PAR 4', 50, 60)
    c.fillText('SUNDAY GOLF', 32, 402)
    c.fillStyle = '#a4ed75'
    c.fillText('FINAL ROUND', 530, 402)
  })
  const screen = new T.Mesh(new T.PlaneGeometry(width, height), new T.MeshBasicMaterial({ map }))
  screen.rotation.y = side
  screen.position.set(x + 0.004, y, z)
  const score = texture(256, 80, c => {
    c.fillStyle = '#baf16f'
    c.fillRect(0, 0, 256, 80)
    c.fillStyle = '#13383b'
    c.font = 'bold 43px sans-serif'
    c.fillText('BIRDIE!', 45, 55)
  })
  const birdie = new T.Mesh(new T.PlaneGeometry(0.65, 0.202), new T.MeshBasicMaterial({ map: score }))
  birdie.position.set(0.72, -0.47, 0.003)
  birdie.visible = false
  screen.add(birdie)
  return { screen, birdie }
}

function mediaWall(shop: Workshop) {
  const { box, cylinder, decal } = shop
  box(17.87, 0.304, -12.12, 0.634, 0.568, 2.71, walnut)
  box(17.87, 0.604, -12.12, 0.691, 0.072, 2.76, oak)
  for (let i = 0; i < 4; i++) {
    const z = -13.1 + 0.653 * i
    box(18.192, 0.323, z, 0.052, 0.448, 0.632, '#debd89')
    cylinder(18.231, 0.414, z + (i % 2 ? -0.212 : 0.212), 0.033, 0.061, walnut, 0.033, 'x')
  }
  box(17.908, 0.706, -12.12, 0.322, 0.122, 0.69, dark)
  box(18.072, 0.717, -12.171, 0.009, 0.024, 0.412, '#170f22')
  box(18.074, 0.712, -11.865, 0.011, 0.024, 0.038, '#51cbc2')
  box(17.611, 1.46, -12.12, 0.164, 1.262, 2.232, '#302938')
  const glass = texture(768, 432, c => {
    const g = c.createLinearGradient(0, 0, 240, 432)
    g.addColorStop(0, '#635d6a')
    g.addColorStop(1, '#373649')
    c.fillStyle = g
    c.fillRect(0, 0, 768, 432)
    c.fillStyle = '#edd7dc23'
    c.fill(new Path2D('M0 416L314 0H411L85 432H0M130 432L460 0H486L156 432M513 432L768 91V155L562 432Z'))
  })
  const { x, y, z, width, height } = caveDisplay
  decal(x, y, z, width, height, side, glass)
  for (const z of [-13.192, -11.048]) {
    box(17.838, 0.861, z, 0.303, 0.435, 0.244, '#593538')
    for (const y of [0.79, 0.982]) {
      cylinder(17.994, y, z, 0.085, 0.019, dark, 0.085, 'x')
      cylinder(18.008, y, z, 0.045, 0.018, '#827176', 0.045, 'x')
    }
  }

  // Leave the full swing of the door clear of the cabinet and whiteboard.
  box(24.764, 0.326, -8.97, 1.783, 0.572, 0.443, '#65603d')
  box(24.764, 0.591, -8.97, 1.816, 0.062, 0.501, '#a08a57')
  for (const x of [24.341, 25.187]) {
    box(x, 0.314, -9.196, 0.822, 0.445, 0.04, '#888453')
    box(x, 0.314, -9.219, 0.711, 0.356, 0.014, '#a6a16c')
    shop.oval(x + (x < 24.74 ? 0.313 : -0.313), 0.334, -9.25, 0.033, 0.033, 0.033, brass)
  }
  for (let i = 0; i < 3; i++)
    box(25.161, 0.647 + i * 0.05, -8.942, 0.306, 0.05, 0.28, books[i])
  shop.oval(24.224, 0.769, -8.997, 0.147, 0.147, 0.147, '#343149')
  for (const s of [-1, 1])
    shop.oval(24.224 + s * 0.032, 0.895, -9.066, 0.017, 0.012, 0.015, '#13121e')
  shop.oval(24.224, 0.858, -9.113, 0.015, 0.013, 0.015, '#13121e')

  // Low bookcase opposite the window.
  for (const x of [19.07, 20.34, 21.61]) box(x, 0.454, -8.97, 0.068, 0.892, 0.457, walnut)
  for (let i = 0; i < 3; i++) {
    const y = 0.068 + i * 0.411
    box(20.34, y, -8.97, 2.629, 0.062, 0.49, oak)
    if (i === 2) break
    for (const x of [19.175, 20.444]) for (let j = 0; j < 11; j++) {
      const h = 0.271 + 0.055 * Math.cos(j * 9 + i * 7)
      const u = x + j * 0.106
      box(u, y + 0.032 + h / 2, -8.99, 0.099, h, 0.306, books[(j + i) % books.length], 0, 0, 'sharp')
      box(u, y + 0.094, -9.146, 0.092, 0.02, 0.01, brass, 0, 0, false)
    }
  }
  box(19.504, 0.992, -8.981, 0.442, 0.138, 0.312, '#72b7ae')
  box(19.504, 1.054, -8.981, 0.458, 0.045, 0.333, '#aed6be')
  painting(shop, 20.34, 1.694, -8.715, 1.59, 0.91, Math.PI, 'titanic', 'walnut')
  painting(shop, 25.348, 1.943, -15.404, 1.02, 0.74, 0, 'rough', 'maple')
  painting(shop, 24.777, 1.435, -8.718, 1.64, 1.014, Math.PI, 'ideas', 'walnut')
  box(24.777, 0.926, -8.777, 1.64, 0.041, 0.116, '#888079')
  for (const x of [24.547, 24.746])
    cylinder(x, 0.966, -8.785, 0.018, 0.149, x < 24.64 ? '#b53037' : '#255db2', 0.018, 'x')
}

export function manCave(shop: Workshop) {
  carpet(shop)
  loveseat(shop)
  recliner(shop)
  tables(shop)
  office(shop)
  golfBag(shop)
  mediaWall(shop)
  denDetails(shop)
  // A warm plaster finish and flush lights around the lowered landing.
  shop.box(21.72, 2.898, -12.06, 8.44, 0.012, 6.76, '#cd9e77', 0, 0, false)
  shop.box(18.22, 2.524, -10.567, 1.44, 0.757, 0.017, '#bb604b', 0, 0, false)
  shop.box(18.947, 2.524, -9.623, 0.017, 0.757, 1.891, '#bb604b', 0, 0, false)
  for (const x of [19.72, 22.03, 24.36]) for (const z of [-13.73, -10.86]) {
    shop.cylinder(x, 2.888, z, 0.145, 0.024, '#a26545')
    shop.cylinder(x, 2.871, z, 0.123, 0.015, '#fffacb')
  }
}
