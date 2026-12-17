import * as T from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { profileCard } from './summer-phone'
import { coffeeTable } from './house-plan'
import { addEyes, black, contactShadow, Part, rings, sweep, type Point, type Section } from './character'

const { sin, cos, PI } = Math
const skin = '#fed1b2', orange = '#ff972c', pink = '#ff61ce', white = '#fffdf8'
const shoe = '#272031'

function summerHead() {
  const head = new Part()
  head.name = 'Summer head'
  // Long rounded jaw, broad forehead, and swept hairline from the phone views.
  const profile: Section[] = [
    [0, -18.3, 4, 0.5], [0, -18, 3.8, 3.2, 3.4], [0, -17, 3, 6, 6.1],
    [0, -15, 1.5, 8.4, 8.7], [0, -13, 0.6, 9.6, 10], [0, -11, 0, 10.4, 11],
    [0, -5, 0, 11.9, 12.1],
    [0, 2, 0, 12.65, 12.65], [0, 8, 0, 12.85, 12.4], [0, 12, 0, 12.1, 11.4],
    [0, 15, 0, 9.3, 9.3], [0, 17.6, 0, 4], [0, 18, 0, 0.4],
  ]
  head.paint(rings(profile.length, 56, (i, a) => {
    const [, y, z, w, d = w] = profile[i]
    return [w * sin(a), y, z + d * cos(a)]
  }), skin)
  function hair(i: number, a: number): Point {
    const t = i / 24, front = Math.max(0, cos(a))
    const edge = 2.12 - 1.38 * front ** 0.56 - 0.19 * Math.min(0, cos(a))
    const theta = edge * (1 - 0.999 * t)
    return [14.8 * sin(a) * sin(theta), 3 + 17.4 * cos(theta), 16.8 * cos(a) * sin(theta) - 1.6]
  }
  head.paint(rings(25, 64, hair), orange)
  head.line(Array.from({ length: 33 }, (_, i) => hair(0, (i - 16) * PI / 32)), 0.14)
  // The ponytail falls over the top of the pillow toward the armrest.
  const ponytail = new Part()
  ponytail.position.set(4, 18, -12)
  ponytail.paint(sweep([
    [20, 0, -32, 0.1], [19, 0.6, -29, 2.8, 1.2], [17, 2, -26, 4.5, 2.8],
    [16, 3.3, -24.4, 5.3, 3.7], [15, 5, -23, 6, 4.6], [13.5, 7, -21.6, 6.9, 5.4],
    [12, 9, -20.5, 7.6, 6], [9, 12, -18.5, 8.3, 7.2],
    [7, 15, -16.5, 8.3, 8],
    [5, 17, -14, 7.7, 7.7], [4, 19.5, -12, 6, 6], [3, 21, -11, 3], [3, 21.5, -10, 0.2],
  ], 36).translate(-4, -18, 12), '#f28825')
  ponytail.finish()
  head.add(ponytail)
  const eyes = addEyes(head, 'Summer', skin)
  const brow = new Part()
  brow.name = 'Summer raised brow'
  for (const s of [-1, 1]) {
    head.oval([s * 12.2, -3.2, 1.8], [2.4, 3.2, 2.5], skin)
    const part = s > 0 ? brow : head
    part.line([[s * 3.2, 11.1, 11.4], [s * 6.5, 11.7, 10.1], [s * 9.2, 11.8, 8.1]])
  }
  brow.finish()
  head.add(brow)
  head.paint(sweep([[0, -4.7, 11.4, 2.2, 1], [0, -3.9, 13, 1.8, 2.3],
    [0, -2.1, 12.4, 1.4, 1.8], [0, 1.5, 12, 0.4]]), skin)
  head.line([[0, 1.2, 12.8], [0.9, -1.6, 14], [1.75, -3.75, 14.45],
    [1.5, -4.12, 14.6], [-0.3, -4.22, 15.24], [-2, -4, 12.9]])
  head.line([[-4.5, -10.6, 10.24], [-2, -10.1, 11.27], [1.7, -10, 11.35], [4.5, -10.3, 10.31]], 0.2)
  head.finish()
  return { head, eyes, brow, ponytail }
}

