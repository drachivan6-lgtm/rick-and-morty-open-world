import * as T from 'three'
import { ParametricGeometry } from 'three/addons/geometries/ParametricGeometry.js'
import { loungePot } from './house-plan'
import { printTexture } from './gallery'
import { texture, type Workshop } from './workshop'

export function sofaPillow({ textured, part, wire }: Workshop) {
  const pose = new T.Matrix4()
    .makeRotationFromEuler(new T.Euler(0.18, Math.PI / 2, 0, 'XYZ'))
    .multiply(new T.Matrix4().makeRotationX(-0.31))
    .setPosition(12.085, 0.768, -11.46)
  // Two bowed panels meet at a pinched, piped edge.
  function panel(u: number, v: number, p: T.Vector3) {
    const x = 2 * u - 1, y = 2 * v - 1
    const loft = Math.sqrt((1 - x * x) * (1 - y * y))
    p.set(0.249 * x * (1 - 0.045 * y ** 8), 0.235 * y * (1 - 0.045 * x ** 8), 0.12 * loft)
  }
  const front = new ParametricGeometry(panel, 22, 22)
  part(front, '#ffdc91', pose.clone().multiply(new T.Matrix4().makeRotationY(Math.PI)))
  textured(front.applyMatrix4(pose), printTexture('sprig', 384, 384))
  const piping = []
  const p = new T.Vector3()
  for (const [u, v] of [[0, 0], [1, 0], [1, 1], [0, 1]]) {
    for (let i = 0; i < 10; i++) {
      panel(u + (1 - v - u) * i / 10, v + (u - v) * i / 10, p)
      piping.push(p.applyMatrix4(pose).toArray())
    }
  }
  wire([...piping, piping[0]], 0.007, '#c76b37', 48, 6)
}

export function chairThrow({ textured, wire }: Workshop, chair: T.Matrix4) {
  // A cross section in chair space, from the near hem over the crown to the back.
  const path = new T.CatmullRomCurve3([
    [0.69, 0.107], [0.88, 0.157], [1.046, 0.189], [1.15, 0.217],
    [1.202, 0.324], [1.202, 0.439], [1.146, 0.544], [1.018, 0.568], [0.71, 0.519],
  ].map(([y, z]) => new T.Vector3(0, y, z)))
  function cloth(u: number, v: number, p: T.Vector3) {
    path.getPointAt(v, p)
    const tangent = path.getTangentAt(v)
    const folds = 0.013 * Math.sin(17 * u + 2 * v) + 0.007 * Math.cos(30 * u - 5 * v)
    p.x = 0.452 - 0.56 * u + 0.018 * Math.sin(7 * v)
    // The outer fold rests on the raised arm. The inner fold hangs down the seat back.
    const arm = (1 - T.MathUtils.smoothstep(u, 0.26, 0.61)) * (1 - v) ** 5
    p.y += tangent.z * folds + 0.095 * arm
    p.z -= 0.18 * arm + tangent.y * folds
    p.applyMatrix4(chair)
  }
  const stripe = texture(32, 512, (c) => {
    c.fillStyle = '#f46740'
    c.fillRect(0, 0, 32, 512)
    for (const y of [22, 426]) {
      c.fillStyle = '#fff0bd'
      c.fillRect(0, y, 32, 64)
      c.fillStyle = '#ffb22e'
      c.fillRect(0, y + 23, 32, 18)
    }
  })
  textured(new ParametricGeometry(cloth, 32, 32), stripe).material.side = T.DoubleSide
  const p = new T.Vector3()
  for (const v of [0, 1]) {
    const hem = []
    for (let i = 0; i <= 20; i++) {
      cloth(i / 20, v, p)
      hem.push(p.toArray())
      const tip = p.clone().add(new T.Vector3(0.009 * Math.sin(i), -0.066 - 0.008 * Math.cos(i), 0))
      wire([p.toArray(), tip.toArray()], 0.007, '#ffe6ad', 1, 5)
    }
    wire(hem, 0.006, '#ae4730', 20, 5)
  }
}

// A folded blade with a raised central vein. Tilt the leaves toward the light
// near the glass, and let the ones on the bookcase trail over its front edge.
export function leaf({ part, wire }: Workshop, base: T.Vector3, angle: number, length: number, drop: number, color: string) {
  const pose = new T.Matrix4().makeRotationY(angle).setPosition(base)
  function blade(u: number, v: number, p: T.Vector3) {
    const t = u * 2 * Math.PI
    const width = Math.sin(Math.PI * v ** 0.77) * length
    const rib = length * (0.28 * Math.sin(Math.PI * v) - drop * v)
    p.set(length * v, rib + width * (0.048 * Math.cos(t) - 0.15 * Math.abs(Math.sin(t))), 0.37 * width * Math.sin(t))
  }
  part(new ParametricGeometry(blade, 8, 8), color, pose)
  const vein = []
  for (let i = 0; i <= 6; i++) {
    const p = new T.Vector3()
    blade(0, i / 8, p)
    vein.push(p.applyMatrix4(pose).toArray())
  }
  wire(vein, 0.009 * length, '#52652d', 6, 4)
}

