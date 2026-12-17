import { test } from 'node:test'
import assert from 'node:assert/strict'
import RAPIER from '@dimforge/rapier3d-compat'
import { morty } from '../src/layout'
import { Motion, type Input } from '../src/motion'
import { world } from '../src/town-plan'
await RAPIER.init()

function start(x: number, z: number, y = 0) {
  const sim = new Motion({ x, y, z })
  function run(ticks: number, input: Partial<Input> = {}) {
    for (let i = 0; i < ticks; i++)
      sim.step({ right: 0, forward: 0, yaw: 0, sprint: false, jump: false, ...input })
    return sim.position
  }
  run(5)
  return { run, sim }
}
function near(actual: number, target: number, tolerance = 0.05) {
  assert.ok(Math.abs(actual - target) < tolerance, actual + ' expected near ' + target)
}

test('driveway to the rear counter and back out along a clear aisle', () => {
  const { run } = start(0, 8)
  near(run(160, { forward: 1 }).z, -4)
  near(run(160, { forward: -1 }).z, 8)
})
test('walk through the kitchen door and back to the bench at floor level', () => {
  const { run, sim } = start(0, -3.64)
  const door = run(55, { right: 1 })
  near(door.x, 4.125)
  near(door.y, 0.914)
  assert.ok(sim.grounded)
  const bench = run(100, { right: -1 })
  near(bench.x, -2.01)
  near(bench.y, 0.914)
})
test('Rick walks straight through the companion’s resting spot without slowing', () => {
  near(start(morty.x, -1.6).run(30, { forward: 1 }).z, -3.85)
  for (const x of [0.7, 2.017]) {
    const { run, sim } = start(x, -1.7)
    assert.ok(run(30, { forward: 1 }).z < -3.8)
    assert.ok(run(32, { forward: -1 }).z > -1.8)
    assert.ok(sim.grounded)
  }
})
test('jump rises a meter and lands', () => {
  const { run, sim } = start(1, 0)
  run(1, { jump: true })
  near(run(18).y, 1.91)
  run(25)
  assert.ok(sim.grounded)
  near(sim.position.y, 0.91)
})
test('sprint, diagonal normalization and turning', () => {
  const { run } = start(0, 7)
  const a = run(20, { right: 1, forward: 1 })
  near(Math.hypot(a.x, 7 - a.z), 1.5)
  near(run(20, { forward: 1, yaw: Math.PI / 2, sprint: true }).x, a.x - 2.5)
})
test('workbench return, shelf and laundry block the capsule', () => {
  near(start(-1.3, 3).run(40, { forward: 1 }).z, 1.85)
  near(start(1, -1.6).run(25, { right: 1 }).x, 2.03)
  near(start(0.8, -3).run(40, { forward: 1 }).z, -4.37)
})
test('sprint through both sides of the garage opening and slide along its jambs', () => {
  for (const sign of [-1, 1]) {
    const { run, sim } = start(2.06 * sign, 2.2)
    assert.ok(run(30, { forward: -1, sprint: true }).z > 5.8)
    run(10, { right: sign })
    const stop = run(35, { forward: 1, sprint: true })
    near(stop.z, 4.53)
    assert.ok(sim.grounded)
    assert.ok(run(34, { right: -sign, forward: 1, sprint: true }).z < 3)
  }
})
test('an airborne player keeps forward momentum without new input', () => {
  const { run, sim } = start(1, 2)
  run(1, { jump: true, forward: 1 })
  const z = sim.position.z
  const p = run(12)
  near(z - p.z, 0.9)
  assert.ok(p.y > 1.5)
})

test('normal play has a clear path past the rig test location to the far sidewalk', () => {
  const directly = start(1.25, -2.2)
  near(directly.run(55, { forward: -1 }).z, 1.925)
  const aisle = start(1, -2.2)
  near(aisle.run(270, { forward: -1 }).z, 17.47)
})

test('the raised bay door limits jump height and the player lands again', () => {
  const { run, sim } = start(0, 4.1)
  run(1, { jump: true })
  let highest = 0
  for (let i = 0; i < 55; i++) highest = Math.max(highest, run(1).y)
  near(highest, 1.786, 0.03)
  assert.ok(sim.grounded)
  near(sim.position.y, 0.914)
})

test('Both street ends ease outward steps, stop running jumps and allow a full-speed turn back', () => {
  for (const [limit, right] of [
    [world.west, -1],
    [world.east, 1],
  ]) {
    for (const z of [10.33, 13.7, 17.1]) {
      const { run, sim } = start(limit - right * 3, z)
      const outside = run(1, { right }).x
      near((outside - limit) * right, -2.925, 0.003)
      const close = run(32, { right }).x
      const step = (run(1, { right }).x - close) * right
      assert.ok(step > 0 && step < 0.048)
      run(1, { right, jump: true, sprint: true })
      near(run(60, { right, sprint: true }).x, limit - right * 0.332)
      assert.ok(sim.grounded)
      const stop = sim.position.x
      near((run(1, { right: -right }).x - stop) * right, -0.075, 0.003)
    }
  }
})

test('Beth blocks a head-on approach but leaves the sink side passable', () => {
  const { sim, run } = start(5.33, -6.5)
  sim.placeBeth({ x: 5.33, z: -8 })
  near(run(29, { forward: 1 }).z, -7.45)
  run(10, { right: -1 })
  assert.ok(run(34, { forward: 1 }).z < -9.5)
})
