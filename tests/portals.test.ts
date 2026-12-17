import { test } from 'node:test'
import assert from 'node:assert/strict'
import {
  Mesh,
  PerspectiveCamera,
  Scene,
  Vector2,
  Vector3,
  type WebGLRenderer,
  type WebGLRenderTarget,
} from 'three'
import { PortalView } from '../src/portal-view'
import { PortalTransit } from '../src/portal-transit'
import RAPIER from '@dimforge/rapier3d-compat'
import { Motion, type Input } from '../src/motion'
import { Passage, Portals, clear, exits, placement, Pair, other } from '../src/portals'
import { type Room } from '../src/layout'

await RAPIER.init()
const garage = exits.garage[0]
const lab = exits.lab[1]
const noop = () => {}
function near(actual: number, target: number, t = 0.005) {
  assert.ok(Math.abs(actual - target) < t, actual + ' expected near ' + target)
}
// The bench faces equipment. Walk to the clear bay to exercise both doors.
const spawn = { x: -0.14, y: 0, z: 2.81 }
const eye = new Vector3(spawn.x, 1.66, spawn.z)
const wall = placement('garage', eye, new Vector3(1, 0, 0))!
const angled = placement('garage', eye, new Vector3(1, -0.12, 0.06).normalize())!

test('shots inherit the wall normal even when viewed obliquely or from far away', () => {
  assert.equal(wall.id, 'wall')
  near(wall.origin.x, 3.2)
  near(wall.normal.x, -1)
  near(angled.origin.x, 3.2)
  near(angled.origin.z, spawn.z + (3.2 - spawn.x) * 0.06)
  near(angled.yaw, wall.yaw)
  const far = placement('lab', new Vector3(5, 1.66, -6), new Vector3(-0.02, 0, 1).normalize())!
  near(far.origin.x, 4.71)
  near(far.normal.z, -1)
  near(far.origin.z, 8.5)
  const opposite = placement('garage', new Vector3(-1, 1.66, 2.83), new Vector3(-1, 0, 0))!
  near(opposite.origin.x, -3.2)
  near(opposite.normal.x, 1)
  near(opposite.normal.z, 0)
})

test('shots fit clear house walls on both floors and reject unsupported exterior faces', () => {
  const dining = placement('garage', new Vector3(9, 1.65, -7.4), new Vector3(-1, 0, 0))
  assert.equal(dining?.wall[6], 'partition')
  near(dining.origin.x, 7.58)
  const hall = placement('garage', new Vector3(23, 4.85, -9.6), new Vector3(0, 0, 1))
  assert.equal(hall?.wall[6], 'upstairs')
  near(hall.origin.y, 3.2)
  const end = placement('garage', new Vector3(25, 4.85, -9.5), new Vector3(1, 0, 0))
  assert.ok(end && clear(end, 0.55))
  near(end.origin.z, -9.54)
  assert.equal(placement('garage', new Vector3(27, 4.85, -9.5), new Vector3(-1, 0, 0)), undefined)
  assert.equal(placement('garage', new Vector3(18, 4.85, -3.8), new Vector3(1, 0, 0)), undefined)
  const sidePath = (z: number) => placement('garage', new Vector3(26.55, 1.65, z), new Vector3(-1, 0, 0))
  assert.ok(sidePath(-10))
  assert.equal(sidePath(-7.36), undefined)
  assert.equal(sidePath(-13.063), undefined)
})

test('near misses slide just enough to clear an edge or obstacle on the same face', () => {
  const east = new Vector3(1, 0, 0)
  const shoot = (z: number) => placement('garage', new Vector3(2, 1.65, z), east)
  near(shoot(3.5)!.origin.z, 3.14)
  near(shoot(0.22)!.origin.z, 0.46)
  assert.equal(shoot(3.8), undefined)
  assert.equal(shoot(0), undefined)
  const bay = placement('lab', new Vector3(2, 1.65, -9.76), new Vector3(-1, 0, 0))
  assert.ok(bay && clear(bay, 0.55))
  near(bay.origin.z, -9.49)
  // A capsule resting against the wall is about 33 cm from the face.
  near(placement('garage', new Vector3(2.868, 1.65, 1.4), east)!.origin.z, 1.4)
})

