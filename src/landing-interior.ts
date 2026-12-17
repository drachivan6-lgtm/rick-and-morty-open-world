import * as T from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { kit, type Kit } from './lab-kit'
import { hatch } from './underground-plan'
import { texture } from './workshop'

const half = Math.PI / 2
const tau = Math.PI * 2
const ink = '+#0b1421'
const gunmetal = '#394756'
const rim = '#667e89'

function roundRect(w: number, h: number, r: number) {
  const x = w / 2, y = h / 2
  const path = new T.Shape()
  path.moveTo(x, y - r)
  path.absarc(x - r, y - r, r, 0, half)
  path.absarc(-x + r, y - r, r, half, Math.PI)
  path.absarc(-x + r, -y + r, r, Math.PI, 3 * half)
  path.absarc(x - r, -y + r, r, 3 * half, tau)
  return path
}

function scope(parent: T.Group) {
  const unit = new T.Group()
  unit.name = 'Orbital scanner'
  unit.rotation.y = half
  unit.position.set(-1, 1.77, -15.5)
  parent.add(unit)
  const k = kit(unit)
  // Recess the glass and gasket behind the wall plane. Even the high lip
  // stays inside the same 6 mm clearance as the other portal surfaces.
  const fascia = new T.Shape()
  fascia.moveTo(-2, -1.77)
  fascia.lineTo(2, -1.77)
  fascia.lineTo(2, 2.23)
  fascia.lineTo(-2, 2.23)
  fascia.holes.push(roundRect(2.988, 1.458, 0.214))
  k.part(new T.ExtrudeGeometry(fascia, { depth: 0.132, bevelEnabled: false }), '#344459', 0, 0, -0.148)
  function bezel(w: number, h: number, r: number, width: number, front: number, color: string) {
    const path = roundRect(w, h, r)
    path.holes.push(roundRect(w - 2 * width, h - 2 * width, r - width))
    const shell = new T.ExtrudeGeometry(path, {
      depth: 0.096 + front, bevelSize: 0.008, bevelThickness: 0.008, bevelSegments: 2,
    })
    k.part(shell, color, 0, 0, -0.1)
  }
  bezel(3.075, 1.545, 0.249, 0.065, -0.018, ink)
  bezel(2.988, 1.458, 0.214, 0.084, 0, '#58677b')
  bezel(2.835, 1.305, 0.153, 0.066, -0.023, ink)
  for (const s of [-1, 1]) {
    k.box(s * 1.716, 0.46, -0.01, 0.017, 3.49, 0.012, ink)
    for (const y of [-0.661, 0.661])
      k.part(new T.CylinderGeometry(0.021, 0.021, 0.008, 10), ink, s * 1.359, y, 0, 0, 0, half)
    for (let i = 0; i < 9; i++)
      k.box(s * (0.742 + i * 0.068), -0.921, -0.009, 0.028, 0.111, 0.016, ink, 0, -0.25)
  }
  k.box(0, -1.439, -0.008, 4, 0.032, 0.016, rim)
  k.box(0, -1.612, -0.008, 4, 0.312, 0.022, ink)
  for (let i = 0; i < 3; i++)
    k.box(0.94 + i * 0.077, -0.686, 0.002, 0.042, 0.013, 0.004, i === 2 ? '+#ffaf58' : '+#5dffdf')
  k.finish()

  // Slightly bowed phosphor screen with one broad reflection in the glass.
  const map = new T.TextureLoader().load('/artwork/landing-scope.webp')
  map.colorSpace = T.SRGBColorSpace
  map.anisotropy = 8
  const lens = new T.PlaneGeometry(2.758, 1.21, 36, 12)
  const { position, uv } = lens.attributes
  for (let i = 0; i < position.count; i++) {
    const x = position.getX(i), y = position.getY(i)
    position.setZ(i, -0.045 - 0.021 * x * x - 0.064 * y * y)
    uv.setY(i, 0.5 + y / 1.15)
  }
  const glass = new T.MeshBasicMaterial({ map })
  glass.onBeforeCompile = (shader) => {
    shader.fragmentShader = shader.fragmentShader.replace('#include <map_fragment>', `
      #include <map_fragment>
      vec2 p = vMapUv;
      float reflection = p.x + 0.24 * (1.-p.y);
      float wash = smoothstep(0.42, 0.95, p.y) + 0.24;
      wash += 0.65 * (1. - smoothstep(.225, .23, reflection));
      wash += 0.36 * (1. - smoothstep(.012, .015, abs(reflection - .26)));
      diffuseColor.rgb *= 1.48;
      diffuseColor.rgb += vec3(.009, .032, .046) * wash;
    `)
  }
  unit.add(new T.Mesh(lens, glass))
}

