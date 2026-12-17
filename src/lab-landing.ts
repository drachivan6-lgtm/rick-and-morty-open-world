import * as T from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { kit, mount, pipe, taper, vessel, type Kit } from './lab-kit'
import { liftPaint } from './lab-paint'
import { liftTerminal } from './lift-terminal'
import { liftRegulator } from './lift-regulator'
import { landingInterior } from './landing-interior'
import { hatch, specimen } from './underground-plan'

const dark = '#111d2a', armor = '#394e62', steel = '#81999e'
const amber = '+#ffb949', ice = '+#8cf8ff', green = '+#8dffbb'
const half = Math.PI / 2

export function serviceHatch(k: Kit, position: typeof hatch, wallZ?: number) {
  const { box, drum, part } = k
  const { x, z, railZ } = position
  // The ladder rises to the back edge of the lid, clear of the handwheel.
  const sides = 96
  drum(x, 3.872, z, 0.585, 0.256, dark, 0.604, sides)
  drum(x, 3.738, z, 0.574, 0.078, steel, 0.587, sides)
  drum(x, 3.677, z, 0.523, 0.062, dark, 0.569, sides)
  drum(x, 3.634, z, 0.472, 0.034, '#687e87', 0.472, sides)
  function ring(radius: number, y: number, thickness: number, color: string) {
    part(new T.TorusGeometry(radius, thickness, 10, sides), color, x, y, z, 0, 0, half)
  }
  ring(0.587, 3.85, 0.012, '+#507080')
  ring(0.538, 3.662, 0.013, '+#78e7e8')
  ring(0.403, 3.614, 0.011, dark)
  for (let i = 0; i < 12; i++) {
    const a = i * Math.PI / 6
    drum(x + 0.499 * Math.sin(a), 3.638, z + 0.499 * Math.cos(a), 0.019, 0.024, steel, 0.019, 6)
    if (i % 2 === 0)
      box(x + 0.326 * Math.sin(a), 3.608, z + 0.326 * Math.cos(a), 0.021, 0.025, 0.151, dark, a)
  }
  drum(x, 3.582, z, 0.216, 0.07, dark, 0.268, sides)
  drum(x, 3.53, z, 0.151, 0.035, steel, 0.184, sides)
  ring(0.194, 3.435, 0.021, '#ed9237')
  drum(x, 3.471, z, 0.046, 0.141, armor, 0.046, 36)
  for (let i = 0; i < 3; i++)
    box(x, 3.435, z, 0.365, 0.023, 0.021, '#d18036', i * Math.PI / 3)
  box(x, 0.035, railZ, 1.03, 0.07, 0.62, armor)
  for (const s of [-1, 1]) {
    const railX = x + s * 0.34
    drum(railX, 1.827, railZ, 0.041, 3.654, '#95a8a5', 0.041, 24)
    for (const y of [0.147, 1.15, 2.45, 3.537]) {
      if (wallZ !== undefined) box(railX, y, (railZ + wallZ) / 2, 0.101, 0.087, railZ - wallZ, armor)
      drum(railX, y, railZ, 0.063, 0.132, dark)
      drum(railX, y, railZ, 0.065, 0.045, amber)
    }
  }
  for (let i = 0; i < 11; i++) {
    const y = 0.274 + i * 0.307
    part(new T.CylinderGeometry(0.028, 0.028, 0.67, 12), steel, x, y, railZ, 0, half)
    for (const dx of [-0.168, 0.168])
      part(new T.CylinderGeometry(0.032, 0.032, 0.165, 12), dark, x + dx, y, railZ, 0, half)
  }
}

