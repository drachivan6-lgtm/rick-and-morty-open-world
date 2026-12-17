import * as T from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { cruiser } from './layout'
import { limitPointLights } from './occlusion'
import { texture, type Workshop } from './workshop'

const { sin, cos, PI } = Math
const iron = '#444350', steel = '#8b9697', rim = '#b3b395', ink = '#292637', gold = '#e5a839'
const hinge = 1.36, jamb = 0.54
const body = new T.Matrix4().makeRotationFromEuler(new T.Euler(0.19, cruiser.yaw, -0.091, 'YXZ'))
  .setPosition(cruiser.x, 0.395, cruiser.z)

// Ground details follow the heading, without the pitch and roll of the hull.
const skidYaw = cruiser.yaw + PI / 2
const spillYaw = cruiser.yaw + hinge - 0.18
const spill = pose(cruiser.x, 0, cruiser.z, spillYaw)

function rut(x: number) {
  return 0.054 * x * x * (1 - x / 6) + 0.054 * x * sin(1.04 * x)
}

export function disturbedGrass(x: number, z: number) {
  const dx = x - cruiser.x, dz = z - cruiser.z
  const u = dx * cos(skidYaw) - dz * sin(skidYaw), v = dx * sin(skidYaw) + dz * cos(skidYaw)
  return Math.hypot(u, v) < 2.67 || (u > 0 && u < 6.4 && Math.abs(Math.abs(v - rut(u)) - 0.95) < 0.35)
}

// Draw directly into the lawn so the ruts have the same filtering and shadows
// as the grass. The wheels slid sideways a little before the nose dug in.
export function landingMarks(c: CanvasRenderingContext2D) {
  let seed = 724
  const rand = () => (seed = seed * 16807 % 2147483647) / 2147483647
  c.save()
  c.translate(cruiser.x, cruiser.z)
  c.save()
  c.rotate(-skidYaw)
  for (const side of [-1, 1]) {
    const length = 5.65 - side * 0.12
    c.save()
    c.translate(0, side * 0.95)
    // Break the tread up where the tyres first grazed the grass.
    const fade = c.createLinearGradient(length - 0.72, 0, length + 0.12, 0)
    fade.addColorStop(0, '#743a26')
    fade.addColorStop(1, '#743a2600')
    for (let i = 0; i < 380; i++) {
      const x = rand() * length
      c.fillStyle = i % 2 ? '#763d2d94' : '#c18a48bb'
      c.beginPath()
      c.ellipse(x, rut(x) + (rand() - 0.5) * 0.85, 0.01 + rand() ** 3 * 0.096, 0.009 + rand() * 0.035, 0.4, 0, PI * 2)
      c.fill()
    }
    function streak(offset: number, width: number, color: string | CanvasGradient, start = 0, end = length) {
      c.beginPath()
      for (let x = start; x < end; x += 0.04) c.lineTo(x, rut(x) + offset + rand() * 0.023)
      c.strokeStyle = color
      c.lineWidth = width
      c.stroke()
    }
    c.lineCap = 'round'
    streak(0, 0.48, '#97542599', 0, length - 0.6)
    streak(0, 0.372, fade)
    streak(0, 0.305, '#995432', 0, length - 0.42)
    for (let i = 0; i < 78; i++) {
      const x = rand() * length
      streak((rand() - 0.5) * 0.42, 0.012 + rand() * 0.046, i % 2 ? '#db904780' : '#44273899', x, x + rand() * 0.4)
    }
    for (let x = 1.36; x < length; x += 0.137) {
      c.save()
      c.translate(x, rut(x))
      c.rotate(Math.atan((rut(x + 0.02) - rut(x)) / 0.02))
      c.fillStyle = '#48232191'
      c.globalAlpha = Math.min(1, (length - x) * 2)
      for (const s of [-1, 1]) {
        c.rotate(s * 0.42)
        c.fillRect(-0.02, s * 0.094 - 0.069, 0.053, 0.138)
        c.rotate(-s * 0.42)
      }
      c.restore()
    }
    c.restore()
  }
  c.restore()
  c.save()
  c.rotate(-spillYaw)
  for (const [x, z, yaw] of [...bottles, ...cans]) {
    c.fillStyle = '#35243a88'
    c.beginPath()
    c.ellipse(x + sin(yaw) * 0.032, z + cos(yaw) * 0.032, 0.084, 0.191, -yaw, 0, 2 * PI)
    c.fill()
  }
  c.restore()
  c.rotate(-cruiser.yaw)
  for (let i = 0; i < 150; i++) {
    const a = rand() * 1.35 - 0.84, r = 1.83 + rand() ** 2 * 0.74
    c.fillStyle = ['#87472d', '#ad6939', '#673c2e'][i % 3]
    c.beginPath()
    c.ellipse(r * sin(a), r * cos(a), 0.021 + rand() * 0.12, 0.014 + rand() * 0.074, -a, 0, PI * 2)
    c.fill()
  }
  const shade = c.createRadialGradient(0, 0, 0, 0, 0, 2.45)
  shade.addColorStop(0, '#302035ef')
  shade.addColorStop(0.72, '#341f30ba')
  shade.addColorStop(1, '#37242700')
  c.fillStyle = shade
  c.fillRect(-2.5, -2.5, 5, 5)
  c.restore()
}

