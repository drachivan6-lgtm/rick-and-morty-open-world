import * as T from 'three'
import { ParametricGeometry } from 'three/addons/geometries/ParametricGeometry.js'
import { drawPrint, printTexture } from './gallery'
import { umbrellaStand } from './house-plan'
import { foliage } from './lounge'
import { texture, type Workshop } from './workshop'

const brass = '#e3aa42', ivory = '#fff0ca', teal = '#27746e'
const tau = Math.PI * 2

function stripes(base: string, band: string) {
  return texture(32, 256, (c) => {
    c.fillStyle = base
    c.fillRect(0, 0, 32, 256)
    c.fillStyle = band
    for (const [y, h] of [[189, 4], [202, 15], [226, 4]]) c.fillRect(0, y, 32, h)
  })
}

function coatRack({ textured, part, wire, box, cylinder }: Workshop) {
  // The straps loop over the right hook. Both faces meet at the side seams.
  const x = 14.535
  for (const z of [-1.878, -1.95]) {
    wire([[x - 0.118, 1.238, z], [x - 0.026, 1.6, -1.903], [x, 1.634, -1.905],
      [x + 0.03, 1.6, -1.899], [x + 0.118, 1.238, z]], 0.014, '#f4cd8e', 24)
  }
  const across = 24, down = 12
  const canvas = new ParametricGeometry((u, v, p) => {
    const a = 2 * u - 1
    const width = 0.207 - 0.026 * v - 0.023 * (1 - v) ** 9
    const sag = 0.032 * (1 - a * a)
    p.set(width * a, 0.813 + v * 0.456 - sag + 0.019 * a * v,
      Math.sqrt(1 - a * a) * (0.072 + 0.015 * Math.sin(3 * a) - 0.034 * v ** 4))
  }, across, down)
  part(canvas, '#ecc893', new T.Matrix4().makeTranslation(x, 0, -1.909))
  textured(canvas.rotateY(Math.PI).translate(x, 0, -1.909), printTexture('oranges', 320, 320))
  for (const v of [0, 1]) {
    const points = []
    for (let i = 0; i <= across; i++) {
      const index = v * down * (across + 1) + i
      points.push(new T.Vector3().fromBufferAttribute(canvas.attributes.position, index).toArray())
    }
    wire(points, 0.007, '#c58a53', across)
    if (!v) wire(points.map(([a, b, c]) => [a, b, -3.818 - c]), 0.007, '#c58a53', across)
  }

  const wool = stripes('#218080', '#ffbc49')
  for (const s of [-1, 1]) {
    const hem = s < 0 ? 0.744 : 0.823
    function scarf(u: number, v: number, p: T.Vector3) {
      const t = 1 - v
      p.set(13.97 + s * 0.044 * t + (0.5 - u) * (0.167 - 0.107 * v ** 5),
        1.656 - (1.656 - hem) * t + 0.026 * u * s * t,
        -1.914 - 0.034 * s * (1 - v ** 8) + 0.014 * Math.cos(2.5 * tau * u + 2 * v))
    }
    const cloth = textured(new ParametricGeometry(scarf, 20, 12), wool)
    cloth.material.side = T.DoubleSide
    for (let i = 0; i <= 10; i++) {
      const p = new T.Vector3()
      scarf(i / 10, 0, p)
      wire([p.toArray(), [p.x + 0.008 * s, p.y - 0.056 + 0.009 * Math.sin(i), p.z]],
        0.005, i % 3 ? teal : brass, 2, 5)
    }
  }

  part(new T.TorusGeometry(0.037, 0.006, 6, 20), brass, new T.Matrix4().makeTranslation(14.255, 1.589, -1.931))
  for (const s of [-1, 1]) {
    const x = 14.255 + s * 0.022, y = 1.529 + 0.01 * s
    cylinder(x, y, -1.939, 0.023, 0.012, brass, 0.023, 'z')
    box(x, y - 0.051, -1.939, 0.013, 0.076, 0.012, brass)
    box(x + s * 0.009, y - 0.08, -1.939, 0.022, 0.012, 0.01, brass)
  }
}

