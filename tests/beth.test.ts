import { test } from 'node:test'
import assert from 'node:assert/strict'
import { Mesh, Quaternion, Scene, Texture, Vector3, type Object3D } from 'three'
import { addBeth } from '../src/beth-smith'
import { rimRadius } from '../src/beth-wine'
import { KitchenWalk, kitchenPose, walkDuration } from '../src/kitchen-walk'
import { furnishings } from '../src/house-plan'

test('Beth walks the clear aisle, plants alternating feet and pauses to sip', () => {
  const scene = new Scene()
  const update = addBeth(scene, new Texture())
  const actor = scene.getObjectByName('Beth')!
  const head = actor.getObjectByName('Beth head')!
  const glass = actor.getObjectByName('Beth wine glass')!
  const wine = glass.getObjectByName('Wine surface') as Mesh
  const shoulder = actor.getObjectByName('Beth upper arm')!
  const elbow = actor.getObjectByName('Beth forearm')!
  const shoes = ['left', 'right'].map(side => actor.getObjectByName('Beth ' + side + ' shoe')!)
  const planted = [new Vector3(), new Vector3()]
  const headings = [new Quaternion(), new Quaternion()]
  const rotation = new Quaternion()
  const point = new Vector3()
  let sips = 0, steps = 0, travel = 0
  for (let frame = 0; frame < walkDuration * 30; frame++) {
    const pose = kitchenPose(frame / 30)
    const previous = actor.position.clone()
    update(pose)
    scene.updateMatrixWorld()
    if (frame) travel += previous.distanceTo(actor.position)
    for (const [x, , z, w, , d, name] of furnishings) {
      const dx = Math.max(0, Math.abs(x - pose.x) - w / 2)
      const dz = Math.max(0, Math.abs(z - pose.z) - d / 2)
      // Only the breakfast bar is approached closely enough to lean on.
      const clearance = name === 'peninsula' ? 0.3 : 0.4
      assert.ok(Math.hypot(dx, dz) > clearance, name)
    }
    assert.ok(shoes[0].position.distanceTo(shoes[1].position) > 13)
    for (const [i, shoe] of shoes.entries()) {
      if (shoe.position.y > 0.0001) {
        planted[i].setScalar(0)
        continue
      }
      shoe.getWorldPosition(point)
      shoe.getWorldQuaternion(rotation)
      if (planted[i].lengthSq()) {
        assert.ok(point.distanceTo(planted[i]) < 0.001, 'Planted shoe slid')
        assert.ok(rotation.angleTo(headings[i]) < 0.00001, 'Planted shoe twisted')
      } else {
        steps++
        planted[i].copy(point)
        headings[i].copy(rotation)
      }
    }
    const wrist = glass.localToWorld(new Vector3(-4.2, -17.5, -3))
    assert.ok(wrist.distanceTo(elbow.localToWorld(new Vector3(0, 25, 0))) < 1e-6)
    assert.ok(Math.abs(shoulder.position.distanceTo(elbow.position) - 29) < 1e-6)
    const surface = wine.geometry.getAttribute('position')
    const center = wine.localToWorld(point.fromBufferAttribute(surface, 0)).y
    for (let i = 1; i < surface.count; i++) {
      const y = wine.localToWorld(point.fromBufferAttribute(surface, i)).y
      assert.ok(Math.abs(y - center) < 1e-6, 'The wine surface stays horizontal')
    }
    const lips = head.localToWorld(new Vector3(0, -10.6, 12.46))
    const rim = glass.localToWorld(new Vector3(0, 0, -rimRadius))
    if (pose.lift === 1) {
      assert.equal(pose.stride, 0)
      assert.ok(lips.distanceTo(rim) < 1e-6)
    }
    if (pose.tip === 1) {
      sips++
      const axis = point.set(0, 1, 0).transformDirection(glass.matrixWorld)
      assert.ok(axis.y < Math.cos(0.85), 'The glass tilts toward Beth even as she leans back')
      assert.ok(Math.abs(center - rim.y) < 0.002)
    }
    if (pose.stride === 1) assert.ok(lips.distanceTo(rim) > 0.15)
  }
  assert.ok(travel > 8 && sips > 0 && steps >= 26)
  const start = kitchenPose(0)
  assert.ok(actor.position.distanceTo(new Vector3(start.x, 0, start.z)) < 0.04)
})

