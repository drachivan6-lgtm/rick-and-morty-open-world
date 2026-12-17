import * as T from 'three'
import { kit, pipe, type Kit } from './lab-kit'
import type { LabActions } from './lab-actions'
import { lettering } from './control-lettering'
import { canopy } from './control-canopy'
import { service } from './control-service'
import { controlPaint } from './lab-paint'
import { controlArt } from './control-art'
import { screens } from './control-screens'
import { controlEquipment } from './control-equipment'
import { projection } from './control-projection'
import { controlChair, fixtures } from './underground-plan'

const ink = '+#101323', steel = '#45506a', trim = '#667e96', red = '+#ee4953', cold = '+#98edff'
const armor = '#2c374f'
const half = Math.PI / 2
type Pool = (x: number, z: number, w: number, d: number, color: string) => void

export function controlFloor(c: CanvasRenderingContext2D, pool: Pool) {
  function slab(x: number, z: number, w: number, d: number, color: string) {
    c.fillStyle = color
    c.fillRect(x, z, w, d)
  }
  c.save()
  c.beginPath()
  c.rect(9.06, 0.56, 6, 8)
  c.rect(6.91, 5.2, 2.2, 1.8)
  c.clip()
  slab(6.9, 0.5, 8.2, 8.1, '#0f1120')
  for (let i = 0; i < 4; i++) for (let j = 0; j < 5; j++) {
    const x = 9.08 + i * 1.48, z = 0.58 + j * 1.59
    slab(x, z, 1.45, 1.56, '#424360')
    slab(x, z, 1.431, 1.544, (i + j) % 2 ? '#222538' : '#202336')
    for (const t of [0.061, 1.381]) slab(x + t, z + 0.068, 0.031, 0.031, '#0f1724')
  }
  for (const z of [1.22, 3.19, 4.36]) {
    pool(14.69, z, 3.45, 1.752, '#e6334852')
    pool(13.71, z, 1.56, 0.102, '#ee465425')
  }
  pool(11.47, 7.68, 3.35, 3.47, '#4178ee92')
  pool(12.6, 5.63, 2.475, 2.26, '#88b8ffbd')
  pool(12.6, 5.63, 1.534, 1.487, '#d7f3ffb0')
  for (const [x, , z, w, , d] of fixtures)
    if (x > 9 && z > 0.5) pool(x, z, 0.727 * w + 0.44, 0.725 * d + 0.43, '#030516fe')
  for (let j = 0; j < 5; j++) {
    const x = 7 + 0.4 * j
    slab(x, 5.2, 0.378, 1.8, '#36455b')
    slab(x + 0.015, 5.298, 0.351, 1.604, '#283747')
    for (const s of [-1, 1]) {
      const z = 6.1 + s * 0.611
      slab(x, z - 0.068, 0.4, 0.136, '#101725')
      slab(x + 0.071, z - 0.022, 0.231, 0.044, '#ffb766')
    }
  }
  pool(8.67, 6.1, 2.41, 1.03, '#66deff50')
  c.restore()
}

function panels(k: Kit) {
  const { box, part } = k
  // Flat vertical seams sit inside the portal trim on the open west wall.
  for (const [z, length] of [[2.89, 4.62], [7.75, 1.5]]) {
    if (z < 5.2) {
      box(9.012, 1.49, 1.638, 0.136, 2.98, 2.116, '+#25273e')
      box(9.012, 1.49, 5.076, 0.136, 2.98, 0.248, '+#25273e')
    } else box(9.08, 1.49, z, 0.006, 2.98, length, '+#25273e')
    box(9.08, 0.178, z, 0.009, 0.356, length, ink)
    box(9.08, 0.295, z, 0.01, 0.024, length, trim)
    box(9.248, 3.427, z, 0.476, 1.146, length, ink)
    if (z < 5.2) box(9.484, 3.081, z, 0.052, 0.083, length, red)
    for (let i = 0; i < Math.round(length); i++) {
      const u = z - length / 2 + (i + 0.5) * length / Math.round(length)
      if (u < 2.67 || u > 5.2) box(9.08, 1.592, u, 0.009, 2.49, 0.016, ink)
      if (u < 2.67 || u > 5.2) box(9.08, 2.561, u + 0.202, 0.01, 0.092, 0.204, '#6d4058')
      for (let j = 0; j < 7; j++) box(9.492, 3.577, u + 0.094 * (j - 3), 0.076, 0.448, 0.047, steel, 0, 0.291)
    }
  }
  // Exposed service run, the red wash across the ceiling, and the bank of
  // louvres directly above the cable connections in the side view.
  box(14.884, 1.944, 3.014, 0.236, 3.889, 4.848, ink)
  for (let j = 0; j < 3; j++) {
    const z = 1.446 + 1.546 * j
    box(14.739, 1.664, z, 0.122, 1.757, 1.487, '#453142')
    box(14.672, 1.688, z, 0.024, 1.534, 1.372, '#302939')
    box(14.64, 2.764, z, 0.278, 0.144, 1.473, '#772f42')
    box(14.493, 2.744, z, 0.025, 0.043, 1.303, red)
    for (let i = 0; i < 7; i++)
      box(14.467 - i * 0.078, 2.896 + i * 0.124, z, 0.286, 0.07, 1.446, '#2f2939', 0, -0.293)
  }
  box(14.396, 3.339, 3.009, 0.19, 1.281, 4.826, ink, 0, 0.531)
  for (const z of [0.722, 2.215, 3.766, 5.27])
    box(14.184, 3.369, z, 0.247, 1.249, 0.077, steel, 0, 0.531)
  for (const z of [3.018, 4.527]) {
    box(14.754, 0.348, z, 0.472, 0.694, 1.46, '#373044')
    box(14.535, 0.706, z, 0.31, 0.166, 1.431, armor, 0, 0.554)
    box(14.394, 0.752, z, 0.034, 0.046, 1.254, red)
  }
  for (const z of [0.752, 5.234]) {
    box(14.613, 1.695, z, 0.229, 2.491, 0.112, steel)
    part(new T.CylinderGeometry(0.136, 0.136, 0.17, 16), ink, 14.56, 2.427, z, 0, half)
    part(new T.CylinderGeometry(0.096, 0.096, 0.076, 16), red, 14.445, 2.427, z, 0, half)
  }
  // Broken diagonal seams around the two conduit penetrations.
  for (const [z, y, direction] of [[3.52, 2.458, -1], [4.022, 1.001, 1], [4.76, 2.454, -1]]) {
    pipe(k, [[14.65, y, z], [14.65, y + direction * 0.182, z - 0.138],
      [14.65, y + direction * 0.207, z - 0.104], [14.65, y + direction * 0.365, z - 0.213]], 0.012, ink)
  }
}

