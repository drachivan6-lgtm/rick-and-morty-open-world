import * as T from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { addEyes, black, contactShadow, Part, rings, sweep, type Point } from './character'
import { JerryRoutine } from './jerry-routine'

const { PI, sin, cos, sqrt } = Math
const { smoothstep, lerp } = T.MathUtils
const skin = '#ffcca8', hair = '#684845', green = '#567432', jeans = '#91badd'
const up = new T.Vector3(0, 1, 0)
const v = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z)

function jerryHead() {
  const head = new Part()
  head.name = 'Jerry head'
  // Broad cheek and a rounded, projecting chin. The sides taper above the ears.
  const face = [
    [-20, 0.6, 1, 3], [-19.6, 4, 4, 3], [-18.1, 7.6, 7.7, 2],
    [-15.5, 10.1, 10.2, 1.1], [-12, 11.6, 11.7, 0.6], [-8, 12.35, 12.4, 0.4],
    [-3, 12.65, 12.84, 0], [3, 12.7, 12.6, 0], [9, 12.7, 12.33, 0],
    [13, 12.15, 11.57, 0], [16, 10.2, 9.6, 0], [18, 7.6, 7.6, 0], [19, 1, 1, 0],
  ]
  head.paint(rings(face.length, 64, (i, a) => {
    const [y, w, d, z] = face[i]
    return [w * sin(a), y, z + d * cos(a)]
  }), skin)
  // Scalloped swept-back cap with a higher hairline over the forehead.
  function cap(i: number, a: number): Point {
    const front = Math.max(0, cos(a))
    const angle = (2.12 - 1.37 * front ** 0.42 - 0.18 * Math.min(0, cos(a))) * (1 - 0.999 * i / 30)
    const lift = sin(angle)
    const wave = 0.37 * cos(5 * a + 1.1) * lift + 0.28 * sin(angle * 10 + a) * lift
    return [(15.14 + wave) * sin(a) * lift, 4 + (19.35 + wave) * cos(angle) - 0.8 * sin(a) * lift,
      (17.51 + wave) * cos(a) * lift - 1.7]
  }
  head.paint(rings(31, 96, cap), hair)
  head.line(Array.from({ length: 65 }, (_, i) => cap(0, (i - 32) * PI / 64)), 0.15)
  const eyes = addEyes(head, 'Jerry', skin)
  const brows = []
  for (const s of [-1, 1]) {
    head.oval([12.7 * s, -4.4, 1.2], [2.78, 3.64, 2.74], skin)
    const brow = new Part()
    brow.position.set(s * 5.7, 11.45, 10.85)
    brow.line([[-3.4 * s, -0.02, 1.25], [-0.8 * s, 0.6, 0.39], [1.7 * s, 0.47, -1.08],
      [3.65 * s, -0.32, -2.63]], 0.21)
    brow.finish()
    brows.push(brow)
    head.add(brow)
    head.line([[s * 6.05, -9.45, 10.95], [s * 6.52, -10.53, 10.54],
      [s * 6.26, -11.71, 10.47]], 0.135)
  }
  head.paint(sweep([[0, -5.3, 12, 2.18, 1.1], [0, -4.8, 14.13, 1.98, 2.42],
    [0, -3.72, 13.95, 1.57, 2.45], [0, 1.78, 12.4, 0.5]]), skin)
  head.line([[0.22, 1.57, 12.82], [-1.12, -1.54, 15.04], [-1.8, -4.44, 15.16],
    [-1.32, -4.83, 15.97], [0.54, -5.01, 16.3], [2.14, -5.12, 12.86]], 0.18)
  const mouths = [0.65, 1.85, -0.94].map(bend => {
    const mouth = new Part()
    mouth.line(Array.from({ length: 13 }, (_, i) => {
      const t = (i - 6) / 6, x = 5.4 * t
      const y = -11.3 + bend * (t * t - 0.24) + 0.4 * t
      return [x, y, 12.56 + 0.13 * (y + 11.3) - 0.045 * x * x]
    }), 0.2)
    mouth.finish()
    head.add(mouth)
    return mouth
  })
  head.finish()
  return { head, eyes, brows, mouths }
}

