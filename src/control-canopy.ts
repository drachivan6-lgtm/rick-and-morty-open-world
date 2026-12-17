import * as T from 'three'
import { kit, type Kit } from './lab-kit'

const ink = '+#101523', steel = '+#283958', edge = '+#6284ae'
const red = '+#ff646c', pink = '+#f38f9f', cyan = '+#74e6ff'
const V = T.Vector3

function beam(k: Kit, a: T.Vector3, b: T.Vector3, width: number, depth: number, color: string) {
  const shape = new T.BoxGeometry(width, a.distanceTo(b), depth)
  shape.applyQuaternion(new T.Quaternion().setFromUnitVectors(new V(0, 1, 0), b.clone().sub(a).normalize()))
  const mid = a.clone().lerp(b, 0.5)
  k.part(shape, color, mid.x, mid.y, mid.z)
}

// Keep the diffuse layer behind the panes so the glints slide over it as the eye moves.
export function canopy(room: T.Group) {
  const panel = new T.Group()
  panel.name = 'Observation glass'
  room.add(panel)
  const k = kit(panel)
  const glass = new T.ShaderMaterial({
    transparent: true, depthWrite: false, side: T.DoubleSide,
    vertexShader: `
      varying vec3 eye;
      varying vec2 at;
      void main() {
        eye = cameraPosition - position;
        at = position.xy;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.);
      }`,
    fragmentShader: `
      varying vec3 eye;
      varying vec2 at;
      void main() {
        vec3 v = normalize(eye);
        float glint = at.x + .73 * at.y + .54 * v.x + .33 * v.y;
        float stripe = 1. - smoothstep(.118, .137, abs(glint - 12.09));
        stripe += .57 * (1. - smoothstep(.023, .032, abs(glint - 12.337)));
        stripe += .36 * (1. - smoothstep(.061, .07, abs(glint - 14.818)));
        stripe += .61 * (1. - smoothstep(.042, .059, abs(glint - 11.504)));
        float rim = pow(1. - abs(v.z), 2.);
        gl_FragColor = vec4(mix(vec3(.23,.82,1.), vec3(.96,1.,1.), stripe),
          .075 + .35 * rim + stripe * .81);
        #include <colorspace_fragment>
      }`,
  })
  // Each side light folds forward
  // from the central pane and meets its own diagonal roof spar.
  const feet = [new V(9.097, 1.014, 8.062), new V(11.131, 1.014, 8.413),
    new V(13.104, 1.014, 8.413), new V(14.24, 1.014, 7.836)]
  const heads = [new V(9.165, 3.345, 7.661), new V(10.826, 2.946, 8.079),
    new V(13.387, 2.946, 8.079), new V(14.312, 3.287, 7.447)]
  for (const [i, foot] of feet.entries()) {
    const head = heads[i]
    beam(k, foot, head, 0.129, 0.164, ink)
    const inset = new V(0.026, 0, -0.084)
    beam(k, foot.clone().add(inset), head.clone().add(inset), 0.023, 0.008, edge)
    if (!i) continue
    const points = [feet[i - 1], foot, head, heads[i - 1]]
    const pane = new T.BufferGeometry().setFromPoints(points)
    pane.setIndex([0, 2, 1, 0, 3, 2])
    const mesh = new T.Mesh(pane, glass)
    mesh.name = 'Canopy pane ' + i
    panel.add(mesh)
    const backing = pane.clone()
    const colors = i === 2 ? ['#92efff', '#99eeff', '#4479d4', '#537bda']
      : ['#eeffff', '#9adeff', '#607dda', '#3349a4']
    backing.setAttribute('color', new T.Float32BufferAttribute(colors.flatMap(c => new T.Color(c).toArray()), 3))
    const diffuser = new T.Mesh(backing, new T.MeshBasicMaterial({ vertexColors: true, side: T.DoubleSide }))
    diffuser.position.set((i - 2) * 0.042, 0, 0.061)
    panel.add(diffuser)
    beam(k, feet[i - 1], foot, 0.233, 0.172, steel)
  }
  roof(k, heads)
  overheadControls(panel)
  k.finish(true)
}