test('all authored arrivals lie on the exact face of their supporting wall', () => {
  for (const gate of Object.values(exits).flat()) {
    const [x, , , w, , d, kind] = gate.wall
    assert.equal(kind, 'wall')
    near(Math.abs(gate.depth({ x, y: 0, z: gate.wall[2] })), Math.min(w, d) / 2, 1e-8)
    near(gate.normal.dot(gate.across), 0)
    if (clear(gate)) {
      const from = gate.origin.clone().addScaledVector(gate.normal, 1.5)
      from.y = 1.65
      const shot = placement(gate.room, from, gate.normal.clone().negate())!
      near(shot.origin.distanceTo(gate.origin), 0)
      near(shot.normal.distanceTo(gate.normal), 0)
    }
  }
})

test('no portal in open air, on the ground, ceiling, fence, equipment or obstructed areas', () => {
  for (const [x, y, z, dx, dy, dz] of [
    [0, 1.65, 7, 0, -1, -1],
    [0, 1.65, 1, 0, 1, 0],
    [0, 1.65, 7, 0, 0, 1],
    [0, 1.66, -3.64, 1, 0, 0], // kitchen door
    [0, 1.66, -1.62, 1, 0, 0], // storage
    [0, 1.66, -1.62, -1, 0, 0], // lab
    [-2.94, 1.66, 6, 0, 0, -1], // narrow jamb
    [0.3, 1.2, 0, -1, 0, 0],
    [-2.45, 2, -5.7, 0, 0, -1],
    [0, 1.65, 8, 0, 0.9, 0.4],
    [1.65, 1.65, -3.6, 1, 0, 0],
    [0, 1.65, 0, 1, 0, 0],
  ])
    assert.equal(placement('garage', new Vector3(x, y, z), new Vector3(dx, dy, dz).normalize()), undefined)
})

test('camera, offset and velocity transform exactly invert on the return trip', () => {
  for (const entry of [garage, angled, wall])
    for (const exit of exits.lab) {
      const out = new Passage(entry, exit),
        back = new Passage(exit, entry)
      const start = entry.origin
        .clone()
        .addScaledVector(entry.across, 0.31)
        .addScaledVector(entry.normal, 1.2)
      start.y = 1.67
      const mapped = out.map(start)
      near(exit.depth(mapped), -1.2)
      near(exit.lateral(mapped), -0.31)
      near(mapped.y, start.y)
      near(back.map(mapped).distanceTo(start), 0)
      const velocity = new Vector3(1.25, 4, -3)
      near(back.rotate(out.rotate(velocity)).distanceTo(velocity), 0)
    }
})
test('only clear exits are eligible, never repeat, seeded sequences reproduce', () => {
  assert.deepEqual(
    exits.lab.map((g) => clear(g)),
    Array(8).fill(true),
  )
  assert.ok(exits.garage.every((g) => clear(g)))
  const simulate = () => {
    const rng = new Portals(42)
    const ids: string[] = []
    for (let i = 0; i < 1000; i++) {
      rng.request(angled, i)
      rng.update('garage', eye, i + 0.5, noop)
      const id = rng.active!.right.id
      assert.ok(exits.lab.some((gate) => gate.id === id && clear(gate)))
      assert.notEqual(id, ids.at(-1))
      ids.push(id)
    }
    assert.equal(new Set(ids).size, 8)
    return ids
  }
  assert.deepEqual(simulate(), simulate())
})
test('world portal delay, supersession, crossing cancellation, timeout, close', () => {
  const portals = new Portals(24, 2)
  portals.request(angled, 0)
  portals.update('garage', eye, 1.8, () => assert.fail())
  assert.equal(Boolean(portals.active), false)
  portals.update('garage', eye, 2, () => assert.fail('World portals have no preview'))
  const initial = portals.active
  assert.ok(initial)
  portals.request(wall, 3)
  portals.request(angled, 4)
  portals.update('garage', eye, 5.5, () => assert.fail())
  assert.equal(portals.active, initial)
  portals.crossed()
  portals.update('lab', lab.origin, 8, () => assert.fail())
  assert.equal(portals.active, initial)
  portals.request(wall, 9)
  assert.match(portals.update('garage', eye, 20, noop)!, /timed out/)
  portals.update('garage', eye, 21, () => assert.fail())
  assert.equal(portals.active, initial)
  portals.request(wall, 22)
  portals.update('garage', eye, 25, noop)
  assert.equal(portals.active!.left, wall)
  portals.close()
  portals.update('garage', wall.origin, 26, noop)
  assert.ok(portals.active)
  portals.update('garage', eye, 27, noop)
  assert.equal(portals.active, undefined)
  portals.request(angled, 28)
  portals.close()
  portals.update('garage', eye, 32, () => assert.fail())
  assert.equal(portals.active, undefined)
})

