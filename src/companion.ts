import RAPIER from '@dimforge/rapier3d-compat'
import { MathUtils, Quaternion, Vector3 } from 'three'
import { houseDoor, morty, spawn, type Room } from './layout'
import type { Motion } from './motion'
import type { Pair, Passage } from './portals'

const { clamp, damp } = MathUtils
const upright = new Quaternion()
const scenery = RAPIER.QueryFilterFlags.EXCLUDE_KINEMATIC
const down = new Vector3(0, -1, 0)
const threshold = new Vector3(2.32, 0, houseDoor.z)
const followDistance = 3
const greeting = new Vector3(morty.x, 0, morty.z)
type Step = { point: Vector3; passage?: Passage }

// Rick's path supplies the route around furniture and up the stairs. Morty
// queries the live physics world, but never contributes a blocking collider.
export class Companion {
  readonly position = new Vector3(4.36, 0, houseDoor.z)
  room: Room = 'garage'
  yaw = -Math.PI / 2
  phase = 0
  stride = 0
  speed = 0
  sidestep = 0
  private body = new RAPIER.Capsule(0.39, morty.width / 2 + 0.02)
  private snug = new RAPIER.Capsule(0.39, morty.width / 2)
  private trail: Step[] = [{ point: threshold }, { point: greeting }, { point: new Vector3().copy(spawn) }]
  private previous = new Vector3().copy(spawn)
  private heading = new Vector3()
  private entering = true
  private pause = 0.22
  private startled = 0
  private attention = new Vector3()
  private following = false
  private aside?: Vector3
  private stuck = 0

  constructor(private worlds: Record<Room, Motion>) {}

  get state() {
    if (this.aside) return 'yielding'
    if (this.stride > 0.14) return 'walking'
    if (this.startled > 0) return 'peering'
    return this.entering ? 'garage' : 'waiting'
  }

  private get world() {
    return this.worlds[this.room].world
  }

  // Sweep from just above a step to head height. Exclude the kinematic
  // player, but include moving doors and the other residents.
  private clear(to: Vector3, from = this.position, world = this.world, body = this.body) {
    const start = from.clone()
    start.y += 0.84
    const delta = to.clone().sub(from)
    return !world.castShape(start, upright, delta, body, 0, 1, false, scenery)
  }

  private floorAt(point: Vector3, world = this.world) {
    const top = point.clone()
    top.y += 0.24
    const hit = world.castRay(new RAPIER.Ray(top, down), 0.48, true, scenery)
    return hit && hit.timeOfImpact > 0.02 ? top.y - hit.timeOfImpact : undefined
  }

  sees(point: Vector3) {
    const head = this.position.clone()
    head.y += 1.24
    const ray = new RAPIER.Ray(head, point.clone().sub(head))
    return !this.world.castRay(ray, 0.99, true, scenery)
  }

  notice(origin: Vector3) {
    if (this.position.distanceTo(origin) > 6.5 || !this.sees(origin)) return false
    this.attention.copy(origin)
    this.startled = 1.48
    return true
  }

  private record(player: Vector3, crossing?: Passage) {
    if (crossing) {
      // A quick return before Morty reaches the opening cancels the detour.
      let last = this.trail.length - 1
      while (last >= 0 && !this.trail[last].passage) last--
      if (last >= 0 && this.trail[last].passage!.to === crossing.from) {
        this.trail.length = last
      } else {
        const { from, to } = crossing
        this.trail.push({ point: from.origin.clone().addScaledVector(from.normal, 0.3), passage: crossing })
        this.trail.push({ point: to.origin.clone().addScaledVector(to.normal, 0.35) })
      }
      this.heading.copy(crossing.to.normal)
    } else {
      const travel = player.clone().sub(this.previous).setY(0)
      if (travel.lengthSq() > 0.0001) this.heading.copy(travel.normalize())
    }
    this.previous.copy(player)
    const last = this.trail.at(-1)
    if (!last || last.point.distanceTo(player) >= 0.18) this.trail.push({ point: player.clone() })
    if (this.trail.length > 180) this.trail.shift()
  }

