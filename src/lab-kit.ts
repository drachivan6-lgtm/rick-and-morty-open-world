import * as T from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { paintFor } from './lab-paint'
import { ink } from './toon'
import { texture } from './workshop'

export function mount(parent: T.Object3D, name: string, x: number, y: number, z: number, yaw = 0) {
  const part = new T.Group()
  part.name = name
  part.position.set(x, y, z)
  part.rotation.y = yaw
  parent.add(part)
  return part
}

// Batch by assembly and material. Moving assemblies get their own
// batches, so their trim and lighting travel with them.
export function kit(parent: T.Object3D, moving = false) {
  const paint = paintFor(parent)
  if (paint && !moving) parent.updateWorldMatrix(true, false)
  const opaque: T.BufferGeometry[] = [],
    lit: T.BufferGeometry[] = []
  function part(
    g: T.BufferGeometry,
    color: string,
    x: number,
    y: number,
    z: number,
    yaw = 0,
    roll = 0,
    pitch = 0,
  ) {
    g.applyMatrix4(
      new T.Matrix4().makeRotationFromEuler(new T.Euler(pitch, yaw, roll, 'YXZ')).setPosition(x, y, z),
    )
    const light = color.startsWith('+')
    if (paint && !light && !moving) paint.bake(g, parent.matrixWorld)
    const rgb = new T.Color(light ? color.slice(1) : color)
    const n = g.getAttribute('position').count
    const values = new Float32Array(n * 3)
    for (let i = 0; i < n; i++) rgb.toArray(values, i * 3)
    g.setAttribute('color', new T.BufferAttribute(values, 3))
    g.deleteAttribute('uv')
    if (!g.index) g.setIndex(Array.from({ length: n }, (_, i) => i))
    ;(light ? lit : opaque).push(g)
  }
  function box(
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    color: string,
    yaw = 0,
    roll = 0,
    pitch = 0,
  ) {
    const thin = Math.min(w, h, d)
    const bevel = paint && thin > 0.035 && Math.max(w, h, d) < 2.8 && !color.startsWith('+')
    const shape = bevel ? new RoundedBoxGeometry(w, h, d, 1, Math.min(0.018, thin * 0.22))
      : new T.BoxGeometry(w, h, d)
    part(shape, color, x, y, z, yaw, roll, pitch)
  }
  function drum(x: number, y: number, z: number, r: number, h: number, color: string, top = r, sides = 24) {
    part(new T.CylinderGeometry(top, r, h, sides), color, x, y, z)
  }
  function oval(x: number, y: number, z: number, w: number, h: number, d: number, color: string, roll = 0) {
    part(new T.SphereGeometry(1, 12, 8).scale(w, h, d), color, x, y, z, 0, roll)
  }
  function glass(x: number, y: number, z: number, r: number, h: number, color: string) {
    const mesh = new T.Mesh(
      new T.CylinderGeometry(r, r, h, 32, 1, true),
      new T.MeshBasicMaterial({
        color,
        transparent: true,
        opacity: 0.21,
        depthWrite: false,
        side: T.DoubleSide,
      }),
    )
    mesh.position.set(x, y, z)
    parent.add(mesh)
    for (const a of [-0.8, 0.96, 2.45, 4]) {
      box(x + r * Math.sin(a), y + 0.15, z + r * Math.cos(a), 0.032, h * 0.68, 0.014, '+#abfff1', a)
    }
  }
  function sign(
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    label: string,
    color: string,
    yaw = 0,
  ) {
    const map = texture(768, 128, (c) => {
      c.fillStyle = '#0c1522'
      c.fillRect(0, 0, 768, 128)
      c.textAlign = 'center'
      c.fillStyle = color
      c.font = 'bold 82px monospace'
      c.fillText(label, 384, 94, 712)
      for (const i of [8, 750]) c.fillRect(i, 20, 10, 88)
    })
    const mesh = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ map }))
    mesh.position.set(x, y, z)
    mesh.rotation.y = yaw
    parent.add(mesh)
  }
  function finish(outline = false) {
    if (opaque.length) {
      const geometry = mergeGeometries(opaque)
      parent.add(new T.Mesh(geometry, paint?.surface ?? new T.MeshLambertMaterial({ vertexColors: true })))
      if (outline && !paint) parent.add(new T.Mesh(geometry, ink))
    }
    if (lit.length)
      parent.add(new T.Mesh(mergeGeometries(lit), new T.MeshBasicMaterial({ vertexColors: true })))
  }
  return { part, box, drum, oval, glass, sign, finish }
}
export type Kit = ReturnType<typeof kit>