// Fold the ceiling around the central lamp. The narrow dark gaps and the
// outer triangular pieces follow the frame of the glass, including its rake.
function roof(k: Kit, heads: T.Vector3[]) {
  function facet(points: T.Vector3[], color: string, border = 0.064) {
    const geometry = new T.BufferGeometry().setFromPoints(points)
    const index = []
    for (let i = 2; i < points.length; i++) index.push(0, i - 1, i, 0, i, i - 1)
    geometry.setIndex(index)
    geometry.computeVertexNormals()
    k.part(geometry, color, 0, 0, 0)
    for (const [i, a] of points.entries()) beam(k, a, points[(i + 1) % points.length], border, border, ink)
  }
  const front = [new V(9.3, 3.235, 5.26), new V(11.16, 3.644, 5.26),
    new V(13.42, 3.644, 5.26), new V(14.39, 3.235, 5.26)]
  const shoulder = [new V(9.305, 3.184, 6.345), new V(11.331, 3.437, 6.676),
    new V(13.071, 3.437, 6.676), new V(14.32, 3.184, 6.345)]
  const neck = [new V(11.415, 3.138, 7.533), new V(12.941, 3.138, 7.533)]
  facet([front[1], front[2], shoulder[2], shoulder[1]], '+#32476e', 0.106)
  facet([shoulder[1], shoulder[2], neck[1], neck[0]], '+#222d4e')
  facet([neck[0], neck[1], heads[2], heads[1]], '+#272947')
  for (const s of [0, 1]) {
    const side = s * 3, center = 1 + s
    const mid = front[side].clone().lerp(front[center], 0.56)
    const outer = shoulder[side].clone().lerp(shoulder[center], 0.39)
    facet([front[side], mid, outer, shoulder[side]], '+#33466a')
    facet([mid, front[center], shoulder[center], outer], '+#415986', 0.122)
    facet([shoulder[side], shoulder[center], heads[side]], '+#314568', 0.087)
    facet([shoulder[center], heads[side], heads[center], neck[s]], '+#455a91', 0.081)
    beam(k, front[center].clone().add(new V(0, -0.061, 0)),
      shoulder[center].clone().add(new V(0, -0.061, 0)), 0.037, 0.031, '+#7dbeea')
    beam(k, heads[side], front[side], 0.246, 0.162, steel)
    beam(k, heads[side], heads[center], 0.189, 0.219, ink)
    // Slanting side braces and the double blue jamb lights.
    const bottom = new V(s ? 14.37 : 9.205, 2.541, 7.169)
    beam(k, bottom, shoulder[side], 0.164, 0.215, ink)
    if (!s) {
      for (const x of [9.238, 9.377]) {
        k.box(x, 1.748, 7.166, 0.137, 2.109, 0.109, steel)
        k.box(x, 1.748, 7.102, 0.068, 1.922, 0.025, '+#5198d9')
        k.box(x, 1.753, 7.087, 0.011, 1.875, 0.007, '+#abf7ff')
      }
    }
  }
  k.box(12.119, 3.453, 8.247, 2.651, 1.034, 0.459, ink)
}

function overheadControls(panel: T.Group) {
  const pod = new T.Group()
  pod.name = 'Overhead instrument recess'
  pod.position.set(12.202, 3.22, 7.071)
  pod.rotation.x = 0.337
  panel.add(pod)
  const k = kit(pod)
  const { box } = k
  box(0, 0.024, 0, 1.44, 0.182, 0.963, steel)
  box(0, -0.067, 0, 1.34, 0.067, 0.901, ink)
  for (let i = -1; i <= 1; i++) {
    const x = i * 0.427
    box(x, -0.114, 0, 0.398, 0.038, 0.784, '+#363855')
    box(x, -0.137, -0.283, 0.331, 0.023, 0.122, ink)
    for (let j = -1; j <= 1; j++) box(x + j * 0.097, -0.151, -0.285, 0.065, 0.018, 0.033, j ? pink : red)
    if (i === 0) {
      k.part(new T.TorusGeometry(0.123, 0.014, 6, 24), pink, x, -0.144, -0.054, 0, 0, Math.PI / 2)
      box(x + 0.034, -0.148, -0.08, 0.137, 0.024, 0.015, cyan, 0.672)
      for (let j = 0; j < 3; j++) box(x, -0.141, 0.146 + 0.073 * j, 0.245, 0.018, 0.018, j ? red : cyan)
    } else {
      for (let j = 0; j < 6; j++) for (const s of [-1, 1])
        box(x + s * 0.079, -0.149, -0.138 + j * 0.089, 0.12, 0.026, 0.046, i === 1 || j === 4 ? pink : '+#913149')
    }
  }
  k.finish(true)
  const lintel = kit(panel)
  lintel.box(12.106, 2.967, 7.844, 2.564, 0.237, 0.454, '+#222443')
  for (let i = -2; i <= 2; i++) {
    const x = 12.106 + i * 0.493
    lintel.box(x, 2.938, 7.609, 0.449, 0.108, 0.031, ink)
    for (let j = -3; j <= 3; j++)
      lintel.box(x + j * 0.054, 2.939, 7.588, 0.026, 0.026, 0.015, j === i ? cyan : j % 3 ? pink : '+#8e374d')
    for (const t of [-1, 1]) lintel.box(x + t * 0.067, 2.845, 7.797, 0.073, 0.017, 0.029, red)
  }
  lintel.finish()
}