function overhead(room: T.Group, k: Kit) {
  const { box, drum, part } = k
  box(12.057, 3.948, 4.495, 5.94, 0.107, 7.9, ink)
  for (let i = 0; i < 6; i++) {
    const x = 9.619 + i * 0.936
    box(x, 3.83, 2.967, 0.883, 0.174, 4.791, '#33263b')
    box(x + 0.391, 3.739, 2.967, 0.046, 0.018, 4.59, red)
    box(x + 0.263, 3.741, 2.967, 0.05, 0.013, 4.47, ink)
    for (const z of [1.092, 4.926]) box(x, 3.73, z, 0.551, 0.029, 0.085, steel)
  }
  box(12.024, 3.582, 5.201, 5.824, 0.448, 0.381, armor)
  box(12.024, 3.482, 4.994, 5.582, 0.061, 0.048, red)
  for (const x of [9.56, 14.41])
    box(x, 3.303, 5.202, 0.312, 1.157, 0.421, armor, 0, x < 12 ? -0.779 : 0.779)
  canopy(room)
  // Center the lamp on the ceiling spine, just to the side of the seat.
  const x = 12.22, z = controlChair.z
  drum(x, 3.546, z, 0.521, 0.354, ink, 0.63, 32)
  drum(x, 3.354, z, 0.441, 0.071, trim, 0.523, 36)
  drum(x, 3.301, z, 0.375, 0.044, '+#94deff', 0.411, 48)
  drum(x, 3.277, z, 0.282, 0.023, '+#edffff', 0.291, 48)
  for (let i = 0; i < 8; i++) {
    const a = i * Math.PI / 4
    part(new T.BoxGeometry(0.064, 0.107, 0.041), cold, x + Math.sin(a) * 0.563, 3.59, z + Math.cos(a) * 0.563, a)
  }
  const cone = new T.Mesh(new T.CylinderGeometry(0.302, 1.236, 3.267, 48, 1, true),
    new T.MeshBasicMaterial({ color: '#62bbff', blending: T.AdditiveBlending, transparent: true,
      side: T.DoubleSide, depthWrite: false }))
  cone.material.onBeforeCompile = shader => {
    shader.vertexShader = 'varying float beam;\n' + shader.vertexShader.replace('#include <begin_vertex>',
      '#include <begin_vertex>\n beam = uv.y;')
    shader.fragmentShader = 'varying float beam;\n' + shader.fragmentShader.replace('#include <opaque_fragment>', `
      diffuseColor.a = .038 * beam + .245 * pow(beam, 8.);
      #include <opaque_fragment>`)
  }
  cone.position.set((x + controlChair.x) / 2, 1.64, z)
  cone.rotation.z = Math.atan2(controlChair.x - x, 3.267)
  room.add(cone)
  const glow = new T.Mesh(new T.PlaneGeometry(1.81, 1.81), new T.ShaderMaterial({
    transparent: true, depthWrite: false, blending: T.AdditiveBlending,
    vertexShader: `
      varying vec2 offset;
      void main() {
        offset = 2. * uv - 1.;
        vec4 center = modelViewMatrix * vec4(0., 0., 0., 1.);
        gl_Position = projectionMatrix * (center + vec4(position.xy, 0., 0.));
      }`,
    fragmentShader: `
      varying vec2 offset;
      void main() {
        float a = max(0., 1. - length(offset));
        gl_FragColor = vec4(.25,.62,1., a * a * .67);
      }`,
  }))
  glow.position.set(x, 3.217, z - 0.177)
  room.add(glow)
}

