import * as T from 'three'
import { drawPrint, printTexture } from './gallery'
import { beds, gardenTree, picnic, shed, shedFront, swing, yard } from './house-plan'
import { texture, type Workshop } from './workshop'

const tau = Math.PI * 2
const bloom = ['#ff7755', '#ffbc21', '#ffedb3', '#e84e4e']
const bud = new T.IcosahedronGeometry(1, 0)
const greens = ['#437b39', '#81ad39', '#619c35', '#408343']

// Small leaves and petals share the same low-poly form in the scenery batches.
function dab(shop: Workshop, x: number, y: number, z: number, w: number, h: number, d: number,
  paint: string, tilt = 0) {
  shop.part(bud, paint, new T.Matrix4().makeRotationZ(tilt).scale(new T.Vector3(w, h, d)).setPosition(x, y, z))
}

export function flower(shop: Workshop, x: number, y: number, z: number, size: number, color: string) {
  for (let i = 0; i < 5; i++) {
    const a = i * tau / 5
    dab(shop, x + Math.cos(a) * size * 0.62, y + Math.sin(a) * size * 0.55,
      z - Math.sin(a) * size * 0.39, size * 0.62, size * 0.52, size * 0.56, color, a)
  }
  dab(shop, x, y + size * 0.19, z + size * 0.22, size * 0.48, size * 0.45, size * 0.46, '#ffb333')
}

export function spray(shop: Workshop, x: number, y: number, z: number, r: number, count: number) {
  for (let i = 0; i < count; i++) {
    const a = i * 2.4, radius = r * Math.sqrt((i + 1) / count)
    const u = x + radius * Math.cos(a), v = z + radius * Math.sin(a)
    const h = y + 0.11 * Math.sin(a * 2) * r / 0.4
    dab(shop, u, h, v, r * 0.47, 0.135, r * 0.53, greens[i % 4], Math.sin(i))
    if (i % 2 === 0)
      flower(shop, u, h + 0.102, v, 0.07 + 0.021 * Math.cos(i), bloom[Math.floor(i / 2) % 4])
  }
}

export function shingles(scaleX: number, scaleY: number) {
  const tiles = printTexture('shingles', 608, 608)
  tiles.wrapS = T.MirroredRepeatWrapping
  tiles.wrapT = T.RepeatWrapping
  tiles.repeat.set(scaleX, scaleY)
  return tiles
}

function boundary(shop: Workshop) {
  const wall = texture(768, 384, c => {
    drawPrint(c, 'masonry', 768, 384)
    c.fillStyle = '#b37b7c88'
    c.fillRect(0, 0, 768, 384)
    const g = c.createLinearGradient(0, 0, 0, 384)
    g.addColorStop(0, '#5e324874')
    g.addColorStop(0.06, '#86444400')
    g.addColorStop(0.78, '#70463d00')
    g.addColorStop(1, '#57313555')
    c.fillStyle = g
    c.fillRect(0, 0, 768, 384)
  })
  wall.wrapS = T.MirroredRepeatWrapping
  wall.repeat.x = 4
  const rear = wall.clone()
  rear.repeat.x = 6.5
  for (const [x, y, z, w, h, d, kind] of yard) {
    if (kind !== 'garden wall') continue
    const cross = w > d, face = x < 0 ? 1 : -1
    shop.box(x, y, z, w, h, d, '#ac7770')
    // Keep side-wall trim behind the portal film, including the coping.
    shop.decal(cross ? x : x + face * 0.103, y, cross ? z + 0.103 : z,
      cross ? w : d, h, cross ? 0 : face * Math.PI / 2, cross ? rear : wall)
    shop.box(x, h, z, w + 0.054, 0.113, d + 0.054, '#93524b')
    for (let i = 0; i < (cross ? w : d) / 0.48; i++) {
      const t = i * 0.48 - (cross ? w : d) / 2 + 0.24
      shop.box(cross ? x + t : x, h + 0.03, cross ? z : z + t, cross ? 0.468 : 0.27,
        0.099, cross ? 0.27 : 0.468, i % 4 ? '#b96752' : '#c8765c', 0, 0, false)
    }
  }
  // Trailing growth on the high walls stops above the playable opening.
  for (const [x, z] of [[-5, -12], [-5, -17.8], [-5, -27.65], [27, -16.3], [27, -22.94],
    [27, -27.13], [3.83, -31], [8.36, -31], [17.66, -31], [24.42, -31]]) {
    const back = z === -31, h = back ? 1.49 : 2.97
    for (let i = -4; i <= 4; i++) {
      const u = x + (back ? i * 0.24 : x < 0 ? 0.035 : -0.035), v = z + (back ? 0.047 : i * 0.24)
      const length = (back ? 0.32 : 0.17) * (1.3 + Math.sin(x + i * 2.46))
      dab(shop, u, h + 0.025, v, 0.293, 0.207, 0.277, greens[(i + 4) % 4])
      for (let j = 0; j < 5; j++) {
        const f = j / 5
        dab(shop, u + 0.054 * Math.cos(j * 3), h - length * f, v + 0.067 * Math.sin(j * 2.4),
          0.111, 0.139, 0.106, greens[j % 4], 0.66 * Math.cos(j * 3))
      }
      if (i % 2 === 0) flower(shop, u + (back ? 0 : x < 0 ? 0.208 : -0.208),
        h + 0.111, v + (back ? 0.208 : 0), 0.124, bloom[(i + 4) % 3])
    }
  }
}