function junction(k: Kit) {
  const { box } = k
  // The turbine is on axis with the passage. Shorter conduits lead right
  // to the specimen station, leaving the sealed service ladder to the left.
  for (const s of [-1, 1]) {
    const z = -15.5 + s * 1.535
    const start = s < 0 ? 0.881 : -0.895
    box((6.895 + start) / 2, 3.911, z, 6.895 - start, 0.178, 0.316, dark)
    for (const x of [0.9, 2.86, 4.82, 6.46]) {
      box(x, 3.82, z, 0.11, 0.244, 0.47, armor)
      box(x, 3.696, z, 0.076, 0.025, 0.216, amber)
    }
    for (const x of [1.88, 3.84, 5.8]) {
      k.part(new RoundedBoxGeometry(1.592, 0.099, 0.189, 2, 0.044), '+#333d84', x, 3.81, z)
      k.part(new T.CylinderGeometry(0.048, 0.048, 1.481, 12), '+#8f9aff', x, 3.783, z, 0, half)
      box(x, 3.731, z, 1.381, 0.012, 0.024, '+#c9d3ff')
    }
    const portZ = z - s * 0.215
    box(3.47, 3.847, portZ, 0.278, 0.225, 0.216, armor)
    box(3.47, 3.731, portZ, 0.169, 0.018, 0.084, dark)
    pipe(k, [[2.789, 3.813, -15.5 + s * 0.55], [3.22, 3.795, -15.5 + s * 0.56],
      [3.421, 3.799, -15.5 + s * 0.743], [3.47, 3.832, portZ]], 0.06, '#56757d')
    for (const offset of [0.83, 1.105])
      k.part(new T.CylinderGeometry(0.074, 0.074, 0.074, 12), dark,
        offset < 1 ? 3.437 : 3.466, 3.805, -15.5 + s * offset, 0, 0, half)
  }
  // Trim the archive and greenhouse openings from the landing side.
  for (const [x, z, angle, color] of [
    [2, -17.5, 0, ice], [6.92, -15.5, -half, green],
  ] as const) {
    const trim = (u: number, y: number, w: number, h: number, depth: number, c: string, roll = 0) =>
      k.part(new RoundedBoxGeometry(w, h, depth, 1, 0.028),
        c, x + u * Math.cos(angle), y, z - u * Math.sin(angle), angle, roll)
    trim(0, 3.488, 2.486, 0.16, 0.321, armor)
    for (const s of [-1, 1]) {
      trim(1.074 * s, 3.247, 0.221, 0.371, 0.333, dark)
      for (let i = 0; i < 3; i++)
        trim(1.074 * s, 3.162 + i * 0.084, 0.12, 0.035, 0.364, i === 2 ? color : armor)
    }
    trim(0, 2.973, 2.346, 0.102, 0.34, dark)
    trim(0, 2.96, 1.651, 0.047, 0.349, color)
    for (const s of [-1, 1]) {
      trim(1.151 * s, 1.42, 0.178, 2.84, 0.287, armor)
      trim(1.15 * s, 1.54, 0.111, 1.735, 0.323, dark)
      trim(1.15 * s, 1.54, 0.042, 1.61, 0.329, color)
      for (const y of [0.284, 2.64]) trim(1.149 * s, y, 0.235, 0.37, 0.366, dark)
      trim(0.876 * s, 2.699, 0.449, 0.137, 0.309, armor, -s * Math.PI / 4)
      for (let i = 0; i < 3; i++)
        trim(1.141 * s, 0.198 + 0.076 * i, 0.156, 0.032, 0.372, color, -s * 0.22)
    }
  }
  // High utility runs stay above portal height on the return wall.
  for (const y of [2.623, 2.786]) {
    pipe(k, [[3.79, y, -13.756], [5.82, y, -13.756], [6.6, y, -13.806],
      [6.762, y, -14.018], [6.762, y, -14.362]], 0.061, steel)
    for (const x of [3.9, 4.96, 6.21]) box(x, y, -13.736, 0.114, 0.169, 0.176, dark)
  }
  k.sign(5.064, 3.285, -13.783, 2.179, 0.36, 'MAIN LAB  →', '#ffcf80', Math.PI)
}

