import { MathUtils } from 'three'

const { PI, cos, sin, hypot } = Math
const { smoothstep, damp } = MathUtils

// Approach the bottle on the stove-side worktop, then turn away from the
// counter and cross to the other side of the aisle on the return trip.
export const bottleStop = { x: 6.325, z: -6.08 }
const speed = 0.94, ramp = 0.74, pause = 7.6
const center = 5.72, radius = 0.39, back = -9.576
const home = 13.38, homeZ = -7.93
const stop = radius * (PI - 1.18)
const arrival = home + (homeZ - back + stop) / speed + ramp / 2
const approachDelay = 0.98
export const walkDuration = arrival + approachDelay + pause + ramp / 2 + radius * 1.18 / speed

// Time, position, velocity, heading, turn rate. The bottle rests between
// the last arriving step and the first departing step.
const marks = [
  [0, 6.11, back, 0, speed, 0, 0],
  [2.48, 6.11, back + speed * 2.48, 0, speed, 0, 0],
  [3.4, 6.13, -6.45, 0.16, 0.74, 0.27, 1.15],
  [3.9, 6.27, -6.15, 0.27, 0.4, 1.12, 1.94],
  [4.36, bottleStop.x, bottleStop.z, 0, 0, PI / 2, 0],
  [9.73, bottleStop.x, bottleStop.z, 0, 0, PI / 2, 0],
  [10.26, 6.26, -6.13, -0.24, -0.22, 2.41, 2.24],
  [10.78, 6.09, -6.34, -0.46, -0.58, 3.51, 1.35],
  [11.43, 5.73, -6.73, -0.53, -0.55, 3.86, 0],
  [12.4, 5.37, -7.11, -0.18, -0.68, 3.38, -0.69],
  [home, center - radius, homeZ, 0, -speed, PI, 0],
]

function pathSample(t: number) {
  if (t < home) {
    const i = marks.findIndex(mark => mark[0] > t)
    const a = marks[i - 1], b = marks[i], dt = b[0] - a[0], u = (t - a[0]) / dt
    function sample(index: number, derivative: number) {
      const start = a[index], end = b[index]
      const offset = (end - start) * smoothstep(u, 0, 1)
      const tangent = (1 - u) * a[derivative] - u * b[derivative]
      return start + offset + u * (1 - u) * dt * tangent
    }
    const stride = 1 - smoothstep(t, 3.25, 4.36) + smoothstep(t, 9.73, 11.35)
    return { x: sample(1, 3), z: sample(2, 4), yaw: sample(5, 6), stride, rest: t - arrival - approachDelay }
  }
  // Integrate braking and acceleration so the walk meets the bar at rest.
  t -= approachDelay * smoothstep(t, home + 0.8, home + 4.25)
  const rest = t - arrival
  const elapsed = Math.min(0, rest) + Math.max(0, rest - pause)
  const stride = Math.min(1, Math.abs(elapsed) / ramp)
  const distance = stop + speed * (elapsed - Math.sign(elapsed) * ramp * stride * (1 - stride / 2))
  const bend = Math.max(0, distance) / radius
  const pivot = smoothstep(rest, -0.61, 0.24) - smoothstep(rest, 7.46, 8.44)
  return {
    x: center - radius * cos(bend),
    z: back - radius * sin(bend) - Math.min(0, distance),
    yaw: (PI - bend) * (1 - pivot), stride, rest,
  }
}

const angle = (r: number) => Math.atan2(sin(r), cos(r))
function route(t: number) {
  // Round the changes in heading where the straights meet either bend.
  const path = pathSample(t)
  const before = pathSample(MathUtils.euclideanModulo(t - 0.19, walkDuration))
  const after = pathSample((t + 0.19) % walkDuration)
  path.yaw += 0.3 * (angle(before.yaw - path.yaw) + angle(after.yaw - path.yaw))
  return path
}