function ceiling(parent: T.Group) {
  const map = texture(2048, 1024, (c) => {
    c.scale(256, 256)
    c.translate(1, 17.5)
    c.fillStyle = '#0a101e'
    c.fillRect(-1, -17.5, 8, 4)
    for (let i = 0; i < 4; i++) {
      for (let j = 0; j < 3; j++) {
        const x = i * 2 - 1, z = -17.5 + j * 4 / 3
        c.fillStyle = '#506079'
        c.fillRect(x + 0.008, z + 0.008, 1.982, 1.315)
        c.fillStyle = (i + j) % 2 ? '#222f43' : '#26354b'
        c.fillRect(x + 0.016, z + 0.016, 1.973, 1.307)
        for (const u of [0.09, 1.91]) for (const v of [0.09, 1.244]) {
          c.fillStyle = '#081222'
          c.beginPath()
          c.arc(x + u, z + v, 0.024, 0, tau)
          c.fill()
        }
      }
    }
    function falloff(x: number, z: number, w: number, d: number, color: string) {
      c.save()
      c.translate(x, z)
      c.scale(w, d)
      const g = c.createRadialGradient(0, 0, 0, 0, 0, 1)
      g.addColorStop(0, color)
      g.addColorStop(1, 'transparent')
      c.fillStyle = g
      c.fillRect(-1, -1, 2, 2)
      c.restore()
    }
    for (const z of [-17.2, -13.91]) falloff(3, z, 7, 0.85, '#7156f59c')
    falloff(-0.74, -15.5, 1.7, 2.8, '#7869eabc')
    for (const x of [2, 5.79]) {
      falloff(x, -15.44, 1.78, 1.78, '#040817ff')
      falloff(x, -15.44, 1.43, 1.43, '#020613ff')
    }
    falloff(hatch.x, hatch.z, 1.1, 1.1, '#020613ff')
  })
  const panel = new T.Mesh(new T.PlaneGeometry(8, 4), new T.MeshBasicMaterial({ map }))
  panel.rotation.x = half
  panel.position.set(3, 3.981, -15.5)
  parent.add(panel)
}