const input: Input = { forward: 0, right: 0, yaw: 0, sprint: false, jump: false }

test('objects behind thin walls cannot block entry or the return trip', () => {
  for (const [room, x, y, z, dx, dz] of [
    ['garage', 2, 1.65, 1.448, 1, 0], // planter
    ['garage', -3.9, 1.65, -19, -1, 0], // neighboring lot
    ['garage', 23.86, 1.65, -14, 0, -1], // hedge outside the den
    ['garage', 22.5, 4.85, -13.93, -1, 0], // wardrobe
    ['garage', 9, 1.65, -7.4, -1, 0], // kitchen counter
    ['garage', 23, 4.85, -9.6, 0, 1], // closet behind the hall
    ['lab', 14, 1.65, -0.65, 0, 1], // power cabinet
  ] as const) {
    const gate = placement(room, new Vector3(x, y, z), new Vector3(dx, 0, dz))
    assert.ok(gate)
    const pair = new Pair(gate, room === 'garage' ? exits.garage[2] : exits.lab[0])
    for (const offset of [0, -0.47, 0.47]) {
      const start = gate.origin.clone().addScaledVector(gate.normal, 0.55).addScaledVector(gate.across, offset)
      const sim = new Motion(start, room)
      try {
        let yaw = gate.yaw
        for (const [i, path] of pair.paths.entries()) {
          let crossed = false
          for (let tick = 0; tick < 16; tick++) {
            const prev = sim.position
            sim.step({ ...input, yaw, forward: i ? -1 : 1 }, [pair.left, pair.right])
            if (path.crosses(prev, sim.position)) {
              assert.equal(crossed, false)
              crossed = true
              sim.transfer(path, sim)
              yaw += path.rotation
            }
          }
          assert.ok(crossed, `Blocked at ${x}, ${z} with offset ${offset}`)
          assert.ok(path.to.depth(sim.position) > 0.5)
          assert.ok(sim.grounded)
        }
        near(gate.lateral(sim.position), offset, 0.015)
      } finally {
        sim.world.free()
      }
    }
  }
})

// Use the real controllers, including the first step on the receiving side.
for (const mode of ['walk', 'sprint', 'jump', 'diagonal'])
  for (const start of ['garage', 'lab'] as Room[]) {
    test(mode + ' through both ends from ' + start + ' with one transfer per crossing', () => {
      const pair = { garage: wall, lab }
      const origin = pair[start]
      const diagonal = mode === 'diagonal'
      const spawn = origin.origin
        .clone()
        .addScaledVector(origin.normal, 1.05)
        .addScaledVector(origin.across, diagonal ? -0.23 : 0.14)
      const worlds = {
        garage: new Motion(start === 'garage' ? spawn : undefined),
        lab: new Motion(start === 'lab' ? spawn : undefined, 'lab'),
      }
      let room = start,
        yaw = origin.yaw - (diagonal ? 0.26 : 0),
        trips = 0
      for (let i = 0; i < 4; i++) worlds[room].step(input)
      function advance(direction: number, ticks: number) {
        for (let i = 0; i < ticks; i++) {
          const sim = worlds[room],
            prev = sim.position
          const view = new Pair(pair.garage, pair.lab).inRoom(room)[0]
          sim.step(
            {
              ...input,
              yaw,
              forward: direction,
              sprint: mode === 'sprint',
              jump: i === 0 && mode === 'jump',
            },
            [view.from],
          )
          if (view.crosses(prev, sim.position)) {
            trips++
            room = other(room)
            yaw += view.rotation
            const predicted = view.map(sim.position)
            sim.transfer(view, worlds[room])
            near(predicted.distanceTo(worlds[room].position), 0)
            if (mode === 'jump') assert.ok(predicted.y > 1.5)
          }
        }
      }
      const ticks = mode === 'sprint' ? 16 : 28
      advance(1, ticks)
      assert.equal(trips, 1)
      assert.equal(room, other(start))
      assert.ok(pair[room].depth(worlds[room].position) > 0.7)
      if (mode === 'jump') {
        // Finish the arc with horizontal control before taking the return jump.
        for (let i = 0; i < 14; i++) worlds[room].step({ ...input, right: i % 2 ? 1 : -1, yaw }, [pair[room]])
      }
      advance(-1, ticks)
      assert.equal(trips, 2)
      assert.equal(room, start)
      near(worlds[room].position.x, spawn.x, 0.035)
      near(worlds[room].position.z, spawn.z, 0.035)
      for (const sim of Object.values(worlds)) sim.world.free()
    })
  }

