import * as T from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { beds } from './upstairs-plan'
import { printTexture } from './gallery'
import { texture, type Workshop } from './workshop'

type Bedroom = keyof typeof beds
const styles = {
  parents: { angle: -Math.PI / 2, frame: '#986139', sheet: '#ebd4b5', hem: '#86a965', edge: '#998364' },
  summer: { angle: Math.PI / 2, frame: '#ac5653', sheet: '#f7a7b3', hem: '#e27d8a', edge: '#ba7687' },
  morty: { angle: 0, frame: '#a94c41', sheet: '#d0cbb1', hem: '#b4b198', edge: '#8d8978' },
}

// Build in mattress coordinates, with the head at -Z. All stitches and
// turned pieces follow the same frame and collision footprint.
export function makeBed(shop: Workshop, room: Bedroom) {
  const { angle, frame, sheet, hem, edge } = styles[room]
  const [x, , z, w, , d] = beds[room]
  const width = angle === 0 ? w : d,
    length = angle === 0 ? d : w
  const head = -length / 2 + 0.07,
    half = width / 2
  const base = new T.Matrix4().makeRotationY(angle).setPosition(x, 0, z)
  const point = (u: number, y: number, v: number) => new T.Vector3(u, y, v).applyMatrix4(base)
  function part(g: T.BufferGeometry, c: string, u = 0, y = 0, v = 0) {
    shop.part(g, c, base.clone().multiply(new T.Matrix4().makeTranslation(u, y, v)))
  }
  function soft(u: number, y: number, v: number, a: number, h: number, b: number, r: number, c: string) {
    part(new RoundedBoxGeometry(a, h, b, 2, r), c, u, y, v)
  }
  function tube(points: T.Vector3[], r: number, c: string) {
    const curve = new T.CatmullRomCurve3(points)
    part(new T.TubeGeometry(curve, Math.max(10, points.length * 2), r, 6), c)
  }
  function lathe(u: number, v: number, profile: number[][], color: string) {
    part(
      new T.LatheGeometry(
        profile.map(([r, y]) => new T.Vector2(r, y)),
        24,
      ),
      color,
      u,
      0,
      v,
    )
  }
  soft(0, 0.242, 0, width - 0.172, 0.188, length - 0.172, 0.033, frame)
  soft(0, 0.447, 0.01, width - 0.099, 0.243, length - 0.174, 0.075, sheet)
  for (const s of [-1, 1]) {
    const u = s * (half - 0.055)
    lathe(
      u,
      head,
      [
        [0, 0],
        [0.051, 0],
        [0.051, 1.22],
        [0.059, 1.242],
        [0.058, 1.274],
        [0, 1.274],
      ],
      frame,
    )
    lathe(
      s * (half - 0.125),
      -head - 0.098,
      [
        [0, 0.018],
        [0.035, 0.018],
        [0.052, 0.278],
        [0, 0.278],
      ],
      frame,
    )
    if (room === 'parents') {
      lathe(
        u,
        head,
        [
          [0, 1.22],
          [0.074, 1.22],
          [0.081, 1.246],
          [0.068, 1.265],
          [0.039, 1.27],
          [0.069, 1.342],
          [0.065, 1.414],
          [0.034, 1.505],
          [0, 1.54],
        ],
        '#875734',
      )
      for (const y of [1.207, 1.259])
        lathe(
          u,
          head,
          [
            [0.048, y],
            [0.068, y],
            [0.068, y + 0.012],
            [0.048, y + 0.012],
          ],
          '#603729',
        )
    } else soft(u, 1.233, head, 0.129, 0.148, 0.122, 0.023, frame)
  }

  // A continuous crest with a rounded keyhole dip, over an olive inset.
  // The other two headboards have their own distinct outlines.
  const h = half - 0.065
  function panel(path: T.Shape, color: string, depth: number, offset: number) {
    part(
      new T.ExtrudeGeometry(path, {
        depth,
        bevelSegments: 2,
        bevelSize: 0.008,
        bevelThickness: 0.006,
        curveSegments: 18,
      }),
      color,
      0,
      0,
      head + offset,
    )
  }
  if (room === 'parents') {
    for (const inset of [0, 0.038]) {
      const shape = new T.Shape()
      const a = h - inset,
        r = 0.105 + inset
      shape.moveTo(-a, 0.325)
      shape.lineTo(-a, 1.111 - inset)
      shape.quadraticCurveTo(-a * 0.57, 1.389 - inset, -r, 1.419 - inset)
      shape.bezierCurveTo(-r * 0.59, 1.333 - inset, -r * 1.07, 1.29, -r * 1.07, 1.236)
      shape.bezierCurveTo(-r * 1.07, 1.031 - inset, r * 1.07, 1.031 - inset, r * 1.07, 1.236)
      shape.bezierCurveTo(r * 1.07, 1.263, r * 0.59, 1.333 - inset, r, 1.419 - inset)
      shape.quadraticCurveTo(a * 0.57, 1.389 - inset, a, 1.111 - inset)
      shape.lineTo(a, 0.325)
      shape.closePath()
      panel(shape, inset ? '#a69958' : frame, inset ? 0.014 : 0.071, inset ? 0.036 : -0.035)
    }
  } else if (room === 'summer') {
    const shape = new T.Shape()
    shape.moveTo(-h, 0.34)
    shape.lineTo(-h, 1.141)
    shape.bezierCurveTo(-h * 0.53, 1.167, -0.358, 1.417, 0, 1.417)
    shape.bezierCurveTo(0.358, 1.417, h * 0.53, 1.167, h, 1.141)
    shape.lineTo(h, 0.34)
    panel(shape, frame, 0.081, -0.04)
    for (const s of [-1, 0, 1]) {
      const p = point(s * 0.056, 1.258 + 0.019 * (1 - Math.abs(s)), head + 0.052)
      shop.oval(p.x, p.y, p.z, 0.019, 0.036, 0.042, '#d58b7a')
    }
  } else {
    soft(0, 0.808, head, width - 0.098, 0.645, 0.075, 0.016, frame)
  }

  function surface(vertices: number[], faces: number[], color: string, rounded = false) {
    const g = new T.BufferGeometry()
    g.setAttribute('position', new T.Float32BufferAttribute(vertices, 3))
    g.setIndex(faces)
    g.userData.rounded = rounded
    g.computeVertexNormals()
    if (room !== 'morty' && color === sheet) {
      // Unwrap the skirt away from the top so the print follows the pleats.
      const uv = []
      for (let i = 0; i < vertices.length; i += 3) {
        const u = vertices[i], v = vertices[i + 2] - center
        const drop = Math.max(0, 0.63 - vertices[i + 1])
        const edge = Math.max(1, Math.hypot(u / half, v / depth))
        uv.push((u + drop * u / half / edge) * 2.2, (v + drop * v / depth / edge) * 2.2)
      }
      g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
      shop.textured(g.applyMatrix4(base), room === 'parents' ? diamonds(sheet) : daisyPrint(sheet))
    } else part(g, color)
  }

  // Sweep rounded rectangular rings from the flat top, over the mattress
  // edge and down into the pleats. Folds deepen toward the hanging hem.
  // Keep the tucked sheet visible down the sides behind the pillows.
  soft(0, 0.388, head + 0.32, width - 0.079, 0.289, 0.506, 0.063, hem)
  const from = head + (room === 'morty' ? 0.438 : 0.372),
    to = length / 2 - 0.022
  const center = (from + to) / 2,
    depth = (to - from) / 2
  function loft(u: number, v: number, radius: number) {
    const ripple = 0.016 * Math.sin(5.5 * u + v) * Math.cos(6.7 * v - 2 * u) + 0.009 * Math.cos(9 * u + 3 * v)
    return ripple + (1 - radius ** 4) * (0.016 + 0.022 * Math.cos(2.7 * u + v))
  }
  function ring(radius: number, y: number, drop: number) {
    const out: T.Vector3[] = []
    const rx = (half - 0.026) * radius,
      rz = depth * radius
    const corner = 0.104 * radius
    for (let i = 0; i < 4; i++) {
      const a = (i * Math.PI) / 2 - Math.PI / 2
      const fx = Math.cos(a),
        fz = Math.sin(a)
      const sx = fx - fz,
        sz = fx + fz
      const ax = rx - corner,
        az = rz - corner
      function add(u: number, v: number, nx: number, nz: number) {
        const phase = u * 17.4 + v * 14.75 + 0.64 * Math.cos(8 * v - 4 * u) + 0.37 * drop
        const fold = Math.sin(phase) + 0.42 * Math.sin(2.4 * phase)
        const amplitude = (0.002 + 0.025 * drop) * fold
        const lift = 0.022 * drop * Math.cos(phase) + 0.021 * drop * Math.sin(7 * u + 3 * v)
        out.push(new T.Vector3(u + nx * amplitude, y + loft(u, v, radius) + lift, center + v + nz * amplitude))
      }
      for (let j = 0; j < 52; j++) {
        const t = (2 * j) / 52 - 1
        add(ax * (fx - fz * t) + corner * fx, az * (fz + fx * t) + corner * fz, fx, fz)
      }
      for (let j = 0; j < 8; j++) {
        const b = a + (j * Math.PI) / 16
        add(sx * ax + corner * Math.cos(b), sz * az + corner * Math.sin(b), Math.cos(b), Math.sin(b))
      }
    }
    return out
  }
  const rings: T.Vector3[][] = []
  for (let i = 0; i < 12; i++) rings.push(ring(0.01 + i * 0.08, 0.636, 0))
  rings.push(
    ring(0.955, 0.626, 0),
    ring(0.99, 0.599, 0.04),
    ring(1, 0.553, 0.116),
    ring(1.006, 0.442, 0.42),
    ring(1.018, 0.325, 0.69),
    ring(1.025, 0.215, 0.91),
    ring(1.028, 0.204, 1),
  )
  const lower = rings[rings.length - 1]
  function quilt(rows: T.Vector3[][], color: string, cap = false) {
    const n = rows[0].length,
      triangles: number[] = []
    for (let j = 0; j < n; j++) {
      const k = (j + 1) % n
      if (cap && j > 0 && k > 0) triangles.push(0, k, j)
      for (let i = 0; i < rows.length - 1; i++) {
        const a = i * n + j,
          b = i * n + k
        triangles.push(a, b, a + n, b, b + n, a + n)
      }
    }
    surface(
      rows.flatMap((r) => r.flatMap((p) => p.toArray())),
      triangles,
      color,
    )
  }
  quilt(rings, sheet, true)
  if (room === 'morty') {
    // Both woven stripes follow the pleats all the way around the bed.
    let row = lower
    for (const [y, color] of [[0.189, '#426387'], [0.175, sheet], [0.148, '#426387'], [0.116, hem]] as const) {
      const next = ring(1.029, y, 1)
      quilt([row, next], color)
      row = next
    }
    // Bend the comic and the paper block underneath over the same ripples.
    function drape(g: T.BufferGeometry) {
      g.rotateY(-0.31).translate(0.083, 0.64, 0.505)
      const p = g.getAttribute('position')
      for (let i = 0; i < p.count; i++) {
        const u = p.getX(i), v = p.getZ(i) - center
        const radius = Math.max(Math.abs(u) / (half - 0.026), Math.abs(v) / depth)
        p.setY(i, p.getY(i) + loft(u, v, radius))
      }
      g.computeVertexNormals()
      return g
    }
    part(drape(new T.BoxGeometry(0.241, 0.017, 0.32, 12, 1, 16)), '#ffebc5')
    const cover = new T.PlaneGeometry(0.246, 0.324, 12, 16).rotateX(-Math.PI / 2).translate(0, 0.01, 0)
    shop.textured(drape(cover).applyMatrix4(base), printTexture('orbitComic', 320, 400))
  } else quilt([lower, ring(1.029, 0.116, 1)], hem)
  // Short, broken crease marks following the actual mesh.
  for (const i of [64, 83, 98, 125, 133, 156, 169, 193, 217]) {
    const path = rings.slice(13, i % 3 === 0 ? 17 : 19).map((row) => {
      const p = row[i].clone()
      if (i < 120) p.x += 0.003
      else if (i < 180) p.z += 0.003
      else p.x -= 0.003
      return p
    })
    tube(path, 0.0035, edge)
  }
  for (const [row, start, end] of [
    [6, 23, 29],
    [9, 125, 133],
    [11, 156, 163],
    [10, 75, 79],
    [12, 102, 107],
    [10, 199, 205],
    [7, 178, 183],
    [4, 89, 95],
  ]) {
    const path = rings[row].slice(start, end).map((p) => p.clone().add(new T.Vector3(0, 0.001, 0)))
    tube(path, 0.0029, edge)
  }
  // Pinched corners and a softly inflated middle with a dimple at the seam.
  function pillow(
    u: number,
    y: number,
    v: number,
    w: number,
    h: number,
    thickness: number,
    color: string,
    piping: string,
    lean: number,
    roll: number,
    embroidered = false,
  ) {
    const turn = new T.Euler(-lean, 0, roll)
    const p = (a: number, b: number, f: number) => {
      const swell = Math.pow(Math.max(0, (1 - a * a) * (1 - b * b)), 0.46)
      const dart = 0.027 * Math.exp(-58 * (b - 0.14 + 0.28 * Math.abs(a)) ** 2 - 6 * a * a)
      const x = a * (w * 0.5 - 0.035 * (1 - b * b))
      const yy = b * (h * 0.5 - 0.029 * (1 - a * a)) + 0.017 * Math.sin(3.9 * a) * b * b
      return new T.Vector3(x, yy, f * swell * (thickness - dart)).applyEuler(turn).add(new T.Vector3(u, y, v))
    }
    const n = 24
    for (const face of [-1, 1]) {
      const positions: number[] = [],
        triangles: number[] = [], uv: number[] = []
      for (let j = 0; j <= n; j++)
        for (let i = 0; i <= n; i++) {
          positions.push(...p(face * ((i * 2) / n - 1), (j * 2) / n - 1, face).toArray())
          if (embroidered && face === 1) uv.push(i / n, j / n)
          const a = j * (n + 1) + i
          if (i < n && j < n) triangles.push(a, a + 1, a + n + 1, a + 1, a + n + 2, a + n + 1)
        }
      if (uv.length) {
        const g = new T.BufferGeometry()
        g.setAttribute('position', new T.Float32BufferAttribute(positions, 3))
        g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
        g.setIndex(triangles)
        g.computeVertexNormals()
        shop.textured(g.applyMatrix4(base), printTexture('embroidery', 408, 256))
      } else surface(positions, triangles, color, true)
      for (const flip of [true, false]) {
        const curve = Array.from({ length: 13 }, (_, i) =>
          flip ? p(face, i / 6 - 1, 0) : p(i / 6 - 1, face, 0),
        )
        tube(curve, 0.005, piping)
      }
    }
    if (embroidered) return
    tube(
      [-0.42, -0.22, 0, 0.27, 0.39].map((a) => p(a, 0.14 - 0.28 * Math.abs(a), 1.02)),
      0.003,
      piping,
    )
  }
  if (room === 'parents') {
    for (const s of [-1, 1]) {
      pillow(s * 0.439, 0.773, head + 0.173, 0.85, 0.523, 0.147, '#79723c', '#514333', 0.274, -s * 0.071)
      pillow(s * 0.411, 0.738, head + 0.338, 0.731, 0.427, 0.141, '#c6c56a', '#888337', 0.31, s * 0.072)
    }
    pillow(0, 0.795, head + 0.547, 0.813, 0.356, 0.105, '#495b31', '#d2a351', 0.25, 0, true)
  } else if (room === 'summer') {
    pillow(0, 0.685, head + 0.269, 1.11, 0.545, 0.137, '#ffe0dc', '#c98c89', 0.966, -0.04)
    pillow(0.022, 0.856, head + 0.28, 0.803, 0.446, 0.113, '#f8d678', '#b28b4d', 1.18, 0.06)
  } else {
    pillow(0.057, 0.694, head + 0.277, 0.91, 0.505, 0.127, '#b4d4de', '#6992aa', 0.992, -0.093)
    pillow(-0.054, 0.844, head + 0.326, 0.832, 0.619, 0.13, '#c7e6f4', '#7194aa', 0.388, 0.101)
  }
}

