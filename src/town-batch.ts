import * as T from 'three'

// A tiny batcher for the open world. Every part is flat shaded once, on the CPU,
// then merged into chunks. The result draws with an unlit material, so the many
// point lamps of the house never touch the town, and each chunk can be culled.
const sun = new T.Vector3(-20, 35, 42.5).normalize()
const cellSize = 40

type Prep = { pos: Float32Array; nrm: Float32Array; smooth: boolean }

function prepare(geometry: T.BufferGeometry, smooth = false): Prep {
  const g = geometry.index ? geometry.toNonIndexed() : geometry
  const pos = Float32Array.from(g.getAttribute('position').array)
  const nrm = smooth ? Float32Array.from(g.getAttribute('normal').array) : new Float32Array(pos.length)
  return { pos, nrm, smooth }
}

const cube = prepare(new T.BoxGeometry(1, 1, 1))
const sphereGeometry = prepare(new T.SphereGeometry(1, 7, 5), true)
const prism = prepare(new T.CylinderGeometry(1, 1, 1, 3, 1))
const cylinders = new Map<number, Prep>()
function cylinderOf(top: number, segments: number) {
  const key = Math.round(top * 100) * 100 + segments
  let prep = cylinders.get(key)
  if (!prep) cylinders.set(key, (prep = prepare(new T.CylinderGeometry(top, 1, 1, segments, 1))))
  return prep
}

type Chunk = { pos: number[]; col: number[] }

export class Batch {
  private chunks = new Map<string, Chunk>()
  private readonly m = new T.Matrix4()
  private readonly n = new T.Matrix3()
  private readonly rgb = new T.Color()
  private readonly a = new T.Vector3()
  private readonly b = new T.Vector3()
  private readonly c = new T.Vector3()
  private readonly nv = new T.Vector3()
  private readonly rot = new T.Euler()
  private readonly q = new T.Quaternion()
  private readonly p = new T.Vector3()
  private readonly s = new T.Vector3()
  private readonly up = new T.Vector3(0, 1, 0)
  readonly material = new T.MeshBasicMaterial({ vertexColors: true })

  // Brightness of a surface under the scene's sun and sky. Side faces darken
  // toward the ground, which seats every building on the lawn.
  private light(n: T.Vector3, y: number, out: number[]) {
    const diffuse = Math.max(0, n.dot(sun))
    const sky = 0.5 + 0.5 * n.y
    const ambient = 0.3 + 0.2 * sky
    let seat = 1
    if (n.y < 0.6) seat = 0.72 + 0.28 * T.MathUtils.smoothstep(y, 0, 1.6)
    // Cool in shade, warm in sun.
    out[0] = (ambient * 0.93 + diffuse * 0.82) * seat
    out[1] = (ambient * 0.98 + diffuse * 0.74) * seat
    out[2] = (ambient * 1.06 + diffuse * 0.6) * seat
  }

  private emit(prep: Prep, m: T.Matrix4, color: string | T.Color, key?: string, tint = 0) {
    this.rgb.set(color as T.ColorRepresentation)
    const e = m.elements
    const cell = key ?? Math.floor(e[12] / cellSize) + '/' + Math.floor(e[14] / cellSize)
    let chunk = this.chunks.get(cell)
    if (!chunk) this.chunks.set(cell, (chunk = { pos: [], col: [] }))
    const { pos, nrm, smooth } = prep
    this.n.getNormalMatrix(m)
    const shade = [0, 0, 0]
    const wp = [new T.Vector3(), new T.Vector3(), new T.Vector3()]
    for (let i = 0; i < pos.length; i += 9) {
      for (let k = 0; k < 3; k++) wp[k].set(pos[i + 3 * k], pos[i + 3 * k + 1], pos[i + 3 * k + 2]).applyMatrix4(m)
      if (!smooth) {
        this.a.subVectors(wp[1], wp[0])
        this.b.subVectors(wp[2], wp[0])
        this.nv.crossVectors(this.a, this.b)
        if (this.nv.lengthSq() < 1e-14) continue
        this.nv.normalize()
      }
      for (let k = 0; k < 3; k++) {
        if (smooth) this.nv.set(nrm[i + 3 * k], nrm[i + 3 * k + 1], nrm[i + 3 * k + 2]).applyMatrix3(this.n).normalize()
        this.light(this.nv, wp[k].y, shade)
        // A little variation across a crown keeps foliage from reading as flat.
        const v = 1 + tint * (this.nv.y * 0.35 + 0.1)
        chunk.pos.push(wp[k].x, wp[k].y, wp[k].z)
        chunk.col.push(this.rgb.r * shade[0] * v, this.rgb.g * shade[1] * v, this.rgb.b * shade[2] * v)
      }
    }
  }