test('a live opening still collides with objects in front and blocks entry from behind', () => {
  const approach = new Motion(wall.origin.clone().addScaledVector(wall.normal, 1.1))
  const rear = new Motion(wall.origin.clone().addScaledVector(wall.normal, -1.1))
  try {
    // Introduce a moving obstacle after the portal is already active.
    approach.placeBeth(wall.origin.clone().addScaledVector(wall.normal, 0.1))
    for (let i = 0; i < 30; i++) {
      approach.step({ ...input, right: 1 }, [wall])
      rear.step({ ...input, right: -1 }, [wall])
    }
    assert.ok(wall.depth(approach.position) > 0.6)
    assert.ok(wall.depth(rear.position) < -0.5)
  } finally {
    approach.world.free()
    rear.world.free()
  }
})

test('wall traversal restores the supporting wall after closure', () => {
  const out = new Passage(wall, lab)
  const sim = new Motion(spawn),
    dest = new Motion(undefined, 'lab')
  for (let i = 0; i < 5; i++) sim.step(input)
  for (let i = 0; i < 60; i++) {
    const prev = sim.position
    sim.step({ ...input, right: 1 }, [wall])
    if (out.crosses(prev, sim.position)) {
      sim.transfer(out, dest)
      break
    }
  }
  near(lab.depth(dest.position), 0.005, 0.08)
  for (let i = 0; i < 8; i++) dest.step({ ...input, right: 1, yaw: out.rotation }, [lab])
  assert.ok(lab.depth(dest.position) > 0.5)
  const back = new Passage(lab, wall)
  for (let i = 0; i < 20; i++) {
    const prev = dest.position
    dest.step({ ...input, right: -1, yaw: out.rotation }, [lab])
    if (back.crosses(prev, dest.position)) {
      dest.transfer(back, sim)
      break
    }
  }
  assert.ok(wall.depth(sim.position) > 0)
  for (let i = 0; i < 10; i++) sim.step({ ...input, right: -1 }, [wall])
  assert.ok(wall.depth(sim.position) > 0.6)
  for (let i = 0; i < 20; i++) sim.step({ ...input, right: 1 })
  near(sim.position.x, 2.87, 0.02)
})
test('forming portal and opening edge block movement', () => {
  for (const forming of [true, false]) {
    const sim = new Motion({ ...spawn, z: spawn.z + (forming ? 0 : 0.65) })
    for (let i = 0; i < 60; i++)
      sim.step({ ...input, right: 1 }, forming ? [] : [wall], forming ? [wall] : [])
    near(wall.depth(sim.position), 0.34)
  }
})

