import * as T from 'three'
import { black, Part, rings } from './character'
import { bottleStop, type KitchenPose } from './kitchen-walk'

const { sin, cos, PI } = Math
export const rimRadius = 4.65
const depth = 5.85
export const sipAngle = Math.atan(depth / rimRadius)

// The bowl is cylindrical above its equator and hemispherical below. In glass
// space the wine surface is y = -depth - z * tan(tilt). The downhill side
// reaches the near rim while the uphill side follows the curved bowl.
function redWine(glass: Part) {
  const sides = 48, rows = 12
  const volume = rings(rows + 1, sides, () => [0, -depth, 0], false)
  const surface = new T.CircleGeometry(1, sides)
  const wine = new T.Mesh(volume, new T.MeshBasicMaterial({ color: '#780e31' }))
  const top = new T.Mesh(surface, new T.MeshBasicMaterial({ color: '#bd3257', side: T.DoubleSide }))
  top.name = 'Wine surface'
  glass.add(wine, top)
  const radius = rimRadius - 0.1
  const wall = volume.getAttribute('position'), level = surface.getAttribute('position')
  level.setXYZ(0, 0, -depth, 0)
  for (const g of [volume, surface]) g.boundingSphere = new T.Sphere(new T.Vector3(0, -depth, 0), 8)
  let lastTilt = -1, lastLevel = -1
  return (tilt: number, drained: number) => {
    if (tilt === lastTilt && drained === lastLevel) return
    lastTilt = tilt
    lastLevel = drained
    const drop = 1.65 * drained
    level.setXYZ(0, 0, -depth - drop, 0)
    const slope = Math.tan(tilt)
    for (let j = 0; j < sides; j++) {
      const a = 2 * PI * j / sides
      const x = sin(a), z = cos(a)
      // Intersect the horizontal liquid plane with the round lower bowl.
      const m = z * slope
      const edge = (Math.sqrt(radius ** 2 * (1 + m * m) - drop ** 2) - m * drop) / (1 + m * m)
      const end = PI / 2 - Math.atan2(Math.max(0, drop + m * edge), edge)
      for (let i = 0; i < rows; i++) {
        const t = end * i / (rows - 1), r = radius * sin(t)
        wall.setXYZ(i * sides + j, x * r, -depth - radius * cos(t), z * r)
      }
      const r = radius * sin(end), y = -depth - drop - z * r * slope
      wall.setXYZ(rows * sides + j, x * r, y, z * r)
      level.setXYZ(j + 1, x * r, y, z * r)
      if (!j) level.setXYZ(sides + 1, x * r, y, z * r)
    }
    wall.needsUpdate = level.needsUpdate = true
  }
}

export function wineGlass(skin: string) {
  // The origin is at the center of the rim. Grip and stem rotate together.
  const glass = new Part()
  glass.name = 'Beth wine glass'
  const outline = Array.from({ length: 13 }, (_, i) => {
    const a = i * PI / 24
    return new T.Vector2(rimRadius * sin(a), -depth - rimRadius * cos(a))
  })
  outline.push(new T.Vector2(rimRadius, 0))
  const crystal = new T.MeshBasicMaterial({ color: '#f1faff', transparent: true, opacity: 0.23, depthWrite: false })
  // A view-dependent contour keeps the transparent sides legible in
  // profile without drawing a fixed dark stripe through the wine.
  const bowl = new T.ShaderMaterial({
    transparent: true, depthWrite: false,
    vertexShader: `
      varying vec3 n, view;
      void main() {
        vec4 p = modelViewMatrix * vec4(position, 1.);
        n = normalMatrix * normal;
        view = -p.xyz;
        gl_Position = projectionMatrix * p;
      }`,
    fragmentShader: `
      varying vec3 n, view;
      void main() {
        float facing = dot(normalize(n), normalize(view));
        float edge = 1. - smoothstep(.16, .26, facing);
        gl_FragColor = mix(vec4(.83, .96, 1., .055), vec4(.016, .009, .023, .94), edge);
        #include <colorspace_fragment>
      }`,
  })
  glass.add(new T.Mesh(new T.LatheGeometry(outline, 48), bowl))
  const ring = (r: number, y: number) =>
    glass.paint(new T.TorusGeometry(r, 0.13, 6, 48).rotateX(PI / 2).translate(0, y, 0), black)
  ring(rimRadius, 0)
  ring(4.4, -21.7)
  const foot = new T.Mesh(new T.SphereGeometry(1, 32, 10).scale(4.4, 0.48, 4.4), crystal)
  foot.position.y = -21.7
  glass.add(foot)
  glass.paint(new T.LatheGeometry([[2.7, -21.5], [0.7, -20.9], [0.37, -20.2], [0.37, -11.9],
    [0.66, -10.9], [1.75, -10.2]].map(([r, y]) => new T.Vector2(r, y)), 20), '#bcdbe6')
  for (const s of [-1, 1]) {
    glass.line([[s * 3.32, -1.3, 3.32], [s * 3.32, -3.4, 3.32], [s * 3.32, -5, 3.32]], 0.21, '#fffdf8')
    glass.oval([s * 3.32, -6.1, 3.32], [0.21, 0.32, 0.21], '#fffdf8')
  }
  glass.oval([-3.3, -15.7, -1.4], [2.4, 4, 2.7], skin)
  for (let i = 0; i < 4; i++) {
    const y = -13.1 - i * 1.77
    const x = 1.6 - i * 0.33
    glass.line([[-3.9, y - 0.45, -1.4], [-2.4, y, 0.9], [0.3, y, 1.34], [x, y + 0.2, 0.35]], 0.91, skin)
    glass.oval([x, y + 0.2, 0.35], [0.91, 0.91, 0.91], skin)
  }
  glass.line([[-4.3, -16.9, -2.6], [-2.6, -14.5, -2.6], [0.55, -13.6, -1.33]], 1.13, skin)
  glass.oval([0.55, -13.6, -1.33], [1.13, 1.13, 1.13], skin)
  const fill = redWine(glass)
  glass.finish()
  return { glass, fill }
}

