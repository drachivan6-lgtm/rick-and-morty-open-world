import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { Box3, Mesh, PerspectiveCamera, Quaternion, Raycaster, Scene, Texture, Vector3 } from 'three'
import { addMorty } from '../src/morty'
import { morty } from '../src/layout'
import { Equipment } from '../src/equipment'
import { fitLeftHand, IdleGestures, poseIdle } from '../src/idle'
import { poseViewModel } from '../src/art'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'

async function model(name: string) {
  const bytes = await readFile(new URL('../public/models/' + name + '.glb', import.meta.url))
  const { scene } = await new GLTFLoader().parseAsync(Uint8Array.from(bytes).buffer, '')
  scene.updateMatrixWorld()
  return scene
}

test('Morty matches his walking dimensions and facial proportions', async () => {
  const actor = await model('morty')
  const bounds = new Box3().setFromObject(actor, true)
  assert.ok(Math.abs(bounds.min.y) < 0.001)
  assert.ok(Math.abs(bounds.max.y - morty.height) < 0.001)
  assert.ok(bounds.getSize(new Vector3()).x <= morty.width)
  const eyeHeight = actor.getObjectByName('EyeL')!.getWorldPosition(new Vector3()).y
  const headWidth = new Box3().setFromObject(actor.getObjectByName('Head')!, true).getSize(new Vector3()).x
  assert.ok(Math.abs(eyeHeight / morty.height - 230 / 267) < 0.01)
  assert.ok(Math.abs(headWidth / morty.height - 70 / 267) < 0.01)
})

test('Morty tracks the player, blinks, startles toward an opening and recovers', async () => {
  const actor = await model('morty')
  const animation = addMorty(new Scene(), actor)
  const camera = new PerspectiveCamera()
  camera.position.set(morty.x - 1, 1.66, morty.z + 0.14)
  const gate = new Vector3(3.2, 1.25, 1.6)
  const part = (name: string) => actor.getObjectByName(name)!
  const step = (time: number, opened = -10) => animation.update(time, 'garage', camera, 0.5, opened, gate)
  step(1)
  assert.ok(part('Grin').visible && !part('RestMouth').visible)
  assert.ok(part('Head').rotation.y < -0.3 && part('GazeL').rotation.y < 0)
  step(2.11)
  assert.ok(part('LidL').visible && !part('EyeR').visible)
  step(2.45, 2.2)
  assert.ok(part('EyeL').visible && !part('LidR').visible)
  assert.ok(part('Head').rotation.y > 0.4 && part('GazeR').rotation.y > 0)
  assert.ok(part('Gasp').visible && !part('Grin').visible)
  assert.ok(part('ElbowR').rotation.x < -0.8)
  step(4.5, 2.2)
  assert.ok(!part('Gasp').visible && part('Grin').visible)
  assert.ok(part('Head').rotation.y < -0.3 && part('ElbowR').rotation.x > -0.1)
  animation.update(5, 'lab', camera, 0.5, 2.2, gate)
  assert.ok(part('RestMouth').visible && Math.abs(part('Head').rotation.y) < 0.2)
})

test('wrist rotation carries the fitted portal gun and hand together', async () => {
  const rig = await model('portal-gun')
  const wrist = rig.getObjectByName('Wrist')!
  const grip = rig.getObjectByName('Grip')!
  const palm = rig.getObjectByName('Palm')!
  assert.equal(grip.parent, wrist)
  assert.equal(palm.parent, wrist)
  assert.ok(wrist.getObjectByName('ForearmPivot')?.getObjectByName('CoatSleeve'))
  const reservoir = grip.getObjectByName('Reservoir')!
  const offset = () => palm.worldToLocal(reservoir.getWorldPosition(new Vector3()))
  const rest = offset()
  wrist.rotation.x = 0.25
  assert.ok(rest.distanceTo(offset()) < 1e-6)
})

test('mug pivot sits at the base at meter scale', async () => {
  const bounds = new Box3().setFromObject(await model('mug'), true)
  assert.ok(Math.abs(bounds.min.y) < 0.005)
  assert.ok(Math.abs(bounds.max.y - 0.142) < 0.005)
})