function bulb(parent: T.Group) {
  const carriage = mount(parent, 'Specimen carriage', 0, 0, 0)
  const k = kit(carriage, true)
  const { drum, oval, part } = k
  for (const s of [-1, 1]) {
    const y = s * 0.694
    drum(0, y, 0, 0.428, 0.153, '#385455', 0.428, 48)
    drum(0, y + s*0.091, 0, 0.388, 0.046, dark, 0.388, 48)
    for (const t of [-1, 1])
      drum(0, y + t*0.075, 0, 0.434, 0.019, '#eab665', 0.434, 48)
    drum(0, y - s*0.089, 0, 0.398, 0.014, '#467c78', 0.398, 48)
    part(new T.TorusGeometry(0.368, 0.009, 6, 48), green, 0, y - s*0.096, 0, 0, 0, half)
    for (let i = 0; i < 12; i++) {
      const a = i * Math.PI / 6
      const x = Math.sin(a), z = Math.cos(a)
      part(new T.CylinderGeometry(0.026,0.026,0.028,8), '#ba8645', x*0.433,y,z*0.433,a,0,half)
      if (i % 3 === 1) {
        k.box(x*0.442,y,z*0.442,0.095,0.209,0.042,'#ad773c',a)
        k.box(x*0.461,y,z*0.461,0.061,0.147,0.025,dark,a)
        k.box(x*0.468,y,z*0.468,0.04,0.116,0.019,'#f1b251',a)
      }
    }
  }
  for (let i = 0; i < 8; i++) {
    const a = i * Math.PI / 4
    const points = Array.from({ length: 6 }, (_, j) => {
      const spread = 0.082 + j * 0.039 + 0.031 * Math.sin(j * 2 + i)
      const twist = a + 0.24 * Math.sin(j * 1.36 + i)
      return [spread * Math.cos(twist), -0.164 - j * 0.092, spread * Math.sin(twist)]
    })
    taper(k, points, 0.023, 0.006, '#c6d665')
    const [x, , z] = points[5]
    drum(x, -0.596, z, 0.034, 0.016, dark, 0.024, 12)
  }
  part(new T.SphereGeometry(1, 32, 18).scale(0.272, 0.233, 0.257), '#7bcf46', 0, -0.044, 0)
  for (const [x, y, r] of [[-0.186, 0.065, 0.026], [0.18, -0.134, 0.016], [0.147, -0.178, 0.024]]) {
    const z = 0.257 * Math.sqrt(1 - (x / 0.272) ** 2 - ((y + 0.044) / 0.233) ** 2)
    oval(x, y, z, r, r, r, '#bddf50')
  }
  oval(0, 0.07, 0, 0.164, 0.183, 0.143, '#99dc55')
  const eye = mount(carriage, 'Specimen eye', -0.02, -0.021, 0.232)
  const e = kit(eye, true)
  for (const [w,h,d,z,color] of [[0.189,0.141,0.081,0,'#203d32'],[0.17,0.12,0.089,0.019,'+#ffe463']] as const)
    e.part(new T.SphereGeometry(1,32,16).scale(w,h,d),color,0,0,z)
  e.oval(0, 0, 0.102, 0.037, 0.114, 0.021, '#242131')
  e.oval(0.027, 0.053, 0.127, 0.017, 0.021, 0.012, '+#fffde1')
  e.finish()
  for (const s of [-1, 1]) {
    taper(k, [[0, 0.129, 0], [s * 0.085, 0.299, 0], [s * 0.233, 0.356, 0.064],
      [s * 0.343, 0.301, 0.1], [s * 0.315, 0.214, 0.1], [s * 0.269, 0.25, 0.1]], 0.023, 0.009, '#7cd65d')
    oval(s * 0.269, 0.25, 0.1, 0.01, 0.01, 0.01, '#7cd65d')
    drum(s * 0.361, 0, -0.118, 0.017, 1.29, armor)
    part(new T.SphereGeometry(1, 20, 12).scale(0.14, 0.063, 0.072), '#72cb56', s*0.196, 0.329, 0.041, 0, s*0.29)
    taper(k, [[s*0.058,0.268,0.048], [s*0.134,0.321,0.106], [s*0.218,0.345,0.116],
      [s*0.281,0.356,0.1], [s*0.33,0.339,0.084]], 0.007, 0.002, '#bce977')
  }
  part(new T.SphereGeometry(1, 16, 9).scale(0.082, 0.194, 0.053), '#cbf974', 0.025, 0.363, -0.05, 0, -0.24)
  k.finish()
  return { carriage, eye }
}