function pose(x: number, y: number, z: number, yaw = 0, pitch = 0, roll = 0) {
  return new T.Matrix4().makeRotationFromEuler(new T.Euler(pitch, yaw, roll, 'YXZ')).setPosition(x, y, z)
}

function lathe(profile: number[][], start = 0, arc = 2 * PI, steps = 64) {
  return new T.LatheGeometry(profile.map(([r, y]) => new T.Vector2(r, y)), steps, start, arc)
}

// Local +Z points forward. Bake each assembly into the street batches.
function assembly(shop: Workshop, frame: T.Matrix4) {
  function part(shape: T.BufferGeometry, color: string, local = new T.Matrix4()) {
    shop.part(shape, color, frame.clone().multiply(local), 'hollow')
  }
  function box(x: number, y: number, z: number, w: number, h: number, d: number, color: string, bevel = 0, pitch = 0, roll = 0) {
    part(bevel ? new RoundedBoxGeometry(w, h, d, 1, bevel) : new T.BoxGeometry(w, h, d),
      color, pose(x, y, z, 0, pitch, roll))
  }
  function disc(x: number, y: number, z: number, r: number, depth: number, color: string, end = r) {
    part(new T.CylinderGeometry(end, r, depth, r < 0.07 ? 12 : 28), color, pose(x, y, z, 0, PI / 2))
  }
  function wire(points: number[][], radius: number, color: string) {
    const path = new T.CatmullRomCurve3(points.map(([x, y, z]) => new T.Vector3(x, y, z)))
    part(new T.TubeGeometry(path, points.length * 2, radius, 6), color)
  }
  return { part, box, disc, wire }
}