test('Portal gun has a flat top display and three aligned front lights', async () => {
  const grip = (await model('portal-gun')).getObjectByName('Grip')!
  const body = new Box3().setFromObject(grip.getObjectByName('Housing')!, true)
  const size = body.getSize(new Vector3())
  assert.ok(size.x > 3 * size.y && size.z > 1.4 * size.x)
  const panel = new Box3().setFromObject(grip.getObjectByName('Screen')!, true)
  assert.ok(panel.min.y >= body.max.y && panel.max.y - body.max.y < 0.003)
  const vial = new Box3().setFromObject(grip.getObjectByName('Reservoir')!, true)
  assert.ok(vial.max.z < panel.min.z && vial.min.y > body.max.y)
  const lights = grip.children.filter((node) => node.name.startsWith('Emitter'))
  assert.equal(lights.length, 3)
  const centers = lights.map((node) => node.position).sort((a, b) => a.x - b.x)
  assert.ok(centers.every((p) => p.z < body.min.z && p.y === centers[0].y))
  assert.ok(centers[0].x < 0 && centers[1].x === 0 && centers[2].x === -centers[0].x)
})

test('first-person view shows fingertips, exposed handle and palm from left to right', async () => {
  const rig = await model('portal-gun')
  poseViewModel(rig, 1280 / 800)
  rig.updateMatrixWorld()
  const stem = rig.getObjectByName('Stem') as Mesh
  const palm = rig.getObjectByName('Palm') as Mesh
  const visible = [palm, stem, rig.getObjectByName('Housing')!, rig.getObjectByName('Selector')!]
  const ray = new Raycaster()
  // The overlay camera is at the origin. Sample horizontal rows through
  // the tilted handle in camera space so the check follows the actual pose.
  function at(height: number, offset: number) {
    const target = stem.localToWorld(new Vector3(0, height, 0))
    target.x += offset
    ray.ray.direction.copy(target).normalize()
    return ray.intersectObjects(visible, false)[0]?.object.name
  }
  for (const height of [0.005, -0.015, -0.035]) {
    assert.equal(at(height, -0.035), 'Palm', 'Missing fingertip at ' + height)
    assert.equal(at(height, -0.01), 'Stem', 'Handle obscured at ' + height)
    assert.equal(at(height, 0.05), 'Palm', 'Missing palm at ' + height)
  }
  // The thumb crosses the upper handle in a continuous arc.
  for (const offset of [-0.035, -0.01, 0, 0.025, 0.05]) {
    assert.equal(at(0.035, offset), 'Palm')
  }
})

test('the resting hand stays just below the housing and leaves the selector clear', async () => {
  const rig = await model('portal-gun')
  const bounds = (name: string) => new Box3().setFromObject(rig.getObjectByName(name)!, true)
  const handTop = bounds('Palm').max.y
  const clearance = bounds('Housing').min.y - handTop
  assert.ok(clearance >= 0 && clearance < 0.01)
  assert.ok(handTop < bounds('Selector').min.y)
})

test('spawn adjustment starts on the first free frame, then idle gestures alternate', () => {
  const idle = new IdleGestures(() => 0)
  idle.step(0, true)
  idle.step(0.1, true)
  assert.equal(idle.active, undefined)
  idle.step(1 / 60, false)
  assert.equal(idle.active, 'adjust')
  idle.step(2.65, false)
  assert.equal(idle.active, undefined)
  idle.step(8.99, false)
  assert.equal(idle.active, undefined)
  idle.step(0.02, false)
  assert.equal(idle.active, 'glance')
  idle.step(2.85, false)
  idle.step(8.9, false)
  idle.step(1, true)
  idle.step(3.9, false)
  assert.equal(idle.active, undefined)
  idle.step(0.2, false)
  assert.equal(idle.active, 'adjust')
})

test('moving allows the full spawn adjustment but interrupts later idle gestures', () => {
  const idle = new IdleGestures(() => 0)
  idle.step(1, false, true)
  idle.step(1.64, false, true)
  assert.equal(idle.active, 'adjust')
  assert.equal(idle.weight, 1)
  idle.step(0.02, false, true)
  assert.equal(idle.active, undefined)
  for (const gesture of ['glance', 'adjust']) {
    idle.step(10, false)
    assert.equal(idle.active, gesture)
    idle.step(0.25, false, true)
    assert.equal(idle.active, undefined)
  }
})

