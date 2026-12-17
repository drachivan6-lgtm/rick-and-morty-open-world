import * as T from 'three'
import { addEyes, contactShadow, Part, rings, sweep, type Point, type Section } from './character'
import { rimRadius, sipAngle, wineBottle, wineGlass } from './beth-wine'
import type { KitchenPose } from './kitchen-walk'

const { sin, cos, PI } = Math
const skin = '#f9d5d1', blonde = '#ffd168', red = '#ee394d', jeans = '#304e99'

function hair(head: Part) {
  // A single bob with a concave opening for the face. The front edge sweeps
  // across the forehead, then turns under at the ends above the collar.
  const sections = [
    // height, outer width, back, temple, front, center of hairline
    [-26, 13, -10, 11, 0, -8],
    [-25, 16, -13, 9.5, 3.5, -7],
    [-22, 18.7, -16, 8.7, 6, -6.5],
    [-17, 19.5, -17.5, 9, 7.3, -6.5],
    [-12, 19, -18, 9.7, 7.4, -7.5],
    [-6, 16.8, -17.8, 11.4, 6.7, -9],
    [0, 16, -17.1, 11.9, 6.3, -9],
    [6, 15.9, -16.8, 11.6, 7.4, -7],
    [10, 15.2, -15.7, 10.1, 8.9, 2],
    [13, 14.2, -14.1, 8.1, 9.6, 11.84],
    [15, 13, -12.8, 7.6, 10.4, 12.5],
    [18, 10.7, -10.6, 5, 8.7, 10.4],
    [20, 7.9, -8.7, 4, 5.9, 7.7],
    [21.5, 4.3, -5.3, 2.2, 2.9, 4],
    [22, 0.1, -0.65, 0.05, -0.45, -0.4],
  ]
  const curves = sections.map(([y, w, back, temple, front, center]) => {
    const half = [
      [temple * 0.63, center * 0.82 + front * 0.18],
      [temple, y >= 13 ? front : front - w * 0.13],
      [temple + (w - temple) * 0.44, y >= 13 ? front * 0.82 : front],
      [w * 0.95, front * 0.54],
      [w, back * 0.25],
      [w * 0.85, back * 0.74],
      [w * 0.45, back * 0.95],
    ]
    const points = [[0, center], ...half, [0, back], ...half.reverse().map(([x, z]) => [-x, z])]
    return new T.CatmullRomCurve3(points.map(([x, z]) => {
      const curl = Math.exp(-(((x + 7) / 4) ** 2 + ((y - 14) / 4) ** 2)) * Math.max(0, z / 10)
      return new T.Vector3(x, y - 0.95 * curl, z + 1.4 * curl)
    }), true)
  })
  head.paint(rings(curves.length, 96, (i, a) => curves[i].getPoint(a / (2 * PI)).toArray()), blonde)
  // Trace the parting on the same curves used for the hair.
  head.line([curves[11].getPoint(0.79).toArray(), curves[11].getPoint(0.88).toArray(),
    curves[10].getPoint(0.93).toArray(), curves[9].getPoint(0.91).toArray(),
    curves[8].getPoint(0.845).toArray()], 0.17)
  head.line(Array.from({ length: 22 }, (_, i) => curves[9].getPoint((0.91 + i / 96) % 1).toArray()), 0.14)
}