function polo() {
  const shirt = new Part()
  shirt.name = 'Jerry polo'
  // The colored bands share the curved front and back of the polo.
  const rows = [
    [-2, 16.7, 12.7, 0.5], [0, 17.8, 13, 0.8], [7, 18.3, 13.6, 1.3],
    [15, 17.6, 13.4, 1.2], [26, 16.9, 11.5, 0.4], [31, 17.2, 11.65, 0],
    [36, 17.9, 11.94, 0], [43, 18.8, 11.75, 0], [48, 18.6, 11.38, 0],
    [52, 16.9, 10.3, 0], [55, 12.5, 8.6, 0], [57, 6, 6, 0],
  ]
  function ring(i: number, a: number): Point {
    const [y, w, d, z] = rows[i]
    return [w * sin(a), y - 1.15 * cos(a), z + d * cos(a)]
  }
  for (const [i, end, color] of [[0, 4, green], [4, 5, '#d7b481'], [5, 6, '#855333'], [6, 11, green]] as const) {
    shirt.paint(rings(end - i + 1, 48, (j, a) => ring(i + j, a), false), color)
    shirt.line(Array.from({ length: 49 }, (_, j) => ring(i, PI * j / 24)), 0.15)
  }
  shirt.paint(sweep([[0, 54, 0, 6.2], [0, 58, 0.6, 5.67], [0, 68, 2.7, 5.5]]), skin)
  for (const s of [-1, 1]) {
    const points = [[0, 43.1, 12.6], [s * 7.7, 55.8, 8.86], [s * 10.4, 52.3, 8.58],
      [s * 12.6, 45, 9.28], [s * 5, 46.1, 11.79], [0, 58, 7.3], [0, 52, 11.6]]
    const cloth = (idx: number[], color: string) => {
      const geo = new T.BufferGeometry().setFromPoints(points.map(([x, y, z]) => v(x, y, z)))
      geo.setIndex(s > 0 ? idx : idx.reverse())
      geo.computeVertexNormals()
      shirt.paint(geo, color)
    }
    cloth([0, 1, 6, 6, 1, 5], skin)
    cloth([0, 4, 1, 4, 3, 2, 4, 2, 1], '#45632c')
    shirt.line([...points.slice(0, 5), points[0]] as Point[], 0.17)
  }
  shirt.finish()
  return shirt
}

// All articulated pieces use centimeters and point along their own positive Y.
// Project the joint's preferred bend onto the circle between the two sockets.
function joint(root: T.Group, a: Part, b: Part, upper: number, lower: number) {
  a.finish()
  b.finish()
  root.add(a, b)
  const axis = v(), bend = v()
  return (start: T.Vector3, end: T.Vector3, x: number, y: number, z: number) => {
    a.position.copy(start)
    axis.subVectors(end, start)
    const length = axis.length()
    axis.normalize()
    bend.set(x, y, z)
    bend.addScaledVector(axis, -bend.dot(axis)).normalize()
    const scale = Math.max(1, length / (upper + lower))
    a.scale.y = b.scale.y = scale
    const along = (length * length + (upper * upper - lower * lower) * scale ** 2) / (2 * length)
    b.position.copy(start).addScaledVector(axis, along)
      .addScaledVector(bend, sqrt(Math.max(0, (upper * scale) ** 2 - along * along)))
    a.quaternion.setFromUnitVectors(up, axis.subVectors(b.position, start).normalize())
    b.quaternion.setFromUnitVectors(up, axis.subVectors(end, b.position).normalize())
  }
}