test('a deliberate action cancels the spawn adjustment without replaying it', () => {
  const idle = new IdleGestures(() => 0.5)
  idle.step(1, false)
  const pose = idle.elapsed
  idle.step(0.12, true, true)
  assert.equal(idle.elapsed, pose)
  assert.equal(idle.weight, 0.5)
  idle.step(0.13, false)
  assert.equal(idle.active, undefined)
  assert.equal(idle.weight, 0)
  idle.step(12.99, false)
  assert.equal(idle.active, undefined)
  idle.step(0.02, false)
  assert.equal(idle.active, 'glance')
})

test('idle inspection lifts the prop and turns its side towards the camera', async () => {
  const rig = await model('portal-gun')
  const idle = new IdleGestures(() => 0)
  poseViewModel(rig, 1.6)
  const rest = rig.position.clone()
  const yaw = rig.rotation.y
  idle.step(2.65, false)
  idle.step(10, false)
  poseIdle(rig, rig.getObjectByName('ForearmPivot')!, idle)
  assert.ok(rig.position.y > rest.y + 0.08 && rig.position.x < rest.x)
  assert.ok(rig.rotation.y > yaw + 0.5)
  assert.ok(rig.getObjectByName('Reservoir')!.getWorldPosition(new Vector3()).y > 0)
})

test('left hand closes around the selector, follows all three turns, then clears the view', async () => {
  const rig = await model('portal-gun')
  const hand = await model('left-hand')
  const overlay = new Scene()
  overlay.add(rig)
  const adjust = fitLeftHand(rig, hand, overlay)
  const idle = new IdleGestures(() => 0.6)
  const dial = rig.getObjectByName('Selector')!
  const rest = dial.quaternion.clone()
  const fingers = hand.getObjectByName('LeftHand') as Mesh
  const arm = rig.getObjectByName('ForearmPivot')!
  const armRest = arm.quaternion.clone()
  function frame(dt: number) {
    idle.step(dt, false)
    poseViewModel(rig, 1.6)
    arm.quaternion.copy(armRest)
    poseIdle(rig, arm, idle)
    adjust(idle)
  }
  frame(0.7)
  assert.ok(hand.visible && fingers.morphTargetInfluences![0] === 1)
  // Cast outward along the dial face. Each pad should touch the 20 mm
  // rim to within a millimetre, including while both wrists move.
  const padDistance = (sign: number) => {
    hand.updateMatrixWorld()
    const origin = dial.localToWorld(new Vector3(0, 0.003, 0))
    const direction = new Vector3(0, 0, sign).transformDirection(dial.matrixWorld)
    return new Raycaster(origin, direction).intersectObject(fingers, false)[0]?.distance ?? Infinity
  }
  frame(0.25)
  for (const [dt, angle] of [[0.25, 0.34], [0.35, -0.22], [0.28, 0]]) {
    frame(dt)
    assert.equal(fingers.morphTargetInfluences![0], 0)
    assert.ok(hand.position.distanceTo(dial.getWorldPosition(new Vector3())) < 1e-6)
    for (const sign of [-1, 1]) assert.ok(Math.abs(padDistance(sign) - 0.02) < 0.001)
    const expected = rest.clone().multiply(new Quaternion().setFromAxisAngle(new Vector3(0, 1, 0), angle))
    assert.ok(dial.quaternion.angleTo(expected) < 0.001)
  }
  frame(0.28)
  assert.ok(hand.visible && fingers.morphTargetInfluences![0] === 1)
  frame(0.6)
  assert.equal(hand.visible, false)
  assert.ok(dial.quaternion.equals(rest))
})

test('wheel swap hides the model handoff and can reverse partway through the draw', async () => {
  const rig = await model('portal-gun')
  const gear = new Equipment(rig, new Texture(), await model('box-hands'))
  const portal = rig.getObjectByName('Grip')!
  const xp = rig.getObjectByName('XP20')!
  assert.ok(gear.portalReady && portal.visible && !xp.visible)
  assert.ok(gear.scroll(120, 0))
  assert.ok(!gear.scroll(30, 30) && !gear.scroll(8, 60), 'ignore trackpad tail')
  gear.update(0.1, 0.1, false)
  assert.ok(gear.switching && !gear.portalReady && portal.visible && !xp.visible)
  gear.update(0.19, 0.09, false)
  assert.ok(!portal.visible && xp.visible)
  poseViewModel(rig, 1.6)
  gear.pose(rig, 0)
  const camera = new PerspectiveCamera(67, 1.6, 0.01, 2)
  rig.updateMatrixWorld()
  const point = new Vector3()
  for (const prop of [xp, portal]) {
    let top = -Infinity
    prop.traverse((part) => {
      if (!(part instanceof Mesh)) return
      const vertices = part.geometry.attributes.position
      for (let i = 0; i < vertices.count; i++) {
        point.fromBufferAttribute(vertices, i).applyMatrix4(part.matrixWorld).project(camera)
        top = Math.max(top, point.y)
      }
    })
    assert.ok(top < -1, prop.name + ' projects to ' + top)
  }
  gear.update(0.32, 0.13, false)
  assert.ok(gear.scroll(-120, 320))
  gear.update(0.33, 0.01, false)
  assert.ok(gear.switching && xp.visible)
  gear.update(0.83, 0.5, false)
  assert.ok(gear.portalReady && portal.visible && !xp.visible)
})