function bethHead() {
  const head = new Part()
  head.name = 'Beth head'
  const face: Section[] = [
    [0, -19, 4, 0.4], [0, -18.6, 3.6, 3.3, 3.4], [0, -17.4, 3, 6.2, 6.1],
    [0, -15, 1.6, 8.5, 8.6], [0, -11, 0, 10.5, 11.4], [0, -5, 0, 11.8, 12.1],
    [0, 2, 0, 12.65, 12.65], [0, 8, 0, 12.85, 12.4], [0, 12, 0, 12.1, 11.4],
    [0, 15, 0, 9.3, 9.3], [0, 17.6, 0, 4], [0, 18, 0, 0.4],
  ]
  head.paint(rings(face.length, 56, (i, a) => {
    const [, y, z, w, d = w] = face[i]
    return [w * sin(a), y, z + d * cos(a)]
  }), skin)
  hair(head)
  const eyes = addEyes(head, 'Beth', skin, true)
  const brows = [-1, 1].map(s => {
    const brow = new Part()
    brow.position.set(s * 5.5, 11.2, 10.7)
    brow.line([[-s * 3.1, -0.5, 1.15], [-s * 0.4, 0.14, 0.2], [s * 2, -0.04, -1.02],
      [s * 3.5, -0.93, -2.35]], 0.18)
    brow.finish()
    head.add(brow)
    return brow
  })
  head.paint(sweep([[0, -5.3, 11.7, 2.1, 1], [0, -4.7, 13.5, 1.8, 2.4],
    [0, -3.2, 13.2, 1.5, 2.1], [0, 1.6, 12, 0.38]]), skin)
  head.line([[0, 1, 12.9], [0.9, -1.7, 14.5], [1.73, -4.4, 15.06],
    [1.4, -4.82, 15.3], [-0.28, -5, 15.7], [-2, -4.9, 12.75]])
  // Keep the center of the lips at the glass contact point while the
  // corners lift into an uneven smile.
  const lips = new Part()
  lips.oval([0, -10.1, 11.1], [4.34, 1.39, 1.27], '#ce4571')
  lips.oval([0, -11.42, 10.95], [3.58, 1.42, 1.11], '#ec6083')
  lips.line([[-4.25, -9.93, 11.3], [-2.4, -10.3, 12.18], [0, -10.6, 12.4],
    [2.4, -10.48, 12.21], [4.25, -10.14, 11.3]], 0.18)
  lips.finish()
  head.add(lips)
  const curves = new Map<T.BufferGeometry, T.BufferAttribute>()
  for (const child of lips.children) {
    if (!(child instanceof T.Mesh) || curves.has(child.geometry)) continue
    curves.set(child.geometry, child.geometry.getAttribute('position').clone())
  }
  let previous = 0
  function expression(smile: number, focus: number) {
    brows[0].position.y = 11.2 + 1.12 * smile - 0.3 * focus
    brows[0].rotation.z = 0.21 * smile - 0.12 * focus
    brows[1].rotation.z = 0.11 * smile + 0.12 * focus
    if (Math.abs(previous - smile) < 0.0001) return
    previous = smile
    for (const [geometry, base] of curves) {
      const points = geometry.getAttribute('position')
      for (let i = 0; i < base.count; i++) {
        const x = base.getX(i)
        points.setXY(i, x * (1 + 0.1 * smile), base.getY(i) + smile * (0.074 * x * x + 0.095 * x))
      }
      points.needsUpdate = true
    }
  }
  head.finish()
  return { head, eyes, expression }
}

