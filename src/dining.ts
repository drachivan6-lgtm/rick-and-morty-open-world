import * as T from 'three'
import { ParametricGeometry } from 'three/addons/geometries/ParametricGeometry.js'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { chairs, diningPot, diningTable } from './house-plan'
import { printTexture } from './gallery'
import { foliage } from './lounge'
import { texture, type Workshop } from './workshop'

const [cx, , cz, width, , depth] = diningTable
const cream = '#fff0cc', coral = '#ef6546', teal = '#2c9892'
const settings = chairs.map(([x, z, angle]) => {
  const dx = Math.round(Math.sin(angle)), dz = Math.round(Math.cos(angle))
  const px = x - 0.443 * dx, pz = z - 0.46 * dz
  return {
    px, pz, dx, dz,
    forkX: px - 0.246 * dz, forkZ: pz + 0.246 * dx,
    glassX: px + 0.21 * dz - 0.126 * dx, glassZ: pz - 0.21 * dx - 0.159 * dz,
  }
})

function linen({ textured }: Workshop) {
  // Drape one continuous sheet. Beyond both edges the extra fabric
  // gathers into a longer point, keeping the checks aligned at the fold.
  const halfX = width / 2 + 0.01, halfZ = depth / 2 + 0.01
  const w = 2 * halfX + 0.48, d = 2 * halfZ + 0.48
  const cloth = new ParametricGeometry((u, v, p) => {
    const x = w * (u - 0.5), z = d * (0.5 - v)
    const a = Math.max(0, Math.abs(x) - halfX), b = Math.max(0, Math.abs(z) - halfZ)
    const drop = Math.hypot(a, b)
    const fold = Math.sin(14 * x + 17 * z) * 0.04 + Math.sin(26 * x - 8 * z) * 0.025
    const corner = 0.042 * Math.sin(2 * Math.atan2(a, b))
    p.set(
      cx + x - Math.sign(x) * a * (0.89 - fold - corner * 3),
      0.811 - drop * (0.99 + fold * 0.6 - corner),
      cz + z - Math.sign(z) * b * (0.89 + fold - corner * 3),
    )
  }, 104, 60)
  const checks = texture(1256, 720, (c) => {
    c.scale(400, 400)
    c.translate(w / 2, d / 2)
    c.fillStyle = '#e1d969'
    c.fillRect(-w / 2, -d / 2, w, d)
    c.fillStyle = '#858c2588'
    for (let i = -5; i <= 5; i++) {
      c.fillRect(i * halfX / 4 - 0.036, -d / 2, 0.072, d)
      c.fillRect(-w / 2, i * halfZ / 2 - 0.036, w, 0.072)
    }
    c.strokeStyle = '#fff5a9'
    c.lineWidth = 0.004
    c.setLineDash([0.012, 0.008])
    c.strokeRect(-w / 2 + 0.022, -d / 2 + 0.022, w - 0.044, d - 0.044)
    // Soft shadows under the china, angled away from the street window.
    function contact(x: number, z: number, r: number) {
      c.save()
      c.translate(x - cx + 0.026, z - cz - 0.04)
      c.rotate(-1.04)
      c.scale(r + 0.06, r + 0.021)
      const g = c.createRadialGradient(0, 0, 0, 0, 0, 1)
      g.addColorStop(0, '#44213a88')
      g.addColorStop(0.65, '#44213a50')
      g.addColorStop(1, '#44213a00')
      c.fillStyle = g
      c.fillRect(-1, -1, 2, 2)
      c.restore()
    }
    for (const { px, pz, glassX, glassZ } of settings) {
      contact(px, pz, 0.166)
      contact(glassX, glassZ, 0.055)
    }
    contact(cx, cz, 0.122)
    contact(cx - 1.075, cz + 0.06, 0.175)
    contact(cx - 0.784, cz - 0.062, 0.068)
    contact(cx - 0.53, cz, 0.093)
  })
  textured(cloth, checks).material.side = T.DoubleSide

  const [x, z] = chairs[0]
  const path = new T.CatmullRomCurve3([
    [0.788, 0.12], [0.992, 0.14], [1.035, 0.179], [1.035, 0.238],
    [0.998, 0.256], [0.839, 0.263], [0.636, 0.28],
  ].map(([y, z]) => new T.Vector3(x, y, z)))
  const towel = new ParametricGeometry((u, v, p) => {
    path.getPointAt(v, p)
    const t = path.getTangentAt(v)
    const ripple = 0.006 * Math.cos(18 * u + 2 * v) + 0.003 * Math.sin(33 * u)
    p.x += 0.31 * (u - 0.5) + 0.018 * Math.sin(5 * v)
    p.z += z - t.y * ripple
    p.y += t.z * ripple + 0.013 * Math.sin(13 * u) * v ** 6
  }, 28, 28)
  const stripes = texture(32, 256, (c) => {
    c.fillStyle = coral
    c.fillRect(0, 0, 32, 256)
    c.fillStyle = cream
    for (const y of [12, 36, 210, 234]) c.fillRect(0, y, 32, 11)
  })
  textured(towel, stripes).material.side = T.DoubleSide
}