test('a late simulated load cannot activate after timeout or a reset', () => {
  const portals = new Portals(2, 12)
  portals.request(angled, 0)
  assert.match(portals.update('garage', eye, 10, noop)!, /timed out/)
  portals.update('garage', eye, 13, () => assert.fail())
  assert.equal(portals.active, undefined)
  portals.request(angled, 20)
  portals.close()
  portals.update('garage', eye, 34, () => assert.fail())
  assert.equal(portals.active, undefined)
})
test('running into a forming portal lets the player cross as soon as the view is ready', () => {
  const portals = new Portals(3, 1)
  portals.request(wall, 0)
  const sim = new Motion(spawn)
  const run = { ...input, forward: 1, sprint: true, yaw: wall.yaw }
  for (let i = 0; i < 60; i++)
    sim.step(
      run,
      [],
      portals.forming('garage', 0).map((fx) => fx.gate),
    )
  near(wall.depth(sim.position), 0.34)
  portals.update('garage', sim.position, 1, noop)
  assert.ok(portals.active)
  portals.request(wall, 1)
  assert.deepEqual(portals.forming('garage', 1), [])
  const view = portals.active.inRoom('garage')[0]
  for (let i = 0; i < 3; i++) {
    const prev = sim.position
    sim.step(
      run,
      [wall],
      portals.forming('garage', 1).map((fx) => fx.gate),
    )
    if (view.crosses(prev, sim.position)) portals.crossed()
  }
  assert.equal(portals.pending, undefined)
})

test('a new pair from the lab returns to the garage and can be replaced there', () => {
  const portals = new Portals(121)
  const p = new Vector3(5, 1.66, 4.2)
  const site = placement('lab', p, new Vector3(0, 0, 1))!
  assert.equal(site.id, 'wall')
  portals.request(site, 0)
  portals.update('lab', p, 1, noop)
  assert.equal(portals.active!.left, site)
  assert.ok(exits.garage.includes(portals.active!.right))
  portals.request(angled, 2)
  portals.update('garage', eye, 3, () => assert.fail())
  assert.equal(portals.active!.left, angled)
  assert.ok(exits.lab.includes(portals.active!.right))
})

test('failed preview keeps both endpoints of the previous pair', (t) => {
  const portals = new Portals(2)
  portals.request(angled, 0)
  portals.update('garage', eye, 1, noop)
  const pair = portals.active
  t.mock.method(console, 'warn', () => {})
  portals.request(exits.garage[1], 2, 'right')
  const message = portals.update('garage', eye, 3, () => {
    throw new Error('test failure')
  })
  assert.match(message!, /Try again/)
  assert.equal(portals.active, pair)
  assert.equal(portals.pending, undefined)
})

test('right click links the current world opening, even after crossing to the other side', () => {
  for (const room of ['garage', 'lab'] as const) {
    const portals = new Portals(42)
    portals.request(wall, 0)
    portals.update('garage', eye, 1, () => assert.fail('No cross-world preview'))
    const original = portals.active!
    assert.equal(original.local, false)
    const here = original.inRoom(room)[0].from
    const site = room === 'garage' ? exits.garage[1] : exits.lab[0]
    const point = room === 'garage' ? eye : new Vector3(3, 1.65, 3)
    portals.request(site, 2, 'right')
    const views: Passage[] = []
    portals.update(room, point, 3, (v) => {
      assert.equal(portals.active, original)
      views.push(v)
    })
    const pair = portals.active!
    assert.ok(pair.local)
    assert.equal(pair.left, here)
    assert.equal(pair.right, site)
    assert.deepEqual(pair.inRoom(other(room)), [])
    assert.deepEqual(views, [new Passage(here, site), new Passage(site, here)])
  }
})

test('right first waits for left, rejects overlap, preserves the opposite end and resets to world travel', () => {
  const portals = new Portals(42)
  const [a, b, c, d] = exits.lab
  const p = new Vector3(2, 1.66, 2)
  portals.request(a, 0, 'right')
  portals.update('lab', p, 20, () => assert.fail())
  assert.equal(Boolean(portals.active), false)
  assert.equal(portals.forming('lab', 20)[0].gate, a)
  assert.match(portals.request(a, 21)!, /different spot/)
  portals.request(b, 22)
  portals.update('lab', p, 23, noop)
  assert.deepEqual(portals.active, new Pair(b, a))
  portals.request(c, 24)
  portals.update('lab', p, 25, noop)
  assert.deepEqual(portals.active, new Pair(c, a))
  portals.request(d, 26, 'right')
  portals.update('lab', p, 27, noop)
  assert.deepEqual(portals.active, new Pair(c, d))
  portals.close()
  portals.update('lab', d.origin, 28, noop)
  assert.ok(portals.active)
  portals.update('lab', p, 29, noop)
  assert.equal(portals.active, undefined)
  portals.request(wall, 30)
  portals.update('garage', eye, 31, () => assert.fail())
  assert.equal((portals.active as Pair | undefined)?.right.id, 'B1')
})

