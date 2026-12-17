import * as T from 'three'
import { kit, type Kit } from './lab-kit'
import { passageBays, passageSills, sillWidth } from './underground-plan'
import { texture } from './workshop'

const dark = '+#101622', iron = '+#283447', steel = '+#526374'
const cream = '+#fffccc', amber = '+#ffae43'
const quarter = Math.PI / 4

// Draw under the sill cutouts too. Both side portals meet the same level deck.
export function passageFloor(c: CanvasRenderingContext2D) {
  c.save()
  function line(x: number, z: number, w: number, d: number, color: string) {
    c.fillStyle = color
    c.fillRect(x, z, w, d)
  }
  line(0.5, -13.6, 3, 6.2, '#0f1724')
  const stripe = c.createLinearGradient(0.5, 0, 3.5, 0)
  for (const [stop, color] of [
    [0, '#111422'], [0.21, '#716957'], [0.31, '#39434b'], [0.5, '#49515c'],
    [0.69, '#39434b'], [0.79, '#716957'], [1, '#111422'],
  ] as const) stripe.addColorStop(stop, color)
  for (let i = 0; i < 8; i++) {
    const z = -13.5 + 0.75 * i
    c.fillStyle = stripe
    c.fillRect(0.51, z + 0.01, 2.98, 0.72)
    line(1.09, z + 0.016, 1.82, 0.018, '#92967d')
    for (const s of [-1, 1]) {
      const x = 2 + s * 0.69
      line(x - 0.07, z, 0.14, 0.75, '#121d29')
      line(x - 0.027, z + 0.13, 0.054, 0.47, '#c2faec')
      line(x - 0.17 * s, z + 0.09, 0.041, 0.041, '#0d1923')
    }
    for (let j = 0; j < 5; j++) {
      line(1.67, z + 0.21 + j * 0.08, 0.66, 0.045, '#232337')
      line(1.71, z + 0.21 + j * 0.08, 0.58, 0.013, '#8072be')
    }
  }
  for (const z of [-13.48, -7.52]) {
    line(1.12, z - 0.082, 1.76, 0.164, '#0b1521')
    for (let i = 0; i < 13; i++) line(1.19 + i * 0.13, z - 0.041, 0.067, 0.082, '#f5ad53')
  }
  // Follow the green branch to Botany. A separate path continues straight.
  for (const z of [-16.17, -14.83]) {
    line(3, z - 0.063, 4, 0.126, '#101f2a')
    for (let i = 0; i < 5; i++) {
      c.shadowBlur = 30
      c.shadowColor = '#55ffaa'
      line(3.12 + i * 0.78, z - 0.026, 0.43, 0.052, '#98ffc7')
      c.shadowBlur = 0
    }
  }
  for (const x of [3.78, 4.12, 4.46]) {
    c.beginPath()
    c.moveTo(x, -15.79)
    c.lineTo(x + 0.18, -15.5)
    c.lineTo(x, -15.21)
    c.strokeStyle = '#65dca9'
    c.lineWidth = 0.076
    c.stroke()
  }
  c.restore()
}

// Continuous cut stone returns from the walls onto the upper facets. Vary
// depth behind the struts while leaving the metal portal faces planar.
function rock(parent: T.Group, map: T.Texture, side: number) {
  const geo = new T.PlaneGeometry(6, 1, 54, 32)
  const { position, uv } = geo.attributes
  const colors: number[] = []
  for (let i = 0; i < position.count; i++) {
    const u = uv.getX(i), v = uv.getY(i)
    const bend = Math.max(0, v - 0.68) / 0.32
    const depth = 0.067 + 0.115 * (0.5 + 0.5 * Math.sin(51 * u + 20 * v) * Math.sin(81 * v - 36 * u))
    const y = 0.42 + v * 3.065 - bend * 0.13
    position.setXYZ(i, 2 + side * (1.5 + depth - bend * 0.898), y, -13.5 + 6 * u)
    if (side > 0) uv.setX(i, 1 - u)
    const value = 0.88 - v * 0.49 - 0.18 * Math.cos(6 * Math.PI * u)
    colors.push(value, value * 1.02, value * 1.21)
  }
  geo.setAttribute('color', new T.Float32BufferAttribute(colors, 3))
  parent.add(new T.Mesh(geo, new T.MeshBasicMaterial({ map, vertexColors: true, side: T.DoubleSide })))
}