// Mid-stance times alternate left/right. Store the footprints in the room so
// braking, turning and shifting weight never drag a planted shoe along.
const beats = [
  0, 0.49, 0.99, 1.48, 1.98, 2.48, 2.97, 3.4, 3.81, 4.23, 4.65, 9.38, 9.82,
  10.22, 10.62, 11.04, 11.48, 11.95, 12.4, 12.89,
  home, home + 0.49, home + 0.98, home + 1.48, home + 1.95, home + 2.38,
  home + 2.79, home + 3.2, home + 3.61, home + 4.02, home + 4.43,
  home + 7.8, home + 11.35, walkDuration - 0.44,
]
const prints = beats.map((t, i) => {
  const { x, z, yaw } = route(t)
  const side = i % 2 ? -1 : 1
  if (t === 3.81) return { x: 6.32, z: -6.25, yaw: 1.18 }
  if (t >= 4.23 && t <= 9.82) return side > 0
    ? { x: 6.36, z: -6.19, yaw: 1.7 }
    : { x: 6.28, z: -5.97, yaw: 1.41 }
  if (t === 10.22) return { x: 6.29, z: -6.01, yaw: 2.42 }
  // The left heel steps back under her hips. The other foot stays forward.
  if (t >= home + 4.02 && t <= home + 11.35) return side > 0
    ? { x: 5.97, z: -10.09, yaw: 0.18 }
    : { x: 5.77, z: -9.89, yaw: -0.19 }
  if (t === home + 3.61) return { x: 5.92, z: -10.02, yaw: 0.63 }
  if (t > home + 11.35) return { x: 5.86, z: -9.81, yaw: 0.22 }
  const width = t >= 10.62 && t <= 12.4 ? 0.11 : 0.08
  return { x: x + side * width * cos(yaw), z: z - side * width * sin(yaw), yaw: yaw + side * 0.06 }
})

function foot(t: number, side: number) {
  // Swing only during the opposite leg's support interval. The short gap
  // between swings is double support, with both soles on the floor.
  const first = side > 0 ? 1 : 0
  for (let i = first; i <= beats.length + first; i += 2) {
    const j = i % beats.length
    const dt = t - beats[j] - (i >= beats.length ? walkDuration : 0)
    const span = beats[j] < 3.4 || (beats[j] > 11.2 && beats[j] < home + 1.8) ? 0.225 : 0.18
    if (dt > span) continue
    const a = prints[(j + beats.length - 1) % beats.length], b = prints[(j + 1) % beats.length]
    const phase = (dt + span) / (2 * span)
    const u = smoothstep(phase, 0, 1)
    const length = hypot(b.x - a.x, b.z - a.z)
    // Roll onto the ball of the foot before it leaves its footprint.
    // The heel comes through first as the leg extends for landing.
    const turn = angle(b.yaw - a.yaw)
    const size = Math.min(1, length / 0.85 + 0.25 * Math.abs(turn))
    const lift = sin(PI * Math.max(0, phase)) ** 2 * size
    const push = smoothstep(phase, -0.26, 0.17) - smoothstep(phase, 0.17, 0.59)
    const land = smoothstep(phase, 0.52, 0.8) - smoothstep(phase, 0.8, 1)
    const yaw = a.yaw + turn * u
    // Follow the arc between footprints instead of cutting through the
    // standing leg on the outside of a turn.
    const bow = -0.5 * length * Math.tan(turn / 4)
    const spread = side * lift * 0.022 + bow * sin(PI * u)
    return {
      x: a.x + (b.x - a.x) * u + spread * cos(yaw),
      z: a.z + (b.z - a.z) * u - spread * sin(yaw),
      yaw, lift, pitch: size * (0.41 * push - 0.15 * land),
    }
  }
  throw new Error('Missing footprint for kitchen walk')
}