// Rounded glass with a rim and two graphic streaks that track the eye, including
// the virtual camera looking through a portal. The cylinder starts at local Y=0.
export function vessel(parent: T.Group, r: number, height: number, color: string, dome = true) {
  const profile = [new T.Vector2(r, 0), new T.Vector2(r, height - (dome ? r : 0))]
  if (dome) for (let i = 1; i <= 16; i++) {
    const a = i * Math.PI / 32
    profile.push(new T.Vector2(r * Math.cos(a), height - r + r * Math.sin(a)))
  }
  const material = new T.MeshBasicMaterial({ color, transparent: true, depthWrite: false, side: T.DoubleSide })
  material.onBeforeCompile = shader => {
    shader.vertexShader = 'varying vec3 surface, eye;\n' + shader.vertexShader.replace('#include <project_vertex>', `
      #include <project_vertex>
      surface = normalMatrix * normal;
      eye = -mvPosition.xyz;`)
    shader.fragmentShader = 'varying vec3 surface, eye;\n' + shader.fragmentShader.replace('#include <opaque_fragment>', `
      vec3 n = normalize(surface);
      vec3 v = normalize(eye);
      float edge = 1. - abs(dot(n, v));
      float side = cross(n, v).y;
      float gleam = (1. - smoothstep(.024, .032, abs(side + .84))) * .49
                  + (1. - smoothstep(.008, .015, abs(side - .91))) * .38;
      gleam *= smoothstep(-.4,.15,n.y) * float(gl_FrontFacing);
      outgoingLight += vec3(.52,.56,.47) * gleam;
      diffuseColor.a = .146 + .33 * pow(max(edge,0.),3.) + gleam;
      #include <opaque_fragment>`)
  }
  const glass = new T.Mesh(new T.LatheGeometry(profile, 56), material)
  parent.add(glass)
  return glass
}

export function pipe(k: Kit, points: number[][], radius: number, color: string) {
  const curve = new T.CatmullRomCurve3(points.map(([x, y, z]) => new T.Vector3(x, y, z)))
  k.part(new T.TubeGeometry(curve, 28, radius, 8), color, 0, 0, 0)
}

// A soft, tapered silhouette for a lock of hair or a curling tendril.
export function taper(k: Kit, points: number[][], radius: number, tip: number, color: string) {
  const curve = new T.CatmullRomCurve3(points.map(([x, y, z]) => new T.Vector3(x, y, z)))
  const segments = 16, sides = 10
  const tube = new T.TubeGeometry(curve, segments, radius, sides)
  const p = tube.attributes.position
  const v = new T.Vector3()
  for (let i = 0; i <= segments; i++) {
    const t = i / segments
    const center = curve.getPointAt(t)
    for (let j = 0; j <= sides; j++) {
      const index = i * (sides + 1) + j
      v.fromBufferAttribute(p, index).lerp(center, (1 - tip / radius) * t ** 1.4)
      p.setXYZ(index, v.x, v.y, v.z)
    }
  }
  tube.computeVertexNormals()
  k.part(tube, color, 0, 0, 0)
}

// One draw per vessel. Fade the bubbles at both ends of their rise so the
// wrap stays hidden, including when reduced motion holds the first frame.
export function aerate(parent: T.Group, x: number, y: number, z: number,
  radius: number, height: number, color: string) {
  const bubbles = new T.InstancedMesh(new T.SphereGeometry(1, 8, 6), new T.MeshBasicMaterial({ color }), 21)
  bubbles.instanceMatrix.setUsage(T.DynamicDrawUsage)
  bubbles.position.set(x, y, z)
  bubbles.boundingSphere = new T.Sphere(new T.Vector3(0, height / 2, 0), Math.hypot(radius, height / 2) + 0.04)
  parent.add(bubbles)
  const matrix = new T.Matrix4()
  return (time: number) => {
    for (let j = 0; j < bubbles.count; j++) {
      const t = (j * 0.618 + 0.37 + time * (0.092 + 0.017 * (j % 4))) % 1
      const a = j * 2.399 + x + Math.sin(t * 11 + j) * 0.15
      const r = (0.015 + 0.011 * (j % 4)) * radius * Math.sin(Math.PI * t)
      bubbles.setMatrixAt(j, matrix.makeScale(r, r, r).setPosition(
        radius * Math.sin(a), height * t, radius * Math.cos(a)))
    }
    bubbles.instanceMatrix.needsUpdate = true
  }
}