function hull(shop: Workshop) {
  const { part } = assembly(shop, body)
  const sweep = 2 * PI + jamb - hinge
  const band = (profile: number[][], color: string) => part(lathe(profile, hinge, sweep, 80), color)
  // Rolled lip, alternating bands of brushed metal, and a recessed footwell.
  band([[1.09, 0], [2.133, -0.028], [2.151, 0], [2.137, 0.029]], iron)
  band([[2.137, 0.029], [1.887, 0.236]], '#909997')
  band([[1.887, 0.236], [1.794, 0.312]], '#b6bfba')
  band([[1.794, 0.312], [1.482, 0.527]], '#9aa5a4')
  band([[1.482, 0.527], [1.414, 0.57]], '#c6cbc0')
  band([[1.414, 0.57], [1.21, 0.67]], '#7b8587')
  band([[1.19, 0.64], [1.268, 0.64], [1.268, 0.817], [1.05, 0.817]], iron)
  band([[1.277, 0.658], [1.277, 0.801]], rim)
  band([[1.05, 0.818], [1.05, 0]], '#514c55')
  part(lathe([[0, -0.45], [0.61, -0.352], [1.12, -0.045], [1.12, 0], [0, 0]]), '#555866')
  part(new T.CylinderGeometry(1.08, 1.08, 0.05, 48), '#373444', pose(0, 0.026, 0))
  for (const a of [jamb, hinge]) {
    const shape = new T.Shape([ [1.05, 0], [2.147, -0.02], [2.147, 0.025], [1.795, 0.322],
      [1.28, 0.638], [1.28, 0.818], [1.05, 0.818] ].map(([x, y]) => new T.Vector2(x, y)))
    part(new T.ExtrudeGeometry(shape, { depth: 0.035, bevelEnabled: false }).translate(0, 0, -0.0175),
      iron, pose(0, 0, 0, a - PI / 2))
  }
  // Ribbed amber seams between sections of the skirt.
  for (const a of [0, 0.494, -0.56, -1.52, -2.27, PI, 2.27, 1.52]) {
    const { box } = assembly(shop, body.clone().multiply(pose(0, 0, 0, a)))
    for (const [r, y, span, slope] of [[1.972, 0.167, 0.471, 0.69], [1.527, 0.499, 0.628, 0.563]]) {
      box(0, y, r, 0.096, 0.035, span, iron, 0, slope)
      box(0, y + 0.02, r + 0.012, 0.064, 0.017, span - 0.008, '#ffb11f', 0, slope)
      for (let d = 0.028 - span / 2; d < span / 2; d += 0.054)
        box(0, y + 0.03 - d * sin(slope), r + 0.019 + d * cos(slope), 0.064, 0.005, 0.015, '#fff08a', 0, slope)
    }
  }
  for (let i = 0; i < 13; i++) {
    const { box, disc } = assembly(shop, body.clone().multiply(pose(0, 0, 0, 1.54 + 0.42 * i)))
    disc(0, 0.73, 1.277, 0.059, 0.013, iron)
    disc(0, 0.73, 1.286, 0.047, 0.013, '#d5cfac')
    box(0, 0.73, 1.294, 0.084, 0.012, 0.006, iron, 0, 0, 0.63 + i * 1.9)
  }
}

// The overlapping passenger-side stickers follow the slope of the hull.
function stickers(shop: Workshop) {
  const map = texture(512, 288, c => {
    c.lineWidth = 6
    c.strokeStyle = ink
    c.save()
    c.translate(48, 168)
    c.rotate(0.073)
    c.fillStyle = '#f9e3af'
    c.fillRect(0, 0, 218, 68)
    for (let i = 0; i < 4; i++) {
      c.fillStyle = '#c74e46'
      c.fillRect(0, 17 * i, 218, 8)
    }
    c.fillStyle = '#3e507b'
    c.fillRect(0, 0, 83, 39)
    c.fillStyle = '#fffcd4'
    for (let i = 0; i < 10; i++) c.fillRect(7 + 15 * (i % 5), i < 5 ? 7 : 21, 7, 7)
    c.fillStyle = '#f9e3af'
    c.fillRect(85, 0, 133, 68)
    c.fillStyle = ink
    c.font = 'bold 31px monospace'
    c.fillText('GLORTO', 92, 29)
    c.fillText('’86b', 108, 60)
    c.strokeRect(0, 0, 218, 68)
    c.restore()
    c.save()
    c.translate(260, 121)
    c.rotate(-0.57)
    c.fillStyle = '#a4e1d7'
    c.fillRect(-142, -43, 284, 86)
    c.strokeRect(-142, -43, 284, 86)
    c.font = 'bold 43px monospace'
    c.fillStyle = ink
    c.textAlign = 'center'
    c.fillText('I ♥', 0, -6)
    c.fillText('SHLEEMIES', 0, 35)
    c.restore()
    c.fillStyle = '#737132'
    c.beginPath()
    c.arc(398, 189, 47, 0, 2 * PI)
    c.fill()
    c.stroke()
    c.translate(398, 189)
    c.strokeStyle = '#f8e674'
    c.lineWidth = 4
    for (let i = 0; i < 3; i++) {
      c.rotate(PI / 3)
      c.beginPath()
      c.ellipse(0, 0, 34, 11, 0, 0, PI * 2)
      c.stroke()
    }
  })
  const patch = lathe([[2.087, 0.08], [1.894, 0.239], [1.692, 0.393]], -1.237, 0.39, 12)
  shop.textured(patch, map, true).applyMatrix4(body)
}