function walkingLeg(actor: T.Group, shadow: T.Texture, side: number) {
  const thigh = new Part(), calf = new Part(), shoe = new Part()
  shoe.name = side > 0 ? 'Beth left shoe' : 'Beth right shoe'
  thigh.paint(sweep([[0, -4, 0, 5], [0, 0, 0, 8.1, 9.2], [0, 10, 0, 8, 8.5],
    [0, 28, 0, 6.7, 7], [0, 42, 0, 5.85, 6.05]]), jeans)
  calf.oval([0, 0, 0], [5.87, 5.9, 6.09], jeans)
  calf.paint(sweep([[0, 0, 0, 5.85, 6.05], [0, 11, 0, 5.5, 5.8],
    [0, 38, 0, 4.1, 4.4], [0, 42, 0, 4.2, 4.5]]), jeans)
  shoe.paint(sweep([[0, 5, -5, 0.1], [0, 5, -4, 3.2, 4.4], [0, 4.7, 0, 4, 4.7],
    [0, 3.4, 7, 4.7, 3.4], [0, 2.85, 12, 4.4, 2.85], [0, 2.6, 16, 3.4, 2.6],
    [0, 2.4, 18, 0.1]]), '#fffaf2')
  shoe.oval([0, 8.6, 0.1], [3.5, 5.5, 3.7], '#fffaf2')
  thigh.finish()
  calf.finish()
  shoe.finish()
  const shade = new T.MeshBasicMaterial({ map: shadow, transparent: true, depthWrite: false })
  const contact = new T.Mesh(new T.PlaneGeometry(19, 34).rotateX(-PI / 2).translate(0, 0, 6), shade)
  actor.add(thigh, calf, shoe, contact)

  const up = new T.Vector3(0, 1, 0), axis = new T.Vector3(), ankle = new T.Vector3(), bend = new T.Vector3()
  shoe.rotation.order = 'YXZ'
  function place(pose: KitchenPose, hips: T.Vector3) {
    const foot = side > 0 ? pose.left : pose.right
    const dx = (foot.x - pose.x) * 100, dz = (foot.z - pose.z) * 100
    const c = cos(pose.yaw), s = sin(pose.yaw)
    const raise = foot.lift * pose.pace
    shoe.position.set(dx * c - dz * s, 0, dz * c + dx * s)
    shoe.rotation.y = foot.yaw - pose.yaw
    contact.position.copy(shoe.position)
    contact.position.y = 0.45
    contact.rotation.y = shoe.rotation.y
    shade.opacity = 0.92 - 0.59 * raise
    const pitch = foot.pitch * pose.pace
    const pivot = pitch > 0 ? 16 : -4
    const roll = pivot * (1 - cos(pitch))
    shoe.position.x += roll * sin(shoe.rotation.y)
    shoe.position.z += roll * cos(shoe.rotation.y)
    shoe.position.y = 2.8 * raise + pivot * sin(pitch)
    shoe.rotation.x = pitch
    ankle.set(0, 8.5, 0).applyQuaternion(shoe.quaternion).add(shoe.position)
    // The leg must still reach a planted heel on the outside of a bend.
    const reach = 83.8 ** 2 - (ankle.x - hips.x - side * 8) ** 2 - (ankle.z - hips.z) ** 2
    return ankle.y + Math.sqrt(Math.max(0, reach)) - 8
  }

  function bendKnee(hips: T.Vector3) {
    // Bend two 42 cm segments forward toward the knee, keeping the ankle
    // inside the shoe and the hip attached to the swaying pelvis.
    const hip = thigh.position.copy(hips)
    hip.x += side * 8
    hip.y += 8
    axis.subVectors(ankle, hip)
    const length = axis.length()
    axis.normalize()
    // Let each knee follow the toes instead of twisting with the torso.
    const heading = shoe.rotation.y
    bend.set(sin(heading), 0, cos(heading))
    bend.addScaledVector(axis, -bend.dot(axis)).normalize()
    const knee = calf.position.lerpVectors(hip, ankle, 0.5)
      .addScaledVector(bend, Math.sqrt(Math.max(0, 42 ** 2 - (length / 2) ** 2)))
    thigh.quaternion.setFromUnitVectors(up, axis.subVectors(knee, hip).normalize())
    calf.quaternion.setFromUnitVectors(up, axis.subVectors(ankle, knee).normalize())
  }
  return { place, bendKnee }
}