function places({ box, oval, cylinder, textured, part }: Workshop) {
  const portions = [], glasses = []
  for (const [i, { px, pz, dx, dz, forkX, forkZ, glassX, glassZ }] of settings.entries()) {
    cylinder(px, 0.826, pz, 0.134, 0.029, cream, 0.166)
    cylinder(px, 0.841, pz, 0.126, 0.003, '#ead4af')
    const pasta = new T.SphereGeometry(1, 24, 10, 0, 2 * Math.PI, 0, Math.PI / 2)
    // Project the print over the curved mound without pinching it at the pole.
    const pos = pasta.getAttribute('position'), uv = pasta.getAttribute('uv')
    for (let j = 0; j < pos.count; j++) {
      const spread = 0.495 / (1 + pos.getY(j) * 0.52)
      uv.setXY(j, 0.5 + pos.getX(j) * spread, 0.5 + pos.getZ(j) * spread)
    }
    portions.push(pasta.scale(0.118, 0.063, 0.115).rotateY(i * 1.71).translate(px, 0.841, pz))
    oval(px, 0.893, pz, 0.082, 0.016, 0.078, '#ad321c')
    for (let j = 0; j < 3; j++) {
      const a = i * 1.75 + j * 2.094
      const x = px + 0.041 * Math.cos(a), z = pz + 0.041 * Math.sin(a)
      oval(x, 0.921, z, 0.033, 0.03, 0.033, '#9d4523')
      oval(x - 0.011, 0.946, z + 0.009, 0.009, 0.004, 0.007, '#df853e')
    }
    for (const s of [-1, 1])
      part(new T.SphereGeometry(1, 8, 5).scale(0.023, 0.007, 0.012), '#80a435',
        new T.Matrix4().makeRotationZ(s * 0.51).setPosition(px + s * 0.016, 0.953, pz))

    // Folded napkin and fork share the seat's local axes.
    function strip(offset: number, across: number, y: number, w: number, h: number, l: number, color: string) {
      box(forkX + dx * offset + dz * across, y, forkZ + dz * offset - dx * across,
        dx ? l : w, h, dz ? l : w, color, 0, 0, false)
    }
    strip(0, 0, 0.818, 0.131, 0.014, 0.247, '#be4c38')
    strip(0, 0, 0.828, 0.128, 0.008, 0.241, coral)
    for (const s of [-1, 1]) {
      strip(s * 0.099, 0, 0.833, 0.128, 0.002, 0.008, cream)
      strip(s * 0.087, 0, 0.833, 0.128, 0.002, 0.004, cream)
    }
    strip(0.025, 0, 0.84, 0.019, 0.012, 0.157, '#a3a8a6')
    strip(-0.051, 0, 0.841, 0.041, 0.013, 0.018, '#bdc5be')
    for (const n of [-1, 0, 1]) strip(-0.078, n * 0.017, 0.844, 0.007, 0.009, 0.044, '#d6d7cd')

    const level = 0.121 + (i % 3) * 0.012
    cylinder(glassX, 0.82, glassZ, 0.054, 0.018, '#a3bdba')
    cylinder(glassX, 0.829 + level / 2, glassZ, 0.05, level, '#ff8908', 0.054)
    cylinder(glassX, 0.83 + level, glassZ, 0.054, 0.003, '#ffb43e')
    glasses.push(new T.CylinderGeometry(0.058, 0.053, 0.178, 24, 1, true).translate(glassX, 0.914, glassZ))
    part(new T.TorusGeometry(0.057, 0.002, 5, 28).rotateX(Math.PI / 2), '#749097',
      new T.Matrix4().setPosition(glassX, 1.003, glassZ))
  }
  textured(mergeGeometries(portions), printTexture('spaghetti', 384, 384))
  const highlights = texture(192, 96, c => {
    c.fillStyle = '#bdebf484'
    c.fillRect(0, 0, 192, 17)
    c.fillStyle = '#feeebc14'
    c.fillRect(0, 17, 192, 79)
    for (let x = 0; x < 192; x += 64) {
      c.fillStyle = '#fffae5de'
      c.fillRect(x, 2, 4, 59)
      c.fillRect(x + 6, 5, 2, 23)
      c.fillStyle = '#4852607a'
      c.fillRect(x + 32, 0, 2, 96)
    }
  })
  textured(mergeGeometries(glasses), highlights, true)
}