  // Commit to one side until clear, even when Rick runs straight at us.
  // Try a diagonal retreat when the jamb leaves no room to sidestep.
  private giveWay(player: Vector3, pace: number) {
    const rel = this.position.clone().sub(player)
    const across = new Vector3(this.heading.z, 0, -this.heading.x)
    const side = rel.dot(across)
    const ahead = rel.dot(this.heading)
    if (Math.abs(rel.y) > 1.15 || Math.abs(side) > 0.69 || ahead < -0.15 || ahead > 0.28 * pace + 0.22) return
    const near = side < 0 ? -1 : 1
    for (const [width, forward] of [[0.86, 0], [0.72, 0.86], [0.76, -0.32], [0.32, 0]]) {
      for (const sign of [near, -near]) {
        const spot = this.position.clone().addScaledVector(across, sign * width - side)
          .addScaledVector(this.heading, forward)
        const floor = this.floorAt(spot)
        if (floor === undefined || Math.abs(floor - this.position.y) > 0.15) continue
        spot.y = floor
        if (this.clear(spot)) return spot
      }
    }
  }

  private route(player: Vector3, sameRoom: boolean) {
    const gate = this.trail.findIndex(step => !!step.passage)
    // Never smooth a turn across floors or between opposite ends of a link.
    const reachable = (p: Vector3, body = this.body) =>
      (Math.abs(p.y - this.position.y) < 0.12 || p.distanceTo(this.position) < 0.56) &&
      this.clear(p, this.position, this.world, body)
    if (sameRoom && gate < 0 && reachable(player)) {
      this.trail = [{ point: player }]
      return player
    }
    // Preserve the last visible corner until the next one is reachable.
    if (!sameRoom && gate < 0) return
    const end = gate < 0 ? this.trail.length - 1 : gate
    for (let i = Math.min(end, 15); i >= 0; i--) {
      const { point, passage } = this.trail[i]
      // Allow the last verified step to graze a corner without losing the trail.
      if (!reachable(point, i === 0 ? this.snug : this.body)) continue
      this.trail.splice(0, i)
      if (point.distanceTo(this.position) < 0.04 && !passage) {
        this.trail.shift()
        return
      }
      return point
    }
  }

  private approach(player: Vector3, moving: boolean, gap: number, sameRoom: boolean) {
    if (this.aside) {
      const target = this.aside
      if (this.position.distanceTo(target) < 0.03) {
        this.aside = undefined
        this.pause = 0.2
      }
      return { target, speed: 4.8 }
    }
    if (this.pause || this.startled) return { speed: 0 }
    if (this.entering) {
      const target = this.position.x > threshold.x + 0.02 ? threshold : greeting
      return { target, speed: this.position.distanceTo(target) > 0.01 ? 1.18 : 0 }
    }

    const target = this.route(player, sameRoom)
    if (!target) return { speed: 0 }
    if (target !== player) {
      // Keep following the recorded slope even when the next step is close.
      // Measure spacing to Rick, not to that individual step.
      const close = sameRoom && gap < followDistance + 1.1 && !this.trail.some(s => s.passage) &&
        this.sees(player.clone().setY(player.y + 1.4))
      this.following = !close || gap > followDistance + 0.06
      const speed = close ? clamp((gap - followDistance) * 4.2, 0, 5) : Math.min(8.6, 3.2 + this.trail.length * 0.36)
      return { target, speed }
    }

    // A little slack prevents shuffling every time Rick adjusts his stance.
    if (gap > followDistance + 0.65) this.following = true
    if (gap < followDistance + 0.06) this.following = false
    const speed = this.following ? clamp((gap - followDistance) * 4.2, 0, 8.6) : 0
    if (speed && moving && this.heading.dot(player.clone().sub(this.position)) > 0.6) {
      const shoulder = player.clone().addScaledVector(new Vector3(this.heading.z, 0, -this.heading.x), 0.82)
      if (this.floorAt(shoulder) !== undefined && this.clear(shoulder)) return { target: shoulder, speed }
    }
    return { target, speed }
  }

  private cross(pair: Pair | undefined, player: Vector3, room: Room) {
    const entrance = this.trail[0]
    const passage = entrance?.passage
    if (!passage || !pair?.paths.includes(passage) || this.position.distanceTo(entrance.point) > 0.05)
      return false
    const exit = this.trail[1].point
    if (room === passage.to.room && exit.distanceTo(player) < followDistance) return false
    this.room = passage.to.room
    this.position.copy(exit)
    this.yaw += passage.rotation
    this.trail.splice(0, 2)
    this.startled = 0
    return true
  }