function blouse(body: Part) {
  // The neckline and the two collar points follow the curved shirt front.
  const rows = [
    [10, 16.6, 12, 1], [16, 15.5, 11.6, 1], [23, 12.6, 9.6, 0],
    [31, 11.9, 9.3, 0], [36, 12.5, 10, 0], [39, 13.4, 12.7, 0.8],
    [42, 14.2, 13.5, 1.3], [46, 14.5, 12.6, 1.5], [50, 14.8, 10, 1.3],
    [54, 14.1, 8.6, 1.1], [56, 10.4, 7.3, 1.3], [58, 5.1, 5, 1.6],
  ]
  // Split each ring into the V opening and the rest of the blouse. They
  // share vertices along both edges, including around the back of the neck.
  const sides = 64, opening = 12
  const seam = (y: number, width: number) => y < 42 ? 0.5 : Math.asin(Math.min(4.5, (y - 42) * 0.34) / width)
  const torso = rings(rows.length, sides, (i, a) => {
    const [y, w, d, z] = rows[i]
    const j = Math.round(a * sides / (2 * PI)), half = seam(y, w)
    const angle = j <= opening ? -half + 2 * half * j / opening
      : half + (2 * PI - 2 * half) * (j - opening) / (sides - opening)
    return [w * sin(angle), y + (i ? 0 : 6 * Math.max(0, cos(angle)) ** 100), z + d * cos(angle)]
  }, false)
  const shirt: number[] = [], chest: number[] = []
  const index = torso.getIndex()!
  for (let i = 0; i < index.count; i += 6) {
    const start = index.getX(i)
    const region = start >= 6 * sides && start % sides < opening ? chest : shirt
    for (let k = 0; k < 6; k++) region.push(index.getX(i + k))
  }
  body.paint(torso.clone().setIndex(shirt), red)
  body.paint(torso.setIndex(chest), skin)
  body.paint(sweep([[0, 57.5, 1.6, 5.2, 5], [0, 59, 1.8, 4.8], [0, 71, 3.2, 4.6]]), skin)
  for (const s of [-1, 1]) {
    const edge: Point[] = rows.slice(6).map(([y, w, d, z]) => [s * w * sin(seam(y, w)), y, z + d * cos(seam(y, w))])
    body.line(edge, 0.16)
    const collar: Point[] = [edge[2], edge[3], edge[4], [s * 4.4, 59.4, 5.1],
      [s * 7.9, 56, 7.3], [s * 10, 54, 8.05], [s * 11.6, 50.2, 8.45], [s * 8, 50.6, 9.96]]
    const flap = new T.BufferGeometry().setFromPoints(collar.map(p => new T.Vector3(...p)))
    const triangles = [0, 7, 1, 1, 7, 5, 7, 6, 5, 1, 5, 4, 1, 4, 2, 2, 4, 3]
    flap.setIndex(s > 0 ? triangles : triangles.reverse())
    flap.computeVertexNormals()
    body.paint(flap, '#d93045')
    body.line([...collar.slice(2), collar[0]], 0.17)
  }
}

function armJoints(body: Part, side: number) {
  const upper = new Part(), forearm = new Part()
  upper.name = side < 0 ? 'Beth upper arm' : 'Beth free arm'
  forearm.name = side < 0 ? 'Beth forearm' : 'Beth free forearm'
  upper.position.set(13 * side, 51, 1)
  upper.paint(sweep([[0, -4.7, 0, 0.4], [0, -4, 0, 3.1], [0, -1.6, 0, 5.1],
    [0, 1.5, 0, 5.85], [0, 10.4, 0, 5.5], [0, 11, 0, 5.6]]), red)
  upper.paint(sweep([[0, 9, 0, 4.5], [0, 18, 0, 4.15], [0, 29, 0, 3.75]]), skin)
  forearm.oval([0, 0, 0], [3.78, 3.78, 3.78], skin)
  forearm.paint(sweep([[0, 0, 0, 3.75], [0, 7, 0, 3.52], [0, 23, 0, 2.37], [0, 25, 0, 2.4]]), skin)
  forearm.oval([0, 25, 0], [2.4, 2.4, 2.4], skin)
  upper.finish()
  forearm.finish()
  body.add(upper, forearm)

  // Solve the elbow on the circle where the two fixed-length arms meet.
  const up = new T.Vector3(0, 1, 0), axis = new T.Vector3(), bend = new T.Vector3()
  return (wrist: T.Vector3) => {
    axis.subVectors(wrist, upper.position)
    const length = axis.length()
    axis.normalize()
    const along = (length ** 2 + 29 ** 2 - 25 ** 2) / (2 * length)
    bend.set(side * 0.4, -1, side > 0 ? -0.78 : 0)
    bend.addScaledVector(axis, -bend.dot(axis)).normalize()
    const elbow = forearm.position.copy(upper.position).addScaledVector(axis, along)
      .addScaledVector(bend, Math.sqrt(29 ** 2 - along ** 2))
    upper.quaternion.setFromUnitVectors(up, axis.subVectors(elbow, upper.position).normalize())
    forearm.quaternion.setFromUnitVectors(up, axis.subVectors(wrist, elbow).normalize())
  }
}