function summerBody() {
  const torso = new Part()
  torso.position.set(0, 9.5, 0)
  // Split a continuous torso surface at the curved edges of the tank top.
  // Both colors share the seam even where the shoulder straps turn over.
  const seam = (a: number) => 49 - 12 * Math.max(0, cos(a)) ** 6 - 16 * sin(a) ** 12
  function section(y: number, a: number): Point {
    const shoulder = Math.max(0, (y - 44) / 5)
    const w = 12.8 + 0.9 * sin((y - 32) / 8) - 4.7 * shoulder ** 2
    const d = 8.2 + 3.7 * Math.max(0, cos(a)) * Math.exp(-(((y - 33) / 6) ** 2)) - 2.2 * shoulder
    return [w * sin(a), y, d * cos(a)]
  }
  const hem = [[-1.6, 15.6, 10.1], [0, 15.6, 10.1], [7, 13.1, 9.2], [15, 11.1, 8.3], [23, 11.6, 8.7]]
  torso.paint(rings(hem.length + 13, 64, (i, a) => {
    if (i < hem.length) {
      const [y, w, d] = hem[i]
      return [w * sin(a), y, d * cos(a)]
    }
    return section(27 + (seam(a) - 27) * (i - hem.length) / 12, a)
  }, false), pink)
  torso.line(Array.from({ length: 65 }, (_, i) => {
    const a = i * PI / 32
    return [15.6 * sin(a), -1.6, 10.1 * cos(a)]
  }), 0.14)
  // Carry the shoulder surface up under the jaw without a separate neck seam.
  const neck = [
    [50, 7.1, 5.5, 0],
    [51.5, 5.6, 5, 0.1],
    [54, 4.9, 4.8, 0.4],
    [59, 4.8, 4.8, 1.4],
  ]
  torso.paint(rings(9 + neck.length, 64, (i, a) => {
    if (i <= 8) return section(seam(a) + (49 - seam(a)) * i / 8, a)
    const [y, w, d, z] = neck[i - 9]
    return [w * sin(a), y, z + d * cos(a)]
  }, false), skin)
  torso.line(Array.from({ length: 65 }, (_, i) => {
    const a = i * PI / 32
    return section(seam(a), a)
  }), 0.13)
  for (const s of [-1, 1]) {
    torso.line([[s * 8, 44.6, 5.3], [s * 8.6, 47, 4.4], [s * 8.7, 48, 0],
      [s * 8.5, 47, -4], [s * 7.8, 45, -6]], 1.43, pink)
  }
  torso.finish()
  return torso
}

function summerLegs(body: Part) {
  body.oval([0, 9, 2], [15.1, 9.6, 13], white)
  // One knee drawn up, the other leg stretched across the seat.
  body.paint(sweep([
    [7, 9, 4, 8.1, 8.6], [8, 9.7, 7, 8.2, 8.8], [8, 12, 10, 8.3, 8.8], [8, 15, 11, 8, 8.4], [10, 26, 15, 7.3, 7.5],
    [11, 39, 22, 6, 6.4], [11, 40.3, 23.2, 5.9, 6.2], [11, 41, 25, 5.8, 6], [11, 41, 27, 5.5, 5.9],
    [11, 40.5, 28.5, 5.5, 5.9], [11, 39.6, 30, 5.5, 5.8], [11, 32, 35, 5.3, 5.6], [10, 17, 43.5, 4.1, 4.5],
    [10, 16.3, 44, 4.2, 4.6],
  ], 32), white)
  body.paint(sweep([
    [-6.6, 9, 1, 8.6, 9.6], [-7.3, 8.3, 14, 8, 8.6], [-8, 7.5, 29, 6.9, 7],
    [-8, 7, 42, 5.9, 6.3], [-7.8, 6.9, 47, 5.6, 6], [-6, 5.8, 56, 5.1, 5.7],
    [-4, 4.9, 70, 4.2, 4.6], [-4, 4.9, 71, 4.3, 4.6],
  ]), white)
  body.paint(sweep([[10, 18, 43, 3], [10, 7, 48.8, 2.6], [10, 4, 51, 3.2]]), skin)
  body.paint(sweep([[-4.3, 4.8, 69, 3.2], [-2, 4.5, 82, 2.6], [-2, 4.6, 86, 3]]), skin)
  for (const raised of [true, false]) {
    const foot = new Part()
    if (raised) foot.position.set(10, 0, 50)
    else foot.position.set(-2, 4, 90)
    foot.rotation.set(raised ? 0 : -PI / 2, raised ? 0.12 : -0.22, raised ? 0 : -0.25, 'YXZ')
    foot.paint(sweep([[0, 4, -4.7, 0.4], [0, 4, -3.4, 3.2, 4], [0, 3.4, 0, 3.8, 3.5],
      [0, 2.7, 8, 4.2, 2.7], [0, 2.6, 12, 4.2, 2.6], [0, 2.5, 15.4, 3.2, 2.3],
      [0, 2.4, 17, 0.4]]), shoe)
    foot.oval([0, 4.45, 2.2], [3.15, 2.95, 6.7], skin)
    foot.finish()
    body.add(foot)
  }
}