export function kitchenPose(time: number) {
  const t = time % walkDuration
  const { x, z, yaw, rest, stride } = route(t)
  const hold = (start: number, ready: number, release: number, end: number) =>
    smoothstep(rest, start, ready) - smoothstep(rest, release, end)
  const stance = hold(-0.19, 0.59, 7.05, 7.69)
  const lean = hold(0.35, 1.32, 6.48, 7.48)
  // Hinge forward to balance the hips sliding back. On the way out the
  // chest leads, carrying the weight back over the feet before the first step.
  const hinge = hold(0.08, 0.71, 0.71, 1.32) + hold(6.48, 6.94, 6.94, 7.54)
  const lift = hold(2.03, 3.32, 4.77, 5.94)
  const tip = hold(3.32, 3.92, 4.21, 4.77)
  const glance = hold(0.9, 1.72, 2.26, 3.15) + hold(5.2, 6.17, 7.02, 7.59)
  const look = angle(route((t + 0.25) % walkDuration).yaw - yaw)
  // The center of mass moves smoothly through double support. Deriving it
  // from shoe height would jerk the torso sideways at each toe-off.
  let i = beats.length - 1
  while (i > 0 && t < beats[i]) i--
  const phase = PI * (i + (t - beats[i]) / ((beats[i + 1] ?? walkDuration) - beats[i]))
  const weight = cos(phase)
  const swing = sin(phase - 0.22)
  // Close the fingers before lifting, and put the bottle down before letting go.
  const reach = smoothstep(t, 4.56, 5.31) - smoothstep(t, 8.7, 9.61)
  const grip = smoothstep(t, 5.12, 5.46) - smoothstep(t, 8.53, 8.92)
  const carry = smoothstep(t, 5.48, 6.42) - smoothstep(t, 7.58, 8.52)
  const pour = smoothstep(t, 5.86, 6.66) - smoothstep(t, 7.34, 8.14)
  const inspect = smoothstep(t, 3.8, 4.8) - smoothstep(t, 8.95, 9.72)
  const drained = 1 - smoothstep(t, 6.45, 7.52) + smoothstep(rest, 4.21, 4.77)
  // Reserve enough time for a greeting between the pour, turn and sip.
  const canGreet = t < 1.4 || (t > 9.73 && rest < -2.35) || (lean === 1 && lift === 0) || rest >= 7.55
  return {
    x, z, yaw, pace: 1, stride: smoothstep(stride, 0, 1), weight, swing, dip: sin(phase + 0.28) ** 2,
    reach, grip, carry, pour, inspect, drained, left: foot(t, 1), right: foot(t, -1),
    lean, hinge, stance, lift, tip, glance, look, time, canGreet,
    attention: 0, gaze: 0, pitch: 0, toast: 0, nod: 0,
  }
}

export type KitchenPose = ReturnType<typeof kitchenPose>

export class KitchenWalk {
  private clock = 0
  private pace = 1
  private time = 0
  private greeting = Infinity
  private noticed = false
  private attention = 0
  private gaze = 0
  private pitch = 0
  private lap = 0
  pose = kitchenPose(0)

  step(dt: number, player?: { x: number; y: number; z: number }) {
    const { x, z, yaw } = this.pose
    const dx = (player?.x ?? x) - x, dz = (player?.z ?? z) - z
    const distance = hypot(dx, dz)
    const bearing = angle(Math.atan2(dx, dz) - yaw)
    const inKitchen = player && player.y < 2.3 && player.x > 3.52 && player.x < 7.4 &&
      player.z > -10.28 && player.z < -1.8
    const blocked = player && player.y < 2.7 && distance < 0.91 && Math.abs(bearing) < PI / 2
    const visible = inKitchen && distance < 3.7 && Math.abs(bearing) < 1.48

    // Acknowledge Rick once on approach, without staring at him for the
    // whole visit or interrupting a sip that has already started.
    this.greeting += dt
    if (!inKitchen || distance > 4.2) this.noticed = false
    if (visible && !this.noticed && this.greeting > 6 && this.pose.canGreet) {
      this.noticed = true
      this.greeting = 0
    }
    const watching = visible && this.greeting < 2.55
    this.attention = damp(this.attention, watching ? 1 : 0, watching ? 9 : 4, dt)
    if (watching) {
      this.gaze = damp(this.gaze, bearing, 7, dt)
      this.pitch = damp(this.pitch, Math.atan2(0.94 - player.y, distance), 6, dt)
    }

    this.pace = damp(this.pace, blocked ? 0 : 1, 13, dt)
    // Take more time over some rests. Keep the independent breathing and
    // gaze clocks running while she waits for the aisle to clear.
    const linger = this.pose.lean * (1 - this.pose.lift)
    const rate = 1 - linger * (0.18 + 0.16 * sin(this.lap * 2.4))
    const holdingToast = this.pose.lean === 1 && this.greeting < 2.08
    if (!holdingToast && (!blocked || this.pose.stance > 0 || this.pose.inspect > 0)) this.clock += dt * rate
    this.lap = Math.floor(this.clock / walkDuration)
    this.pose = kitchenPose(this.clock)
    this.pose.stride *= this.pace
    this.pose.pace = this.pace
    this.time += dt
    this.pose.time = this.time

    const greet = this.attention * (1 - this.pose.lift) * (1 - this.pose.hinge)
    const age = this.greeting
    this.pose.attention = greet
    this.pose.gaze = this.gaze
    this.pose.pitch = this.pitch
    this.pose.toast = greet * (smoothstep(age, 0.28, 0.92) - smoothstep(age, 1.21, 2.03))
    this.pose.nod = greet * (smoothstep(age, 0.39, 0.65) - smoothstep(age, 0.65, 1.08))
  }
}