export function gardenGround(shop: Workshop, random: () => number) {
  boundary(shop)
  const route = new T.CatmullRomCurve3([
    [11.5, -18.95], [8.2, -20.57], [4.67, -21.59], [1.01, -21.12],
    [-1.76, -22.66], [-2.7, -25.3], [-2.7, shedFront + 0.411],
  ].map(([x, z]) => new T.Vector3(x, 0, z)))
  const steps = route.getSpacedPoints(21)
  const grass = texture(2560, 2048, c => {
    c.scale(80, 80)
    c.translate(5, 31)
    for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) {
      c.save()
      c.translate(-5 + (i + i % 2) * 8, -31 + (j + j % 2) * 8)
      c.scale(i % 2 ? -1 : 1, j % 2 ? -1 : 1)
      drawPrint(c, 'meadow', 8, 8)
      c.restore()
    }
    c.fillStyle = '#8bc35e83'
    c.fillRect(-5, -31, 32, 25.6)
    function shade(x: number, z: number, w: number, d: number, opacity: number) {
      c.save()
      c.translate(x, z)
      c.scale(w, d)
      c.globalAlpha = opacity
      const g = c.createRadialGradient(0, 0, 0, 0, 0, 1)
      g.addColorStop(0, '#20362c')
      g.addColorStop(0.55, '#263626c4')
      g.addColorStop(1, '#1b473300')
      c.fillStyle = g
      c.fillRect(-1, -1, 2, 2)
      c.restore()
    }
    for (const [x, , z, w, , d] of yard) shade(x, z, w * 0.78 + 0.24, d * 0.78 + 0.24, 0.54)
    for (const {x,z} of steps) shade(x, z, 0.566, 0.528, 0.67)
    for (const x of [0.53, 2.52]) shade(x, -28.52, 1, 1.76, 0.64)
    for (let i = 0; i < 680; i++) {
      const x = -4.9 + random() * 31.7, z = -30.94 + random() * 22
      for (let j = 0; j < 6; j++) {
        c.fillStyle = ['#fff0a7', '#568841', '#dae879', '#588a37'][i % 4]
        c.beginPath()
        c.ellipse(x + random() * 0.2, z + random() * 0.142, 0.025, 0.013, j, 0, tau)
        c.fill()
      }
    }
  })
  // The actual ground is 20 mm below the walk plane. Leave the paving visible.
  shop.decal(11, -0.012, -18.2, 32, 25.6, 0, grass, true)
  for (const [i, p] of steps.entries()) {
    const slab = new T.CylinderGeometry(0.37, 0.396, 0.057, 8)
    const pos = slab.attributes.position
    for (let j = 0; j < pos.count; j++) {
      const x = pos.getX(j), z = pos.getZ(j)
      const r = 1 + 0.077 * Math.sin(i * 5 + 3 * Math.atan2(z, x))
      pos.setXYZ(j, x * r, pos.getY(j), z * r * 0.82)
    }
    shop.part(slab, ['#ddbb86', '#d2ae85', '#ebcd9b'][i % 3],
      new T.Matrix4().makeRotationY(i * 2.37).setPosition(p.x, 0.006, p.z))
  }
  for (let i = 0; i < 88; i++) {
    const x = -4.75 + 31.33 * random(), z = -30.8 + random() * 14.2
    if ((x > 9.5 && x < 17 && z > -19) || (x < 3.2 && z < -26.8) || (x < -3.4 && z > -18.7) ||
        steps.some(p => Math.hypot(x - p.x, z - p.z) < 0.57)) continue
    for (let j = 0; j < 5; j++)
      dab(shop, x + 0.046 * j, 0.027, z + 0.07 * Math.cos(j), 0.035, 0.103, 0.032, greens[j % 4], j - 2)
    if (i % 2) flower(shop, x + 0.1, 0.104, z, 0.055, i % 3 ? '#fff7d1' : '#f7c82d')
  }
  return steps
}