function fittings(shop: Workshop) {
  for (const s of [-1, 1]) {
    const lamp = assembly(shop, body.clone().multiply(pose(0, 0, 0, s * 0.284)))
    lamp.box(0, 0.326, 1.858, 0.38, 0.025, 0.234, iron, 0, 0.69, s * 0.07)
    lamp.box(0, 0.425, 1.895, 0.235, 0.259, 0.15, '#646047', 0.018)
    lamp.box(0, 0.551, 1.895, 0.07, 0.063, 0.085, gold, 0.009)
    lamp.disc(0, 0.421, 1.99, 0.168, 0.131, '#936429')
    lamp.disc(0, 0.421, 2.062, 0.172, 0.043, '#f2c451')
    lamp.disc(0, 0.421, 2.086, 0.134, 0.014, iron)
    lamp.disc(0, 0.421, 2.102, 0.116, 0.038, '#ffe887', 0.097)
    lamp.disc(-0.02, 0.441, 2.123, 0.076, 0.008, '#fffdd8')
    const { box, disc, wire, part } = assembly(shop, body)
    const x = s * 1.718
    // Tin can thrusters with rolled rims, ducting and recessed exhausts.
    wire([[s * 1.19, 0.536, -0.32], [s * 1.39, 0.624, -0.23], [x, 0.652, -0.32]], 0.162, '#96845a')
    for (let i = 0; i < 6; i++)
      part(new T.TorusGeometry(0.151, 0.028, 6, 18), i % 2 ? '#cdb877' : '#796b4c',
        pose(s * (1.273 + i * 0.054), 0.593 + 0.014 * i, -0.271, PI / 2))
    disc(x, 0.679, -0.608, 0.341, 0.927, '#87969a')
    disc(x, 0.679, -0.141, 0.344, 0.043, rim)
    disc(x, 0.679, -0.115, 0.302, 0.015, '#646b71')
    for (let i = 0; i < 16; i++) {
      const a = i * PI / 8
      box(x + sin(a) * 0.339, 0.679 + cos(a) * 0.339, -0.609, 0.036, 0.022, 0.75, '#505461', 0, 0, -a)
    }
    for (let i = -1; i <= 1; i++)
      box(x + i * 0.058, 0.682 - i * 0.023, -0.104, 0.01, i ? 0.096 : 0.189, 0.008, iron, 0, 0, 0.49)
    disc(x, 0.679, -1.052, 0.355, 0.085, '#b8c2bb')
    disc(x, 0.679, -1.11, 0.228, 0.091, iron, 0.304)
    disc(x, 0.679, -1.172, 0.263, 0.055, '#c6b382')
    disc(x, 0.679, -1.202, 0.204, 0.009, ink)
    part(new T.TorusGeometry(0.151, 0.02, 6, 24), '#924436', pose(x, 0.679, -1.211))
    for (const z of [-0.98, 1.28]) {
      const axle = s * (z < 0 ? 0.94 : 0.59)
      const y = z < 0 ? -0.312 + s * 0.09 : -0.02
      box(axle, y / 2, z, 0.141, 0.44, 0.13, steel)
      const wheel = assembly(shop, body.clone().multiply(pose(axle, y, z, s * PI / 2)))
      wheel.disc(0, 0, 0, 0.302, 0.317, '#33313e')
      for (let i = -2; i <= 2; i++) wheel.disc(0, 0, i * 0.064, 0.315, 0.052, '#44424d')
      wheel.disc(0, 0, 0.16, 0.192, 0.026, steel)
      wheel.disc(0, 0, 0.18, 0.109, 0.022, iron)
    }
    const tail = assembly(shop, body.clone().multiply(pose(0, 0, 0, PI + s * 0.39)))
    tail.box(0, 0.277, 1.881, 0.39, 0.17, 0.078, iron, 0.027, -0.88)
    tail.box(0, 0.308, 1.919, 0.333, 0.122, 0.054, '#e74234', 0.024, -0.88)
    wire([[0.18 * s, 0, -1.99], [0.42 * s, -0.198, -1.84], [s * 0.752, 0, -1.651]], 0.016, iron)
  }
}

