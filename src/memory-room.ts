import * as T from 'three'
import { kit, type Kit } from './lab-kit'
import { archive, chairYaw, reader } from './underground-plan'
import { racks } from './memory-racks'
import { cart, recliner } from './memory-props'

const tau = Math.PI * 2

export function archiveFloor(c: CanvasRenderingContext2D) {
  c.save()
  c.translate(archive.x, archive.z)
  const pool = c.createRadialGradient(0, 0, 0, 0, 0, 4.52)
  for (const [stop, color] of [
    [0, '#9ecebc'], [0.42, '#679e99'], [0.68, '#37646d'], [0.86, '#204551'], [1, '#071923'],
  ] as const) pool.addColorStop(stop, color)
  c.beginPath()
  c.arc(0, 0, 4.52, 0, tau)
  c.fillStyle = pool
  c.fill()
  function arc(r: number, width: number, color: string, a = 0, b = tau) {
    c.beginPath()
    c.arc(0, 0, r, a, b)
    c.strokeStyle = color
    c.lineWidth = width
    c.stroke()
  }
  for (const r of [0.65, 2.26, 3.53, 3.93]) {
    arc(r, 0.024, '#173843')
    arc(r + 0.02, 0.012, '#88c9bc')
  }
  for (let i = 0; i < 12; i++) {
    c.rotate(tau / 12)
    c.fillStyle = '#1f464e'
    c.fillRect(2.26, -0.01, 1.99, 0.02)
    arc(3.736, 0.187, '#102f39', 0.049, 0.462)
    c.shadowColor = '#1effec'
    c.shadowBlur = 32
    arc(3.736, 0.101, '#46fff0', 0.067, 0.444)
    c.shadowBlur = 0
    for (const y of [-0.095, 0.095]) {
      c.beginPath()
      c.arc(2.4, y, 0.034, 0, tau)
      c.fill()
    }
    c.fillStyle = '#102f39'
    for (let j = 0; j < 5; j++) c.fillRect(3.1 + j * 0.06, 0.18, 0.032, 0.34)
  }
  function shadow(x: number, z: number, w: number, d: number, yaw: number) {
    c.save()
    c.translate(x, z)
    c.rotate(-yaw)
    c.scale(w, d)
    const fade = c.createRadialGradient(0, 0, 0, 0, 0, 1)
    fade.addColorStop(0, '#081929e0')
    fade.addColorStop(0.55, '#112b39a8')
    fade.addColorStop(1, '#0f283900')
    c.fillStyle = fade
    c.fillRect(-1, -1, 2, 2)
    c.restore()
  }
  shadow(0, 0, 0.8, 1.59, chairYaw)
  shadow(0, 0, 0.56, 0.56, 0)
  shadow(reader.x - archive.x, reader.z - archive.z, 1.08, 0.7, 0.22)
  c.restore()
}

function canopy({ drum, box, part }: Kit) {
  const dark = '+#082631'
  const steel = '#2c535f'
  const lamp = '+#caffc9'
  // Nested drums enclose a recessed turbine above the chair.
  drum(0, 3.975, 0, 4.47, 0.05, dark, 4.47, 80)
  drum(0, 3.895, 0, 3.94, 0.11, steel, 4.21, 80)
  drum(0, 3.831, 0, 3.77, 0.019, '+#22bdc2', 3.77, 80)
  drum(0, 3.81, 0, 3.72, 0.04, dark, 3.72, 80)
  drum(0, 3.76, 0, 2.84, 0.064, steel, 2.98, 80)
  drum(0, 3.718, 0, 2.71, 0.021, '+#3ab5b9', 2.71, 80)
  drum(0, 3.697, 0, 2.674, 0.025, '+#103541', 2.674, 80)
  for (let i = 0; i < 48; i++) {
    const a = i * tau / 48
    const major = i % 4 === 0
    box(1.87 * Math.sin(a), 3.65, 1.87 * Math.cos(a), major ? 0.15 : 0.038,
      major ? 0.17 : 0.073, 1.526, major ? dark : '#347681', a)
    if (major) {
      box(3.27 * Math.sin(a), 3.793, 3.27 * Math.cos(a), 0.104, 0.079, 0.66, steel, a)
      box(2.37 * Math.sin(a), 3.55, 2.37 * Math.cos(a), 0.047, 0.049, 0.28, '+#38edee', a)
    }
  }
  drum(0, 3.561, 0, 1.16, 0.263, steel, 1.36, 64)
  drum(0, 3.415, 0, 1.19, 0.052, '+#107477', 1.19, 64)
  drum(0, 3.335, 0, 1.057, 0.12, dark, 1.18, 64)
  drum(0, 3.27, 0, 0.938, 0.04, lamp, 0.938, 64)
  for (let i = 0; i < 8; i++) {
    const a = i * tau / 8
    box(0.624 * Math.sin(a), 3.233, 0.624 * Math.cos(a), 0.092, 0.057, 0.69, steel, a)
  }
  drum(0, 3.224, 0, 0.368, 0.084, steel, 0.42, 48)
  drum(0, 3.177, 0, 0.286, 0.024, lamp, 0.286, 48)

  // Deep, rounded inner jambs return the shelves to the open landing.
  for (const s of [-1, 1]) {
    box(s * 1.132, 2, 4.489, 0.272, 4, 0.922, dark)
    box(s * 1.111, 1.424, 4.013, 0.158, 2.848, 0.066, steel)
    box(s * 1.115, 1.43, 3.968, 0.043, 1.951, 0.04, '+#50fff6')
    box(s * 1.035, 1.415, 4.013, 0.075, 2.83, 0.074, '+#15424b')
    box(s * 1.009, 2.623, 3.969, 0.092, 0.412, 0.05, '+#70f9ed')
  }
  box(0, 3.41, 4.47, 2.1, 1.18, 0.81, dark)
  const arch = new T.TorusGeometry(1.009, 0.051, 8, 40, Math.PI).scale(1, 0.52, 1)
  part(arch, '+#70f9ed', 0, 2.829, 3.97)
}

export function memoryRoom(scene: T.Scene) {
  const room = new T.Group()
  room.name = 'Mind Blowers'
  room.position.set(archive.x, 0, archive.z)
  scene.add(room)
  const loader = new T.TextureLoader()
  const details = loader.load('/artwork/memory-reader.webp')
  const frames = loader.load('/artwork/mind-blowers.webp')
  details.colorSpace = frames.colorSpace = T.SRGBColorSpace
  details.anisotropy = frames.anisotropy = 4
  const k = kit(room)
  canopy(k)
  const illuminate = racks(room, k, details)
  k.finish()
  recliner(room)
  const project = cart(room, details, frames)
  let current = -1
  return (selected: number) => {
    if (selected === current) return
    current = selected
    project(selected)
    illuminate(selected)
  }
}