function basket({ cylinder, part, oval, textured }: Workshop) {
  const x = cx - 1.075, z = cz + 0.06
  cylinder(x, 0.865, z, 0.132, 0.104, '#9d592f', 0.179)
  cylinder(x, 0.918, z, 0.166, 0.004, '#c94c32')
  // Stagger the rows of willow around the basket.
  for (let i = 0; i < 6; i++) {
    const row = new T.TorusGeometry(0.137 + i * 0.008, 0.01, 6, 80).rotateX(Math.PI / 2)
    const p = row.getAttribute('position')
    for (let j = 0; j < p.count; j++) {
      const weave = 1 + 0.025 * Math.sin(20 * Math.atan2(p.getX(j), p.getZ(j)) + i * Math.PI)
      p.setXYZ(j, p.getX(j) * weave, p.getY(j), p.getZ(j) * weave)
    }
    row.computeVertexNormals()
    part(row, i % 2 ? '#db9648' : '#c47c39', new T.Matrix4().setPosition(x, 0.821 + 0.017 * i, z))
  }
  const lining = new ParametricGeometry((u, v, p) => {
    const a = u * 2 * Math.PI
    const flap = Math.sin(2 * a + 0.3) ** 4
    const r = 0.124 + 0.073 * Math.sin(v * 1.8)
    p.set(x + r * Math.cos(a), 0.891 + 0.043 * Math.sin(v * Math.PI) - flap * 0.052 * v ** 4, z + r * Math.sin(a))
  }, 64, 10)
  const trim = texture(16, 128, c => {
    c.fillStyle = coral
    c.fillRect(0, 0, 16, 128)
    c.fillStyle = cream
    c.fillRect(0, 8, 16, 7)
  })
  textured(lining, trim).material.side = T.DoubleSide
  const slices = []
  for (let i = 0; i < 6; i++) {
    const tilt = new T.Euler(-0.63 + 0.22 * Math.sin(i), -0.99 + 0.29 * (i % 3), 0.36 * Math.sin(2 * i))
    const pose = new T.Matrix4().makeRotationFromEuler(tilt)
    const across = (i % 3 - 1) * 0.078, along = i < 3 ? -0.047 : 0.047
    const y = 0.957 + 0.014 * Math.cos(i) + (i < 3 ? 0.018 : 0)
    pose.setPosition(x + across * 0.8 - along * 0.6, y, z + across * 0.6 + along * 0.8)
    part(new T.CylinderGeometry(0.056, 0.058, 0.04, 20).rotateX(Math.PI / 2).scale(0.82, 1.31, 1),
      '#c06b31', pose)
    for (const side of [-1, 1])
      slices.push(new T.CircleGeometry(0.051, 20).scale(0.82, 1.31, 1).translate(0, 0, 0.021)
        .rotateY(side < 0 ? Math.PI : 0).applyMatrix4(pose))
  }
  textured(mergeGeometries(slices), printTexture('garlicBread', 192, 192))
  for (const [a, b, r] of [[0.065, 0.219, 0.014], [0.031, 0.24, 0.007], [0.086, 0.25, 0.01], [0.123, 0.21, 0.006]])
    oval(x + a, 0.812 + r * 0.5, z + b, r, r * 0.63, r * 0.8, '#d68b35')
}

