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