export function gardenCorner(shop: Workshop) {
  const { box, cylinder, oval, wire, part } = shop
  const [tx, , tz] = gardenTree
  const [sx, , sz, width] = swing
  const wood = '#975635', bark = '#784652', gold = '#e9b65f'
  wire([[tx, 1.65, tz], [tx - 0.47, 2.314, tz - 0.15], [sx, 2.55, sz], [sx - 0.781, 2.82, sz],
    [sx - 1.047, 3.717, sz + 0.182]], 0.129, bark)
  for (let i = 0; i < 7; i++) {
    const a = i * 2.4
    wire([[tx, 0.549, tz], [tx + 0.22 * Math.cos(a), 0.181, tz + 0.22 * Math.sin(a)],
      [tx + 0.706 * Math.cos(a), -0.084, tz + 0.706 * Math.sin(a)]], 0.087, bark)
  }
  for (const s of [-1, 1]) {
    const x = sx + 0.356 * s
    const h = 2.566 - s * 0.103
    for (const v of [-1, 1]) {
      wire([[x, 0.57, sz + v * 0.13], [x, 0.837, sz]], 0.014, gold, 3)
      part(new T.TorusGeometry(0.139, 0.021, 7, 18).rotateY(Math.PI / 2), gold,
        new T.Matrix4().makeTranslation(x + v * 0.023, h, sz))
    }
    cylinder(x, (h + 0.814) / 2, sz, 0.023, h - 0.814, gold)
    cylinder(x, 0.834, sz, 0.035, 0.083, '#cc8741')
    box(sx, 0.575, sz + s * 0.092, width, 0.088, 0.175, '#d78a42')
    box(tx + s * 0.126, 1.914, tz + 0.336, 0.349, 0.053, 0.427, '#c54234', -s * 0.64)
  }
  box(tx, 1.682, tz + 0.325, 0.388, 0.408, 0.334, '#379caa')
  box(tx, 1.476, tz + 0.344, 0.453, 0.054, 0.416, wood)
  cylinder(tx, 1.739, tz + 0.497, 0.085, 0.019, gold, 0.085, 'z')
  cylinder(tx, 1.739, tz + 0.511, 0.065, 0.011, '#332632', 0.065, 'z')
  cylinder(tx, 1.621, tz + 0.56, 0.019, 0.158, gold, 0.019, 'z')
  spray(shop, tx + 0.29, 0.104, tz + 0.283, 0.345, 9)
  for (const [j, [x, , z, w, , d]] of beds.entries()) {
    box(x, 0.197, z, w, 0.393, d, '#77492b')
    for (const s of [-1, 1]) {
      for (const h of [0.115, 0.329]) {
        box(x + s * w / 2, h, z, 0.043, 0.204, d, '#c78043')
        box(x, h, z + s * d / 2, w, 0.204, 0.043, '#d69454')
      }
      for (const a of [-1, 1]) box(x + s * w / 2, 0.226, z + a * (d / 2 - 0.039), 0.069, 0.471, 0.076, wood)
    }
    if (!j) cylinder(x, 1.549, z, 0.021, d, wood, 0.021, 'z')
    for (let i = 0; i < 4; i++) {
      const v = z - 0.714 + i * 0.476, h = 1.649 + 0.26 * Math.sin(i * 2.467)
      spray(shop, x - 0.273, 0.534, v, 0.258, 8)
      cylinder(x, (0.41 + h) / 2, v, 0.023, h - 0.41, j ? '#4a8335' : '#ac742d')
      for (let k = 0; k < 10; k++) {
        const a = k * 2.4, u = x + 0.107 * Math.sin(a), y = 0.664 + k * 0.08
        if (j && y > h - 0.173) break
        dab(shop, u, y, v + 0.082 * Math.cos(a), 0.185, 0.096, 0.172, greens[k % 4], Math.sin(a))
        if (!j && k % 2) {
          oval(u - 0.145, y, v + 0.036, 0.088, 0.081, 0.087, k === 7 ? '#ff8424' : '#e83f21')
          dab(shop, u - 0.145, y + 0.076, v + 0.036, 0.067, 0.026, 0.065, '#478434')
        }
      }
      if (j) {
        for (let k = 0; k < 13; k++) {
          const a = tau * k / 13
          part(bud, k % 2 ? '#f79713' : '#ffcc23', new T.Matrix4().makeRotationX(a)
            .scale(new T.Vector3(0.042, 0.109, 0.054)).setPosition(x, h + 0.141 * Math.cos(a), v + 0.141 * Math.sin(a)))
        }
        cylinder(x - 0.023, h, v, 0.109, 0.081, '#954516', 0.11, 'x')
      }
    }
  }

  const [x, , z] = picnic
  for (let j = -2; j <= 2; j++) box(x, 0.746, z + j * 0.187, 2.42, 0.089, 0.18, '#d69047')
  for (const s of [-1, 1]) {
    const u = x + s * 0.852
    box(u, 0.367, z, 0.093, 0.134, 1.83, wood)
    for (const t of [-1, 1]) {
      box(u, 0.356, z + t * 0.433, 0.126, 0.88, 0.112, '#ab673a', 0, -t * 0.603)
      box(x, 0.47, z + s * 0.754 + t * 0.09, 2.42, 0.078, 0.17, '#df984f')
      cylinder(u, 0.363, z + t * 0.442, 0.028, 0.159, '#544039', 0.028, 'x')
    }
  }
  cylinder(x, 1.34, z, 0.042, 2.68, wood)
  oval(x, 2.77, z, 0.081, 0.095, 0.081, gold)
  const angle = tau / 16
  for (let i = 0; i < 16; i++) {
    const color = i % 2 ? '#f05a43' : '#fff1c1'
    const panel = new T.CylinderGeometry(0.057, 1.454, 0.56, 1, 1, true, angle * i, angle)
    const pose = new T.Matrix4().makeTranslation(x, 2.425, z)
    part(panel, color, pose)
    panel.setIndex(Array.from(panel.index!.array).reverse())
    const normals = panel.attributes.normal
    for (let k = 0; k < normals.count; k++) normals.setXYZ(k, -normals.getX(k), -normals.getY(k), -normals.getZ(k))
    part(panel, color, pose)
    // Drop a shallow fabric scallop from each straight canopy edge.
    const r = 1.454, half = r * Math.sin(angle / 2)
    const hem = new T.Shape()
    hem.moveTo(-half, 0)
    hem.lineTo(half, 0)
    hem.quadraticCurveTo(half * 0.77, -0.269, 0, -0.269)
    hem.quadraticCurveTo(-half * 0.77, -0.269, -half, 0)
    const cloth = new T.ExtrudeGeometry(hem, { depth: 0.012, bevelEnabled: false, curveSegments: 6 })
    cloth.translate(0, -0.276, r * Math.cos(angle / 2) - 0.006).rotateY(angle * (i + 0.5))
    part(cloth, color, pose)
    wire([[x, 2.681, z], [x + 1.46 * Math.sin(i * angle), 2.121, z + 1.46 * Math.cos(i * angle)]], 0.011, wood, 2)
  }
  cylinder(x + 0.679, 0.905, z, 0.111, 0.228, '#397e7e', 0.152)
  spray(shop, x + 0.679, 1.069, z, 0.163, 9)
  box(x - 0.649, 0.921, z, 0.526, 0.265, 0.357, '#e44b38')
  box(x - 0.649, 1.084, z, 0.556, 0.067, 0.384, '#ffffdb')
  wire([[x - 0.904, 1.028, z], [x - 0.898, 1.206, z], [x - 0.399, 1.206, z],
    [x - 0.393, 1.028, z]], 0.021, '#673d31')
}