export function portalPlate(id: string, width: number) {
  const map = texture(576, 672, (c) => {
    c.scale(0.75, 0.75)
    const g = c.createLinearGradient(0, 0, 0, 896)
    g.addColorStop(0, '#18232f')
    g.addColorStop(0.42, '#394455')
    g.addColorStop(0.9, '#2e3b46')
    g.addColorStop(1, '#151c2b')
    c.fillStyle = g
    c.fillRect(0, 0, 768, 896)
    c.lineWidth = 6
    c.strokeStyle = '#121a27'
    const inset = new Path2D('M33 140L158 24H610L735 140V763L610 886H158L33 763Z')
    c.stroke(inset)
    c.lineWidth = 3
    c.strokeStyle = '#596677'
    c.translate(0, 6)
    c.stroke(inset)
    for (const x of [44, 724]) {
      for (const y of [45, 816, 209, 668]) {
        c.fillStyle = '#0c1620'
        c.beginPath()
        c.arc(x, y, 10, 0, 2 * Math.PI)
        c.fill()
      }
    }
    c.fillStyle = '#859298'
    c.font = 'bold 87px monospace'
    c.textAlign = 'center'
    c.fillText(id, 384, 162)
    for (const x of [155, 478]) {
      c.fillStyle = '#172535'
      c.fillRect(x, 118, 135, 14)
      c.fillStyle = '#ffc561'
      c.fillRect(x + 7, 121, 119, 8)
    }
    c.lineWidth = 4
    c.strokeStyle = '#697482'
    for (const r of [204, 219]) {
      c.beginPath()
      c.arc(384, 492, r, 0, 2 * Math.PI)
      c.stroke()
    }
    if (/^[AB]/.test(id)) {
      // The portal itself has to sit flat. Keep the stamped recesses and
      // rubbed alignment ticks on the face of the steel.
      for (const x of [77, 691]) {
        c.save()
        c.translate(x, 490)
        if (x > 384) c.scale(-1, 1)
        const seam = new Path2D('M0 -288H74L117 -246H169M0 -288V-92L27 -64V64L0 92V242L42 284H109')
        c.lineWidth = 6
        c.strokeStyle = '#172432'
        c.stroke(seam)
        c.translate(0, 4)
        c.lineWidth = 2.5
        c.strokeStyle = '#5c6e7c'
        c.stroke(seam)
        c.fillStyle = '#141e2e'
        c.fillRect(-6, -55, 17, 103)
        for (let i = 0; i < 4; i++) {
          c.fillStyle = i === 1 ? '#ca904f' : '#647889'
          c.fillRect(-3, -48 + 24 * i, 11, 16)
        }
        c.restore()
      }
      c.save()
      c.translate(384, 492)
      for (let i = 0; i < 24; i++) {
        c.rotate(Math.PI / 12)
        c.fillStyle = i % 6 ? '#576573' : '#b4c3c2'
        c.fillRect(-3, 224, 6, i % 6 ? 9 : 22)
      }
      c.restore()
      c.strokeStyle = '#839097'
      for (let i = 0; i < 4; i++) {
        const u = id.endsWith('1') ? 143 : 543
        c.beginPath()
        c.moveTo(u + 13 * i, 719 - i * 4)
        c.lineTo(u + 13 * i + 21, 699 - i * 8)
        c.stroke()
      }
    }
    for (const x of [220, 520]) {
      c.fillStyle = '#131e2d'
      for (let i = 0; i < 6; i++) c.fillRect(x + i * 16, 793, 8, 41)
    }
  })
  return new T.Mesh(new T.PlaneGeometry(width, 2.55), new T.MeshBasicMaterial({ map }))
}