function returnPassage(room: T.Group, k: Kit) {
  const { box, part } = k
  const z = 6.1
  box(8, 3.41, z, 2.26, 1.218, 1.986, ink)
  for (const s of [-1, 1]) {
    // Base panels sit behind the removable reel and cell assemblies.
    const side = z + 0.9 * s
    box(8, 1.402, side, 2, 2.8, 0.006, '+#334359')
    for (const y of [0.25, 0.421, 2.252, 2.491]) {
      box(8, y, side, 2, 0.067, 0.009, ink)
      box(8, y + 0.03, side, 2, 0.019, 0.01, trim)
    }
    for (let j = -2; j <= 2; j++) {
      const x = 8 + j * 0.384
      box(x, 1.331, side, 0.029, 1.794, 0.009, ink)
      for (const y of [0.551, 2.091]) box(x + 0.093, y, side, 0.094, 0.046, 0.01, '+#7894b5')
    }
    box(8, 2.697, z + s * 0.817, 1.93, 0.34, 0.278, armor, 0, 0, s * 0.761)
    box(8, 2.677, z + s * 0.637, 1.868, 0.073, 0.076, cold, 0, 0, s * 0.761)
    const x = 8 + s
    box(x, 3.307, z, 0.339, 0.884, 2.153, armor)
    const signDepth = s > 0 ? 0.372 : 0.061
    const front = x + s * (0.16 + signDepth)
    box(front - s * signDepth / 2, 3.011, z, signDepth, 0.305, 1.606, ink)
    const sign = new T.Group()
    sign.position.set(front + s * 0.007, 3.011, z)
    sign.rotation.y = s * half
    room.add(sign)
    const letters = kit(sign)
    lettering(letters, s > 0 ? 'MAIN LAB' : 'CONTROL', 0, 0, 0, 0.143, '+#cbfaff')
    letters.finish()
    for (const t of [-1, 1]) {
      const u = z + t * 1.024
      box(x, 1.398, u, 0.362, 2.796, 0.283, ink)
      box(x + s * 0.148, 1.44, u, 0.151, 2.863, 0.206, steel)
      box(x + s * 0.23, 1.44, u, 0.025, 1.853, 0.098, ink)
      box(x + s * 0.244, 1.44, u, 0.017, 1.742, 0.044, s > 0 ? red : cold)
      for (const y of [0.318, 2.583]) {
        box(x, y, u, 0.524, 0.179, 0.307, armor)
        part(new T.CylinderGeometry(0.039, 0.039, 0.036, 8), trim, x + s * 0.262, y, u, 0, half)
      }
    }
  }
  for (let j = -2; j <= 2; j++) {
    const x = 8 + j * 0.403
    box(x, 2.783, z, 0.214, 0.081, 1.197, steel)
    box(x, 2.732, z, 0.146, 0.029, 0.793, cold)
  }
  // Inset chevrons are dark metal until the desk switch powers them.
  const markers: T.Group[] = []
  for (let i = 0; i < 11; i++) {
    const marker = new T.Group()
    marker.position.set(10.811 - i * 0.411, 0.008, z)
    room.add(marker)
    const lamps = kit(marker)
    for (const s of [-1, 1]) {
      k.box(marker.position.x, 0.003, z + s * 0.132, 0.108, 0.005, 0.363, ink, s * 0.581)
      lamps.box(0, 0, s * 0.132, 0.059, 0.004, 0.321, '+#66ffcd', s * 0.581)
    }
    lamps.finish()
    markers.push(marker)
  }
  return (on: boolean, t: number, reduced: boolean) => {
    for (const [i, marker] of markers.entries())
      marker.visible = on && (reduced || (t * 6 + 12 - i) % 12 < 10)
  }
}

export function controlRoom(scene: T.Scene, loader: Pick<T.TextureLoader, 'load'> = new T.TextureLoader()) {
  const room = new T.Group()
  room.name = 'Control room'
  scene.add(room)
  controlPaint(room)
  const art = controlArt(room, loader)
  const k = kit(room)
  panels(k)
  overhead(room, k)
  const guide = returnPassage(room, k)
  k.finish(true)
  controlEquipment(room)
  service(room)
  const update = screens(room, art)
  const chart = projection(room)
  return (state: LabActions, time: number, reduced: boolean) => {
    update(state, time, reduced)
    guide(state.guiding, time, reduced)
    chart(state.projecting, time, reduced)
  }
}
