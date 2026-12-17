import { MathUtils } from 'three'
import { patio, study, studyDoor } from './house-plan'
import type { Door } from './doors'
import type { Point } from './portals'

const { damp, smoothstep } = MathUtils
const { PI, atan2, sin, cos, hypot } = Math
const west = -PI / 2
export const chair = { x: 22.14, z: -12.08 }
export const television = { x: 17.696, y: 1.46, z: -12.12, width: 2.132, height: 1.162 }
type Stop = [x: number, z: number]
const seat: Stop = [21.37, chair.z]
const desk: Stop[] = [[21.25, -13.48], [22.1, -13.66], [24.44, -13.65]]
const hall: Stop[] = [[21.23, -10.03], [study.x, -10.14], [study.x, -7.87],
  [19.63, -7.87], [16.12, -7.87], [15.32, -8.37], [15.21, -13.78], [14.55, -14.37]]
const lawn: Stop[] = [[14.33, -16.42], [14.38, -20.84]]
const kitchen: Stop[] = [[12.86, -14.02], [10.56, -14.02], [9.18, -13.06], [7, -13.06], [5.46, -13.46]]
const reverse = (points: Stop[]) => points.slice(0, -1).reverse()
const destinations = {
  retreat: [[20.56, -10.47]] as Stop[],
  desk,
  lawn: [...reverse(desk), seat, ...hall, ...lawn],
  kitchen: [...reverse(lawn), hall[hall.length - 1], ...kitchen],
  home: [...reverse(kitchen), ...hall.slice().reverse(), seat],
}
type Trip = keyof typeof destinations
type Activity = Trip | 'golf' | 'typing' | 'grass' | 'drink' | 'rise' | 'sit' | 'hide'
const arrival = { retreat: 'hide', desk: 'typing', lawn: 'grass', kitchen: 'drink', home: 'sit' } as const
const facing = { retreat: 2.58, desk: PI, lawn: PI, kitchen: PI, home: west }
const isTrip = (a: Activity): a is Trip => a in destinations
const turn = (angle: number) => atan2(sin(angle), cos(angle))

export function insideDen(p: Point) {
  return p.y < 2.9 && p.x >= 17.5 && p.x <= 25.94 && p.z <= -8.68 && p.z >= -15.44
}

export class JerryRoutine {
  x = seat[0]
  z = seat[1]
  yaw = west
  time = 0
  stride = 0
  distance = 0
  activity: Activity = 'golf'
  elapsed = 0
  lean = 0
  look = 0
  glance = 0
  flinch = 0
  press = 0
  celebrate = 0
  private side = 0
  private off = 0
  private noticed = false
  private visited = false
  private afraid = false
  private flee = false
  private waypoint = 0
  private openedPatio = false

  get putt() { return (this.time + 8) % 18 }
  get bodyX() { return this.x + 0.22 * this.seated }
  get bodyZ() { return this.z + 0.75 * this.working }

  get swivel() {
    return this.activity === 'typing' ? smoothstep(Math.min(this.elapsed, 10 - this.elapsed), 0.98, 1.88) : 0
  }

  get seated() {
    if (this.activity === 'golf') return 1
    if (this.activity === 'rise') return 1 - smoothstep(this.elapsed, 0, 1.65)
    if (this.activity === 'sit') return smoothstep(this.elapsed, 0, 1.65)
    return 0
  }

  get working() {
    return this.activity === 'typing' ? smoothstep(Math.min(this.elapsed, 10 - this.elapsed), 0, 1.2) : 0
  }

  private start(activity: Activity) {
    this.activity = activity
    this.elapsed = 0
    this.waypoint = 0
  }