function portalPanel(room: T.Group, k: Kit, side: number, z: number, id: string) {
  const panel = portalPlate(id, 2.2)
  panel.rotation.y = -side * Math.PI / 2
  panel.position.set(2 + side * 1.498, 1.275, z)
  room.add(panel)
  k.box(2 + side * 1.57, 1.285, z, 0.14, 2.57, 2.24, iron)
  for (const t of [-1, 1]) {
    k.box(2 + side * 1.48, 1.276, z + t * 1.12, 0.136, 2.55, 0.114, dark)
    k.box(2 + side * 1.406, 1.45, z + t * 1.12, 0.02, 2.068, 0.058, steel)
  }
}

function sills({ part, box }: Kit) {
  for (const [x, , z, , , span] of passageSills) {
    // Recess the cut ends inside the frame to avoid coplanar wall faces.
    const length = span - 0.012
    const s = Math.sign(x - 2)
    const edge = 2 + s * 1.5
    const shape = new T.Shape()
    shape.moveTo(edge - s * sillWidth, 0)
    shape.lineTo(edge + s * 0.22, 0.82)
    shape.lineTo(edge + s * 0.22, 0)
    const face = new T.ExtrudeGeometry(shape, { depth: length, bevelEnabled: false })
    part(face, '+#576160', 0, 0, z - length / 2)
    const strip = (u: number, offset: number, w: number, d: number, color: string, dz = 0) =>
      box(x + s * (u - offset), 0.3 + u + offset, z + dz, w, 0.03, d, color, 0, s * quarter)
    // Channel around the exposed ends where the ramps meet the portal bays.
    for (const end of [-1, 1]) {
      const dz = end * (length / 2 - 0.014)
      strip(0, 0.02, 0.86, 0.043, dark, dz)
      box(edge - s * 0.122, 0.078, z + dz, 0.212, 0.068, 0.041, dark)
      for (let j = 0; j < 3; j++)
        box(edge - s * (0.067 + j * 0.055), 0.078, z + end * (length / 2 + 0.008),
          0.031, 0.036, 0.012, amber)
    }
    strip(-0.267, 0.005, 0.083, length, dark)
    strip(0.27, 0.005, 0.09, length, dark)
    const count = Math.ceil(length / 1.24)
    const gap = length / count
    for (let i = 0; i < count; i++) {
      const dz = (i - (count - 1) / 2) * gap
      for (const u of [-0.119, 0.119]) {
        strip(u, 0.009, 0.178, gap * 0.82, dark, dz)
        strip(u, 0.013, 0.122, gap * 0.77, cream, dz)
      }
      strip(0, 0.012, 0.81, 0.037, dark, dz + gap / 2 - 0.02)
    }
  }
}