function interior(shop: Workshop) {
  const { box, part, wire, disc } = assembly(shop, body)
  for (const x of [-0.427, 0.427]) {
    const leather = '#8e5348'
    box(x, 0.18, -0.193, 0.528, 0.256, 0.539, iron, 0.035)
    box(x, 0.356, -0.156, 0.636, 0.164, 0.615, leather, 0.065)
    box(x, 0.792, -0.443, 0.613, 0.84, 0.195, leather, 0.077, -0.125)
    for (let i = 0; i < 4; i++)
      box(x, 0.546 + i * 0.173, -0.309 - i * 0.022, 0.343, 0.171, 0.077, '#bf8667', 0.021, -0.125)
    box(x, 1.247, -0.491, 0.093, 0.211, 0.074, iron)
    box(x, 1.408, -0.49, 0.485, 0.27, 0.205, leather, 0.057, -0.05, x * 0.086)
    box(x, 1.404, -0.394, 0.385, 0.199, 0.038, '#b9795c', 0.018)
    wire([[x + 0.153, 1.51, -0.371], [x + 0.135, 1.47, -0.37], [x + 0.157, 1.44, -0.369],
      [x + 0.132, 1.399, -0.37]], 0.006, '#5e3837')
    // Instrument pods and toggle switches.
    box(x, 0.66, 0.718, 0.562, 0.313, 0.237, '#4c4e56', 0.063)
    for (let j = -1; j <= 1; j++) {
      disc(x + j * 0.147, 0.719, 0.596, 0.062, 0.019, '#e2d79c')
      box(x + j * 0.147, 0.72, 0.581, 0.012, 0.084, 0.01, '#be3b37', 0, 0, j * 0.7)
      box(x + j * 0.117, 0.603, 0.599, 0.059, 0.037, 0.041, ['#ef6547', gold, '#80c6a9'][j + 1])
    }
  }
  box(0, 0.284, -0.017, 0.193, 0.315, 0.611, iron, 0.023)
  box(0, 0.529, 0.133, 0.034, 0.264, 0.034, steel, 0, 0.31)
  part(new T.SphereGeometry(0.06, 12, 8), '#b83834', pose(0, 0.671, 0.18))
  wire([[0.398, 0.619, 0.728], [0.398, 0.76, 0.406]], 0.049, iron)
  const wheel = assembly(shop, body.clone().multiply(pose(0.398, 0.76, 0.411, 0, 0.511)))
  wheel.part(new T.TorusGeometry(0.227, 0.027, 9, 36), '#dcad70')
  for (const a of [0.22, 2.92, 4.65])
    wheel.box(0.115 * cos(a), 0.115 * sin(a), 0, 0.223, 0.035, 0.028, iron, 0, 0, a)
  wheel.disc(0, 0, 0, 0.069, 0.075, '#5a585d')
}