  private travel(trip: Trip, dt: number, player: Point | undefined, doors: Door[]) {
    const target = destinations[trip][this.waypoint]
    const dx = target[0] - this.x, dz = target[1] - this.z
    const gap = hypot(dx, dz)
    const backwards = trip === 'retreat'
    const desired = gap > 1e-8 ? atan2(dx, dz) + (backwards ? PI : 0) : facing[trip]
    const angle = turn(desired - this.yaw)
    this.yaw += MathUtils.clamp(angle, -3.4 * dt, 3.4 * dt)
    if (gap <= 1e-8) {
      if (Math.abs(angle) < 0.02) this.start(arrival[trip])
      return false
    }
    if (Math.abs(angle) > 0.55) return false
    if (player && player.y < 2.8) {
      const px = player.x - this.x, pz = player.z - this.z
      if (hypot(px, pz) < 0.89 && px * dx + pz * dz > 0) {
        // Back out of the one-person passage before stopping to wait for Rick.
        if (this.x > 16.4 && this.x < 19.7 && Math.abs(this.z + 7.87) < 0.1) {
          const step = Math.min(1.37 * dt, Math.max(0, 0.84 - hypot(px, pz)))
          this.x -= Math.sign(dx) * step
          this.distance -= step
          return step > 0
        }
        return false
      }
    }
    for (const door of doors) {
      if (door.solid !== studyDoor && door.solid !== patio) continue
      const studyLeaf = door.solid === studyDoor
      const x = studyLeaf ? study.x : patio[0], z = door.solid === patio ? patio[2] : study.z
      if (!studyLeaf && this.openedPatio && trip === 'kitchen' && this.z > -14.61) {
        door.open = false
        this.openedPatio = false
      }
      if (Math.abs(this.x - x) > 0.68 || Math.abs(this.z - z) > 1.52 || (this.z - z) * (target[1] - z) >= 0) continue
      if (!studyLeaf && !door.open) this.openedPatio = true
      door.open = true
      if (door.progress < 1) return false
    }
    const step = Math.min(gap, (backwards ? 0.75 : 1.09) * dt)
    this.distance += backwards ? -step : step
    this.x += dx * step / gap
    this.z += dz * step / gap
    if (gap === step && this.waypoint + 1 < destinations[trip].length) this.waypoint++
    return true
  }

  // Return true on the one frame the thumb reaches the power button.
  step(dt: number, tv: boolean, player?: Point, portal?: Point, doors: Door[] = []) {
    this.time += dt
    const watching = this.activity === 'golf'
    const visitor = player && insideDen(player) ? player : undefined
    const danger = portal && insideDen(portal)
    if (visitor) this.visited = true
    if (this.visited || !watching) this.elapsed += dt
    if (visitor && !this.noticed && watching) this.glance = 1.65
    this.noticed = !!visitor
    this.glance = Math.max(0, this.glance - dt)
    if (danger && !this.afraid && watching) {
      this.flinch = 2.3
      this.flee = true
    }
    this.afraid = !!danger
    this.flinch = Math.max(0, this.flinch - dt)
    const startled = this.flinch > 0
    this.off = watching && !tv && !startled ? this.off + dt : 0
    const click = this.off >= 3.25 && this.off - dt < 3.25
    this.press = damp(this.press, this.off > 2.66 ? 1 : 0, 9, dt)
    const glance = this.off ? this.off > 0.5 && this.off < 2.5 : this.glance > 0
    const focus = startled ? portal : glance && watching ? visitor : undefined
    const target = focus ? atan2(focus.z - chair.z, chair.x - focus.x) : 0
    this.look = damp(this.look, MathUtils.clamp(target, -1.42, 1.42), 6, dt)

    // Intersect the player's body with the sight line to the middle of the green.
    // Keep the chosen side through small movements around the center.
    const t = visitor ? (chair.x - visitor.x) / (chair.x - television.x) : -1
    const offset = visitor ? visitor.z - MathUtils.lerp(chair.z, television.z, t) : 0
    if (watching && tv && !startled && t > 0.06 && t < 1 && Math.abs(offset) < 0.29 + t * 0.33) {
      if (!this.side || this.side * offset > 0.07) this.side = offset > 0 ? -1 : 1
    } else this.side = 0
    this.lean = damp(this.lean, this.side, 3.3, dt)
    const putt = this.putt
    this.celebrate = watching && tv && !startled && !this.side && !glance
      ? smoothstep(putt, 13, 13.34) - smoothstep(putt, 13.8, 14.62) : 0
    let moving = false
    const activity = this.activity
    if (isTrip(activity)) {
      moving = this.travel(activity, dt, player, doors)
    } else if (watching) {
      const clear = !visitor || hypot(visitor.x - this.x, visitor.z - this.z) > 0.95
      if (clear && ((this.flee && this.flinch < 1.15) ||
        (this.elapsed > 55 && !this.side && tv && !glance && !startled))) {
        this.start('rise')
      }
    } else if (activity === 'rise' && this.elapsed >= 1.65) this.start(this.flee ? 'retreat' : 'desk')
    else if (activity === 'hide' && !danger && this.elapsed > 0.8) {
      this.flee = false
      this.start('desk')
    } else if (activity === 'typing' && this.elapsed >= 10) this.start('lawn')
    else if (activity === 'grass' && this.elapsed >= 6) this.start('kitchen')
    else if (activity === 'drink' && this.elapsed >= 6) this.start('home')
    else if (activity === 'sit' && this.elapsed >= 1.65) this.start('golf')
    this.stride = damp(this.stride, moving ? 1 : 0, 12, dt)
    return click
  }
}
