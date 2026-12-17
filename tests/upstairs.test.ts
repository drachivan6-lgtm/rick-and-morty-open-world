import { stairWalls, flight, wing } from '../src/house-plan'
import { test } from 'node:test'
import assert from 'node:assert/strict'
import RAPIER from '@dimforge/rapier3d-compat'
import { Vector3 } from 'three'
import { Motion, dt } from '../src/motion'
import { residenceDoors } from '../src/doors'
import { placement, Passage, exits } from '../src/portals'
import {
  balcony,
  deckEdge,
  level,
  upstairsFurniture,
  partitions,
  upperFloors,
  openings,
  hallEnd,
  hallBack,
  hallCenter,
  parentsEntry,
  parentsDresser,
  mortyEntry,
  divider,
  sliderWall,
  closets,
} from '../src/upstairs-plan'
await RAPIER.init()

function upstairs(x: number, z: number) {
  const sim = new Motion({ x, y: level, z })
  function walk(right: number, forward: number, ticks: number, jump = false) {
    for (let i = 0; i < ticks; i++) {
      sim.step({ right, forward, yaw: 0, jump: jump && i === 0, sprint: false })
      assert.ok(sim.position.y > level + 0.88, 'Floor missing under the capsule')
    }
    return sim.position
  }
  // Stop on position rather than a fixed tick. Contact with the door
  // threshold can change how far the capsule travels in a single frame.
  function reach(axis: 'x' | 'z', goal: number) {
    const sign = Math.sign(goal - sim.position[axis])
    for (let i = 0; i < 120; i++) {
      if (Math.abs(goal - sim.position[axis]) < 0.045) return
      walk(axis === 'x' ? sign : 0, axis === 'z' ? -sign : 0, 1)
    }
    assert.fail('Blocked on approach to ' + axis + '=' + goal + ' at ' + JSON.stringify(sim.position))
  }
  walk(0, 0, 2)
  return { sim, walk, reach }
}

test('The flight ends at a wall, then turns right to two opposing doors and the far bedroom', () => {
  const front = upstairs(flight.x, hallCenter)
  assert.ok(front.walk(0, 1, 18).z > -10.1)
  const { reach } = upstairs(flight.x, hallCenter)
  for (const entry of [parentsEntry, mortyEntry]) {
    reach('x', entry)
    reach('z', -12.77)
    reach('z', hallCenter)
  }
  reach('x', 25.49)
  reach('x', flight.x)
})

test('Walk through the parents’ room, operate the slider and stay inside all three rails', () => {
  const { sim, walk, reach } = upstairs(parentsEntry, hallCenter)
  reach('z', -5.02)
  reach('x', 22.16)
  reach('z', -3.42)
  reach('x', balcony[0])
  assert.ok(walk(0, -1, 21).z < sliderWall - 0.23)
  const door = residenceDoors().find((d) => d.solid === balcony)!
  door.open = true
  for (let i = 0; i < 45; i++) {
    if (door.advance(dt, sim.position)) sim.placeDoor(door)
    walk(0, 0, 1)
  }
  assert.equal(door.progress, 1)
  const edge = walk(0, -1, 41, true)
  assert.ok(Math.abs(edge.z - (deckEdge - 0.37)) < 0.04)
  assert.ok(walk(1, 0, 38).x < wing.east - 0.39)
  const west = walk(-1, 0, 96)
  assert.ok(west.x > wing.west + 0.4 && west.x < wing.west + 0.48)
})

test('A link from the garage to the upstairs partition preserves relative height both ways', () => {
  const upper = placement('garage', new Vector3(23.1, level + 1.65, -12.95), new Vector3(-1, 0, 0))
  assert.ok(upper)
  assert.ok(Math.abs(upper.origin.y - level) < 1e-6)
  assert.ok(!upper.near({ x: 21.8, y: 0.914, z: -12.95 }))
  const lower = exits.garage[0]
  const sim = new Motion({ x: 2.41, y: 0, z: lower.origin.z })
  const cross = (path: Passage, right: number) => {
    for (let i = 0; i < 32; i++) {
      const before = sim.position
      sim.step({ right, forward: 0, yaw: 0, sprint: false, jump: false }, [lower, upper])
      if (path.crosses(before, sim.position)) {
        sim.transfer(path, sim)
        return
      }
    }
    assert.fail('Failed to cross')
  }
  cross(new Passage(lower, upper), 1)
  assert.ok(Math.abs(sim.position.y - level - 0.914) < 0.02)
  for (let i = 0; i < 10; i++)
    sim.step({ right: 1, forward: 0, yaw: 0, sprint: false, jump: false }, [lower, upper])
  cross(new Passage(upper, lower), -1)
  assert.ok(Math.abs(sim.position.y - 0.914) < 0.02)
})