test('rapid left then right uses both placements and never opens a world portal', () => {
  const portals = new Portals(42)
  portals.request(wall, 0)
  portals.request(exits.garage[1], 0.1, 'right')
  assert.equal(portals.forming('garage', 0.15).length, 2)
  portals.update('garage', eye, 0.4, () => assert.fail())
  assert.equal(Boolean(portals.active), false)
  portals.update('garage', eye, 0.6, noop)
  assert.deepEqual(portals.active, new Pair(wall, exits.garage[1]))
})

test('same-world travel uses both apertures on one physics body and preserves the return path', () => {
  const pair = new Pair(wall, exits.garage[1])
  const sim = new Motion(spawn)
  let yaw = wall.yaw,
    trips = 0
  for (const forward of [1, -1]) {
    for (let i = 0; i < 60; i++) {
      const prev = sim.position
      sim.step({ ...input, yaw, forward }, [pair.left, pair.right])
      const path = pair.paths.find((v) => v.crosses(prev, sim.position))
      if (path) {
        trips++
        yaw += path.rotation
        sim.transfer(path, sim)
      }
    }
    assert.equal(trips, forward === 1 ? 1 : 2)
  }
  near(sim.position.x, spawn.x, 0.02)
  near(sim.position.z, spawn.z, 0.02)
  sim.world.free()
})

test('two visible local ends sample separate views, world portals skip both camera passes', () => {
  const scenes = { garage: new Scene(), lab: new Scene() }
  const camera = new PerspectiveCamera(67, 1.6, 0.04, 80)
  camera.position.copy(eye)
  camera.rotation.y = -1.25
  const targets: WebGLRenderTarget[] = []
  const inkTargets: WebGLRenderTarget[] = []
  let bound: WebGLRenderTarget | null = null
  let composites = 0
  const frames: number[][] = []
  const projections: PerspectiveCamera[] = []
  const renderer = {
    getDrawingBufferSize: (size: Vector2) => size.set(1280, 800),
    setRenderTarget(target: WebGLRenderTarget | null) {
      bound = target
    },
    render(scene: Scene, lens: PerspectiveCamera) {
      // The full-screen ink pass has its own orthographic camera. Only
      // perspective views through the openings count as portal cameras.
      if (!lens.isPerspectiveCamera) {
        assert.equal(bound, null)
        composites++
        return
      }
      if (lens !== camera) {
        assert.ok(bound)
        targets.push(bound)
        projections.push(lens.clone())
      } else {
        assert.ok(scene === scenes.garage || scene === scenes.lab)
        assert.ok(bound?.depthTexture)
        inkTargets.push(bound)
      }
      frames.push(scene.children.filter((o) => o instanceof Mesh).map((m) => m.material.uniforms.live.value))
    },
  }
  const view = new PortalView(renderer as unknown as WebGLRenderer, scenes)
  const local = new Pair(wall, exits.garage[1])
  view.render(camera, 'garage', 0, local)
  assert.equal(composites, 1)
  assert.equal(inkTargets.length, 1)
  assert.ok(!targets.includes(inkTargets[0]))
  assert.equal(targets.length, 2)
  assert.notEqual(targets[0], targets[1])
  for (const [i, target] of targets.entries()) {
    const { x, y, z: w, w: h } = target.viewport
    assert.ok(target.scissorTest)
    assert.deepEqual(target.scissor, target.viewport)
    assert.ok(w * h > 0 && w * h < (target.width * target.height) / 2)
    // An off-center point must land on the same screen pixel through
    // either camera, even though the destination uses a sub-viewport.
    const path = local.paths[i]
    const point = path.from.origin.clone().addScaledVector(path.from.across, 0.25)
    point.y += 1.2
    const screen = point.clone().project(camera)
    const lens = projections[i]
    lens.updateMatrixWorld()
    const projected = path.map(point).project(lens)
    near(x + ((projected.x + 1) * w) / 2, ((screen.x + 1) * target.width) / 2, 1e-6)
    near(y + ((projected.y + 1) * h) / 2, ((screen.y + 1) * target.height) / 2, 1e-6)
  }
  // Portal surfaces must be absent in both offscreen passes.
  assert.deepEqual(frames, [[], [], [1, 1]])
  const world = new Pair(wall, lab)
  view.render(camera, 'garage', 1, world)
  camera.position.set(0, 1.6, 0)
  camera.rotation.y = Math.PI / 2
  view.render(camera, 'lab', 2, world)
  assert.equal(composites, 3)
  assert.equal(inkTargets[1], inkTargets[0])
  assert.equal(inkTargets[2], inkTargets[0], 'both worlds share the illustrated view')
  assert.equal(targets.length, 2)
  assert.deepEqual(frames.slice(3), [[0], [0]])
  camera.position.copy(eye)
  view.render(camera, 'garage', 3, local)
  assert.equal(targets.length, 2, 'looking away skips both local views')
  camera.position.copy(wall.origin).addScaledVector(wall.normal, 0.01)
  camera.position.y += 1.66
  camera.rotation.y = -1.25
  view.render(camera, 'garage', 4, local)
  assert.deepEqual(targets[0].viewport.toArray(), [0, 0, targets[0].width, targets[0].height])
})