function canopy(scene: T.Scene, shop: Workshop) {
  const { part, wire } = assembly(shop, body)
  // The missing wedge of the bubble belongs to the open driver's door.
  const glass = new T.MeshPhongMaterial({
    transparent: true, depthWrite: false, side: T.DoubleSide, color: '#81d8ed', shininess: 54,
  })
  glass.onBeforeCompile = shader => {
    // Both sides of the bubble can fill the screen. Skip Phong lighting
    // for house lamps outside their range, just as on the opaque hull.
    limitPointLights(shader)
    shader.fragmentShader = shader.fragmentShader.replace('#include <opaque_fragment>', `
      float edge = 1. - abs(dot(normal, normalize(vViewPosition)));
      diffuseColor.a = .125 + .53 * pow(edge, 2.);
      outgoingLight = mix(outgoingLight, vec3(.65, .95, 1.), edge * edge);
      #include <opaque_fragment>
    `)
  }
  function windowPane(shape: T.BufferGeometry, matrix: T.Matrix4) {
    const mesh = new T.Mesh(shape, glass)
    mesh.applyMatrix4(matrix)
    scene.add(mesh)
  }
  const arc = Array.from({ length: 25 }, (_, i) =>
    [1.147 * cos(i * PI / 48), 0.804 + 1.104 * sin(i * PI / 48)])
  windowPane(lathe(arc, hinge, 2 * PI + jamb - hinge, 72), body)
  windowPane(lathe(arc.slice(14), jamb, hinge - jamb, 12), body)
  const edge = (a: number, [r, y]: number[]) => [r * sin(a), y, r * cos(a)]
  for (const a of [hinge, hinge + PI, jamb])
    wire(arc.slice(0, a === jamb ? 15 : 25).map(p => edge(a, p)), a === jamb ? 0.012 : 0.026, a === jamb ? steel : rim)
  wire(Array.from({ length: 10 }, (_, i) => edge(jamb + i / 9 * (hinge - jamb), arc[14])), 0.013, steel)
  // A pair of painted glints catches the sky above the passenger.
  for (const [a, t, w, h] of [[-0.58, 0.79, 0.166, 0.066], [-0.29, 0.75, 0.046, 0.032]]) {
    part(new T.SphereGeometry(1, 16, 8).scale(w, h, 0.016), '#e3ffff',
      pose(1.151 * cos(t) * sin(a), 0.804 + 1.108 * sin(t), 1.151 * cos(t) * cos(a), a, -t, 0.26))
  }
  const pivot = body.clone().multiply(pose(1.207, 0, 0.271, -0.167))
  const door = assembly(shop, pivot)
  door.box(0.073, 0.418, 0, 0.117, 0.796, 0.119, iron, 0.025)
  door.box(0.648, 0.397, -0.046, 1.16, 0.794, 0.126, '#869393', 0.06)
  door.box(0.654, 0.413, 0.018, 1.096, 0.709, 0.062, rim, 0.031)
  door.box(0.657, 0.33, 0.087, 0.974, 0.473, 0.123, '#9d5a48', 0.06)
  for (let i = 0; i < 3; i++) {
    door.box(0.351 + i * 0.312, 0.325, 0.144, 0.319, 0.446, 0.093, '#c48768', 0.046)
    for (const y of [0.217, 0.437]) door.disc(0.351 + i * 0.312, y, 0.191, 0.017, 0.01, '#844b44')
  }
  door.box(0.648, 0.721, 0, 1.199, 0.172, 0.148, rim, 0.021)
  door.box(0.65, 0.717, 0.081, 0.975, 0.111, 0.024, iron, 0.01)
  door.wire([[0.72, 0.71, 0.095], [0.742, 0.732, 0.148], [0.958, 0.728, 0.148], [0.991, 0.71, 0.095]], 0.021, '#e2e4cf')
  door.box(0.98, 0.688, -0.117, 0.242, 0.061, 0.044, iron, 0.019)
  door.box(0.65, 0.469, -0.114, 1.106, 0.083, 0.01, '#bbc5bf')
  const pane = new T.Shape()
  pane.moveTo(0.09, 0.781)
  pane.lineTo(0.171, 1.493)
  pane.quadraticCurveTo(0.19, 1.623, 0.324, 1.652)
  pane.lineTo(0.974, 1.652)
  pane.quadraticCurveTo(1.121, 1.64, 1.146, 1.49)
  pane.lineTo(1.206, 0.781)
  windowPane(new T.ShapeGeometry(pane), pivot)
  door.wire(pane.getPoints(8).map(p => [p.x, p.y, 0]), 0.012, '#c6e8df')
  for (const x of [0.438, 0.536])
    door.box(x, 1.283, 0, 0.019, x < 0.5 ? 0.418 : 0.227, 0.003, '#dcffff', 0, 0, -0.48)
}

// Bottle centers on the grass, with necks pointing in different directions.
// Two caught across the first layer as they tumbled out of the footwell.
const bottles = [
  [-0.36, 1.32, -0.75], [-0.065, 1.445, 0.21], [-0.525, 1.661, -1.32],
  [-0.16, 1.795, -2.467], [0.225, 1.789, -0.47], [-0.723, 1.966, -0.225],
  [-0.359, 2.101, -1.734], [0.187, 2.253, 2.134], [-0.898, 2.471, -2.21],
  [-0.295, 2.704, -0.64], [-1.503, 2.236, -1.16], [0.617, 2.939, 0.614],
  [-0.187, 1.499, -1.414, 0.094], [-0.451, 1.881, 0.28, 0.099],
]
const cans = [[-0.736, 1.45, 1.42], [0.26, 1.464, -1.366], [-0.104, 2.33, -0.81], [-1.133, 2.083, 2.97]]