function bulkhead(k: Kit, z: number, outward: number) {
  const { box, part } = k
  // Extruded nested octagons form a continuous lip even at oblique views.
  function profile(width: number, roof: number, clip: number) {
    return [[-width + clip, -0.02], [width - clip, -0.02], [width, clip - 0.02],
      [width, roof - clip], [width - clip, roof], [-width + clip, roof],
      [-width, roof - clip], [-width, clip - 0.02]].map(([x, y]) => new T.Vector2(x, y))
  }
  function ring(w: number, h: number, cut: number, d: number, color: string) {
    const shape = new T.Shape(profile(1.8, 3.59, 0.9))
    shape.holes.push(new T.Path(profile(w, h, cut)))
    part(new T.ExtrudeGeometry(shape, { depth: d, bevelEnabled: false }), color, 2, 0, z - d / 2)
  }
  // Fill the spandrels between the rectangular wall opening and the octagon.
  const surround = new T.Shape()
  surround.moveTo(-1.502, -0.1)
  surround.lineTo(1.502, -0.1)
  surround.lineTo(1.502, 3.59)
  surround.lineTo(-1.502, 3.59)
  surround.holes.push(new T.Path(profile(1.429, 3.194, 0.72)))
  part(new T.ExtrudeGeometry(surround, { depth: 0.23, bevelEnabled: false }),
    '+#25354b', 2, 0, z - 0.115)
  ring(1.404, 3.17, 0.704, 0.29, dark)
  ring(1.455, 3.221, 0.734, 0.318, '+#647079')
  ring(1.495, 3.261, 0.754, 0.332, iron)
  ring(1.636, 3.41, 0.835, 0.347, dark)
  ring(1.68, 3.45, 0.851, 0.361, '+#4d5366')
  box(2, 3.716, z, 3.23, 0.568, 0.283, iron)
  const front = z + outward * 0.188
  k.sign(2, 3.762, front, 1.722, 0.286, outward > 0 ? 'RESEARCH' : 'MAIN LAB', '#ffcf80',
    outward > 0 ? 0 : Math.PI)
  for (const s of [-1, 1]) {
    box(2 + s * 1.568, 1.6, front, 0.066, 0.704, 0.023, '+#98ebeb')
    for (const y of [0.882, 1.044, 2.181, 2.343]) {
      part(new T.CylinderGeometry(0.032, 0.032, 0.04, 8), dark, 2 + s * 1.567, y, front, 0, 0, Math.PI / 2)
    }
    for (let i = 0; i < 3; i++)
      box(2 + s * (1.034 + i * 0.156), 3.735, front, 0.114, 0.148, 0.029, [amber, '+#ef6051', '+#539ddd'][i])
  }
}

export function passage(scene: T.Scene) {
  const room = new T.Group()
  room.name = 'Octagonal passage'
  scene.add(room)
  const k = kit(room)
  const { box } = k
  const map = new T.TextureLoader().load('/artwork/bedrock.webp')
  map.colorSpace = T.SRGBColorSpace
  map.anisotropy = 8
  box(2, 3.64, -10.5, 1.655, 0.76, 6, iron)
  for (const { side: s, z, id } of passageBays) {
    rock(room, map, s)
    portalPanel(room, k, s, z, id)
    box(2 + s * 0.768, 3.243, -10.5, 0.106, 0.118, 6, dark)
    box(2 + s * 1.487, 2.565, -10.5, 0.143, 0.136, 6, dark)
    box(2 + s * 1.415, 2.584, -10.5, 0.065, 0.046, 6, steel)
    for (const [x, , mid, , , length] of passageSills) {
      if (Math.sign(x - 2) !== s) continue
      box(2 + s * 1.544, 0.671, mid, 0.198, 0.142, length - 0.012, dark)
      box(2 + s * 1.432, 0.678, mid, 0.03, 0.039, length, steel)
    }
    for (const at of [-12.85, -11.75, -10.65, -10.35, -9.25, -8.15]) {
      box(2 + s * 1.146, 2.923, at, 1.04, 0.122, 0.086, iron, 0, -s * quarter)
      if (Math.abs(at - z) > 1.2) box(2 + s * 1.523, 1.585, at, 0.155, 1.99, 0.074, iron)
    }
    for (let i = 0; i < 5; i++) {
      const at = -12.9 + i * 1.2
      box(2 + s * 0.326, 3.227, at, 0.292, 0.072, 1.193, dark)
      box(2 + s * 0.326, 3.186, at, 0.192, 0.035, 1.09, cream)
      box(2 + s * 0.602, 3.241, at, 0.07, 0.043, 1.15, steel)
    }
  }
  sills(k)
  bulkhead(k, -7.5, 1)
  bulkhead(k, -13.5, -1)
  k.finish()
}