test('the same wall stays available from the workbench and the driveway end of the aisle', () => {
  const target = new Vector3(3.2, 1.25, 2.85)
  for (const eye of [new Vector3(-0.14, 1.66, -1.62), new Vector3(0.3, 1.66, 3.8)]) {
    const g = placement('garage', eye, target.clone().sub(eye).normalize())
    assert.ok(g)
    near(g.origin.x, 3.2)
    near(g.origin.z, 2.85)
    near(g.normal.x, -1)
  }
  assert.equal(placement('garage', new Vector3(4.5, 1.66, -3.64), new Vector3(1, 0, 0)), undefined)
})

test('world transit follows the eye into the gate and clears without changing the camera', () => {
  const transit = new PortalTransit()
  const camera = new PerspectiveCamera()
  const world = new Pair(wall, lab)
  camera.position.copy(eye)
  camera.rotation.y = -Math.PI / 2
  const approach = (depth: number) => {
    camera.position.x = wall.origin.x - depth
    return transit.update(camera, 'garage', world, 1, false)
  }
  assert.equal(approach(2), 0)
  assert.equal(approach(0.67), 0)
  near(approach(0.3625), 0.5)
  assert.equal(approach(0.06), 1)
  near(approach(0.3625), 0.5)
  assert.equal(approach(1.5), 0)
  const position = camera.position.clone()
  const orientation = camera.quaternion.clone()
  transit.cross(world.paths[0], 2)
  assert.equal(transit.update(camera, 'lab', world, 2, false), 1)
  near(transit.update(camera, 'lab', undefined, 2.17, false), 0.5)
  assert.ok(transit.update(camera, 'lab', undefined, 2.30, false) > 0)
  assert.equal(transit.update(camera, 'lab', world, 2.31, false), 0)
  assert.ok(position.equals(camera.position))
  assert.ok(orientation.equals(camera.quaternion))
})

test('transit leaves local links, off-axis views and reduced motion alone', () => {
  const transit = new PortalTransit()
  const camera = new PerspectiveCamera()
  camera.position.copy(eye)
  camera.position.x = wall.origin.x - 0.2
  const world = new Pair(wall, lab)
  const local = new Pair(wall, exits.garage[2])
  assert.equal(transit.update(camera, 'garage', world, 0, false), 0)
  camera.rotation.y = -Math.PI / 2
  assert.equal(transit.update(camera, 'garage', world, 1, true), 0)
  transit.cross(local.paths[0], 2)
  assert.equal(transit.update(camera, 'garage', local, 2, false), 0)
  transit.cross(world.paths[0], 3)
  assert.equal(transit.update(camera, 'lab', world, 3, true), 0)
  assert.equal(transit.update(camera, 'lab', world, 3.1, false), 0)
  camera.position.y += 3.2
  assert.equal(transit.update(camera, 'garage', world, 4, false), 0)
})