test('Beth swings her free hand forward with the opposite shoe', () => {
  const scene = new Scene()
  const update = addBeth(scene, new Texture())
  const arm = scene.getObjectByName('Beth free hand')!
  for (const t of [0.25, 0.74, 1.25, 1.73]) {
    const pose = kitchenPose(t)
    update(pose)
    const hand = arm.getWorldPosition(new Vector3())
    assert.ok((hand.z - pose.z) * (pose.right.z - pose.left.z) > 0)
  }
})

test('Beth stops at the worktop, fills the glass and puts the bottle back before leaving', () => {
  const scene = new Scene()
  const update = addBeth(scene, new Texture())
  const bottle = scene.getObjectByName('Beth wine bottle')!
  const stream = scene.getObjectByName('Wine stream')!
  const glass = scene.getObjectByName('Beth wine glass')!
  const hand = scene.getObjectByName('Beth free hand')!
  const elbow = scene.getObjectByName('Beth free forearm')!
  const wine = glass.getObjectByName('Wine surface') as Mesh
  const center = wine.geometry.getAttribute('position')
  const base = new Vector3(), rim = new Vector3(), point = new Vector3()
  let low = 0, high = 0, pouring = 0
  for (let frame = 0; frame < walkDuration * 30; frame++) {
    const pose = kitchenPose(frame / 30)
    update(pose)
    scene.updateMatrixWorld()
    if (!frame) {
      bottle.getWorldPosition(base)
      assert.ok(Math.abs(bottle.localToWorld(point.set(0, -20.5, 0)).y - 0.9725) < 0.001)
      low = center.getY(0)
    }
    if (pose.carry) {
      assert.equal(pose.stride, 0)
      assert.equal(pose.grip, 1)
      const wrist = hand.getWorldPosition(new Vector3())
      assert.ok(bottle.localToWorld(point.set(4.2, -1, -5.7)).distanceTo(wrist) < 0.001)
      assert.ok(Math.abs(elbow.getWorldPosition(point).distanceTo(wrist) - 0.25) < 0.001)
    } else {
      assert.ok(bottle.getWorldPosition(point).distanceTo(base) < 0.001)
      assert.equal(bottle.rotation.z, 0)
    }
    if (stream.visible) {
      pouring++
      glass.getWorldPosition(rim)
      const spout = bottle.localToWorld(point.set(0, 10.5, 0))
      assert.ok(spout.y > rim.y)
      assert.ok(Math.hypot(spout.x - rim.x, spout.z - rim.z) < rimRadius / 100)
      high = center.getY(0)
    }
  }
  assert.ok(pouring > 20 && high - low > 1.5)
  assert.equal(center.getY(0), low, 'The sip accounts for the next refill')
})

test('Rick arriving during the pour gets a greeting after Beth sets down the bottle', () => {
  const walk = new KitchenWalk()
  let pouring = false, greeted = false
  for (let frame = 0; frame < 14 * 60; frame++) {
    if (walk.pose.pour === 1) pouring = true
    walk.step(1 / 60, pouring ? { x: 5.1, y: 0.91, z: -7.6 } : undefined)
    if (walk.pose.reach) assert.equal(walk.pose.attention, 0)
    if (walk.pose.toast > 0.95) greeted = true
  }
  assert.ok(pouring && greeted)
})

test('Beth turns to Rick and raises her glass once after settling against the bar', () => {
  const scene = new Scene()
  const update = addBeth(scene, new Texture())
  const glass = scene.getObjectByName('Beth wine glass')!
  const head = scene.getObjectByName('Beth head')!
  const rick = { x: 5.18, y: 0.914, z: -8.73 }
  const walk = new KitchenWalk()
  let raises = 0, peak = 0, nod = 0, initialHeight = 0
  for (let i = 0; i < 30 * 60; i++) {
    const previous = walk.pose.toast
    walk.step(1 / 60, i > 15.5 * 60 ? rick : undefined)
    const pose = walk.pose
    if (!pose.toast) continue
    assert.equal(pose.lean, 1)
    assert.equal(pose.lift, 0)
    update(pose)
    const height = glass.getWorldPosition(new Vector3()).y
    if (!previous) {
      raises++
      initialHeight = height
    }
    peak = Math.max(peak, pose.toast)
    nod = Math.max(nod, pose.nod)
    if (pose.toast > 0.95) {
      assert.ok(height > initialHeight + 0.09)
      const target = new Vector3(rick.x, 1.66, rick.z).sub(head.getWorldPosition(new Vector3()))
      assert.ok(head.getWorldDirection(new Vector3()).dot(target.normalize()) > 0.97)
    }
  }
  assert.equal(raises, 1)
  assert.ok(peak > 0.99 && nod > 0.98)
})