// The bottle lives on the worktop, in a frame aligned with Beth's stance.
// Use the neck as the pivot so the fingers stay wrapped around it throughout.
export function wineBottle(scene: T.Scene) {
  const counter = new T.Group()
  counter.position.set(bottleStop.x, 0, bottleStop.z)
  counter.rotation.y = PI / 2
  counter.scale.setScalar(0.01)
  scene.add(counter)
  const bottle = new Part()
  bottle.name = 'Beth wine bottle'
  const green = '#254441', foil = '#8b2140'
  const profile = [[0, -20.5], [3.4, -20.5], [3.85, -20.1], [3.85, -4.1], [3.68, -3],
    [3.1, -2.05], [1.73, -0.95], [1.33, 0.5], [1.28, 10.5], [0.86, 10.5], [0.86, 8]]
  bottle.paint(new T.LatheGeometry(profile.map(([r, y]) => new T.Vector2(r, y)), 32), green)
  const band = (r: number, y: number, h: number, color: string) =>
    bottle.paint(new T.CylinderGeometry(r, r, h, 32).translate(0, y, 0), color)
  band(1.37, 7.5, 5.4, foil)
  band(1.56, 9.8, 0.76, foil)
  band(0.95, 10.4, 0.1, black)
  band(3.92, -11.2, 9.2, '#fff0c8')
  for (const y of [-15.35, -7.05]) band(3.95, y, 0.26, '#b27d42')
  for (const side of [-1, 1]) {
    for (let row = 0; row < 3; row++) {
      for (let j = 0; j < 3 - row; j++) {
        const x = 1.17 * (j - 1 + row / 2)
        bottle.oval([x, -10.36 - row * 1.06, side * (3.93 - 0.13 * x ** 2)], [0.68, 0.7, 0.19], foil)
      }
    }
    bottle.oval([0.72, -9.14, 3.91 * side], [1, 0.54, 0.18], '#597749')
  }
  bottle.finish()
  const stream = new T.Mesh(new T.CylinderGeometry(0.38, 0.28, 1, 12),
    new T.MeshBasicMaterial({ color: '#92133b' }))
  stream.name = 'Wine stream'
  counter.add(bottle, stream)
  const spout = new T.Vector3()
  return ({ carry, pour, drained }: KitchenPose) => {
    bottle.rotation.z = 1.88 * pour
    bottle.position.set(21 - 5 * carry - 12 * pour,
      117.75 + 20.55 * carry + 4 * sin(PI * carry), 50.5 - 14.5 * carry)
    stream.visible = pour > 0.84
    if (stream.visible) {
      spout.set(0, 10.5, 0).applyQuaternion(bottle.quaternion).add(bottle.position)
      const thickness = T.MathUtils.smoothstep(pour, 0.84, 0.98)
      const length = spout.y - (125.5 - depth - 1.65 * drained) + 0.25
      stream.position.copy(spout)
      stream.position.y -= length / 2
      stream.scale.set(thickness, length, thickness)
    }
    return bottle
  }
}
