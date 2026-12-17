import { gallery } from './underground-plan'
import { playBounds, townSolids } from './town-plan'
import { chest, flight, treads } from './house-plan'
import type { Door } from './doors'
import RAPIER from '@dimforge/rapier3d-compat'
import { layouts, spawn, type Solid, type Room } from './layout'
import { Vector3 } from 'three'
import { type Passage, type Gate } from './portals'

export const dt = 1 / 60
export const eyeOffset = 1.65 - 0.9
const identity = { x: 0, y: 0, z: 0, w: 1 }
export type Input = { right: number; forward: number; yaw: number; sprint: boolean; jump: boolean }

export class Motion {
  readonly world = new RAPIER.World({ x: 0, y: -20, z: 0 })
  private controller = this.world.createCharacterController(0.012)
  private body: RAPIER.RigidBody
  private capsule: RAPIER.Collider
  private vy = 0
  private vx = 0
  private vz = 0
  grounded = false

  private jerry?: RAPIER.Collider
  private beth?: RAPIER.Collider
  private colliders = new Map<Solid, number>()
  constructor(
    start = spawn,
    readonly room: Room = 'garage',
  ) {
    this.world.timestep = dt
    for (const solid of layouts[room]) {
      const [x, y, z, w, h, d, finish] = solid
      // Keep individual risers for aiming. A continuous incline under the
      // tread noses prevents the first-person camera bouncing on each step.
      if (finish === 'tread' || finish === 'tank tread') continue
      // A continuous floor avoids tiny lateral stalls on long box faces.
      if (finish === 'floor')
        this.world.createCollider(new RAPIER.ColliderDesc(new RAPIER.HalfSpace({ x: 0, y: 1, z: 0 })))
      else {
        // The layout bounds include the empty corners around the diagonal chest.
        const shape = finish === 'chest'
          ? RAPIER.ColliderDesc.cuboid(chest.width / 2, h / 2, chest.depth / 2)
              .setRotation({ x: 0, y: Math.sin(chest.yaw / 2), z: 0, w: Math.cos(chest.yaw / 2) })
          : RAPIER.ColliderDesc.cuboid(w / 2, h / 2, d / 2)
        const collider = this.world.createCollider(shape.setTranslation(x, y, z))
        this.colliders.set(solid, collider.handle)
      }
    }
    if (room === 'garage') {
      // The open world: houses, trees, shops and the invisible edge of the map.
      // These stay out of the portal layouts, so a portal never lands on them.
      for (const [x, y, z, w, h, d] of townSolids) {
        this.world.createCollider(RAPIER.ColliderDesc.cuboid(w / 2, h / 2, d / 2).setTranslation(x, y, z))
      }
      const { x, width, start, run, rise, count } = flight
      // A thin sloping prism keeps the walking surface continuous while
      // leaving room to cross beneath it. The last tread is the flat lip.
      const points = []
      const top = start - (count - 1) * run
      for (const side of [-1, 1]) {
        const edge = x + (side * width) / 2
        points.push(
          edge,
          0,
          start + run,
          edge,
          0,
          start,
          edge,
          rise * (count - 1),
          top,
          edge,
          rise * count,
          top,
        )
      }
      this.world.createCollider(RAPIER.ColliderDesc.convexHull(new Float32Array(points))!)
      const [cx, cy, cz, w, h, d] = treads[count - 1]
      this.world.createCollider(RAPIER.ColliderDesc.cuboid(w / 2, h / 2, d / 2).setTranslation(cx, cy, cz))
    }
    if (room === 'lab') {
      // A thin ramp follows the stair noses and leaves headroom under the landing.
      const { x, width, height, edge, run, count } = gallery
      const points = []
      for (const side of [-1, 1]) {
        const u = x + side * width / 2
        for (const offset of [0, -0.16]) {
          points.push(u, height + offset, edge, u, height + offset, edge + run,
            u, offset, edge + (count + 1) * run)
        }
      }
      this.world.createCollider(RAPIER.ColliderDesc.convexHull(new Float32Array(points))!)
    }
    this.body = this.world.createRigidBody(
      RAPIER.RigidBodyDesc.kinematicPositionBased().setTranslation(start.x, start.y + 0.915, start.z),
    )
    this.capsule = this.world.createCollider(RAPIER.ColliderDesc.capsule(0.58, 0.32), this.body)
    this.controller.setNormalNudgeFactor(0.002)
    this.controller.enableAutostep(0.24, 0.18, false)
    this.controller.enableSnapToGround(0.24)
    this.controller.setMaxSlopeClimbAngle(Math.PI / 4)
    this.world.step()
  }

  placeDoor({ solid, x, z, yaw }: Door) {
    const collider = this.world.getCollider(this.colliders.get(solid)!)
    collider.setTranslation({ x, y: solid[1], z })
    collider.setRotation({ x: 0, y: Math.sin(yaw / 2), z: 0, w: Math.cos(yaw / 2) })
  }

  placeBeth({ x, z }: { x: number; z: number }) {
    this.beth ??= this.world.createCollider(RAPIER.ColliderDesc.capsule(0.7, 0.22))
    this.beth.setTranslation({ x, y: 0.92, z })
  }

  placeJerry({ bodyX, bodyZ }: { bodyX: number; bodyZ: number }) {
    this.jerry ??= this.world.createCollider(RAPIER.ColliderDesc.capsule(0.7, 0.23))
    this.jerry.setTranslation({ x: bodyX, y: 0.94, z: bodyZ })
  }

