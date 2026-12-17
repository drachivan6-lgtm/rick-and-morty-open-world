import { test } from 'node:test'
import assert from 'node:assert/strict'
import { bounds, town, townSolids, world, reserved, roadRects, portalRing } from '../src/town-plan'

type R = { x0: number; z0: number; x1: number; z1: number }
const hit = (a: R, b: R) => a.x0 < b.x1 && a.x1 > b.x0 && a.z0 < b.z1 && a.z1 > b.z0

test('the town has houses, trees, lamps and exactly twelve Mega Seeds', () => {
  assert.ok(town.buildings.length > 40)
  assert.ok(town.trees.length > 50)
  assert.ok(town.lamps.length > 20)
  assert.equal(town.seeds.length, 12)
})

test('every building stays inside the world and off the streets and the original block', () => {
  const roads = roadRects()
  for (const b of town.buildings) {
    const r = bounds(b)
    assert.ok(r.x0 > world.west && r.x1 < world.east && r.z0 > world.north && r.z1 < world.south, b.id)
    if (b.kind === 'house') {
      for (const o of [...roads, ...reserved]) assert.ok(!hit(r, o), b.id + ' overlaps ' + JSON.stringify(o))
    }
  }
})

test('houses do not overlap each other', () => {
  const houses = town.buildings.map((b) => ({ id: b.id, r: bounds(b) }))
  for (let i = 0; i < houses.length; i++)
    for (let j = i + 1; j < houses.length; j++)
      assert.ok(!hit(houses[i].r, houses[j].r), houses[i].id + ' / ' + houses[j].id)
})

test('seeds are inside the world and not buried in a solid', () => {
  for (const s of town.seeds) {
    assert.ok(s.x > world.west && s.x < world.east && s.z > world.north && s.z < world.south, s.name)
    for (const o of townSolids) {
      const inside = Math.abs(s.x - o[0]) < o[3] / 2 && Math.abs(s.z - o[2]) < o[5] / 2
      assert.ok(!inside, s.name + ' is inside a solid')
    }
  }
})

test('the portal ring is clear of solids', () => {
  for (const o of townSolids) {
        const inside = Math.abs(portalRing.x + 2 - o[0]) < o[3] / 2 && Math.abs(portalRing.z - o[2]) < o[5] / 2
    assert.ok(!inside)
  }
})


import { dimensions, dimensionHalf, crystalsPerDimension, playBounds, dimensionAt } from '../src/town-plan'
import RAPIER from '@dimforge/rapier3d-compat'
import { Motion } from '../src/motion'

test('three dimensions, each with five Schmeckles that are free and inside the walls', () => {
  assert.equal(dimensions.length, 3)
  for (const d of dimensions) {
    assert.equal(d.crystals.length, crystalsPerDimension)
    for (const c of d.crystals) {
      assert.ok(Math.abs(c.x - d.cx) < dimensionHalf - 3 && Math.abs(c.z - d.cz) < dimensionHalf - 3, d.id)
      for (const p of d.props) {
        assert.ok(Math.abs(c.x - p.x) > p.w / 2 + 0.6 || Math.abs(c.z - p.z) > p.d / 2 + 0.6, d.id + ' crystal inside a prop')
      }
    }
    assert.ok(d.props.length >= 8, d.id + ' has scenery')
  }
})

test('the way from each dimension spawn to its return ring is clear', () => {
  for (const d of dimensions) {
    for (const p of d.props) {
      const blocks = Math.abs(p.x - d.cx) < p.w / 2 + 0.6 && p.z + p.d / 2 > d.spawn.z - 1 && p.z - p.d / 2 < d.exit.z + 1
      assert.ok(!blocks, d.id + ' prop on the spawn path')
    }
    assert.equal(dimensionAt(d.spawn.x, d.spawn.z), dimensions.indexOf(d))
    assert.equal(playBounds(d.spawn.x, d.spawn.z).west, d.cx - dimensionHalf)
  }
  assert.equal(dimensionAt(0, 0), -1)
})

test('walls keep the player inside a dimension, and the town does not leak into it', async () => {
  await RAPIER.init()
  const d = dimensions[0]
  const sim = new Motion({ x: d.spawn.x, y: 0, z: d.spawn.z })
  for (let i = 0; i < 5; i++) sim.step({ right: 0, forward: 0, yaw: 0, sprint: false, jump: false })
  for (let i = 0; i < 900; i++) sim.step({ right: 1, forward: 0, yaw: 0, sprint: true, jump: i % 90 === 0 })
  assert.ok(sim.position.x < d.cx + dimensionHalf, 'stopped at the wall: ' + sim.position.x)
  assert.ok(sim.position.x > d.cx + dimensionHalf - 2)
})