test('The cross hall is a long rectangle, with two rear doors beyond the stairs', () => {
  const depth = hallEnd - hallBack - 0.16
  const length = wing.east - wing.west - 0.32
  assert.ok(length / depth > 3.8 && length / depth < 4.4)
  for (const z of [-9.95, -9.74, hallCenter, -9.27, -9.09]) {
    const { sim, reach } = upstairs(19.52, z)
    reach('x', 25.5)
    assert.ok(Math.abs(sim.position.z - z) < 0.03)
    reach('x', 19.52)
  }
  const doors = openings.filter((o) => o.kind === 'door')
  const rear = doors.filter((o) => o.at === hallBack)
  assert.equal(rear.length, 2)
  assert.ok(rear[0].center - rear[0].width / 2 > flight.x + flight.width / 2)
  assert.equal(rear[0].center, doors.find((o) => o.at === hallEnd)?.center)
  assert.ok(divider > rear[0].center + 0.9 && divider < rear[1].center - 0.9)
  assert.ok(Math.abs((divider - wing.west) / (wing.east - wing.west) - 0.36) < 0.04)
  assert.ok(doors.some((o) => o.axis === 'x' && o.center === hallCenter))
})

test('Upstairs furnishings rest on the slab, clear walls, doors and each other', () => {
  const walls = [...stairWalls, ...partitions.map((p) => p.solid)]
  for (const [i, p] of upstairsFurniture.entries()) {
    const [x, y, z, w, h, d] = p
    assert.ok(Math.abs(y - h / 2 - level) < 1e-6)
    for (const a of [-1, 1])
      for (const b of [-1, 1]) {
        assert.ok(
          upperFloors.some(
            ([u, , v, width, , depth]) =>
              Math.abs(x + (a * w) / 2 - u) <= width / 2 + 0.001 &&
              Math.abs(z + (b * d) / 2 - v) <= depth / 2 + 0.001,
          ),
          'Unsupported furniture ' + i,
        )
      }
    for (const [u, , v, width, , depth] of [...walls, ...upstairsFurniture.slice(i + 1)]) {
      assert.ok(
        Math.abs(x - u) >= (w + width) / 2 - 0.001 || Math.abs(z - v) >= (d + depth) / 2 - 0.001,
        'Overlap at ' + [x, z] + ' and ' + [u, v],
      )
    }
    for (const o of openings.filter((o) => o.kind === 'door')) {
      const along = o.axis === 'x' ? z : x,
        across = o.axis === 'x' ? x : z
      assert.ok(
        Math.abs(across - o.at) > (o.axis === 'x' ? w : d) / 2 + 0.4 ||
          Math.abs(along - o.center) >= ((o.axis === 'x' ? d : w) + o.width) / 2,
      )
    }
  }
})

test('From Summer’s door reach her dresser around the foot of the bed and return', () => {
  const { reach } = upstairs(parentsEntry, hallCenter)
  reach('z', -12.96)
  reach('x', 19.525)
  reach('z', -14.3)
  reach('x', 18.17)
  reach('x', 19.525)
  reach('z', -12.96)
  reach('x', parentsEntry)
  reach('z', hallCenter)
})
test('The dresser stops the player without narrowing the path between the desk and the hall', () => {
  const { walk, reach } = upstairs(parentsEntry, hallCenter)
  const [x, , z, width] = parentsDresser
  reach('z', z)
  const stop = walk(-1, 0, 24)
  assert.ok(Math.abs(stop.x - (x + width / 2 + 0.32)) < 0.05)
  reach('x', parentsEntry)
  reach('z', -4.31)
  reach('z', hallCenter)
})
test('Both closet fronts can be reached from inside the parents’ room and the player can return', () => {
  const { reach } = upstairs(parentsEntry, hallCenter)
  reach('z', -7)
  for (const closet of closets) reach('x', closet[0])
  reach('x', parentsEntry)
  reach('z', hallCenter)
})