function diamonds(cream: string) {
  const map = texture(256, 256, c => {
    c.fillStyle = cream
    c.fillRect(0, 0, 256, 256)
    const seam = new Path2D('M0 128L128 0L256 128L128 256Z')
    c.lineWidth = 3
    c.strokeStyle = '#b4845d'
    c.stroke(seam)
    c.translate(0, 3)
    c.strokeStyle = '#fff4da'
    c.stroke(seam)
    c.translate(0, -3)
    for (const [x, y] of [[0, 128], [128, 0], [256, 128], [128, 256]]) {
      c.fillStyle = '#be7d39'
      c.beginPath()
      c.arc(x, y, 7, 0, Math.PI * 2)
      c.fill()
      c.fillStyle = '#f9d782'
      c.fillRect(x - 4, y - 4, 6, 6)
    }
  })
  map.wrapS = map.wrapT = T.RepeatWrapping
  return map
}

function daisyPrint(pink: string) {
  const map = texture(256, 256, c => {
    c.fillStyle = pink
    c.fillRect(0, 0, 256, 256)
    const stitches = new Path2D('M0 0L256 256M0 256L256 0')
    c.strokeStyle = '#ac505e55'
    c.lineWidth = 2
    c.stroke(stitches)
    c.strokeStyle = '#fff8d566'
    c.translate(0, 2)
    c.stroke(stitches)
    c.translate(0, -2)
    c.lineWidth = 1
    for (const [x, y, size] of [[61, 70, 1], [191, 181, 0.77]]) {
      c.save()
      c.translate(x, y)
      c.scale(size, size)
      for (let i = 0; i < 7; i++) {
        c.rotate(Math.PI * 2 / 7)
        c.beginPath()
        c.ellipse(17, 0, 15, 7.5, 0, 0, Math.PI * 2)
        c.fillStyle = '#ffefdf'
        c.fill()
        c.strokeStyle = '#dd8d99'
        c.stroke()
      }
      c.beginPath()
      c.arc(0, 0, 9, 0, Math.PI * 2)
      c.fillStyle = '#f6b451'
      c.fill()
      c.restore()
    }
    c.fillStyle = '#df90a6'
    for (const [x, y] of [[195, 59], [65, 201]]) {
      c.beginPath()
      c.arc(x, y, 4, 0, Math.PI * 2)
      c.fill()
    }
  })
  map.wrapS = map.wrapT = T.RepeatWrapping
  return map
}
