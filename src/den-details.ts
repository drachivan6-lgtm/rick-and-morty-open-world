import * as T from 'three'
import { ParametricGeometry } from 'three/addons/geometries/ParametricGeometry.js'
import { painting, printTexture } from './gallery'
import { studyWindow } from './house-plan'
import { leaf } from './lounge'
import { texture, type Workshop } from './workshop'

const oak = '#89472b', gold = '#efac42', brass = '#bd7132', cream = '#fff0bd'
const side = Math.PI / 2

// The ship print and pennant hang above the sofa, clear of the blind.
function backWall(shop: Workshop) {
  const { box, cylinder, oval, wire, decal } = shop
  painting(shop, 20.065, 1.962, -15.404, 2.344, 1.112, 0, 'oceanLiner', 'walnut', 0.016)
  for (const s of [-1, 1]) {
    box(20.065, 1.962 + s * 0.509, -15.372, 2.262, 0.023, 0.022, gold)
    box(20.065 + s * 1.125, 1.962, -15.372, 0.023, 1.035, 0.022, gold)
    for (const t of [-1, 1]) {
      const x = 20.065 + s * 1.125, y = 1.962 + t * 0.509
      box(x, y, -15.36, 0.09, 0.09, 0.021, brass, Math.PI / 4)
      oval(x, y, -15.343, 0.028, 0.028, 0.014, gold)
    }
  }
  const flag = texture(512, 288, c => {
    c.strokeStyle = '#512e26'
    c.lineWidth = 6
    const felt = new Path2D('M5 5L505 144 5 283Z')
    c.fillStyle = '#ffbf52'
    c.fill(felt)
    c.stroke(felt)
    c.fillStyle = '#11454b'
    c.fill(new Path2D('M30 30L450 144 30 258Z'))
    c.strokeStyle = '#ffd36e'
    c.lineCap = 'round'
    c.lineWidth = 7
    c.stroke(new Path2D('M95 102L203 191L220 180M201 102L93 191L76 180M252 144H354'))
    c.fillStyle = cream
    c.beginPath()
    c.arc(148, 106, 28, 0, Math.PI * 2)
    c.fill()
    c.stroke()
    for (let i = 0; i < 6; i++) {
      c.fillStyle = '#bf9c5e'
      c.fillRect(131 + (i % 3) * 11, 105 + Math.floor(i / 3) * 12, 6, 5)
    }
  })
  decal(18.176, 2.139, -15.426, 1.024, 0.56, 0, flag)
  for (const y of [1.91, 2.368]) cylinder(17.692, y, -15.412, 0.018, 0.038, gold, 0.018, 'z')

  const x = studyWindow.x
  box(x, 0.954, -15.353, 1.356, 0.051, 0.32, oak)
  box(x, 2.367, -15.306, 1.212, 0.088, 0.055, oak)
  for (const s of [-1, 1]) {
    const u = x + s * 0.486
    const y = s < 0 ? 1.618 : 1.46
    wire([[u, 2.341, -15.304], [u, 1.87, -15.301], [u - s * 0.022, y, -15.285]], 0.005, '#efc77a')
    cylinder(u - s * 0.022, y, -15.285, 0.018, 0.055, gold, 0.009)
  }
  const z = -15.322
  cylinder(x, 0.996, z, 0.126, 0.028, brass)
  oval(x, 1.083, z, 0.146, 0.123, 0.138, '#ffdb91')
  cylinder(x, 1.176, z, 0.132, 0.036, cream)
  cylinder(x, 1.197, z, 0.113, 0.01, '#643225')
  const greens = ['#7a9f29', '#b0c637', '#5f8a26', '#aec139']
  for (let i = 0; i < 12; i++)
    leaf(shop, new T.Vector3(x, 1.238 + 0.04 * Math.sin(i), z), i * 2.4, 0.205, 0.31, greens[i % 4])
  for (const s of [-1, 1]) {
    const vine = [[x, 1.237, z], [x + 0.11 * s, 1.219, -15.18]]
    for (let i = 0; i < (s > 0 ? 7 : 4); i++) {
      const base = new T.Vector3(x + s * (0.157 + 0.029 * Math.cos(i)), 1.144 - i * 0.068, -15.155)
      vine.push(base.toArray())
      leaf(shop, base, i % 2 ? -0.54 : -2.57, 0.124, 0.925, greens[i % 4])
    }
    wire(vine, 0.006, '#536919')
  }
}