function condiments({ cylinder, oval, textured }: Workshop) {
  const x = cx - 0.784, z = cz - 0.062
  cylinder(x, 0.915, z, 0.063, 0.208, '#b63221', 0.061)
  cylinder(x, 1.047, z, 0.061, 0.056, '#c63d22', 0.031)
  cylinder(x, 1.094, z, 0.031, 0.04, '#b63221')
  cylinder(x, 1.127, z, 0.034, 0.027, '#ed5432')
  cylinder(x, 0.917, z, 0.064, 0.114, cream)
  const label = printTexture('tomatoes', 192, 192)
  label.wrapS = T.RepeatWrapping
  label.repeat.x = 3
  textured(new T.CylinderGeometry(0.065, 0.065, 0.111, 36, 1, true).rotateY(-1.85).translate(x, 0.917, z), label)
  for (const s of [-1, 1]) {
    const a = cx - 0.53, b = cz + s * 0.064
    cylinder(a, 0.868, b, 0.044, 0.114, s === 1 ? '#644139' : cream, 0.035)
    oval(a, 0.927, b, 0.037, 0.024, 0.037, '#bbc2ba')
    for (let j = 0; j < 5; j++)
      oval(a + 0.015 * Math.sin(j * 1.257), 0.949, b + 0.015 * Math.cos(j * 1.257), 0.003, 0.002, 0.003, '#433a36')
  }
}

function flowers({ cylinder, oval, wire, part }: Workshop) {
  cylinder(cx, 0.821, cz, 0.075, 0.02, '#1f6768')
  oval(cx, 0.91, cz, 0.126, 0.096, 0.126, teal)
  cylinder(cx, 0.993, cz, 0.091, 0.066, teal, 0.052)
  cylinder(cx, 1.032, cz, 0.067, 0.019, '#238486')
  cylinder(cx, 1.042, cz, 0.055, 0.003, '#205953')
  oval(cx - 0.083, 0.956, cz + 0.072, 0.012, 0.014, 0.013, '#e1f3be')
  const petal = new T.SphereGeometry(1, 8, 5).scale(0.013, 0.028, 0.009).translate(0, 0.037, 0)
  for (let i = 0; i < 7; i++) {
    const angle = 2.4 * i, r = 0.168 - i * 0.021
    const x = cx + r * Math.sin(angle), y = 1.187 + i * 0.024, z = cz + r * Math.cos(angle)
    wire([[cx, 1.008, cz], [(cx + x) / 2, y - 0.078, (cz + z) / 2], [x, y, z]], 0.005, '#548336', 6, 5)
    const pose = new T.Matrix4().makeRotationY(angle).multiply(new T.Matrix4().makeRotationX(-0.44 - 0.049 * i))
    pose.setPosition(x, y, z)
    for (let j = 0; j < 9; j++)
      part(petal, i % 2 ? '#ffbc23' : '#ffda39', pose.clone().multiply(new T.Matrix4().makeRotationZ(j * 2 * Math.PI / 9)))
    oval(x, y, z, 0.023, 0.023, 0.023, '#b86424')
    part(new T.SphereGeometry(1, 8, 5).scale(0.02, 0.01, 0.058).translate(0, 0, 0.05), '#78a536',
      new T.Matrix4().makeRotationY(angle).multiply(new T.Matrix4().makeRotationX(-0.24 - i * 0.14))
        .setPosition(cx, 1.052, cz))
  }
}

export function supper(shop: Workshop) {
  linen(shop)
  places(shop)
  basket(shop)
  condiments(shop)
  flowers(shop)

  const [x, , z] = diningPot
  for (const a of [-1, 1]) for (const b of [-1, 1])
    shop.box(x + 0.13 * a, 0.083, z + 0.13 * b, 0.04, 0.165, 0.04, '#8e5032', a * 0.11, -b * 0.11)
  shop.cylinder(x, 0.167, z, 0.207, 0.055, '#a95837')
  shop.cylinder(x, 0.376, z, 0.182, 0.373, '#e0834c', 0.227)
  shop.cylinder(x, 0.563, z, 0.24, 0.068, '#cb643e')
  shop.cylinder(x, 0.598, z, 0.21, 0.006, '#664031')
  foliage(shop, x, 0.603, z, 1.31)
}
