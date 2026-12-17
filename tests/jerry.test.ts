import { test } from 'node:test'
import assert from 'node:assert/strict'
import { Scene, Texture, Vector3 } from 'three'
import { addJerry } from '../src/jerry-smith'
import { JerryRoutine } from '../src/jerry-routine'
import { residenceDoors } from '../src/doors'
import { patio, studyDoor } from '../src/house-plan'
import { placement } from '../src/portals'
import { solids } from '../src/layout'

const dt = 1 / 60
const visitor = { x: 22.89, z: -9.9, y: 0.91 }

test('Jerry greets Rick once and switches sides when Rick blocks the new sight line', () => {
  const j = new JerryRoutine()
  const scene = new Scene()
  const actor = addJerry(scene, new Texture())
  const head = scene.getObjectByName('Jerry head')!
  const point = new Vector3()
  function stand(x: number, z: number, y = 0.91) {
    for (let i = 0; i < 120; i++) j.step(dt, true, { x, y, z })
    actor.update(j)
    return head.getWorldPosition(point).z
  }
  j.step(dt, true, visitor)
  assert.ok(j.glance > 1)
  const center = stand(22.84, -10.13)
  assert.equal(j.glance, 0)
  assert.ok(stand(20, -12.28) > center + 0.25)
  assert.ok(stand(20, -11.94) < center - 0.25)
  assert.ok(Math.abs(stand(20, -12, 4.12) - center) < 0.02)
  assert.ok(Math.abs(stand(23.67, -12) - center) < 0.02)
})

test('Jerry waits, looks at Rick and reaches for power only if golf stays off', () => {
  const j = new JerryRoutine()
  for (let i = 0; i < 95; i++) assert.equal(j.step(dt, false, visitor), false)
  assert.ok(j.look > 1)
  for (let i = 0; i < 180; i++) assert.equal(j.step(dt, true, visitor), false)
  assert.ok(j.press < 0.01)
  let clicks = 0
  for (let i = 0; i < 220; i++) {
    if (j.step(dt, false, visitor)) {
      clicks++
      assert.ok(i >= 190 && i < 200 && j.press > 0.98)
    }
  }
  assert.equal(clicks, 1)
})

test('A den portal prompts one recoil, retreat and recovery, with no reaction through the ceiling', () => {
  const scene = new Scene()
  const actor = addJerry(scene, new Texture())
  const j = new JerryRoutine()
  const eye = new Vector3(22.88, 1.65, -10.62)
  const shoot = (x: number) => placement('garage', eye, new Vector3(x, 1.65, -15.44).sub(eye).normalize())
  const gate = shoot(23.86)!
  assert.equal(gate.wall[6], 'den wall')
  assert.equal(shoot(25.2), undefined)
  const rest = actor.remote.position.clone()
  j.step(dt, true, visitor, { ...gate.origin, y: 3.2 })
  assert.equal(j.flinch, 0)
  for (let i = 0; i < 30; i++) j.step(dt, true, visitor, gate.origin)
  actor.update(j)
  assert.ok(actor.remote.position.y > rest.y + 0.15)
  for (let i = 0; i < 420; i++) j.step(dt, true, visitor, gate.origin)
  actor.update(j)
  assert.equal(j.activity, 'hide')
  assert.ok(j.z > -11 && j.flinch === 0)
  assert.ok(actor.remote.position.distanceTo(new Vector3(21.73, 0.8641, -11.63)) < 0.001)
  j.step(dt, true, visitor)
  assert.equal(j.activity, 'desk')
})

test('The full circuit clears the furniture, operates closed doors and returns the props', () => {
  const scene = new Scene()
  const actor = addJerry(scene, new Texture())
  const j = new JerryRoutine()
  const doors = residenceDoors()
  const den = doors.find(d => d.solid === studyDoor)!
  const slider = doors.find(d => d.solid === patio)!
  den.open = false
  den.progress = 0
  const can = scene.getObjectByName('Jerry soda')!
  const table = can.position.clone()
  const rest = actor.remote.position.clone()
  const seen = new Set<string>()
  const obstacles = solids.filter(s => s[1] - s[4] / 2 < 2 && s[1] + s[4] / 2 > 0.1 &&
    !doors.some(d => d.solid === s))
  for (let i = 0; i < 180 * 60; i++) {
    j.step(dt, true, i ? undefined : visitor, undefined, doors)
    for (const door of doors) door.advance(dt, { x: 0, z: 0 }, j)
    if (i % 6) continue
    actor.update(j)
    seen.add(j.activity)
    if (j.stride > 0.9 && j.activity !== 'typing') {
      for (const [x, , z, w, , d, name] of obstacles) {
        const dx = Math.max(0, Math.abs(x - j.x) - w / 2)
        const dz = Math.max(0, Math.abs(z - j.z) - d / 2)
        assert.ok(Math.hypot(dx, dz) > 0.3, name)
      }
    }
    if (Math.abs(j.z + 8.6) < 0.15 && j.x > 22) assert.equal(den.progress, 1)
    if (Math.abs(j.z + 15.46) < 0.15) assert.equal(slider.progress, 1)
    if (j.activity === 'typing' && j.elapsed > 4 && j.elapsed < 5) assert.equal(j.swivel, 1)
    if (j.activity === 'drink' && j.elapsed > 3 && j.elapsed < 3.3) {
      const lips = scene.getObjectByName('Jerry head')!.localToWorld(new Vector3(0, -11.35, 12.64))
      const rim = can.localToWorld(new Vector3(0, 6.27, -3.4))
      assert.ok(lips.distanceTo(rim) < 1e-6 && rim.y > 1.6)
    }
  }
  assert.deepEqual([...seen], ['golf', 'rise', 'desk', 'typing', 'lawn', 'grass', 'kitchen', 'drink', 'home', 'sit'])
  assert.equal(j.activity, 'golf')
  assert.equal(slider.progress, 0)
  assert.ok(can.position.distanceTo(table) < 0.001)
  assert.ok(actor.remote.position.distanceTo(rest) < 0.001)
})

test('Jerry yields under the stairs and leaves an already open patio door alone', () => {
  const j = new JerryRoutine()
  const doors = residenceDoors()
  const slider = doors.find(d => d.solid === patio)!
  slider.open = true
  slider.progress = 1
  let yielded = false
  for (let i = 0; i < 180 * 60; i++) {
    const meet = !yielded && j.activity === 'lawn' && j.x < 18.5
    const player = meet ? { x: j.x - 0.62, y: 0.91, z: j.z } : undefined
    const previous = j.x
    j.step(dt, true, i ? player : visitor, undefined, doors)
    if (meet) {
      assert.ok(j.x > previous)
      yielded = true
    }
    assert.equal(slider.open, true)
  }
  assert.ok(yielded)
  assert.equal(j.activity, 'golf')
})