function turbine(parent: T.Group, x: number, light: string) {
  const vent = new T.Group()
  vent.position.set(x, 3.932, -15.44)
  parent.add(vent)
  const k = kit(vent)
  const { drum, part, box } = k
  function guard(r: number, y: number, thickness: number, color: string) {
    part(new T.TorusGeometry(r, thickness, 8, 72), color, 0, y, 0, 0, 0, half)
  }
  // The intake is open, with swept vanes behind a concentric wire guard.
  drum(0, 0, 0, 1.031, 0.109, ink, 1.158, 72)
  drum(0, -0.061, 0, 0.851, 0.017, light, 0.851, 72)
  const collar = new T.LatheGeometry([
    [0.844, -0.074], [0.844, -0.221], [0.878, -0.25], [0.983, -0.25],
    [1.035, -0.18], [1.035, -0.033],
  ].map(([r, y]) => new T.Vector2(r, y)), 72)
  part(collar, gunmetal, 0, 0, 0)
  guard(1.043, -0.082, 0.027, rim)
  guard(0.987, -0.241, 0.023, ink)
  guard(0.858, -0.244, 0.016, '+#65939f')
  guard(0.698, -0.244, 0.014, ink)
  guard(0.478, -0.244, 0.013, ink)
  for (let i = 0; i < 16; i++) {
    const a = i * tau / 16
    drum(0.927 * Math.sin(a), -0.254, 0.927 * Math.cos(a), 0.023, 0.023, ink, 0.023, 6)
    if (i % 2 === 0)
      box(0.553 * Math.sin(a), -0.261, 0.553 * Math.cos(a), 0.035, 0.033, 0.648, ink, a)
    if (i % 4 === 2)
      part(new T.TorusGeometry(1.036, 0.014, 8, 16, 0.45), light, 0, -0.151, 0, a - 0.225, 0, half)
  }
  drum(0, -0.194, 0, 0.263, 0.208, ink, 0.278, 40)
  drum(0, -0.301, 0, 0.202, 0.032, rim, 0.23, 40)
  drum(0, -0.336, 0, 0.147, 0.054, gunmetal, 0.18, 40)
  drum(0, -0.367, 0, 0.084, 0.016, ink, 0.084, 24)
  drum(0, -0.376, 0, 0.05, 0.012, light, 0.05, 24)
  k.finish(true)

  const rotor = new T.Group()
  vent.add(rotor)
  const blades = kit(rotor)
  const shape = new T.Shape()
  shape.moveTo(-0.065, 0.156)
  shape.quadraticCurveTo(-0.16, 0.57, 0.083, 0.82)
  shape.lineTo(0.408, 0.716)
  shape.quadraticCurveTo(0.12, 0.546, 0.038, 0.157)
  const vane = new T.ExtrudeGeometry(shape, { depth: 0.019, bevelSize: 0.009, bevelThickness: 0.007 })
  for (let i = 0; i < 10; i++) {
    blades.part(vane.clone(), '+#1d3344', 0, -0.127, 0, i * tau / 10, 0, half)
    blades.part(vane.clone(), '+#496777', 0, -0.119, 0, i * tau / 10 + 0.046, 0, half)
  }
  blades.finish()
  return rotor
}

function cove(k: Kit) {
  const { box, part } = k
  // Recessed violet ceiling cove with a pale centre and dark metal lips.
  box(-0.863, 3.442, -15.5, 0.282, 1.116, 4, ink)
  box(-0.712, 3.593, -15.5, 0.024, 0.498, 4, '+#302d63')
  box(-0.67, 3.026, -15.5, 0.21, 0.331, 4, gunmetal, 0, -0.46)
  box(-0.556, 3.177, -15.5, 0.096, 0.081, 4, ink)
  box(-0.615, 3.865, -15.5, 0.197, 0.15, 4, gunmetal)
  for (let i = 0; i < 8; i++) {
    const z = -17.25 + i * 0.5
    box(-0.691, 3.493, z, 0.039, 0.585, 0.048, ink)
    box(-0.669, 3.536, z, 0.021, 0.308, 0.022, '+#879eff')
    if (i % 2 === 0) {
      const strip = (d: number, h: number, w: number, color: string) =>
        part(new RoundedBoxGeometry(0.051, h, w, 2, 0.025), color, -0.58 + d, 3.001 - d * 0.49, z + 0.249, 0, -0.46)
      strip(0, 0.248, 0.915, ink)
      strip(0.016, 0.177, 0.835, '+#8b43b9')
      strip(0.028, 0.094, 0.735, '+#ed90ff')
    }
  }
}

export function landingInterior(room: T.Group, k: Kit) {
  scope(room)
  ceiling(room)
  cove(k)
  const intake = turbine(room, 2, '+#72e2ed')
  const exhaust = turbine(room, 5.79, '+#84eec1')
  return (time: number, reduced: boolean) => {
    if (reduced) return
    intake.rotation.y = time * 0.56
    exhaust.rotation.y = time * -0.43
  }
}