function leg(root: T.Group, side: number, shade: T.Material) {
  const thigh = new Part(), shin = new Part(), shoe = new Part()
  thigh.paint(sweep([[0, -4, 0, 6], [0, 0, 0, 8.9], [0, 19, 0, 8.25], [0, 46, 0, 6.5]]), jeans)
  shin.oval([0, 0, 0], [6.52, 6.52, 6.52], jeans)
  shin.paint(sweep([[0, 0, 0, 6.5], [0, 19, 0, 6.1], [0, 47, 0, 5.2], [0, 48, 0, 5.35]]), jeans)
  const solve = joint(root, thigh, shin, 46, 48)
  shoe.paint(sweep([[0, 0.55, 6, 4.9, 11.45], [0, 1.2, 6, 5.6, 12.6],
    [0, 3.5, 6, 5.5, 12.4], [0, 5, 4.5, 5.34, 10.7], [0, 8.5, 0, 5.15, 6.33],
    [0, 11.5, 0, 4.8, 4.8]]), '#392f34')
  shoe.finish()
  const shadow = new T.Mesh(new T.PlaneGeometry(25, 40).rotateX(-PI / 2).translate(0, 0.35, 6), shade)
  root.add(shoe, shadow)
  const hip = v(), ankle = v()
  return (p: JerryRoutine, hips: T.Vector3) => {
    const seat = p.seated, desk = p.working
    const cycle = T.MathUtils.euclideanModulo(p.distance / 0.94 + (side > 0 ? 0.5 : 0), 1)
    const swing = smoothstep(cycle, 0.5, 1)
    const lift = sin(PI * swing) * p.stride
    shoe.position.set(side * (9.5 + 13 * seat + 2 * desk), 6 * lift,
      (0.25 - cycle + swing) * 94 * p.stride - 11 * seat + 44 * desk)
    shoe.rotation.set(0.23 * lift * (1 - 2 * swing), side * (0.08 + 0.19 * seat), 0)
    // The rug is just above the plaster floor.
    const onRug = p.x > 18.64 && p.x < 21.56 && p.z > -13.18 && p.z < -10.58
    const floor = onRug ? 2.8 : 0
    shoe.position.y += floor
    shadow.position.set(shoe.position.x, floor, shoe.position.z)
    shadow.rotation.y = shoe.rotation.y
    ankle.set(0, 9, 0).applyQuaternion(shoe.quaternion).add(shoe.position)
    hip.copy(hips)
    hip.x += side * 8.45
    solve(hip, ankle, side * 0.16 * seat, 0, 1)
  }
}

function controller() {
  const remote = new Part()
  remote.name = 'Jerry remote'
  remote.paint(new RoundedBoxGeometry(6.7, 3.1, 19.4, 3, 1.33), '#35313f')
  remote.paint(new RoundedBoxGeometry(5.9, 0.36, 17.8, 3, 0.17).translate(0, 1.48, 0), '#514c59')
  for (const side of [-1, 1]) for (let i = 0; i < 6; i++)
    remote.oval([side * 1.35, 1.78, 6.94 - i * 2.66], [0.94, 0.48, 0.87],
      i ? '#d2ced0' : side > 0 ? '#ed4538' : '#80c6af')
  remote.finish()
  return remote
}

