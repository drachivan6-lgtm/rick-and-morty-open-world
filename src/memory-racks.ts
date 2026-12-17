import * as T from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import type { Kit } from './lab-kit'
import { texture } from './workshop'
import { shelfAngles } from './underground-plan'

const tau = 2 * Math.PI
const rim = '#082630'
const light = '+#5effd7'
const colors = ['#13eeff', '#ff2043', '#e34bff']
type Placement = { matrix: T.Matrix4; channel: number; brightness: number }

// Share the lathed glass and sockets across all four tiers. Reflect a long,
// pale strip in the glass in view space, so the glint moves as you walk past.
function lamps(room: T.Group, placements: Placement[]) {
  const shape = (points: number[][]) =>
    new T.LatheGeometry(points.map(([r, y]) => new T.Vector2(r, y)), 10)
  const glass = shape([[0.047, 0.044], [0.047, 0.243], [0.041, 0.266], [0.024, 0.283], [0, 0.29]])
  const socket = shape([
    [0.062, 0], [0.062, 0.014], [0.048, 0.014], [0.048, 0.034],
    [0.058, 0.034], [0.058, 0.05], [0.045, 0.05],
  ])
  const paint: number[] = []
  for (let i = 0; i < socket.attributes.position.count; i++) {
    const row = i % 7
    const c = new T.Color(row === 2 || row === 3 ? '#4ac998' : row === 6 ? '#57898b' : '#102d3a')
    paint.push(c.r, c.g, c.b)
  }
  socket.setAttribute('color', new T.Float32BufferAttribute(paint, 3))
  const mounts = new T.InstancedMesh(socket, new T.MeshBasicMaterial({ vertexColors: true }), placements.length)
  const material = new T.MeshBasicMaterial()
  material.onBeforeCompile = (shader) => {
    shader.vertexShader = 'varying vec3 glassNormal;\n' + shader.vertexShader.replace(
      '#include <begin_vertex>',
      `#include <begin_vertex>
       glassNormal = normalMatrix * mat3(instanceMatrix) * normal;`,
    )
    shader.fragmentShader = 'varying vec3 glassNormal;\n' + shader.fragmentShader.replace(
      '#include <color_fragment>',
      `#include <color_fragment>
       vec3 n = normalize(glassNormal);
       float edge = smoothstep(.08,.72,n.z);
       float strip = 1.-smoothstep(.055,.185,abs(n.x+.36));
       float gleam = strip * smoothstep(.0,.32,n.z) * (1.-smoothstep(.42,.81,abs(n.y)));
       float rim = (1.-smoothstep(.05,.18,abs(n.z-.38)))*.32;
       diffuseColor.rgb *= .48 + .52*edge;
       diffuseColor.rgb += (gleam*.78 + rim) * max(diffuseColor.r,max(diffuseColor.g,diffuseColor.b));`,
    )
  }
  const bulbs = new T.InstancedMesh(glass, material, placements.length)
  placements.forEach(({ matrix }, i) => {
    bulbs.setMatrixAt(i, matrix)
    mounts.setMatrixAt(i, matrix)
  })
  room.add(bulbs, mounts)
  return (selected: number) => {
    const color = new T.Color()
    placements.forEach(({ channel, brightness }, i) => {
      const power = selected && channel !== selected ? 0.075 : brightness
      bulbs.setColorAt(i, color.set(colors[channel - 1]).multiplyScalar(power))
    })
    bulbs.instanceColor!.needsUpdate = true
  }
}