  get position() {
    return this.body.translation()
  }

  // Put the controller somewhere else at rest, for fast travel.
  teleport({ x, y, z }: { x: number; y: number; z: number }) {
    const to = { x, y: y + 0.915, z }
    this.vx = this.vy = this.vz = 0
    this.body.setTranslation(to, true)
    this.body.setNextKinematicTranslation(to)
    this.world.step()
  }

  setSolid(solid: Solid, enabled: boolean) {
    this.world.getCollider(this.colliders.get(solid)!).setEnabled(enabled)
  }

  // The receiving controller takes over the same airborne trajectory.
  transfer(view: Passage, target: Motion) {
    const arrival = view.map(this.position)
    const velocity = view.rotate({ x: this.vx, y: this.vy, z: this.vz })
    target.vx = velocity.x
    target.vy = velocity.y
    target.vz = velocity.z
    target.grounded = this.grounded
    const depth = view.to.depth(arrival)
    if (depth < 0.001) arrival.addScaledVector(view.to.normal, 0.001 - depth)
    target.body.setTranslation(arrival, true)
    target.body.setNextKinematicTranslation(arrival)
    target.world.step()
  }

  // The capsule reaches through thin walls before its center crosses.
  // Only ignore nearby shapes wholly behind the portal plane. Query their
  // live poses before Rapier borrows the world for the movement callback.
  private portalFilter(gate: Gate) {
    const front = new RAPIER.HalfSpace(gate.normal.clone().negate())
    const plane = gate.origin.clone().addScaledVector(gate.normal, 0.001)
    const nearby: RAPIER.Collider[] = []
    // Include the capsule and one full sprint step in either direction.
    this.world.collidersWithAabbIntersectingAabb(this.position, { x: 0.5, y: 1.1, z: 0.5 }, (c) => {
      nearby.push(c)
      return true
    })
    const skip = new Set<number>()
    for (const c of nearby) {
      if (c.shapeType() !== RAPIER.ShapeType.HalfSpace && !c.intersectsShape(front, plane, identity))
        skip.add(c.handle)
    }
    return (c: RAPIER.Collider) => !skip.has(c.handle)
  }

  step({ right, forward, yaw, sprint, jump }: Input, gates: Gate[] = [], forming: Gate[] = []) {
    const speed = (sprint ? 7.5 : 4.5) / Math.max(1, Math.hypot(right, forward))
    const c = Math.cos(yaw),
      s = Math.sin(yaw)
    // Preserve momentum across a pause in midair, even after key release.
    if (this.grounded || right || forward) {
      this.vx = (right * c - forward * s) * speed
      this.vz = (-right * s - forward * c) * speed
    }
    if (jump && this.grounded) this.vy = Math.sqrt(40) + 10 * dt
    this.vy -= 20 * dt
    const p = this.position
    const wanted = new Vector3(this.vx * dt, this.vy * dt, this.vz * dt)
    // Ease only the outward part of a step. Moving across the street or
    // turning back stays responsive. The solid boundary also stops jumps.
    if (this.room === 'garage') {
      const world = playBounds(p.x, p.z)
      if (wanted.x !== 0) {
        const remaining = wanted.x < 0 ? p.x - world.west : world.east - p.x
        if (remaining < 2) wanted.x *= Math.max(0.18, remaining / 2)
      }
      if (wanted.z !== 0) {
        const remaining = wanted.z < 0 ? p.z - world.north : world.south - p.z
        if (remaining < 2) wanted.z *= Math.max(0.18, remaining / 2)
      }
    }
    const predicted = wanted.clone().add(p)
    // Keep the passage open while the capsule straddles the plane, even
    // when a sideways step will be clamped to the rim below.
    const opening = gates.find(
      (gate) =>
        gate.depth(p) > 0 &&
        gate.depth(p) < 0.5 &&
        (Math.abs(gate.lateral(predicted)) <= 0.48 ||
          (gate.depth(p) < 0.34 && Math.abs(gate.lateral(p)) <= 0.48)) &&
        gate.inHeight(p),
    )
    this.controller.computeColliderMovement(
      this.capsule,
      wanted,
      undefined,
      undefined,
      opening && this.portalFilter(opening),
    )
    const m = this.controller.computedMovement()
    this.grounded = this.controller.computedGrounded() && this.vy <= 0
    if (this.grounded || (this.vy > 0 && m.y < this.vy * dt - 0.001)) this.vy = 0
    const next = new Vector3().copy(p).add(m)
    for (const door of [...gates, ...forming]) {
      if (next.y < door.origin.y || next.y > door.origin.y + 3.1) continue
      const active = gates.includes(door)
      const depth = door.depth(p),
        side = depth < 0 ? -1 : 1
      if (Math.abs(door.lateral(next)) > 1.12 || door.depth(next) * side >= 0.34) continue
      // Only a capsule centered in the opening may pass, only from the front.
      const offset = door.lateral(next)
      if (active && side === 1 && Math.abs(offset) <= 0.48 && door.inHeight(next)) continue
      if (active && side === 1 && depth < 0.34 && Math.abs(door.lateral(p)) <= 0.48) {
        next.addScaledVector(door.across, Math.sign(offset) * 0.479 - offset)
      } else {
        next.addScaledVector(door.normal, side * 0.34 - door.depth(next))
      }
    }
    this.body.setNextKinematicTranslation(next)
    this.world.step()
  }
}