test('Beth finishes a sip before acknowledging Rick', () => {
  const walk = new KitchenWalk()
  for (let i = 0; i < walkDuration * 60 && walk.pose.tip < 1; i++) walk.step(1 / 60)
  assert.equal(walk.pose.tip, 1)
  let peak = 0
  for (let i = 0; i < 5 * 60; i++) {
    walk.step(1 / 60, { x: 5.7, y: 0.9, z: -8 })
    if (walk.pose.lift) assert.equal(walk.pose.attention, 0)
    peak = Math.max(peak, walk.pose.toast)
  }
  assert.ok(peak > 0.99)
})

test('Beth only greets a visible visitor in the kitchen', () => {
  const walk = new KitchenWalk()
  for (const visitor of [
    { x: 6, y: 0.9, z: -10.2 },
    { x: 7.9, y: 0.9, z: -7 },
    { x: 6, y: 4, z: -7 },
  ]) {
    for (let i = 0; i < 20; i++) walk.step(1 / 60, visitor)
    assert.equal(walk.pose.attention, 0)
  }
  for (let i = 0; i < 60; i++) walk.step(1 / 60, { x: 6, y: 0.9, z: -7 })
  assert.ok(walk.pose.toast > 0.99)
})

test('Beth yields to a player in her path and starts walking again when they move aside', () => {
  const walk = new KitchenWalk()
  const { x, z } = walk.pose
  for (let i = 0; i < 120; i++) walk.step(1 / 60, { x, y: 0.9, z: z + 1.6 })
  assert.ok(walk.pose.z > z && walk.pose.z < z + 0.75)
  assert.ok(walk.pose.stride < 0.01)
  for (let i = 0; i < 60; i++) walk.step(1 / 60, { x: 4.65, y: 0.9, z: z + 1.6 })
  assert.ok(walk.pose.z > z + 1.6 && walk.pose.stride > 0.99)
})

test('Beth rests her lower back against the bar with both feet planted and arms clear', () => {
  const scene = new Scene()
  const update = addBeth(scene, new Texture())
  const torso = scene.getObjectByName('Beth torso')!
  const arms = ['Beth free arm', 'Beth upper arm', 'Beth forearm'].map(name => scene.getObjectByName(name)!)
  const shoes = ['Beth left shoe', 'Beth right shoe'].map(name => scene.getObjectByName(name)!)
  const [, y, z, , h, d] = furnishings.find(s => s[6] === 'peninsula')!
  const edge = z + d / 2
  const top = y + h / 2
  const point = new Vector3()
  function clearance(part: Object3D) {
    let gap = Infinity
    for (const mesh of part.children) {
      if (!(mesh instanceof Mesh)) continue
      const vertices = mesh.geometry.getAttribute('position')
      for (let i = 0; i < vertices.count; i++) {
        point.fromBufferAttribute(vertices, i).applyMatrix4(mesh.matrixWorld)
        if (point.y >= top - 0.082 && point.y <= top) gap = Math.min(gap, point.z - edge)
      }
    }
    return gap
  }

  let planted: Vector3[] = []
  let seconds = 0
  for (let frame = 0; frame < walkDuration * 15; frame++) {
    const pose = kitchenPose(frame / 15)
    if (!pose.lean) continue
    update(pose)
    scene.updateMatrixWorld()
    assert.equal(pose.stride, 0)
    assert.ok(arms.every(arm => clearance(arm) > 0.04))
    if (pose.lean < 1) continue
    seconds += 1 / 15
    assert.ok(Math.abs(clearance(torso)) < 0.005)
    assert.ok(torso.rotation.x < -0.15)
    assert.ok(torso.getWorldDirection(point).z > 0.97)
    if (!planted.length) planted = shoes.map(shoe => shoe.getWorldPosition(new Vector3()))
    shoes.forEach((shoe, i) => {
      assert.ok(shoe.getWorldPosition(point).distanceTo(planted[i]) < 0.001)
      assert.ok(point.y < 0.001)
    })
  }
  assert.ok(seconds > 5)
})
