import type { Door } from './doors'
import { Box3, Ray, Vector3 } from 'three'
import { layouts, type Room, type Solid } from './layout'

const wallKinds = new Set([
  'wall', 'partition', 'den wall', 'kitchen wall', 'garden wall', 'upstairs', 'upper portal wall',
])
const halfWidth = 0.86
const aimAssist = 0.4
const minDistance = 0.3
const epsilon = 1e-6
const upperSupport = layouts.garage.filter((s) => ['upper floor', 'deck', 'landing'].includes(s[6]))
// These facade details are painted over solid partitions. Keep the oval
// clear of them without adding invisible barriers to the narrow side path.
const obstacles: Record<Room, Solid[]> = {
  lab: layouts.lab,
  garage: [
    ...layouts.garage,
    [26.18, 1.714, -7.36, 0.16, 1.22, 1.96, 'shaded window'],
    [26.19, 1.56, -13.063, 0.18, 0.57, 0.42, 'meter'],
    [8.52, 1, -15.84, 1.7, 2, 0.4, 'climbing flowers'],
  ],
}
type Shot = { doors: Door[]; hidden?: ReadonlySet<Solid> }

const up = new Vector3(0, 1, 0)
export type Point = { x: number; y: number; z: number }

// The portal lives in a wall's local frame. Both rooms use upright,
// axis-aligned wall boxes, so only the face and the along-wall coordinate vary.
export class Gate {
  readonly origin: Vector3
  readonly normal: Vector3
  readonly across: Vector3
  readonly yaw: number

  private constructor(
    readonly room: Room,
    readonly wall: Solid,
    readonly id: string,
    side: number,
    along: number,
  ) {
    const [x, , z, w, , d] = wall
    this.normal = w < d ? new Vector3(side, 0, 0) : new Vector3(0, 0, side)
    this.yaw = Math.atan2(this.normal.x, this.normal.z)
    this.across = new Vector3().crossVectors(up, this.normal)
    this.origin = new Vector3(x, wall[1] - wall[4] / 2, z)
      .addScaledVector(this.normal, Math.min(w, d) / 2)
      .addScaledVector(this.across, along)
  }

  static onFace(room: Room, wall: Solid, hit: Point, id = 'wall', shot?: Shot) {
    const [x, , z, w, h, d, kind] = wall
    if (kind === 'den wall' && (hit.z < z || hit.x > 24)) return
    if (!wallKinds.has(kind) || h < 2.5) return
    const delta = w < d ? hit.x - x : hit.z - z
    // Reject the narrow end caps and leave room for the entire opening.
    if (Math.abs(Math.abs(delta) - Math.min(w, d) / 2) > 1e-5) return
    const side = Math.sign(delta)
    const along = side * (w < d ? z - hit.z : hit.x - x)
    const limit = Math.max(w, d) / 2 - halfWidth
    if (limit < 0 || Math.abs(along) > limit + (shot ? aimAssist : 0) + epsilon) return
    const gate = new Gate(room, wall, id, side, along)
    if (!shot) return gate
    const shift = fit(gate, 0.55, shot)
    if (shift === undefined) return
    gate.origin.addScaledVector(gate.across, shift)
    return gate
  }

  depth(p: Point) {
    return (p.x - this.origin.x) * this.normal.x + (p.z - this.origin.z) * this.normal.z
  }
  lateral(p: Point) {
    return (p.x - this.origin.x) * this.across.x + (p.z - this.origin.z) * this.across.z
  }
  inHeight(p: Point) {
    return p.y >= this.origin.y && p.y < this.origin.y + 2
  }
  near(p: Point) {
    return this.inHeight(p) && Math.abs(this.depth(p)) < 0.33 && Math.abs(this.lateral(p)) < 1.12
  }
}

export class Passage {
  readonly rotation: number
  constructor(
    readonly from: Gate,
    readonly to: Gate,
  ) {
    const angle = to.yaw - from.yaw + Math.PI
    this.rotation = Math.atan2(Math.sin(angle), Math.cos(angle))
  }
  rotate(v: Point) {
    return new Vector3().copy(v).applyAxisAngle(up, this.rotation)
  }
  map(p: Point) {
    return new Vector3().copy(p).sub(this.from.origin).applyAxisAngle(up, this.rotation).add(this.to.origin)
  }
  crosses(prev: Point, next: Point) {
    const a = this.from.depth(prev),
      b = this.from.depth(next)
    if (a <= 0 || b > 0) return false
    const hit = new Vector3().lerpVectors(prev, next, a / (a - b))
    return Math.abs(this.from.lateral(hit)) <= 0.48 && this.from.inHeight(hit)
  }
}