// The entrance consumes two of the 24 sectors. The angled trays run in
// continuous arcs, stepping three staggered files of memories up each slope.
export function racks(room: T.Group, k: Kit, details: T.Texture) {
  const { box, part } = k
  const labels: T.BufferGeometry[] = []
  const placements: Placement[] = []
  function band(y: number, inner: number, outer: number, rise: number, thickness: number, color: string) {
    const points = [
      [inner, y], [outer, y + rise], [outer, y + rise - thickness],
      [inner, y - thickness], [inner, y],
    ].map(([r, h]) => new T.Vector2(r, h))
    part(new T.LatheGeometry(points.reverse(), 88, tau / 24, tau * 22 / 24), color, 0, 0, 0)
  }
  // Light reflected from the glass fades into the shadow of the tray above.
  const lining = texture(512, 512, (c) => {
    const fade = c.createLinearGradient(0, 0, 0, 512)
    fade.addColorStop(0, '#041d29')
    fade.addColorStop(0.38, '#0f4b54')
    fade.addColorStop(0.82, '#22818a')
    fade.addColorStop(1, '#134a53')
    c.fillStyle = fade
    c.fillRect(0, 0, 512, 512)
    c.fillStyle = '#091b3044'
    c.fillRect(0, 0, 6, 512)
  })
  lining.wrapS = lining.wrapT = T.RepeatWrapping
  lining.repeat.set(22, 4 / 0.696)
  lining.offset.y = -0.82 / 0.696
  room.add(new T.Mesh(
    new T.CylinderGeometry(4.93, 4.93, 4, 88, 1, true, tau / 24, tau * 22 / 24).translate(0, 2, 0),
    new T.MeshBasicMaterial({ map: lining, side: T.BackSide }),
  ))
  band(0.52, 4.32, 4.97, 0, 0.52, rim)
  band(0.18, 4.29, 4.4, 0, 0.035, '+#14868b')
  band(4, 4.17, 4.98, 0, 0.64, rim)
  band(3.43, 4.13, 4.3, 0, 0.062, '+#268e96')
  for (let level = 0; level < 4; level++) {
    const y = 0.53 + level * 0.696
    band(y, 4.13, 4.95, 0.29, 0.093, '+#347980')
    band(y, 4.115, 4.15, 0, 0.097, '+#072731')
    band(y - 0.094, 4.12, 4.92, 0.29, 0.02, rim)
  }

  // Local seed keeps the tape labels and empty slots fixed across visits.
  let seed = 1209
  const random = () => (seed = seed * 16807 % 2147483647) / 2147483647
  for (const [i, a] of shelfAngles.entries()) {
    function trim(angle: number, radius: number, y: number, w: number, h: number, d: number, c: string) {
      box(radius * Math.sin(angle), y, radius * Math.cos(angle), w, h, d, c, angle)
    }
    const end = a - tau / 48
    if (i % 3 === 2 || i === 0 || i === shelfAngles.length - 1) {
      const seam = i === shelfAngles.length - 1 ? a + tau / 48 : end
      trim(seam, 4.54, 2, 0.105, 4, 0.91, rim)
      trim(seam, 4.08, 2, 0.04, 2.98, 0.035, '#27505a')
    }
    trim(a, 4.145, 3.61, 0.85, 0.034, 0.09, '+#37cfda')
    trim(a, 4.29, 0.32, 0.95, 0.18, 0.08, '#193d48')
    for (let level = 0; level < 4; level++) {
      const y = 0.53 + level * 0.696
      trim(a, 4.105, y - 0.05, 0.16, 0.024, 0.03, light)
      for (let depth = 0; depth < 3; depth++) {
        const r = 4.25 + 0.221 * depth
        for (let j = 0; j < 6; j++) {
          const angle = a + (j - 2.5 + (depth === 1 ? 0.22 : -0.07)) * 0.039
          const pick = random()
          const channel = pick < 0.62 ? 1 : pick < 0.92 ? 2 : 3
          const base = y + (r - 4.13) * 0.354
          if (random() < 0.062) {
            k.drum(r * Math.sin(angle), base, r * Math.cos(angle), 0.052, 0.01, rim, 0.052, 8)
            continue
          }
          const m = new T.Matrix4().makeRotationFromEuler(new T.Euler(0.16, angle + Math.PI, 0, 'YXZ'))
          m.setPosition(r * Math.sin(angle), base - 0.009, r * Math.cos(angle))
          placements.push({ matrix: m, channel, brightness: (0.86 + random() * 0.27) * (1 - 0.22 * depth) })
          if (depth === 0 && random() < 0.16) {
            const saucer = random() < 0.5
            const label = new T.CylinderGeometry(0.048, 0.048, 0.084, 8, 1, true, -0.96 + random() * 0.6, 1.65)
            const uv = label.attributes.uv
            for (let v = 0; v < uv.count; v++)
              uv.setXY(v, (saucer ? 0.055 : 0.53) + uv.getX(v) * 0.416,
                saucer ? 0.15 + uv.getY(v) * 0.19 : 0.044 + uv.getY(v) * 0.41)
            labels.push(label.translate(0, 0.14, 0).applyMatrix4(m))
          }
        }
      }
    }
  }
  room.add(new T.Mesh(mergeGeometries(labels), new T.MeshBasicMaterial({ map: details, color: '#b8ced7' })))
  return lamps(room, placements)
}