function arm(root: T.Group, side: number) {
  const upper = new Part(), fore = new Part()
  upper.paint(sweep([[0, -6.5, 0, 1], [0, -5.4, 0, 4.32], [0, -2, 0, 6.58],
    [0, 3, 0, 7.1], [0, 17.5, 0, 6.34], [0, 18.2, 0, 6.45]]), green)
  upper.paint(sweep([[0, 15, 0, 4.7], [0, 31, 0, 3.89]]), skin)
  fore.oval([0, 0, 0], [3.92, 3.92, 3.92], skin)
  fore.paint(sweep([[0, 0, 0, 3.91], [0, 6, 0, 3.8], [0, 27, 0, 2.67]]), skin)
  fore.oval([0, 27, 0], [2.69, 2.69, 2.69], skin)
  const solve = joint(root, upper, fore, 31, 27)
  const hand = new Part()
  hand.oval([0, 0, 4.2], [4.1, 2.38, 5.69], skin)
  for (let i = 0; i < 4; i++) {
    const x = (1.5 - i) * 1.89, z = [12.4, 14.3, 13.9, 12.51][i]
    hand.line([[x, 0, 6.2], [x, -0.49, 10], [x, -1.78, z]], 0.94, skin)
    hand.oval([x, -1.78, z], [0.95, 0.95, 0.95], skin)
  }
  hand.line([[-side * 2.6, 0, 3.3], [-side * 4.48, 0.45, 6.43], [-side * 4.78, 0.08, 8.73]], 1.26, skin)
  hand.finish()
  root.add(hand)
  const shoulder = v()
  function pose(shirt: Part, seat: number) {
    shoulder.set(side * 16.55, 47, 0).applyQuaternion(shirt.quaternion).add(shirt.position)
    solve(shoulder, hand.position, side * (0.32 + seat * 0.5), -1, -0.53)
  }
  return { hand, pose }
}