export function specimenLift(scene: T.Scene, loader: Pick<T.TextureLoader, 'load'> = new T.TextureLoader()) {
  const station = mount(scene, 'Botany specimen lift', specimen.x, 0, specimen.z)
  liftPaint(station)
  const k = kit(station)
  const { drum, box, part } = k
  const { carriage, eye } = bulb(station)
  const terminal = liftTerminal(station)
  const regulator = liftRegulator(station, loader)
  // The housing hides the capsule during dispatch. The outer glass, seals
  // and collision footprint remain stationary throughout its travel.
  drum(0, 0.101, 0, 0.592, 0.202, dark, 0.586, 40)
  drum(0, 0.332, 0, 0.567, 0.287, armor, 0.514, 40)
  drum(0, 0.506, 0, 0.541, 0.071, green, 0.541, 40)
  drum(0, 0.574, 0, 0.559, 0.092, dark, 0.559, 40)
  vessel(station, 0.49, 2.292, '#43ffc1', false).position.y = 0.595
  for (const y of [0.613, 2.844]) {
    drum(0, y, 0, 0.536, 0.061, '#c08948', 0.536, 56)
    part(new T.TorusGeometry(0.513, 0.016, 8, 56), '#efbd75', 0, y + (y < 1 ? 0.028 : -0.028), 0, 0, 0, half)
    drum(0, y + (y < 1 ? 0.03 : -0.03), 0, 0.492, 0.012, dark, 0.492, 48)
    part(new T.TorusGeometry(0.43, 0.012, 8, 48), green, 0, y + (y < 1 ? 0.039 : -0.039), 0, 0, 0, half)
    for (let i = 0; i < 12; i++) {
      const a = i*Math.PI/6, u = Math.sin(a), v = Math.cos(a)
      const h = y < 1 ? 0.563 : 2.915
      box(u*0.539, h, v*0.539, 0.083, 0.102, 0.068, armor, a)
      part(new T.CylinderGeometry(0.02,0.02,0.021,6), '#e9b46b', u*0.577,h,v*0.577,a,0,half)
    }
  }
  drum(0, 2.946, 0, 0.583, 0.221, dark, 0.582, 40)
  drum(0, 3.061, 0, 0.562, 0.042, green, 0.562, 40)
  drum(0, 3.543, 0, 0.526, 0.92, armor, 0.526, 40)
  for (const y of [3.23, 3.68, 3.894]) drum(0, y, 0, 0.547, 0.081, dark, 0.547, 40)
  for (const s of [-1, 1]) {
    drum(s * 0.528, 1.725, -0.084, 0.043, 2.284, steel)
    for (const y of [0.7, 0.833, 2.611, 2.753]) {
      drum(s*0.528, y, -0.084, 0.056, 0.101, dark)
      drum(s*0.528, y, -0.084, 0.059, 0.043, '#cc9548')
    }
    box(s * 0.324, 1.749, -0.432, 0.043, 2.248, 0.063, green)
  }
  k.finish()
  return (value: number, time: number, reduced: boolean) => {
    const travel = T.MathUtils.smoothstep(value, 0, 1)
    carriage.position.y = 1.593 + 2.476 * travel
    carriage.visible = carriage.position.y < 3.73
    const gaze = reduced ? 0 : Math.sin(time*1.77)
    eye.rotation.y = 0.149 * gaze
    terminal(travel, time, reduced)
    regulator(travel)
  }
}

export function landing(scene: T.Scene) {
  const room = new T.Group()
  room.name = 'Research landing'
  scene.add(room)
  const k = kit(room)
  const fans = landingInterior(room, k)
  serviceHatch(k, hatch, -17.5)
  junction(k)
  k.finish(true)
  const move = specimenLift(scene)
  return (value: number, time: number, reduced: boolean) => {
    move(value, time, reduced)
    fans(time, reduced)
  }
}