function freeArm(body: Part) {
  const solve = armJoints(body, 1)
  const hand = new Part()
  hand.name = 'Beth free hand'
  hand.oval([-0.64, 0.73, 3.7], [2.13, 3.78, 4.72], skin)
  const fingers: Part[] = []
  for (let i = 0; i < 4; i++) {
    const finger = new Part()
    finger.position.set(-0.7, 3.69 - 1.88 * i, 6.36)
    const length = [5.67, 6.62, 6.12, 4.86][i]
    finger.line([[0, 0, 0], [0, 0, 2.37], [-0.62, 0, length - 1.17], [-1.52, 0, length]], 0.94, skin)
    finger.oval([-1.52, 0, length], [0.94, 0.94, 0.94], skin)
    finger.finish()
    fingers.push(finger)
    hand.add(finger)
  }
  hand.line([[-1.2, 2.7, 1.85], [-3.35, 3.9, 2.62], [-5.47, 3.58, 4.02]], 1.13, skin)
  hand.oval([-5.47, 3.58, 4.02], [1.13, 1.13, 1.13], skin)
  hand.finish()
  body.add(hand)
  const target = new T.Vector3(), rotation = new T.Quaternion()
  return (pose: KitchenPose, swing: number, bottle: Part, inverse: T.Quaternion) => {
    const { reach, grip, stride, lean } = pose
    hand.rotation.set(swing, 0, 0.025 + 0.035 * stride - 0.04 * lean)
    hand.position.set(6, -52.5, 5).applyQuaternion(hand.quaternion)
    hand.position.x += 13
    hand.position.y += 51
    hand.position.z += 1
    hand.rotation.x += 1.39
    if (reach) {
      target.set(4.2, -1, -5.7).applyQuaternion(bottle.quaternion).add(bottle.position)
        .sub(body.position).applyQuaternion(inverse)
      hand.position.lerp(target, reach)
      hand.position.y += 5.5 * sin(PI * reach)
      hand.quaternion.slerp(rotation.copy(inverse).multiply(bottle.quaternion), reach)
    }
    for (const finger of fingers) finger.rotation.y = -1.24 * grip
    solve(hand.position)
  }
}