export function addJerry(scene: T.Scene, shadow: T.Texture = contactShadow()) {
  const root = new T.Group()
  root.name = 'Jerry'
  root.scale.setScalar(0.01)
  scene.add(root)
  const hips = new Part()
  hips.oval([0, 0, 0], [17.36, 9.55, 12.32], jeans)
  hips.finish()
  const shirt = polo()
  const { head, eyes, brows, mouths } = jerryHead()
  shirt.add(head)
  root.add(hips, shirt)
  const shade = new T.MeshBasicMaterial({ map: shadow, transparent: true, depthWrite: false })
  const contact = new T.Mesh(new T.PlaneGeometry(64, 59).rotateX(-PI / 2), shade)
  root.add(contact)
  const legs = [-1, 1].map(s => leg(root, s, shade))
  const arms = [-1, 1].map(s => arm(root, s))
  const remote = controller()
  const grip = new Part()
  grip.oval([1.98, -3.4, -3.87], [4.67, 2.48, 5.29], skin)
  for (let i = 0; i < 4; i++) {
    const z = i * 1.99 - 5.39
    grip.line([[2.5, -3.8, z], [-1.6, -3.16, z], [-3.69, -1.88, z], [-3.97, -0.02, z]], 0.99, skin)
    grip.oval([-3.97, -0.02, z], [1, 1, 1], skin)
  }
  grip.finish()
  const thumb = new Part()
  thumb.position.set(4.37, -2.54, -3.82)
  thumb.line([[0, 0, 0], [0.88, 3.78, 1.2], [-0.46, 5.46, 3.04], [-2.27, 5.53, 5.91]], 1.29, skin)
  thumb.oval([-2.27, 5.53, 5.91], [1.32, 1.31, 1.49], skin)
  thumb.finish()
  grip.add(thumb)
  remote.add(grip)
  scene.add(remote)
  remote.scale.setScalar(0.01)
  const can = new Part()
  can.name = 'Jerry soda'
  can.paint(new T.CylinderGeometry(3.47, 3.47, 12, 24), '#e65236')
  for (const y of [-6, 6]) can.paint(new T.CylinderGeometry(3.42, 3.42, 0.55, 24).translate(0, y, 0), '#dfdee3')
  can.paint(new T.CylinderGeometry(3.52, 3.52, 3.5, 24), '#ffdf86')
  can.finish()
  scene.add(can)
  can.scale.setScalar(0.01)

  const officeChair = scene.getObjectByName('office chair')
  const target = v(), wrist = v(), rim = v(), lateral = v(1, 0, 0)
  function worldPoint(out: T.Vector3, local: T.Vector3) {
    out.copy(local).multiplyScalar(0.01).applyQuaternion(root.quaternion).add(root.position)
  }
  function update(p: JerryRoutine, reduced = false) {
    const { x, yaw, elapsed, activity, lean, stride, press, celebrate } = p
    const seat = p.seated, desk = p.working
    const time = reduced ? 0 : p.time
    const breath = sin(time * 2.13)
    const phase = p.distance * 2 * PI / 0.94
    const swing = stride * cos(phase)
    const fear = smoothstep(p.flinch, 0, 0.6) * (1 - smoothstep(p.flinch, 2, 2.3))
    const bend = activity === 'grass' ? smoothstep(elapsed, 1, 2.45) - smoothstep(elapsed, 4, 5.3) : 0
    const sip = activity === 'drink' ? smoothstep(elapsed, 1.5, 2.85) - smoothstep(elapsed, 3.45, 4.65) : 0
    const reach = activity === 'drink' ? smoothstep(Math.min(elapsed, 6 - elapsed), 0.1, 1.45) : 0
    const type = activity === 'typing' ? smoothstep(elapsed, 1.15, 2) - smoothstep(elapsed, 7.1, 7.95) : 0
    const sit = seat + desk
    const swivel = p.swivel
    if (officeChair) officeChair.rotation.y = PI / 2 * (1 - swivel)
    root.position.set(x, 0, p.bodyZ)
    root.rotation.y = yaw - PI / 2 * swivel
    hips.position.set(1.38 * stride * sin(phase), 101.5 - 3.6 * swing ** 2 - 34.1 * sit - 7 * bend,
      -70 * seat + 2.5 * desk)
    shirt.position.copy(hips.position)
    shirt.rotation.set(-0.2 * seat + 0.44 * type + 0.6 * sin(PI * sit) + 0.68 * bend +
      0.52 * reach - 0.58 * sip + 0.055 * (1 - sit) - 0.09 * fear + 0.1 * Math.abs(lean),
      0.085 * swing + 0.14 * p.look, -0.42 * lean + 0.02 * stride * sin(phase), 'YXZ')
    for (const place of legs) place(p, hips.position)
    contact.position.set(0, sit > 0.8 ? 59.4 : 0.43, hips.position.z)
    head.position.set(0, 76.2 + 0.25 * breath - 1.6 * fear, 4.2 + 3 * seat)
    head.rotation.set(-shirt.rotation.x + 0.05 + 0.015 * breath + 0.49 * bend + 0.26 * reach -
      0.53 * sip + 0.21 * type - 0.15 * celebrate - 0.12 * fear - 0.14 * Math.abs(p.look),
      p.look * 0.8 - 0.12 * lean + 0.05 * stride, 0.18 * lean - 0.05 * p.look, 'YXZ')
    if (activity === 'drink') {
      // Look back toward the kitchen aisle after setting the drink down.
      head.rotation.y += 1.16 * (smoothstep(elapsed, 4.8, 5.2) - smoothstep(elapsed, 5.68, 6))
    }
    const blink = 1 - smoothstep(Math.abs((time % 4.71) - 3.19), 0.024, 0.14)
    const worried = p.flinch > 0 || activity === 'hide' || activity === 'retreat' || Math.abs(lean) > 0.32 || press > 0.1
    const smile = p.glance > 0 || celebrate > 0.25 || (activity === 'typing' && elapsed > 7.9)
    mouths.forEach((m, i) => { m.visible = i === (worried ? 2 : smile ? 1 : 0) })
    for (const [i, { eye, lid, closed, pupil }] of eyes.entries()) {
      brows[i].rotation.z = (i ? -1 : 1) * (0.32 * fear + 0.18 * Math.abs(lean))
      brows[i].position.y = 11.45 + fear + 0.8 * celebrate
      eye.visible = blink < 0.72
      closed.visible = !eye.visible
      eye.scale.y = 4.65 * (1 - 0.89 * blink)
      lid.rotation.x = -1.38 + 2.96 * blink + 1.03 * Math.abs(lean)
      pupil.visible = blink < 0.24
      pupil.position.set(0.38 * p.look - eye.position.x * 0.013 + 0.06 * sin(time),
        -0.06 - 0.37 * bend - 0.19 * type - 0.46 * reach + 0.39 * sip, 1).normalize()
    }

    // Park the one remote on the near armrest when he gets up.
    const holding = smoothstep(seat, 0.78, 1)
    target.set(45, 86.41, -36).lerp(wrist.set(32 - 24 * fear - 7 * press + 13 * lean, 96 + 18 * fear + 11 * press,
      -36 - 14 * fear + 7 * press), holding)
    remote.rotation.set(-0.14 * holding - 0.91 * fear, yaw - 0.22 * holding - 0.89 * fear, 0, 'YXZ')
    if (seat > 0) worldPoint(remote.position, target)
    else {
      remote.position.set(21.73, 0.8641, -11.63)
      remote.rotation.set(0, -PI / 2, 0)
    }
    grip.visible = holding > 0
    thumb.rotation.x = 0.14 * press
    const carry = activity === 'drink'
    if (carry) {
      // The can pivots about the near edge of the rim as he takes a sip.
      rim.set(0, -11.35, 12.64).applyQuaternion(head.quaternion).add(head.position)
        .applyQuaternion(shirt.quaternion).add(shirt.position)
      const tilt = -1.28 * sip
      rim.sub(wrist.set(0, 6.27, -3.4).applyAxisAngle(lateral, tilt))
      target.set(-17, 85.65, 48).lerp(rim, sip)
      target.z += 14 * sin(PI * sip)
      worldPoint(can.position, target)
      can.rotation.set(tilt, yaw, 0, 'YXZ')
    } else {
      can.position.set(5.63, 0.8565, -13.94)
      can.rotation.set(0, PI, 0)
    }
    for (const [i, arm] of arms.entries()) {
      const side = i ? 1 : -1
      const { hand } = arm
      const pump = i ? 0 : celebrate
      hand.visible = !i || !grip.visible
      hand.position.set(side * (22 - 3 * bend), 94 + 9 * bend, 7 + side * 16 * swing + 27 * bend)
      hand.rotation.set(1.45 - 0.3 * side * swing, 0, 0, 'YXZ')
      if (activity === 'grass') {
        const inspect = smoothstep(Math.min(elapsed, 6 - elapsed), 0, 0.65)
        hand.position.lerp(wrist.set(side * (19 + 3 * bend), 115 - 22 * bend, 6 + 12 * bend), inspect)
        hand.rotation.z = side * 0.55 * inspect
      }
      if (seat) {
        hand.position.lerp(wrist.set(side * 39 + 15 * lean, 88.4 + 51 * pump, -41 - 8 * pump), seat)
        hand.rotation.x = lerp(hand.rotation.x, 0.14 - 1.59 * pump, seat)
        if (i && holding) {
          wrist.set(2.4, -3.2, -8.3).applyQuaternion(remote.quaternion)
            .applyAxisAngle(up, -yaw).add(target)
          hand.position.copy(wrist)
        }
      }
      if (desk) {
        const tap = type * (1 + sin(15 * time + i * PI))
        hand.position.lerp(wrist.set(side * 22, 86.3, 21), desk)
        hand.position.lerp(wrist.set(side * 12 + 15, 90 + tap, 55), type)
        hand.rotation.x = lerp(hand.rotation.x, 0, desk)
      }
      if (!i && carry) {
        wrist.set(-5.3, -0.5, -5.9).applyAxisAngle(lateral, -1.28 * sip).add(target)
        hand.position.lerp(wrist, reach)
        hand.rotation.set(lerp(1.45, -1.28 * sip, reach), 0, -1.53 * reach, 'XYZ')
      }
      arm.pose(shirt, seat)
    }
  }
  update(new JerryRoutine())
  return { update, remote }
}