function laundry({ oval, textured }: Workshop) {
  oval(14.188, 0.374, -2.146, 0.281, 0.114, 0.18, '#e58a70')
  oval(14.305, 0.436, -2.119, 0.146, 0.09, 0.111, '#699987')
  // Each towel follows the top of the wash, curls over the lip and hangs free.
  for (const [x, width, hem, color, band] of [
    [14.036, 0.206, 0.226, ivory, '#27928e'],
    [14.254, 0.226, 0.116, '#ed8061', '#ffca90'],
  ] as const) {
    const fold = new T.CatmullRomCurve3([
      new T.Vector3(0, hem, -2.434), new T.Vector3(-0.02, 0.361, -2.424),
      new T.Vector3(0, 0.452, -2.36), new T.Vector3(-0.034, 0.493, -2.241),
      new T.Vector3(-0.061, 0.497, -2.118), new T.Vector3(-0.043, 0.382, -1.995),
    ])
    const cloth = new ParametricGeometry((u, v, p) => {
      const q = fold.getPoint(v)
      const ripple = 0.016 * Math.sin(2.2 * tau * u + 2 * v)
      p.set(x + q.x + (0.5 - u) * width, q.y + ripple + 0.022 * u, q.z - ripple)
    }, 16, 20)
    textured(cloth, stripes(color, band)).material.side = T.DoubleSide
  }
}

function rainyDay({ cylinder, oval, wire, part }: Workshop) {
  const [x, y, z, width, height] = umbrellaStand
  const r = width / 2
  cylinder(x, y, z, r - 0.026, height, '#23635d', r - 0.011)
  for (const h of [0.042, height - 0.024]) cylinder(x, h, z, r, 0.04, teal)
  cylinder(x, height, z, r - 0.02, 0.004, '#193f42')
  for (let i = 0; i < 16; i++) {
    const a = i * tau / 16
    oval(x + 0.145 * Math.cos(a), y, z + 0.145 * Math.sin(a), 0.016, 0.212, 0.016, teal)
  }
  // Folded canopy leans into the stand, with the tie pinching its pleats.
  const canopy = new ParametricGeometry((u, v, p) => {
    const a = tau * u, fold = Math.cos(9 * a)
    const radius = 0.071 + 0.018 * fold + 0.024 * v - 0.028 * Math.exp(-160 * (v - 0.56) ** 2)
    p.set(radius * Math.sin(a), v * (0.328 + 0.023 * fold), radius * Math.cos(a))
  }, 54, 12)
  part(canopy, '#ffb72e', new T.Matrix4().makeRotationZ(0.18).setPosition(x, 0.425, z))
  cylinder(x - 0.032, 0.609, z, 0.088, 0.037, '#ce7328')
  wire([[x - 0.044, 0.7, z], [x - 0.096, 0.959, z], [x - 0.147, 0.994, z],
    [x - 0.196, 0.96, z], [x - 0.197, 0.902, z]], 0.021, '#9d4e2d', 22)
  oval(x - 0.197, 0.901, z, 0.022, 0.022, 0.022, brass)

  for (const s of [-1, 1]) {
    const pose = new T.Matrix4().makeRotationY(s * -0.29).setPosition(17.31 + s * 0.123, 0, -2.046 + s * 0.059)
    function shoe(cx: number, cy: number, cz: number, w: number, h: number, d: number, color: string) {
      part(new T.SphereGeometry(1, 14, 9), color, pose.clone().multiply(
        new T.Matrix4().makeScale(w, h, d).setPosition(cx, cy, cz)))
    }
    shoe(0, 0.038, 0, 0.091, 0.036, 0.185, ivory)
    shoe(0, 0.079, 0, 0.084, 0.058, 0.177, '#ba4134')
    shoe(0, 0.11, 0.069, 0.078, 0.064, 0.099, '#b94834')
    shoe(0, 0.155, 0.079, 0.057, 0.023, 0.068, '#462c31')
    shoe(0, 0.076, -0.126, 0.069, 0.046, 0.063, ivory)
    for (let i = 0; i < 3; i++) wire([-1, 0, 1].map(a =>
      new T.Vector3(a * 0.047, 0.136 + i * 0.007 - a * a * 0.016, -0.071 + i * 0.033 + a * 0.008)
        .applyMatrix4(pose).toArray()), 0.006, ivory, 6, 5)
  }
}