  box(x: number, y: number, z: number, w: number, h: number, d: number, color: string, yaw = 0, key?: string) {
    this.q.setFromAxisAngle(this.up, yaw)
    this.m.compose(this.p.set(x, y, z), this.q, this.s.set(w, h, d))
    this.emit(cube, this.m, color, key)
  }

  // A cylinder or cone standing on the y axis. `y` is the centre height.
  cylinder(x: number, y: number, z: number, r: number, h: number, color: string, top = r, segments = 10) {
    this.m.makeScale(r, h, r).setPosition(x, y, z)
    this.emit(cylinderOf(top / r, segments), this.m, color)
    return this
  }

  // A cylinder lying along x or z (axis) between two points of the same height.
  beam(x: number, y: number, z: number, r: number, length: number, axis: 'x' | 'z', color: string) {
    this.rot.set(axis === 'z' ? Math.PI / 2 : 0, 0, axis === 'x' ? Math.PI / 2 : 0)
    this.q.setFromEuler(this.rot)
    this.m.compose(this.p.set(x, y, z), this.q, this.s.set(r, length, r))
    this.emit(cylinderOf(1, 8), this.m, color)
  }

  puff(x: number, y: number, z: number, rx: number, ry: number, rz: number, color: string) {
    this.m.makeScale(rx, ry, rz).setPosition(x, y, z)
    this.emit(sphereGeometry, this.m, color, undefined, 0.5)
  }

  // A gable roof. `base` is the eave height, `w` runs across the slope,
  // `len` along the ridge, and `alongX` says which world axis the ridge takes.
  gable(x: number, base: number, z: number, w: number, rise: number, len: number, color: string, alongX: boolean) {
    // The prism's apex points +z. Turn it up, then along the ridge.
    const turn = new T.Matrix4().makeRotationX(-Math.PI / 2)
    const scale = new T.Matrix4().makeScale(w / 1.732, len, rise / 1.5)
    // After the turn: cross-section in x/y, length along z. Scale axes accordingly.
    const place = new T.Matrix4().makeTranslation(x, base + rise / 3, z)
    const spin = new T.Matrix4().makeRotationY(alongX ? Math.PI / 2 : 0)
    // Scale in the prism frame (x = width, y = length, z = height) before turning.
    this.m.copy(place).multiply(spin).multiply(turn).multiply(scale)
    this.emit(prism, this.m, color)
  }

  finish(scene: T.Scene) {
    const meshes: T.Mesh[] = []
    for (const [key, chunk] of this.chunks) {
      const g = new T.BufferGeometry()
      g.setAttribute('position', new T.Float32BufferAttribute(chunk.pos, 3))
      g.setAttribute('color', new T.Float32BufferAttribute(chunk.col, 3))
      g.computeBoundingSphere()
      g.computeBoundingBox()
      const mesh = new T.Mesh(g, this.material)
      mesh.name = 'Town ' + key
      mesh.matrixAutoUpdate = false
      scene.add(mesh)
      meshes.push(mesh)
    }
    this.chunks.clear()
    return meshes
  }
}