export function addBeth(scene: T.Scene, shadow: T.Texture = contactShadow()) {
  // The route is in meters. The rig below the root is in centimeters.
  const actor = new T.Group()
  actor.name = 'Beth'
  actor.scale.setScalar(0.01)
  scene.add(actor)
  const legs = [-1, 1].map(side => walkingLeg(actor, shadow, side))
  const body = new Part()
  body.oval([0, 9, 0], [15.8, 9.5, 10.7], jeans)
  blouse(body)
  const poseFreeArm = freeArm(body)
  const moveBottle = wineBottle(scene)
  body.name = 'Beth torso'
  body.finish()
  const { head, eyes, expression } = bethHead()
  const { glass, fill } = wineGlass(skin)
  const poseArm = armJoints(body, -1)
  body.add(head, glass)
  actor.add(body)
  const shade = new T.Mesh(new T.PlaneGeometry(74, 61),
    new T.MeshBasicMaterial({ map: shadow, transparent: true, opacity: 0.53, depthWrite: false }))
  shade.rotation.x = -PI / 2
  shade.position.y = 0.36
  actor.add(shade)

  const { smoothstep } = T.MathUtils
  const lip = new T.Vector3(), rim = new T.Vector3(), wrist = new T.Vector3()
  const inverse = new T.Quaternion(), glassTilt = new T.Euler()
  return (pose: KitchenPose) => {
    const { x, z, yaw, stride, time, lift, tip, lean, hinge, glance, attention, toast, inspect, carry, reach } = pose
    const weight = stride * pose.weight, swing = stride * pose.swing
    const breath = sin(time * 2.1)
    actor.position.set(x, 0, z)
    actor.rotation.y = yaw
    // Transfer weight over the supporting shoe, then lower the pelvis just
    // enough for both legs to reach. Soften the height limit near extension.
    body.position.set(2.35 * weight + (2.9 + 0.7 * breath) * lean + 2.4 * reach - 3.5 * carry,
      82.4 + (1.9 - 3.26 * pose.dip) * stride - 4.89 * lean - 1.8 * hinge, -20.1 * lean)
    for (const leg of legs) {
      const limit = leg.place(pose, body.position)
      body.position.y -= Math.log1p(Math.exp(body.position.y - limit))
    }
    for (const leg of legs) leg.bendKnee(body.position)
    body.rotation.set(0.044 * stride + 0.27 * hinge + 0.16 * reach - 0.095 * carry - (0.166 + 0.009 * breath) * lean,
      -0.067 * swing, 0.045 * lean + 0.013 * weight, 'YXZ')
    inverse.copy(body.quaternion).invert()
    // Opposite arm and leg advance together, with the forearm lagging.
    const armSwing = -0.215 * swing + 0.048 * weight - 0.022 * breath - 0.105 * lean - 0.22 * hinge
    poseFreeArm(pose, armSwing, moveBottle(pose), inverse)
    expression(attention * 0.58 + 0.42 * toast, inspect)
    const blink = Math.max(smoothstep(tip, 0.14, 0.48),
      1 - smoothstep(Math.abs((time % 4.25) - 1.26), 0.035, 0.15))
    const idle = T.MathUtils.lerp(-0.08 + 0.1 * sin(time * 1.3) - 0.22 * lift - 0.37 * glance,
      0.3 - 0.43 * carry, inspect)
    const turn = T.MathUtils.lerp(idle + 0.65 * pose.look, 0.78 * pose.gaze, attention) + 0.045 * swing
    head.position.set(0, 82 + 0.27 * breath, 3.6 + 1.8 * lift - 3.3 * tip)
    const pitch = 0.04 * (1 - attention) + 0.06 * lift - 0.36 * tip + 0.135 * lean - 0.18 * hinge
    head.rotation.set(pitch + 0.41 * inspect + attention * pose.pitch + 0.102 * pose.nod - 0.035 * stride,
      turn, -0.035 * (1 - lift) - 0.07 * lean + 0.052 * toast, 'YXZ')
    for (const { eye, pupil, lid, closed } of eyes) {
      eye.visible = blink < 0.7
      closed.visible = !eye.visible
      eye.scale.y = 4.31 * (1 - 0.86 * blink)
      lid.rotation.x = -0.24 - 0.24 * attention + 1.79 * blink
      pupil.visible = blink < 0.2
      const focus = Math.min(1, attention * 1.6)
      const aim = T.MathUtils.lerp(-0.17 + 0.18 * lift - 0.22 * glance + 0.23 * pose.look + 0.23 * inspect - 0.36 * carry,
        0.26 * pose.gaze - body.rotation.y, focus)
      const down = T.MathUtils.lerp(-0.18 - 0.24 * lift + 0.19 * glance - 0.24 * inspect, 0.045 + 0.08 * pose.nod, focus)
      pupil.position.set(aim - eye.position.x * 0.014, down, 1).normalize()
    }

    const tilt = 0.38 * lift + (sipAngle - 0.38) * tip
    // Keep the glass upright independently of the torso and pivot at the lips.
    glassTilt.set(-tilt, T.MathUtils.lerp(-0.22, turn + body.rotation.y, lift), 0, 'YXZ')
    glass.quaternion.setFromEuler(glassTilt).premultiply(inverse)
    lip.set(0, -10.6, 12.46).applyQuaternion(head.quaternion).add(head.position)
    rim.set(0, 0, -rimRadius).applyQuaternion(glass.quaternion)
    // Keep the glass near her waist. A small toast has a shorter arc
    // than a sip and never tips the rim toward her face.
    glass.position.set(-20.5 + 2.4 * toast, 48 + 9 * lean + 0.4 * breath + (16 - 5 * lean) * toast,
      27 + 4 * lean - swing * 2 + 7 * toast).lerp(lip.sub(rim), lift)
    glass.position.z += 6 * sin(PI * lift)
    glass.position.y += 0.72 * (82.4 - body.position.y) * stride
    if (carry) {
      // Hold the rim below the spout in room space as her shoulders move.
      const target = wrist.set(-6, 125.5, 36).sub(body.position).applyQuaternion(inverse)
      glass.position.lerp(target, carry)
    }
    fill(tilt, pose.drained)
    wrist.set(-4.2, -17.5, -3).applyQuaternion(glass.quaternion).add(glass.position)
    poseArm(wrist)
  }
}