const greens = ['#8cb739', '#b6cc43', '#5f9934', '#98bb37']

export function patioPlant(shop: Workshop) {
  const { cylinder, oval } = shop
  const [x, , z] = loungePot
  cylinder(x, 0.038, z, 0.154, 0.057, '#b06139')
  oval(x, 0.218, z, 0.218, 0.177, 0.218, '#f2b862')
  cylinder(x, 0.37, z, 0.174, 0.051, '#d98244', 0.192)
  cylinder(x, 0.397, z, 0.17, 0.009, '#613d30')
  foliage(shop, x, 0.4, z, 1)
}

export function foliage(shop: Workshop, x: number, y: number, z: number, size: number) {
  for (let i = 0; i < 13; i++) {
    const a = i * 2.4
    const r = size * (0.195 - 0.012 * i)
    const base = new T.Vector3(x + r * Math.cos(a), y + size * (0.165 + 0.036 * i), z - r * Math.sin(a))
    shop.wire(
      [
        [x, y - 0.01, z],
        [x + 0.2 * r * Math.cos(a), y + size * (0.09 + 0.026 * i), z - 0.2 * r * Math.sin(a)],
        base.toArray(),
      ],
      size * 0.008,
      '#71872e',
      5,
      5,
    )
    leaf(shop, base, a, size * (0.28 + 0.042 * Math.sin(i)), 0.58 - i * 0.065, greens[i % 4])
  }
}

export function shelfObjects(shop: Workshop) {
  const { box, part, cylinder, oval, wire, textured, decal } = shop
  const brass = '#efb449'
  // Top shelf, brass meridian and tilted globe.
  const x = 7.838, y = 2.119, z = -11.314
  cylinder(x, 1.925, z, 0.111, 0.041, brass, 0.056)
  cylinder(x, 1.963, z, 0.024, 0.063, '#b47533')
  const globe = new T.SphereGeometry(0.137, 28, 18)
  globe.rotateX(-0.39).translate(x, y, z)
  textured(globe, printTexture('world', 512, 256))
  const arc = []
  for (let i = 0; i <= 12; i++) {
    const a = Math.PI * i / 12 + 0.39
    arc.push([x, y + 0.157 * Math.cos(a), z - 0.157 * Math.sin(a)])
  }
  wire(arc, 0.01, brass)
  for (const i of [0, 12]) oval(x, arc[i][1], arc[i][2], 0.018, 0.018, 0.018, brass)

  cylinder(7.86, 1.994, -9.43, 0.103, 0.179, '#ffe3a2', 0.137)
  cylinder(7.86, 2.078, -9.43, 0.146, 0.035, '#f7b762')
  for (let i = 0; i < 9; i++) {
    const a = i * 2.4
    leaf(shop, new T.Vector3(7.897, 2.133 + 0.045 * Math.cos(i), -9.43), a, 0.199, 0.32, greens[i % 4])
  }
  const vine = []
  for (let i = 0; i < 10; i++) {
    const base = new T.Vector3(8.055, 2.083 - i * 0.081, -9.358 + 0.041 * Math.sin(i))
    vine.push(base.toArray())
    leaf(shop, base, i % 2 ? 0.76 : -0.75, 0.148 - 0.003 * i, 0.99, greens[i % 4])
  }
  wire([[7.86, 2.094, -9.43], ...vine], 0.007, '#657028')

  // A holiday photo, a mineral collection and a ceramic bird on two books.
  box(7.924, 1.599, -10.09, 0.052, 0.282, 0.381, '#e8a24d')
  decal(7.952, 1.599, -10.09, 0.334, 0.234, Math.PI / 2, printTexture('sunset', 260, 182))
  for (const i of [-1, 0, 1]) {
    const matrix = new T.Matrix4().makeRotationX(0.54 * i).setPosition(7.863, 1.011, z + i * 0.053)
    const h = i === 0 ? 0.232 : 0.119
    part(new T.CylinderGeometry(0.05, 0.057, h, 5).translate(0, h / 2, 0), '#ad89c6', matrix)
    part(new T.ConeGeometry(0.05, 0.082, 5).translate(0, h + 0.041, 0), '#edc2fa', matrix)
  }
  box(x, 1.043, -9.426, 0.277, 0.061, 0.364, '#56958d')
  box(x, 1.098, -9.43, 0.252, 0.049, 0.33, '#deb576')
  oval(x, 1.18, -9.433, 0.058, 0.063, 0.104, '#fff0bd')
  oval(x, 1.244, -9.497, 0.053, 0.055, 0.056, '#fff0bd')
  oval(x + 0.05, 1.25, -9.507, 0.008, 0.009, 0.009, '#392726')
  cylinder(x, 1.238, -9.566, 0.003, 0.05, '#e78239', 0.022, 'z')
  oval(x + 0.041, 1.19, -9.41, 0.029, 0.038, 0.07, '#efac58')
}