test('XP20 moves only its head while held and resets on release and switching', async () => {
  const rig = await model('portal-gun')
  const gear = new Equipment(rig, new Texture(), await model('box-hands'))
  const head = rig.getObjectByName('XP20Head')!
  gear.scroll(120, 0)
  gear.update(0, 0, true)
  assert.ok(!gear.switching && !gear.running)
  assert.equal(head.position.z, 0)
  const housing = head.parent!.position.clone()
  gear.press(0)
  gear.update(1 / 16, 1 / 16, false)
  assert.ok(gear.running && head.position.z < -50)
  assert.ok(head.parent!.position.equals(housing))
  gear.update(1 / 8, 1 / 16, false)
  assert.ok(Math.abs(head.position.z) < 1e-6)
  gear.update(3 / 16, 1 / 16, false)
  assert.ok(head.position.z < -50)
  gear.release()
  assert.equal(head.position.z, 0)
  gear.press(1)
  gear.update(1.05, 0.05, false)
  gear.scroll(-120, 1100)
  assert.ok(!gear.running)
  assert.equal(head.position.z, 0)
  gear.update(1.05, 0, true)
  assert.ok(gear.portalReady)
})

test('the left sleeve stays under the box and one click depresses the cap with a flat right hand', async () => {
  const rig = await model('portal-gun')
  const gear = new Equipment(rig, new Texture(), await model('box-hands'))
  const root = rig.getObjectByName('MeeseeksBox')!
  const button = root.getObjectByName('MeeseeksButton')!
  const hand = root.getObjectByName('BoxPress') as Mesh
  const support = root.getObjectByName('BoxSupport')!
  gear.scroll(-120, 0)
  gear.update(0, 0, true)
  assert.ok(root.visible && !gear.portalReady && !rig.getObjectByName('Wrist')!.visible)
  assert.ok(support.position.y < -0.106 && support.position.z < 0)
  const rest = button.position.y
  function clearance() {
    rig.updateMatrixWorld()
    const origin = button.getWorldPosition(new Vector3())
    origin.y -= 0.01
    const hit = new Raycaster(origin, new Vector3(0, 1, 0)).intersectObject(hand, false)[0]
    return (hit?.distance ?? Infinity) - 0.01
  }
  assert.ok(clearance() > 0.04)
  gear.press(0)
  gear.release()
  gear.update(0.17, 0.17, false)
  assert.ok(Math.abs(clearance()) < 0.002)
  assert.equal(button.position.y, rest)
  gear.update(0.25, 0.08, false)
  assert.ok(button.position.y < rest && Math.abs(clearance()) < 0.002)
  gear.update(0.55, 0.3, false)
  assert.equal(button.position.y, rest)
  assert.ok(!gear.pressing && clearance() > 0.04)

  // Even at the top of a walking step the raised palm should clear the reticle.
  gear.pose(rig, 0, 0.008)
  rig.updateMatrixWorld()
  const camera = new PerspectiveCamera(67, 1.6, 0.01, 2)
  const palmBounds = new Box3().setFromObject(hand, true)
  assert.ok(palmBounds.max.y < 0)
  const cap = button.getWorldPosition(new Vector3()).project(camera)
  assert.ok(cap.y > -1 && cap.y < 0 && Math.abs(cap.x) < 1)

  gear.scroll(120, 560)
  gear.update(0.56, 0.01, true)
  assert.ok(!root.visible && gear.portalReady && rig.getObjectByName('Wrist')!.visible)
})
