import type { Solid } from './layout'
import * as T from 'three'
import { furnitureInk } from './ink'
import { workshopOcclusion } from './occlusion'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'

export function texture(w: number, h: number, draw: (c: CanvasRenderingContext2D) => void) {
  const canvas = document.createElement('canvas')
  canvas.width = w
  canvas.height = h
  draw(canvas.getContext('2d')!)
  const map = new T.CanvasTexture(canvas)
  map.colorSpace = T.SRGBColorSpace
  map.anisotropy = 8
  return map
}

// Batch nearby solids together so each camera can cull whole sections of
// the house. Keep long walls and roofs out of the furniture bounds.
export function workshop(scene: T.Scene, upstairs = false) {
  const ambient = workshopOcclusion(scene, upstairs)
  const cells = new Map<string, T.BufferGeometry[]>()
  const center = new T.Vector3(),
    span = new T.Vector3()
  const edges: number[] = []
  const lineMaterial = new T.LineBasicMaterial({ ...furnitureInk, transparent: true, depthWrite: false })
  function strokes(vertices: number[]) {
    const lines = new T.BufferGeometry()
    lines.setAttribute('position', new T.Float32BufferAttribute(vertices, 3))
    return new T.LineSegments(lines, lineMaterial)
  }
  const cube = new T.BoxGeometry()
  const outline = new T.EdgesGeometry(cube).getAttribute('position')
  const point = new T.Vector3()
  // Batch each interactive panel separately. Its vertices
  // are authored in room space, then recentered on the physics box.
  let panel: T.BufferGeometry[] | undefined
  function moving([x, , z, , , , name]: Solid, build: () => void) {
    const start = edges.length
    panel = []
    build()
    const geometry = mergeGeometries(panel)
    panel = undefined
    geometry.translate(-x, 0, -z)
    const mesh = new T.Mesh(geometry, ambient.shade(new T.MeshStandardMaterial({ vertexColors: true })))
    // Panel strokes must follow the same hinge or slide as their painted faces.
    if (edges.length > start) {
      const trim = strokes(edges.splice(start))
      trim.position.set(-x, 0, -z)
      mesh.add(trim)
    }
    mesh.name = name
    mesh.position.set(x, 0, z)
    mesh.receiveShadow = true
    scene.add(mesh)
    return mesh
  }
  function part(geometry: T.BufferGeometry, color: string, matrix: T.Matrix4, oriented: boolean | 'hollow' = false) {
    const g = geometry.clone()
    g.applyMatrix4(matrix)
    g.computeBoundingBox()
    const bounds = g.boundingBox!
    if (!panel && oriented !== 'hollow' && geometry.type !== 'TubeGeometry' && geometry.type !== 'ExtrudeGeometry') {
      if (oriented) {
        // Test voxel centers in local space so a turned box casts a matching contact shadow.
        const inverse = matrix.clone().invert()
        geometry.computeBoundingBox()
        ambient.fill(bounds, false, (p) => geometry.boundingBox!.containsPoint(p.applyMatrix4(inverse)))
      } else if (upstairs) ambient.fill(bounds, geometry.type === 'SphereGeometry' || geometry.userData.rounded)
      else if (bounds.max.y <= 3.5 && bounds.min.y >= -0.01) ambient.fill(bounds)
    }
    const n = g.getAttribute('position').count
    const rgb = new T.Color(color)
    const colors = new Float32Array(3 * n)
    for (let i = 0; i < n; i++) rgb.toArray(colors, 3 * i)
    g.setAttribute('color', new T.BufferAttribute(colors, 3))
    g.deleteAttribute('uv')
    // Preserve shared vertices in the spheres, cylinders and tubes.
    if (!g.index) g.setIndex(Array.from({ length: n }, (_, i) => i))
    if (panel) {
      panel.push(g)
      return
    }
    bounds.getCenter(center)
    bounds.getSize(span)
    const size = center.x < -4 || center.x > 27 || center.z < -16 || center.z > 5 ? 12 : 4
    const key =
      Math.max(span.x, span.z) > size
        ? 'shell'
        : [size, Math.floor(center.x / size), Math.floor(center.z / size)].join('/')
    let pieces = cells.get(key)
    if (!pieces) cells.set(key, (pieces = []))
    pieces.push(g)
  }
  function box(
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    color: string,
    roll = 0,
    pitch = 0,
    ink: boolean | 'sharp' = true,
  ) {
    const m = new T.Matrix4()
      .makeRotationFromEuler(new T.Euler(pitch, 0, roll))
      .scale(new T.Vector3(w, h, d))
      .setPosition(x, y, z)
    const thin = Math.min(w, h, d)
    if (
      ink === true &&
      thin > 0.027 &&
      Math.max(w, h, d) < 1.15 &&
      x >= -3.3 &&
      x < 26.1 &&
      z < 4 &&
      z > -15.6
    ) {
      const radius = Math.min(0.014, thin * 0.23)
      const shape = new RoundedBoxGeometry(w, h, d, 1, radius)
      part(
        shape,
        color,
        new T.Matrix4().makeRotationFromEuler(new T.Euler(pitch, 0, roll)).setPosition(x, y, z),
      )
      // Follow the ridge of the bevel. Leave tiny knobs and labels to the
      // silhouette pass so the interior edges stay legible from a distance.
      if (Math.max(w, h, d) < 0.19) return
      const inset = radius * 0.44
      m.makeRotationFromEuler(new T.Euler(pitch, 0, roll))
        .scale(new T.Vector3(w - inset, h - inset, d - inset))
        .setPosition(x, y, z)
    } else part(cube, color, m)
    if (ink)
      for (let i = 0; i < outline.count; i++) {
        point.fromBufferAttribute(outline, i).applyMatrix4(m)
        edges.push(point.x, point.y, point.z)
      }
  }
  function oval(x: number, y: number, z: number, w: number, h: number, d: number, color: string) {
    // Keep small knobs, fruit and flowers cheap in the new room batches.
    const small = x > 3.48 && !upstairs && Math.max(w, h, d) < 0.102
    part(
      new T.SphereGeometry(1, small ? 10 : 16, small ? 7 : 12),
      color,
      new T.Matrix4().makeScale(w, h, d).setPosition(x, y, z),
    )
  }
  function cylinder(
    x: number,
    y: number,
    z: number,
    r: number,
    h: number,
    color: string,
    top = r,
    axis: 'x' | 'y' | 'z' = 'y',
  ) {
    const m = new T.Matrix4()
      .makeRotationFromEuler(new T.Euler(axis === 'z' ? Math.PI / 2 : 0, 0, axis === 'x' ? -Math.PI / 2 : 0))
      .setPosition(x, y, z)
    const shape = new T.CylinderGeometry(top, r, h, 24)
    part(shape, color, m)
    if (r > 0.028) {
      const rim = new T.EdgesGeometry(shape, 32).getAttribute('position')
      for (let i = 0; i < rim.count; i++) {
        point.fromBufferAttribute(rim, i).applyMatrix4(m)
        edges.push(point.x, point.y, point.z)
      }
    }
  }
  function wire(
    path: number[][],
    r: number,
    color: string,
    segments = Math.max(8, path.length * 3),
    sides = 7,
  ) {
    const curve = new T.CatmullRomCurve3(path.map(([x, y, z]) => new T.Vector3(x, y, z)))
    part(new T.TubeGeometry(curve, segments, r, sides, false), color, new T.Matrix4())
  }
  function textured(geometry: T.BufferGeometry, map: T.Texture, transparent = false) {
    const mesh = new T.Mesh(
      geometry,
      ambient.shade(new T.MeshStandardMaterial({ map, transparent, depthWrite: !transparent, roughness: 0.92 })),
    )
    mesh.receiveShadow = true
    scene.add(mesh)
    return mesh
  }
  function decal(
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    angle: number,
    map: T.Texture,
    ground = false,
  ) {
    const plane = textured(new T.PlaneGeometry(w, h), map, !(ground && y < 0.01))
    plane.position.set(x, y, z)
    plane.rotation.set(ground ? -Math.PI / 2 : 0, angle, 0)
    return plane
  }
  function light(x: number, y: number, z: number, w: number, h: number, d: number, color: string) {
    const lamp = new T.Mesh(cube, new T.MeshBasicMaterial({ color }))
    lamp.position.set(x, y, z)
    lamp.scale.set(w, h, d)
    scene.add(lamp)
  }
  function finish() {
    const paint = ambient.shade(new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.79 }))
    for (const pieces of cells.values()) {
      const body = new T.Mesh(mergeGeometries(pieces), paint)
      body.castShadow = body.receiveShadow = true
      scene.add(body)
    }
    cells.clear()
    scene.add(strokes(edges))
  }
  return { moving, part, box, oval, cylinder, wire, decal, textured, light, finish }
}
export type Workshop = ReturnType<typeof workshop>