function summerPhone(map: T.Texture) {
  const phone = new Part()
  phone.name = 'Summer phone'
  phone.position.set(10, 41, -24)
  phone.rotation.set(0.41, -0.42, -0.07, 'YXZ')
  phone.paint(new RoundedBoxGeometry(10.7, 20, 1.55, 5, 0.76), '#9349ec')
  phone.paint(new RoundedBoxGeometry(10.1, 19.35, 0.4, 4, 0.19).translate(0, 0, -0.66), black)
  phone.oval([3.3, 7.94, 0.81], [1.32, 1.32, 0.34], black)
  phone.oval([3.6, 8.3, 1.13], [0.35, 0.35, 0.04], '#99e1ff')
  phone.oval([1.3, 8, 0.82], [0.45, 0.45, 0.15], white)
  const screen = new T.Mesh(new T.PlaneGeometry(9.4, 18.1), new T.MeshBasicMaterial({ map }))
  screen.name = 'Summer display'
  screen.rotation.y = PI
  screen.position.z = -0.88
  phone.add(screen)
  for (const s of [-1, 1]) {
    phone.oval([s * 6.05, -5.3, 0.1], [2.41, 5.3, 2.72], skin)
    for (let i = 0; i < 4; i++) {
      const y = -6.4 + i * 1.78
      const x = [2.9, 1.4, 1.1, 1.7][i]
      phone.line([[s * 6.9, y - 0.8, 0.4], [s * 5.1, y, 1.84], [s * x, y + 0.38, 1.73]], 0.91, skin)
      phone.oval([s * x, y + 0.38, 1.73], [0.91, 0.91, 0.91], skin)
    }
  }
  phone.line([[6.7, -6, -1], [5.15, -3.8, -2.05], [4.57, -1.05, -1.8]], 1.14, skin)
  phone.oval([4.57, -1.05, -1.8], [1.15, 1.24, 1.12], skin)
  const thumb = new Part()
  thumb.name = 'Swiping thumb'
  thumb.position.set(-6, -6.1, -1.7)
  thumb.line([[-0.4, 0, 0], [1, 2.2, -1.1], [3.1, 4, -0.45]], 1.1, skin)
  thumb.oval([3.1, 4, -0.45], [1.18, 1.28, 1.15], skin)
  thumb.finish()
  phone.add(thumb)
  phone.finish()
  return { phone, thumb }
}