function empties(shop: Workshop) {
  const green = '#146044', amber = '#93401e', cream = '#fff0bd'
  const bottle = lathe([[0, -0.113], [0.049, -0.113], [0.058, -0.103], [0.058, 0.091],
    [0.055, 0.112], [0.031, 0.139], [0.021, 0.182], [0.019, 0.24],
    [0.026, 0.243], [0.026, 0.259], [0.016, 0.259], [0.016, 0.233], [0, 0.233]], 0, PI * 2, 16)
  function drink(frame: T.Matrix4, i: number) {
    const { part, box, disc } = assembly(shop, frame)
    const color = [green, '#26534c', amber, '#206848'][i % 4]
    const stripe = i % 3 ? '#c74734' : '#f7a932'
    part(bottle, color)
    // Raised glass rim around a hollow, dark mouth.
    part(new T.CylinderGeometry(0.016, 0.016, 0.002, 12), '#161322', pose(0, 0.239, 0))
    part(lathe([[0.019, 0.245], [0.0265, 0.249], [0.0265, 0.256], [0.018, 0.261]], 0, 2 * PI, 16),
      color === amber ? '#e7a245' : '#60b591')
    part(lathe([[0.025, 0.176], [0.021, 0.217]], 0, 2 * PI, 16), stripe)
    part(lathe([[0.059, -0.074], [0.059, 0.063]], 0, 2 * PI, 16), cream)
    for (const y of [-0.061, 0.05]) part(lathe([[0.06, y], [0.06, y + 0.008]], 0, PI * 2, 16), stripe)
    disc(0, -0.005, -0.059, 0.033, 0.006, stripe)
    box(0, -0.005, -0.064, 0.019, 0.042, 0.003, cream, 0, 0, -0.421)
    box(0.021, 0.086, -0.054, 0.011, 0.034, 0.005, '#c2ead5', 0.002)
  }
  bottles.forEach(([x, z, yaw, lift = 0], i) => {
    drink(spill.clone().multiply(pose(x, 0.048 + lift, z, yaw, PI / 2)), i)
  })
  drink(body.clone().multiply(pose(0.624, 0.109, 0.562, 1.62, PI / 2)), 2)
  drink(body.clone().multiply(pose(0.869, 0.17, 0.209, 0.915, 0.34)), 0)
  for (const [x, z, yaw] of cans) {
    const { disc, box } = assembly(shop, spill.clone().multiply(pose(x, 0.045, z, yaw)))
    disc(0, 0, 0, 0.053, 0.163, '#d85160')
    disc(0, 0, 0, 0.054, 0.078, '#fff0cd')
    for (const s of [-1, 1]) disc(0, 0, 0.083 * s, 0.048, 0.012, '#d6d6c9')
    disc(0, 0.019, 0.09, 0.015, 0.003, ink)
    box(0, -0.01, 0.092, 0.019, 0.036, 0.005, steel)
  }
  for (const [x, z] of [[-1.144, 2.61], [-0.119, 2.936], [0.59, 2.441], [-0.671, 2.312], [0.074, 1.986]]) {
    shop.part(new T.CylinderGeometry(0.026, 0.029, 0.016, 12), gold, spill.clone().multiply(pose(x, -0.002, z)))
  }
}

function impact(shop: Workshop) {
  // A ragged ridge of torn turf shoved up against the buried nose.
  const rock = new T.DodecahedronGeometry(1)
  for (let i = 0; i < 91; i++) {
    const a = i * 0.014 - 0.795, r = 2.13 + 0.12 * sin(i * 4.12) + 0.34 * cos(i * 0.748) ** 16
    const scale = 0.036 + (0.064 + 0.045 * sin(i * 1.38)) * (r < 2.28 ? 1 : 0.15)
    const x = cruiser.x + sin(a + cruiser.yaw) * r, z = cruiser.z + cos(a + cruiser.yaw) * r
    const clod = pose(x, 0.006, z, i * 2.36, 0.2 * sin(i)).scale(new T.Vector3(scale * 1.54, scale, scale))
    shop.part(rock, ['#83432c', '#9c582e', '#75412b', '#c28044'][i % 4], clod)
    if (i % 6 === 0)
      shop.part(rock, '#719233', clod.clone().multiply(pose(0, 0.68, 0, 0, 0.32)).scale(new T.Vector3(1, 0.36, 1)))
  }
}

export function spaceCruiser(scene: T.Scene, shop: Workshop) {
  hull(shop)
  stickers(shop)
  fittings(shop)
  interior(shop)
  canopy(scene, shop)
  impact(shop)
  empties(shop)
}