export function readingLamp({ cylinder, part, textured, oval }: Workshop) {
  const x = 18.07, z = -14.83
  const body = [[0.119, 0.6], [0.115, 0.652], [0.152, 0.749], [0.161, 0.889],
    [0.142, 0.944], [0.066, 0.968], [0.051, 1.017]]
  part(new T.LatheGeometry(body.map(([r, y]) => new T.Vector2(r, y)), 32),
    '#f8a62a', new T.Matrix4().makeTranslation(x, 0, z))
  cylinder(x, 0.603, z, 0.133, 0.035, brass)
  cylinder(x, 1.013, z, 0.065, 0.024, gold)
  cylinder(x, 1.291, z, 0.019, 0.587, brass)
  oval(x, 1.643, z, 0.028, 0.036, 0.028, gold)
  const silk = texture(512, 128, c => {
    const glow = c.createLinearGradient(0, 0, 0, 128)
    glow.addColorStop(0, '#ffaf56')
    glow.addColorStop(0.55, '#ffedac')
    glow.addColorStop(1, '#ffba6c')
    c.fillStyle = glow
    c.fillRect(0, 0, 512, 128)
    c.fillStyle = '#8b452e62'
    for (let i = 0; i < 32; i++) c.fillRect(16 * i, 0, 2, 128)
  })
  const frustum = new T.CylinderGeometry(0.142, 0.266, 0.514, 64, 1, true)
  const p = frustum.getAttribute('position')
  for (const row of [0, 65]) {
    for (let i = row + 1; i < row + 64; i += 2)
      p.setXYZ(i, p.getX(i) * 0.96, p.getY(i), p.getZ(i) * 0.96)
  }
  frustum.computeVertexNormals()
  const shade = textured(frustum.translate(x, 1.36, z), silk)
  shade.material.side = T.DoubleSide
  shade.material.emissiveMap = silk
  shade.material.emissive.set('#ffda90')
  cylinder(x, 1.113, z, 0.276, 0.018, brass)
  cylinder(x, 1.613, z, 0.146, 0.018, brass)
}

// A continuous herringbone throw over the padded headrest, with a loose fringe at both ends.
export function reclinerThrow({ textured, wire }: Workshop) {
  const wool = texture(384, 640, c => {
    c.fillStyle = '#d17b6e'
    c.fillRect(0, 0, 384, 640)
    c.lineWidth = 2
    for (let j = -5; j < 640; j += 5) {
      c.strokeStyle = j % 2 ? '#fbb57888' : '#9a434f88'
      c.beginPath()
      for (let i = 0; i <= 32; i++) c.lineTo(i * 12, j + 7 * (i % 2))
      c.stroke()
    }
    for (const y of [10, 620]) {
      c.fillStyle = '#f6bf80'
      c.fillRect(0, y, 384, 10)
      c.fillStyle = '#8b3946'
      c.fillRect(0, y + 4, 384, 3)
    }
  })
  const fold = new T.CatmullRomCurve3([
    [22.466, 0.879], [22.511, 1.073], [22.568, 1.28], [22.697, 1.402],
    [22.921, 1.42], [23.108, 1.332], [23.105, 1.187], [23.018, 0.899],
  ].map(([x, y]) => new T.Vector3(x, y, -12.08)))
  function cloth(u: number, v: number, p: T.Vector3) {
    fold.getPointAt(v, p)
    const tangent = fold.getTangentAt(v)
    const ripple = 0.009 * Math.sin(22 * u + 2 * v) + 0.005 * Math.cos(38 * u - 5 * v)
    p.x -= tangent.y * ripple
    p.y += tangent.x * ripple + 0.013 * Math.sin(u * 7) * (2 * v - 1) ** 4
    p.z += 0.497 * (u - 0.5) + 0.014 * Math.cos(v * 8)
  }
  textured(new ParametricGeometry(cloth, 42, 34), wool).material.side = T.DoubleSide
  const p = new T.Vector3()
  for (const v of [0, 1]) {
    const hem = []
    for (let i = 0; i <= 22; i++) {
      cloth(i / 22, v, p)
      hem.push(p.toArray())
      wire([p.toArray(), [p.x - 0.01, p.y - 0.075 + 0.009 * Math.sin(i), p.z + 0.006 * Math.cos(i)]],
        0.007, '#ffbd80', 1, 5)
    }
    wire(hem, 0.007, '#8a4147', 22, 5)
  }
  // Piping follows the curves of the arm rolls and the front of the seat.
  for (const z of [-12.559, -11.601]) {
    const seam = []
    for (let i = 0; i <= 32; i++) {
      const t = Math.PI * i / 16
      seam.push([21.731, 0.704 + 0.116 * Math.sin(t), z + 0.12 * Math.cos(t)])
    }
    wire(seam, 0.006, '#e99e73', 32, 5)
    for (const x of [21.929, 22.399]) {
      const band = []
      for (let i = 0; i <= 28; i++) {
        const t = Math.PI * i / 14
        band.push([x, 0.706 + 0.142 * Math.sin(t), z + 0.142 * Math.cos(t)])
      }
      wire(band, 0.0045, '#d99974', 28, 5)
    }
  }
  wire([[21.748, 0.493, -12.477], [21.716, 0.493, -12.418], [21.716, 0.493, -12.25],
    [21.716, 0.493, -11.91], [21.716, 0.493, -11.742], [21.748, 0.493, -11.683]], 0.006, '#e99e73', 24)
}