// Authored exits use the same wall-face construction as player shots.
// A blocked face can still exist in the inventory, but clear() excludes it.
function exit(room: Room, id: string, x: number, z: number) {
  for (const wall of layouts[room]) {
    const gate = Gate.onFace(room, wall, { x, y: 1.25, z }, id)
    if (gate) return gate
  }
  throw new Error('Missing supporting wall for ' + room + ' exit ' + id)
}

export const exits: Record<Room, Gate[]> = {
  garage: [
    exit('garage', 'A1', 3.2, 2.85),
    exit('garage', 'A2', 3.2, 0.82),
    exit('garage', 'A3', -3.2, 2.85),
  ],
  lab: [
    exit('lab', 'A1', -3, 5.975),
    exit('lab', 'A2', -3, 4),
    exit('lab', 'B1', 5, 8.5),
    exit('lab', 'B2', 5, -7.5),
    exit('lab', 'C1', 0.5, -9.25),
    exit('lab', 'C2', 3.5, -11.75),
    exit('lab', 'D1', 15, -1.1),
    exit('lab', 'D2', 15, -18),
  ],
}

// Find the nearest clear center on the face. The adjustment is smaller
// than the half-width, so an obstacle on the left can only be cleared by
// moving right, and vice versa. Authored arrivals never move.
function fit(g: Gate, walk: number, shot?: Shot) {
  const reach = walk + 0.34
  const tolerance = shot ? aimAssist : 0
  const alongX = g.normal.z !== 0
  const [wx, , wz, w, , d] = g.wall
  const limit = Math.max(w, d) / 2 - halfWidth
  const center = g.lateral({ x: wx, y: 0, z: wz })
  let min = Math.max(-tolerance, center - limit)
  let max = Math.min(tolerance, center + limit)
  for (const solid of obstacles[g.room]) {
    const [x, y, z, width, height, depth, kind] = solid
    if (kind === 'floor' || solid === g.wall || y - height / 2 > g.origin.y + 2.48 ||
        y + height / 2 <= g.origin.y + 0.001 || shot?.hidden?.has(solid)) continue
    // Moving leaves occlude the ray and reserve space at their live pose.
    const door = shot?.doors.find((item) => item.solid === solid)
    const cos = door ? Math.abs(Math.cos(door.yaw)) : 1
    const sin = door ? Math.abs(Math.sin(door.yaw)) : 0
    const dx = (width * cos + depth * sin) / 2
    const dz = (depth * cos + width * sin) / 2
    const p = { x: door?.x ?? x, y, z: door?.z ?? z }
    const distance = g.depth(p)
    const extent = alongX ? dz : dx
    if (distance + extent <= epsilon || distance - extent >= reach - epsilon) continue
    const offset = g.lateral(p)
    const margin = halfWidth + (alongX ? dx : dz)
    if (offset < 0) min = Math.max(min, offset + margin)
    else max = Math.min(max, offset - margin)
    if (min > max + epsilon) return
  }
  // An upstairs exterior wall may have open air or the stairwell below it.
  // Require a slab under the whole approach at the actual base elevation.
  const shift = shot ? Math.max(min, Math.min(0, max)) : 0
  const mid = g.origin.clone().addScaledVector(g.normal, reach / 2).addScaledVector(g.across, shift)
  const extentX = alongX ? halfWidth : reach / 2
  const extentZ = alongX ? reach / 2 : halfWidth
  const support = mid.y > 0.001 ? upperSupport : [layouts[g.room][0]]
  if (support.some(([x, y, z, w, h, d]) =>
    Math.abs(y + h / 2 - mid.y) < 0.001 &&
    Math.abs(mid.x - x) + extentX <= w / 2 + epsilon &&
    Math.abs(mid.z - z) + extentZ <= d / 2 + epsilon
  )) return shift
}

export function clear(g: Gate, walk = 2) {
  return fit(g, walk) === 0
}

const bounds = (s: Solid) =>
  new Box3().setFromCenterAndSize(new Vector3(s[0], s[1], s[2]), new Vector3(s[3], s[4], s[5]))
const boxes = { garage: layouts.garage.map(bounds), lab: layouts.lab.map(bounds) }