export function addSummer(scene: T.Scene, display: T.Texture = profileCard(), shadow: T.Texture = contactShadow()) {
  // Centimeters relative to the seat under her hips. +Z runs toward the armchair.
  const body = new Part()
  body.name = 'Summer'
  body.position.set(12.26, 0.542, -12.4)
  body.scale.setScalar(0.01)
  scene.add(body)
  summerLegs(body)
  const torso = summerBody()
  const { head, eyes, brow, ponytail } = summerHead()
  head.position.set(0, 43.5, -59.5)
  const { phone, thumb } = summerPhone(display)
  body.add(torso, head, phone)
  for (const s of [-1, 1]) {
    const elbow = s > 0 ? 21 : -14
    const wrist = new T.Vector3(s * 6.05, -9, 0).applyQuaternion(phone.quaternion).add(phone.position)
    body.paint(sweep([
      [s * 12, 26, -45.6, 1], [s * 12.6, 25.8, -44, 4.1],
      [s * 13.7, 24.7, -41, 5], [s * 16, 20, -35, 4.4],
      [elbow, 5.6, -22, 3.65], [elbow, 3.8, -19.9, 3.65],
      [elbow, 3.6, -18.6, 3.58], [elbow, 4.4, -17.6, 3.53], [elbow, 6.2, -17.3, 3.5],
      [elbow + (wrist.x - elbow) * 0.32, 14, -18.9, 3.2],
      [wrist.x, wrist.y, wrist.z, 2.31], [wrist.x, wrist.y + 2.3, wrist.z, 2.27],
    ]), skin)
  }
  body.finish()
  // Soft contact patches at the hips, elbows, shoes and head. The room's
  // cached directional shadow map cannot follow an animated character.
  const shade = new T.MeshBasicMaterial({ map: shadow, transparent: true, depthWrite: false })
  const patches: T.BufferGeometry[] = []
  const contact = (x: number, z: number, w: number, d: number, y = 0.25, tilt = 0) => {
    patches.push(new T.PlaneGeometry(w, d).rotateX(-PI / 2 + tilt).translate(x, y, z))
  }
  contact(0, -3, 54, 82)
  contact(19, -20, 20, 19)
  contact(-14, -20, 18, 19)
  contact(-7, 38, 22, 93)
  contact(11, 56, 16, 29)
  contact(-2, 88, 17, 22)
  contact(0, -63, 50, 45, 29.7, 0.53)
  body.add(new T.Mesh(mergeGeometries(patches), shade))

  const focus = new T.Vector3()
  const inverse = new T.Quaternion()
  const target = new T.Vector3(), rick = new T.Vector3()
  const turn = new T.Quaternion(), angles = new T.Euler()
  const tip = new T.Vector3(20, 0, -32)
  const strand = tip.clone().sub(ponytail.position).normalize()
  const { clamp, damp, smoothstep } = T.MathUtils
  const [tableX, , tableZ, width, , depth] = coffeeTable
  const headZ = body.position.z + head.position.z * body.scale.z
  let lastTime = 0, atTable = false, until = 0, look = 0
  function update(time: number, viewer?: T.Vector3Like, reduced = false) {
    const dt = Math.max(0, time - lastTime)
    lastTime = time
    // Measure from the edge of the coffee table. Stop tracking at the
    // pillow end even if Rick is still close to the corner of the table.
    if (viewer && viewer.y < 2.94 && viewer.z > headZ) {
      const dx = Math.max(0, Math.abs(viewer.x - tableX) - width / 2)
      const dz = Math.max(0, Math.abs(viewer.z - tableZ) - depth / 2)
      const distance = Math.hypot(dx, dz)
      if (!atTable && distance < 0.6) until = time + 2.6
      atTable = distance < (atTable ? 0.8 : 0.6)
    } else atTable = false
    const watching = atTable && time < until
    if (viewer && watching) {
      target.subVectors(viewer, body.position).divideScalar(body.scale.x).sub(head.position)
      rick.lerp(target, look < 0.01 ? 1 : 1 - Math.exp(-12 * dt))
    }
    look = damp(look, watching ? 1 : 0, watching ? 6 : 5, dt)
    const gaze = smoothstep(look, 0, 0.62)
    const idle = reduced ? 0 : time
    const breath = sin(idle * 2.2)
    const phase = idle % 3.9
    const swipe = (smoothstep(phase, 0.69, 0.96) - smoothstep(phase, 1.06, 1.51)) * (1 - gaze)
    const blink = 1 - smoothstep(Math.abs((idle % 4.57) - 2.53), 0.03, 0.14)
    torso.rotation.x = -1.185 + 0.008 * breath
    head.rotation.set(-0.405 + 0.018 * breath, 0.4 - 0.035 * swipe, -0.04, 'YXZ')
    if (look > 0.0001) {
      // Keep her chin forward even at the near corner of the table.
      const pitch = clamp(Math.atan2(rick.y, rick.z), 0.25, 1.05)
      const yaw = clamp(Math.atan2(rick.x, Math.hypot(rick.y, rick.z)), -1.1, 1.1)
      turn.setFromEuler(angles.set(-pitch, yaw, 0.08, 'XYZ'))
      // Keep the tip resting toward its original spot on the pillow as the tie moves.
      target.copy(tip).applyQuaternion(head.quaternion)
      head.quaternion.slerp(turn, look * (reduced ? 0.65 : 0.92))
      target.applyQuaternion(inverse.copy(head.quaternion).invert()).sub(ponytail.position)
      ponytail.quaternion.setFromUnitVectors(strand, target.normalize())
    } else ponytail.quaternion.identity()
    brow.position.y = 1.25 * gaze
    thumb.rotation.z = -0.84 * swipe
    phone.rotation.z = -0.07 - 0.036 * swipe
    phone.position.y = 41 + 0.24 * breath
    // Let her eyes lead the turn. Blend equal-length sight lines so a
    // distant target doesn't pull the pupils off the phone in one frame.
    focus.subVectors(phone.position, head.position)
    target.copy(rick).setLength(focus.length())
    focus.lerp(target, gaze).applyQuaternion(inverse.copy(head.quaternion).invert())
    for (const { eye, lid, pupil, closed } of eyes) {
      // Flattened eyes need less lateral travel to keep the dot inside the ink.
      pupil.position.subVectors(focus, eye.position)
      pupil.position.z = Math.max(0.9 * Math.hypot(pupil.position.x, pupil.position.y),
        pupil.position.z * eye.scale.x / eye.scale.z)
      pupil.position.normalize()
      eye.visible = blink < 0.72
      closed.visible = !eye.visible
      eye.scale.y = 4.65 * (1 - 0.9 * blink)
      lid.rotation.x = -0.08 - 0.29 * gaze + 1.7 * blink
      pupil.visible = blink < 0.24
    }
  }
  update(0)
  return update
}
