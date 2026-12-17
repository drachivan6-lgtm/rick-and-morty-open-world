import { test } from 'node:test'
import assert from 'node:assert/strict'
import RAPIER from '@dimforge/rapier3d-compat'
import { Vector3 } from 'three'
import { Companion } from '../src/companion'
import { morty, solids, type Room } from '../src/layout'
import { dt, Motion } from '../src/motion'
import { exits, Pair } from '../src/portals'
import { level } from '../src/upstairs-plan'

await RAPIER.init()

function game() {
  const worlds = { garage: new Motion(), lab: new Motion({ x: 0, y: 0, z: 4 }, 'lab') }
  const actor = new Companion(worlds)
  let room: Room = 'garage'
  const feet = () => {
    const p = worlds[room].position
    return new Vector3(p.x, p.y - 0.914, p.z)
  }
  function walk(ticks: number, right = 0, forward = 0, sprint = false, pair?: Pair) {
    let closest = Infinity
    for (let i = 0; i < ticks; i++) {
      const sim = worlds[room]
      const paths = pair?.inRoom(room) ?? []
      const prev = sim.position
      sim.step({ right, forward, yaw: 0, sprint, jump: false }, paths.map(p => p.from))
      const passage = paths.find(p => p.crosses(prev, sim.position))
      if (passage) {
        room = passage.to.room
        sim.transfer(passage, worlds[room])
      }
      const before = actor.position.clone()
      actor.step(dt, room, -Math.PI / 2, passage, pair)
      if (!pair && room === actor.room && sim === worlds.garage) assert.ok(actor.position.distanceTo(before) < 0.19, 'unexpected jump at ' + feet().toArray())
      if (room === actor.room) closest = Math.min(closest, actor.position.distanceTo(feet()))
    }
    return closest
  }
  return { actor, walk, feet, gap: () => actor.position.distanceTo(feet()) }
}

test('Morty walks in, stays to greet Rick and reacts only to visible nearby openings', () => {
  const { actor, walk, gap } = game()
  for (let i = 0; i < 240; i++) {
    walk(1)
    for (const [x, y, z, w, h, d, kind] of solids) {
      if (y + h / 2 <= 0 || y - h / 2 > morty.height) continue
      assert.ok(Math.abs(x - actor.position.x) > w / 2 + morty.width / 2 ||
        Math.abs(z - actor.position.z) > d / 2 + morty.width / 2, kind)
    }
  }
  assert.equal(actor.state, 'garage')
  assert.equal(actor.notice(new Vector3(15, 1.25, 1)), false)
  assert.equal(actor.notice(new Vector3(5, 1.25, -1.9)), false)
  assert.equal(actor.notice(new Vector3(3.2, 1.25, 2.87)), true)
  const before = actor.position.clone()
  walk(60, 0, -1)
  assert.equal(actor.state, 'peering')
  assert.deepEqual(actor.position, before)
  walk(180)
  assert.ok(actor.position.z > -0.3 && Math.abs(gap() - 3) < 0.1)
  assert.equal(actor.state, 'waiting')
})

test('Sprint to the street, settle without shuffling, and sidestep a sudden reversal', () => {
  const { actor, walk, gap, feet } = game()
  walk(140, 0, -1, true)
  assert.ok(gap() > 4.4 && gap() < 5.3 && actor.position.z < feet().z - 3)
  assert.ok(Math.abs(actor.position.x - feet().x) > 0.5)
  walk(90)
  assert.ok(Math.abs(gap() - 3) < 0.1)
  const before = actor.position.clone()
  walk(180)
  assert.deepEqual(actor.position, before)
  assert.ok(walk(100, 0, 1, true) > 0.58)
  assert.ok(Math.abs(feet().z - 3.38) < 0.04)
  walk(90)
  assert.ok(Math.abs(gap() - 3) < 0.1 && actor.position.z > feet().z)
})

test('The kitchen threshold stays passable on an immediate return', () => {
  const { actor, walk, feet, gap } = game()
  walk(27, 0, 1)
  assert.ok(walk(90, 1) > 0.58)
  walk(80)
  assert.ok(actor.position.x > 3.4 && Math.abs(gap() - 3) < 0.1)
  assert.ok(walk(90, -1) > 0.58)
  assert.ok(Math.abs(feet().x + 0.14) < 0.05)
  walk(90)
  assert.ok(actor.position.x < 3 && Math.abs(gap() - 3) < 0.1)
})

test('Follow the route around the dining table, up the stairs and back down', () => {
  const { actor, walk, gap } = game()
  walk(27, 0, 1)
  walk(175, 1)
  walk(16, 0, 1)
  walk(33, 1)
  walk(27, 0, -1)
  walk(37, 1)
  walk(138, 0, 1)
  walk(71, 1)
  walk(90)
  assert.ok(actor.position.x > 19.9 && Math.abs(actor.position.y - level) < 0.02)
  assert.ok(Math.abs(gap() - 3) < 0.1)
  walk(71, -1)
  walk(112, 0, -1)
  walk(90)
  // Rick stops just beyond the stairs, leaving Morty on the lower steps.
  assert.ok(Math.abs(actor.position.y - 0.8) < 0.05 && Math.abs(gap() - 3) < 0.1)
})

for (const exit of [exits.garage[2], exits.lab[1]]) {
  test('Morty follows through a link into ' + exit.room + ' after the landing clears', () => {
    const { actor, walk, gap } = game()
    const pair = new Pair(exits.garage[0], exit)
    walk(60, 0, -1)
    walk(48, 1, 0, false, pair)
    walk(90, 0, 0, false, pair)
    assert.equal(actor.room, 'garage')
    assert.ok(actor.position.x > 2.6)
    walk(52, 1, 0, false, pair)
    walk(120, 0, 0, false, pair)
    assert.equal(actor.room, exit.room)
    assert.ok(actor.position.x < 0 && Math.abs(gap() - 3) < 0.1)
  })
}

test('A quick round trip cancels the detour before Morty goes through', () => {
  const { actor, walk, gap } = game()
  const pair = new Pair(exits.garage[0], exits.lab[1])
  walk(60, 0, -1)
  walk(48, 1, 0, false, pair)
  walk(45, -1, 0, false, pair)
  walk(120, 0, 0, false, pair)
  assert.equal(actor.room, 'garage')
  assert.ok(gap() < 3.65)
})

test('Closing the portal behind Rick lets Morty rejoin out of view', () => {
  const { actor, walk, gap, feet } = game()
  const pair = new Pair(exits.garage[0], exits.lab[1])
  walk(60, 0, -1)
  walk(55, 1, 0, false, pair)
  assert.equal(actor.room, 'garage')
  walk(41, 1)
  walk(120)
  assert.equal(actor.room, 'lab')
  assert.ok(actor.position.x < feet().x - 2.8 && Math.abs(gap() - 3) < 0.1)
})