  // A door or portal can close before Morty reaches it. Only rejoin when
  // out of sight and with a clear, supported spot behind Rick.
  private rejoin(player: Vector3, room: Room, yaw: number) {
    const behind = new Vector3(Math.sin(yaw), 0, Math.cos(yaw))
    if (room === this.room && this.position.clone().sub(player).dot(behind) < 0 &&
        this.sees(player.clone().setY(player.y + 1.65))) return
    const { world } = this.worlds[room]
    for (const side of [0.7, -0.7, 0]) {
      const spot = player.clone().addScaledVector(behind, followDistance)
        .addScaledVector(new Vector3(behind.z, 0, -behind.x), side)
      const floor = this.floorAt(spot, world)
      if (floor === undefined || !this.clear(spot, player, world)) continue
      this.room = room
      this.position.copy(spot).setY(floor)
      this.trail.length = 0
      this.stuck = 0
      this.yaw = yaw + Math.PI
      break
    }
  }

  step(dt: number, room: Room, yaw: number, crossing?: Passage, pair?: Pair) {
    const sim = this.worlds[room]
    const player = new Vector3().copy(sim.position)
    // The controller reports the capsule center. Keep idle jumps out of the trail.
    player.y -= 0.914
    if (!sim.grounded && !crossing) player.y = this.previous.y
    if (Math.abs(player.y) < 0.01) player.y = 0
    const pace = crossing ? 0 : Math.hypot(player.x - this.previous.x, player.z - this.previous.z) / dt
    const moving = pace > 0.6
    if (this.entering && (crossing || player.distanceTo(spawn) > 0.24)) {
      this.entering = false
      this.pause = 0
    }
    this.record(player, crossing)
    this.startled = Math.max(0, this.startled - dt)
    this.pause = Math.max(0, this.pause - dt)

    const sameRoom = room === this.room
    const gap = player.distanceTo(this.position)
    if (sameRoom && moving && !this.aside && gap < 1.85) this.aside = this.giveWay(player, pace)
    if (this.aside && (!sameRoom || gap > 2 || !this.clear(this.aside))) this.aside = undefined
    const gate = this.trail.find(step => step.passage)?.passage
    if (gate && !pair?.paths.includes(gate)) this.trail.length = 0
    const { target, speed } = this.approach(player, moving, gap, sameRoom)
    if (this.cross(pair, player, room)) return

    const focus = this.startled ? this.attention : target && speed && !this.aside ? target : player
    const facing = Math.atan2(focus.x - this.position.x, focus.z - this.position.z)
    const angle = Math.atan2(Math.sin(facing - this.yaw), Math.cos(facing - this.yaw))
    this.yaw += clamp(angle, -dt * 6, dt * 6)
    const turning = !this.aside && Math.abs(angle) > 1.05
    // Keep his eyes on Rick while the leading foot steps out of the way.
    const lateral = this.aside
      ? Math.sin(Math.atan2(this.aside.x - this.position.x, this.aside.z - this.position.z) - this.yaw)
      : 0
    this.sidestep = damp(this.sidestep, lateral, 22, dt)
    this.speed = damp(this.speed, turning ? 0 : speed, this.aside ? 26 : 9, dt)
    const distance = target?.distanceTo(this.position) ?? 0
    const travel = speed && !turning ? Math.min(distance, this.speed * dt) : 0
    if (target && travel > 0) {
      this.position.lerp(target, travel / distance)
      this.position.y = this.floorAt(this.position) ?? this.position.y
    }
    // Lengthen the stride into a run instead of spinning the feet faster.
    this.phase += travel * 2 * Math.PI / (0.81 + Math.min(1.65, this.speed * 0.29))
    this.stride = damp(this.stride, clamp(travel / dt, 0, 1), 14, dt)

    this.stuck = !target && !this.entering && !this.startled && !this.pause ? this.stuck + dt : 0
    if (this.stuck > 1.2 && sim.grounded) this.rejoin(player, room, yaw)
  }
}