export function golfTable({ box, oval, cylinder, textured, decal }: Workshop) {
  const x = 22.286, z = -11.098
  cylinder(x, 0.592, z, 0.083, 0.012, '#a65028')
  cylinder(x, 0.6, z, 0.073, 0.005, '#ffca76')
  const wrap = printTexture('alpine', 256, 256)
  wrap.wrapS = T.RepeatWrapping
  wrap.repeat.x = 2
  textured(new T.CylinderGeometry(0.054, 0.054, 0.17, 28, 1, true).rotateY(side).translate(x, 0.696, z), wrap)
  for (const y of [0.61, 0.782]) cylinder(x, y, z, 0.055, 0.016, '#d7e3dd')
  oval(x, 0.793, z - 0.021, 0.012, 0.002, 0.015, '#332831')
  oval(x, 0.793, z + 0.008, 0.011, 0.003, 0.022, '#909aa8')
  box(22.211, 0.597, -10.864, 0.179, 0.023, 0.216, '#ffdfab', 0, 0, 'sharp')
  decal(22.211, 0.609, -10.864, 0.179, 0.216, 0, printTexture('golfMagazine', 224, 272), true)
}

function memorabilia(shop: Workshop) {
  const { box, cylinder, decal, oval } = shop
  // Small prize balls in the gap between the books, sitting in brass cups.
  box(25.618, 1.741, -13.27, 0.242, 0.059, 0.456, oak)
  for (const z of [-13.415, -13.27, -13.125]) {
    cylinder(25.594, 1.787, z, 0.034, 0.039, brass, 0.044)
    oval(25.594, 1.852, z, 0.057, 0.057, 0.057, '#fff3d4')
  }
  painting(shop, 25.639, 2.441, -13.056, 0.452, 0.361, -side, 'beacon', 'maple', 0.017)
  box(25.737, 2.359, -13.056, 0.031, 0.229, 0.068, oak, 0.57)
  // Scorecard on the desk beside the mouse, with a sharpened pencil.
  decal(25.264, 0.824, -12.044, 0.306, 0.212, 0, printTexture('scorecard', 344, 244), true).rotateZ(-1.41)
  cylinder(25.219, 0.833, -12.286, 0.01, 0.197, gold, 0.01, 'x')
  cylinder(25.107, 0.833, -12.286, 0.001, 0.027, cream, 0.01, 'x')
  cylinder(25.323, 0.833, -12.286, 0.011, 0.022, '#dd6f63', 0.011, 'x')
  // An ocean liner in miniature above the low bookcase, beneath the Titanic print.
  const x = 20.966, z = -8.99
  box(x, 0.945, z, 0.584, 0.044, 0.179, oak)
  for (const s of [-1, 1]) cylinder(x + s * 0.184, 0.994, z, 0.018, 0.059, brass)
  oval(x, 1.056, z, 0.359, 0.063, 0.075, '#29303d')
  box(x, 1.092, z, 0.621, 0.032, 0.141, '#171e2b')
  box(x, 1.131, z, 0.486, 0.046, 0.111, cream)
  for (let i = -7; i <= 7; i++)
    box(x + i * 0.03, 1.131, z - 0.057, 0.014, 0.015, 0.005, '#443642')
  for (let i = 0; i < 4; i++) {
    cylinder(x - 0.159 + i * 0.106, 1.187, z, 0.021, 0.071, '#d96a36')
    cylinder(x - 0.159 + i * 0.106, 1.23, z, 0.021, 0.021, '#292336')
  }
  painting(shop, 17.535, 1.451, -9.643, 1.278, 0.825, side, 'shipPlan', 'walnut', 0.029)
}

export function denDetails(shop: Workshop) {
  // Follow the ceiling step over the stair return.
  const { box } = shop
  for (const [x, z, w, d] of [
    [21.72, -15.404, 8.44, 0.072], [22.45, -8.716, 6.98, 0.072],
    [17.536, -13.008, 0.072, 4.868], [25.904, -12.06, 0.072, 6.76],
    [18.228, -10.606, 1.456, 0.065], [18.989, -9.652, 0.065, 1.944],
  ]) box(x, 2.854, z, w, 0.083, d, '#7b3d2c')
  // Cover the end grain where the adjacent room's crown meets the outer wall.
  box(17.525, 2.826, -15.414, 0.05, 0.131, 0.054, '#7b3d2c')
  backWall(shop)
  memorabilia(shop)
}