function phoneTable(shop: Workshop) {
  const { cylinder, box, wire, decal, part, textured } = shop
  foliage(shop, 14.037, 1.143, -7.587, 0.635)
  // Brass sconce and a pleated linen shade.
  const z = -6.15
  cylinder(13.797, 1.65, z, 0.119, 0.06, '#a26530', 0.106, 'x')
  cylinder(13.834, 1.65, z, 0.083, 0.021, brass, 0.071, 'x')
  wire([[13.83, 1.65, z], [13.929, 1.65, z], [13.955, 1.707, z], [13.955, 1.82, z]], 0.019, brass)
  cylinder(13.955, 1.787, z, 0.037, 0.069, brass, 0.068)
  const linen = texture(192, 16, c => {
    for (let i = 0; i < 192; i++) {
      c.fillStyle = 'rgb(255,235,' + (163 + Math.sin(tau * i / 12) * 28) + ')'
      c.fillRect(i, 0, 1, 16)
    }
  })
  const shade = textured(new T.CylinderGeometry(0.072, 0.117, 0.225, 32).translate(13.955, 1.938, z), linen)
  shade.material.emissive.set('#ffb746')
  cylinder(13.955, 1.826, z, 0.12, 0.015, '#bb7437')
  cylinder(13.955, 2.05, z, 0.076, 0.01, '#bb7437')

  for (let i = 0; i < 3; i++)
    box(14.104, 0.817 + i * 0.009, -7.16 + 0.016 * i, 0.153, 0.008, 0.255, i === 1 ? '#c59062' : ivory)
  decal(14.104, 0.84, -7.128, 0.255, 0.153, 0, printTexture('letter', 256, 150), true).rotateZ(Math.PI / 2)
  cylinder(14.129, 0.834, -6.522, 0.068, 0.044, ivory, 0.115)
  textured(new T.CircleGeometry(0.115, 40).rotateX(-Math.PI / 2).translate(14.129, 0.858, -6.522),
    printTexture('keyDish', 240, 240))
  part(new T.TorusGeometry(0.026, 0.004, 6, 20).rotateX(Math.PI / 2), '#756059',
    new T.Matrix4().makeTranslation(14.105, 0.865, -6.531))
  cylinder(14.131, 0.866, -6.513, 0.018, 0.009, brass)
  box(14.166, 0.866, -6.513, 0.06, 0.009, 0.013, brass)
  box(14.19, 0.866, -6.505, 0.012, 0.009, 0.021, brass)

  // Honey-coloured wicker box tucked beneath the drawers.
  box(14.032, 0.305, -7.491, 0.304, 0.253, 0.519, '#ac6a35')
  for (let i = 0; i < 7; i++)
    box(14.038, 0.199 + 0.035 * i, -7.491, 0.314, 0.021, 0.529, '#e3a35b', 0, 0, false)
  for (let i = 0; i < 10; i++)
    box(14.198, 0.305, -7.721 + i * 0.051, 0.012, 0.247, 0.018, '#d6924c', 0, 0, false)
  box(14.038, 0.437, -7.491, 0.342, 0.035, 0.557, '#e8af61')
  box(14.207, 0.361, -7.491, 0.012, 0.051, 0.133, '#5d3730')
}

export function entranceDetails(shop: Workshop) {
  coatRack(shop)
  laundry(shop)
  rainyDay(shop)
  phoneTable(shop)
  const card = texture(320, 204, c => {
    c.fillStyle = ivory
    c.fillRect(0, 0, 320, 204)
    c.translate(10, 10)
    drawPrint(c, 'seaside', 300, 184)
  })
  shop.decal(17.26, 1.309, -1.856, 0.237, 0.151, Math.PI, card).rotateZ(0.13)
  shop.box(13.865, 0.913, -7.155, 0.014, 0.205, 0.312, '#773d2b', 0.21)
  shop.decal(13.874, 0.915, -7.155, 0.306, 0.195, Math.PI / 2, card).rotateX(-0.21)
  const diffuser = shop.textured(new T.CircleGeometry(0.313, 32).rotateX(Math.PI / 2)
    .translate(15.46, 2.303, -5.132), texture(4, 4, c => {
      c.fillStyle = '#fff2b0'
      c.fillRect(0, 0, 4, 4)
    }))
  diffuser.material.emissive.set('#ffc861')
}