export function placement(
  room: Room,
  eye: Vector3,
  direction: Vector3,
  doors: Door[] = [],
  hidden?: ReadonlySet<Solid>,
): Gate | undefined {
  const ray = new Ray(eye, direction)
  const point = new Vector3()
  let range = 40,
    index = -1
  boxes[room].forEach((box, i) => {
    const solid = layouts[room][i]
    if (hidden?.has(solid)) return
    const door = doors.find((d) => d.solid === solid)
    const test = door ? door.localRay(ray) : ray
    const hit = test.intersectBox(box, point)
    if (hit && test.origin.distanceTo(hit) < range) {
      range = test.origin.distanceTo(hit)
      index = i
    }
  })
  if (index < 0) return
  const gate = Gate.onFace(room, layouts[room][index], ray.at(range, point), 'wall', { doors, hidden })
  if (gate && gate.depth(eye) >= minDistance) return gate
}

export const other = (room: Room): Room => (room === 'garage' ? 'lab' : 'garage')

export class Pair {
  readonly paths: Passage[]
  constructor(
    readonly left: Gate,
    readonly right: Gate,
  ) {
    this.paths = [new Passage(left, right), new Passage(right, left)]
  }
  get local() {
    return this.left.room === this.right.room
  }
  inRoom(room: Room) {
    return this.paths.filter((path) => path.from.room === room)
  }
}

type Request = { from: Gate; left: Gate; right?: Gate; start: number; readyAt: number }
export type Effect = { gate: Gate; size: number; secondary: boolean }

function overlap(a: Gate, b: Gate) {
  return a.room === b.room && a.wall === b.wall && Math.abs(a.lateral(b.origin)) < 1.8
}

export class Portals {
  active?: Pair
  pending?: Request
  anchor?: Gate
  closing = false
  private last: Partial<Record<Room, Gate>> = {}
  private state: number
  constructor(
    readonly seed: number,
    readonly delay = 0.38,
  ) {
    this.state = seed >>> 0
  }

  // Pending endpoints may arrive in either order. The old pair stays usable
  // until the new one can take over, including during rapid successive clicks.
  request(from: Gate, now: number, button: 'left' | 'right' = 'left') {
    if (this.closing) return 'Step clear of the closing portal'
    const current = this.active?.inRoom(from.room)[0]?.from
    const left = button === 'left' ? from : (this.pending?.left ?? current)
    const right =
      button === 'right'
        ? from
        : (this.pending?.right ?? this.anchor ?? (this.active?.local ? this.active.right : undefined))
    if (left && right && overlap(left, right)) return 'Choose a different spot for the second portal'
    if (!left) {
      this.anchor = from
      return
    }
    this.pending = { from, left, right, start: now, readyAt: now + this.delay }
  }

  forming(room: Room, now: number): Effect[] {
    const job = this.pending
    const effects: Effect[] = []
    const add = (gate: Gate | undefined, secondary: boolean) => {
      if (!gate || gate.room !== room || this.active?.paths.some((path) => overlap(path.from, gate))) return
      const size = job && gate !== this.anchor ? Math.min(1, 0.08 + 3.4 * (now - job.start)) : 1
      effects.push({ gate, size, secondary })
    }
    add(job?.left, false)
    add(job?.right ?? this.anchor, true)
    return effects
  }
  close() {
    this.pending = undefined
    this.anchor = undefined
    this.closing = !!this.active
  }
  crossed() {
    this.pending = undefined
    this.anchor = undefined
  }
  update(room: Room, p: Point, now: number, warm: (view: Passage, index: number) => void) {
    const inDoor = this.active?.inRoom(room).some((path) => path.from.near(p))
    if (this.closing && !inDoor) {
      this.active = undefined
      this.closing = false
    }
    const job = this.pending
    if (!job) return
    if (now - job.start >= 10) {
      this.pending = undefined
      return 'Portal timed out. Try again.'
    }
    if (inDoor || now < job.readyAt) return
    this.pending = undefined
    if (job.from.room !== room || job.from.depth(p) < minDistance) return 'Step back and try again.'
    if (job.right) {
      const pair = new Pair(job.left, job.right)
      try {
        pair.paths.forEach(warm)
      } catch (error) {
        console.warn('Local portal preview failed', error)
        return 'Could not open portal. Try again.'
      }
      this.active = pair
      this.anchor = undefined
      return
    }
    // A world jump is opaque on both sides. No destination camera is needed.
    const dest = other(room)
    const safe = exits[dest].filter((g) => clear(g))
    const pool = safe.length > 1 ? safe.filter((g) => g !== this.last[dest]) : safe
    if (!pool.length) return 'No safe exit. Try again.'
    this.state = (Math.imul(this.state, 1664525) + 1013904223) >>> 0
    const exit = pool[Math.floor((this.state / 4294967296) * pool.length)]
    this.active = new Pair(job.left, exit)
    this.last[dest] = exit
  }
}
