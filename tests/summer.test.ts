import { test } from 'node:test'
import assert from 'node:assert/strict'
import { Box3, Mesh, MeshBasicMaterial, Scene, Texture, Vector3 } from 'three'
import { addSummer } from '../src/summer-smith'
import { homeSolids } from '../src/house-plan'

test('Summer stays within the sofa and swipes without changing the displayed profile', () => {
  const scene = new Scene()
  const profile = new Texture()
  const update = addSummer(scene, profile, new Texture())
  const [x, , z, width, , depth] = homeSolids.find((solid) => solid[6] === 'sofa')!
  const actor = scene.getObjectByName('Summer')!
  const part = (name: string) => actor.getObjectByName(name)!
  const display = part('Summer display') as Mesh
  const thumb = part('Swiping thumb')
  const lid = part('Summer left lid')
  const initial = part('Summer phone').position.clone()
  for (const time of [0, 1, 2.53, 4.9]) {
    update(time)
    scene.updateMatrixWorld()
    const bounds = new Box3().setFromObject(actor, true)
    assert.ok(bounds.min.x > x - width / 2 && bounds.max.x < x + width / 2)
    assert.ok(bounds.min.z > z - depth / 2 && bounds.max.z < z + depth / 2)
    assert.ok(Math.abs(bounds.min.y - 0.542) < 0.01)
    assert.ok(bounds.max.y < 1.25)
    const toHead = part('Summer head').getWorldPosition(new Vector3())
      .sub(display.getWorldPosition(new Vector3())).normalize()
    assert.ok(display.getWorldDirection(new Vector3()).dot(toHead) > 0.7)
    assert.ok(display.material instanceof MeshBasicMaterial && display.material.map === profile)
    assert.equal(thumb.rotation.z < -0.5, time === 1 || time === 4.9)
    assert.equal(lid.rotation.x > 1, time === 2.53)
  }
  update(0)
  assert.ok(part('Summer phone').position.equals(initial))
  assert.ok(thumb.rotation.z === 0 && lid.rotation.x < 0)
})

test('Summer pauses a swipe once per visit to the coffee table', () => {
  const scene = new Scene()
  const update = addSummer(scene, new Texture(), new Texture())
  const head = scene.getObjectByName('Summer head')!
  const brow = scene.getObjectByName('Summer raised brow')!
  const thumb = scene.getObjectByName('Swiping thumb')!
  const rick = new Vector3(13, 1.65, -12.39)
  const facingRick = () => head.getWorldDirection(new Vector3()).dot(
    rick.clone().sub(head.getWorldPosition(new Vector3())).normalize(),
  )
  let frame = 0
  function advance(seconds: number) {
    const end = frame + Math.round(seconds * 60)
    while (frame < end) update(++frame / 60, rick)
  }
  const idle = head.quaternion.clone()
  advance(1)
  assert.ok(facingRick() > 0.98)
  assert.ok(brow.position.y > 1)
  assert.ok(thumb.rotation.z === 0)
  rick.set(14.5, 1.65, -11.65)
  advance(1)
  assert.ok(facingRick() > 0.95)
  advance(2.9)
  assert.ok(head.quaternion.angleTo(idle) < 0.05)
  assert.ok(thumb.rotation.z < -0.5)
  // Lingering near the edge of her range shouldn't restart the glance.
  rick.x = 14.8
  advance(0.5)
  rick.x = 14.5
  advance(0.75)
  assert.ok(brow.position.y < 0.01)
  rick.x = 15.5
  advance(0.5)
  rick.x = 14.5
  advance(0.75)
  assert.ok(facingRick() > 0.95)
})

test('Summer ignores the back of the sofa, the patio end and other floors', () => {
  const scene = new Scene()
  const update = addSummer(scene, new Texture(), new Texture())
  const head = scene.getObjectByName('Summer head')!
  const idle = head.quaternion.clone()
  const positions = [
    new Vector3(10.73, 1.65, -12.78),
    new Vector3(12.98, 1.65, -13.35),
    new Vector3(13.72, 1.65, -13.45),
    new Vector3(13, 4.85, -12.85),
    new Vector3(12.33, 1.65, -15.95),
  ]
  for (const [i, position] of positions.entries()) {
    update(i + 1, position)
    assert.ok(head.quaternion.angleTo(idle) < 0.05)
  }
})

test('Summer returns to her phone instead of following Rick behind the pillow', () => {
  const scene = new Scene()
  const update = addSummer(scene, new Texture(), new Texture())
  const head = scene.getObjectByName('Summer head')!
  const idle = head.quaternion.clone()
  const rick = new Vector3(13, 1.65, -12.6)
  update(1, rick)
  assert.ok(head.quaternion.angleTo(idle) > 0.3)
  for (let frame = 1; frame <= 90; frame++) {
    rick.z = Math.max(-13.35, rick.z - 0.025)
    update(1 + frame / 60, rick)
    assert.ok(head.getWorldDirection(new Vector3()).z > 0.25)
  }
  assert.ok(head.quaternion.angleTo(idle) < 0.05)
})
