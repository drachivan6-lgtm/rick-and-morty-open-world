import { test } from 'node:test'
import assert from 'node:assert/strict'
import RAPIER from '@dimforge/rapier3d-compat'
import { Ray, Vector3 } from 'three'
import { Motion, dt } from '../src/motion'
import { residenceDoors } from '../src/doors'
import { placement, Passage, exits } from '../src/portals'
import {
  front,
  patio,
  flight,
  passage,
  bedroom,
  study,
  studyDoor,
  studyWindow,
  bedroomDoor,
  telescope,
  cupboard,
  drawers,
  diningPot,
  umbrellaStand,
  shedDoors,
  shedFront,
  refrigerator,
} from '../src/house-plan'

await RAPIER.init()
function walker(x: number, z: number) {
  const sim = new Motion({ x, y: 0, z })
  function walk(right: number, forward: number, steps: number) {
    for (let i = 0; i < steps; i++) sim.step({ right, forward, yaw: 0, jump: false, sprint: false })
    return sim.position
  }
  walk(0, 0, 2)
  return { sim, walk }
}

test('Both rear arches connect to the lounge at walking speed', () => {
  const dining = walker(8.7, -3.39)
  assert.ok(dining.walk(0, 1, 123).z < -12.5)
  const kitchen = walker(4.693, -3.64)
  assert.ok(kitchen.walk(0, 1, 122).z < -12.7)
  assert.ok(kitchen.walk(1, 0, 53).x > 8.61)
  assert.ok(kitchen.walk(0, -1, 121).z > -4.18)
})

test('The planter shields the courtyard window and leaves portal space on each side', () => {
  const aim = (z: number) => placement('garage', new Vector3(6, 1.65, z), new Vector3(-1, 0, 0))
  assert.equal(aim(1.448), undefined)
  for (const z of [0, 2.95]) assert.equal(aim(z)?.origin.x, 3.4)
})

test('A portal fits the exposed galley wall and misses the counter, glass and cabinetry', () => {
  const aim = (x: number, z: number) => placement('garage', new Vector3(x, 1.66, z), new Vector3(-1, 0, 0))
  const gate = aim(4.99, -10.04)
  assert.ok(gate)
  assert.equal(gate.origin.x, 3.48)
  assert.equal(gate.normal.x, 1)
  assert.ok(aim(5.65, -11.44), 'barn print')
  assert.ok(aim(5.65, -13.017), 'flower plates')
  assert.equal(aim(5.65, -14.7), undefined, 'chair and cup shelf')
  assert.equal(aim(5, -7.42), undefined)
  assert.equal(aim(5, -8.97), undefined)
  assert.equal(aim(10.49, -4.99), undefined)
})
for (const [i, solid] of [front, patio].entries()) {
  test(solid[6] + ' door blocks movement, opens, then waits for a clear threshold before closing', () => {
    const door = residenceDoors()[i]
    const direction = i ? 1 : -1
    const { sim, walk } = walker(solid[0], solid[2] + direction * 1.17)
    assert.ok((walk(0, direction, 23).z - solid[2]) * direction > 0.33)
    const advance = () => {
      for (let j = 0; j < 46; j++) {
        if (door.advance(dt, sim.position)) sim.placeDoor(door)
        walk(0, 0, 1)
      }
    }
    door.open = true
    advance()
    assert.equal(door.progress, 1)
    assert.ok(Math.abs(walk(0, direction, 5).z - solid[2]) < 0.08)
    door.open = false
    advance()
    assert.ok(door.progress > 0)
    walk(0, -direction, 16)
    advance()
    assert.equal(door.progress, 0)
    door.open = true
    advance()
    assert.ok((walk(0, direction, 33).z - solid[2]) * direction < -1)
  })
}
test('The umbrella stand stops a walk into the mirror but leaves the stair approach clear', () => {
  const [x, , z, , , depth] = umbrellaStand
  const approach = walker(x, -3.8).walk(0, -1, 30)
  assert.ok(approach.z < z - depth / 2 - 0.29 && approach.z > z - depth / 2 - 0.36)
  const turn = walker(front[0], -2.78).walk(1, 0, 40)
  assert.ok(turn.x > flight.x - 0.3)
})
test('Aim follows the sliding leaf, and rejects the fixed pane when open', () => {
  const doors = residenceDoors()
  const shoot = (x: number) =>
    placement(
      'garage',
      new Vector3(x, 1.65, -14.47),
      new Vector3(0.998, 0, -0.474).normalize(),
      doors,
    )
  assert.equal(shoot(12.55), undefined)
  doors[1].open = true
  for (let i = 0; i < 50; i++) doors[1].advance(dt, { x: 12, z: -10 })
  assert.equal(shoot(12.55)?.wall[6], 'garden wall')
  assert.equal(shoot(11.21), undefined)
})

test('The street is open: a straight walk passes the old ends and leads back to the driveway', () => {
  const { walk } = walker(0, 13.7)
  const west = walk(-1, 0, 345)
  assert.ok(west.x < -23.5 && Math.abs(west.z - 13.7) < 0.05)
  const east = walk(1, 0, 900)
  assert.ok(east.x > 39.7 && Math.abs(east.z - 13.7) < 0.05)
  assert.ok(Math.abs(walker(0, 13.7).walk(0, 1, 204).z + 1.6) < 0.1)
})

test('The old intersections, neighboring lawns and rear garden are closed even with a running jump', () => {
  for (const [x, z, direction, limit] of [
    [-19.3, 13.7, 1, 10.01],
    [35.5, 13.7, 1, 10.01],
    [-10, 13.7, 1, 10.01],
    [30, 13.7, 1, 10.01],
    [0, 13.7, -1, 17.47],
    [12, -27, 1, -30.67],
    [16, -27, 1, -30.67],
  ]) {
    const { sim } = walker(x, z)
    for (let i = 0; i < 78; i++)
      sim.step({ right: 0, forward: direction, yaw: 0, jump: i === 15, sprint: true })
    assert.ok(Math.abs(sim.position.z - limit) < 0.06, 'Stopped at ' + JSON.stringify(sim.position))
  }
})

test('The lawn extends past the old wall to the rear corner shed and the open ground beside it', () => {
  const shedDoor = walker(-2.7, -16.5).walk(0, 1, 200)
  assert.ok(Math.abs(shedDoor.z + 27.1) < 0.05)
  const besideShed = walker(1.32, -16.5).walk(0, 1, 200)
  assert.ok(Math.abs(besideShed.z + 30.67) < 0.05)
})

test('Both shed leaves clear the walk to the bench and stop for a player in the doorway', () => {
  const { sim, walk } = walker(-2.7, -25.75)
  const doors = residenceDoors().filter(d => shedDoors.includes(d.solid))
  assert.equal(doors.length, 2)
  function swingDoors(open: boolean) {
    for (const door of doors) door.open = open
    for (let i = 0; i < 46; i++) {
      for (const door of doors) if (door.advance(dt, sim.position)) sim.placeDoor(door)
      walk(0, 0, 1)
    }
  }
  swingDoors(true)
  assert.ok(doors.every(d => d.progress === 1))
  assert.ok(Math.abs(walk(0, 1, 60).z + 29.31) < 0.08)
  assert.ok(Math.abs(walk(0, -1, 25).z - shedFront) < 0.15)
  swingDoors(false)
  assert.ok(doors.every(d => d.blocked))
  swingDoors(true)
  assert.ok(walk(0, -1, 24).z > -25.9)
  swingDoors(false)
  assert.ok(doors.every(d => d.progress === 0))
})

test('Both side paths run from the front garden to the open lawn and back', () => {
  for (const x of [-4.06, 26.55]) {
    const { walk } = walker(x, 2)
    assert.ok(walk(0, 1, 299).z < -20)
    assert.ok(walk(0, -1, 299).z > 1.9)
  }
})

test('Both side yards stay inside the property and only inward garden faces support a link', () => {
  for (const dir of [-1, 1]) {
    const x = dir < 0 ? -4 : 26
    const limit = dir < 0 ? -5 : 27
    assert.ok(Math.abs(walker(x, 6).walk(dir, 0, 45).x - (limit - dir * 0.332)) < 0.05)
    for (const z of [-19, -25]) {
      assert.equal(placement('garage', new Vector3(x, 1.65, z), new Vector3(dir, 0, 0))?.wall[6], 'garden wall')
    }
  }
  for (const x of [-19.3, 35.5])
    assert.equal(placement('garage', new Vector3(x, 1.65, 13.7), new Vector3(0, 0, -1)), undefined)
})

test('A local link between the garage and the kitchen can be walked both ways', () => {
  const wall = placement('garage', new Vector3(4.84, 1.66, -10.04), new Vector3(-1, 0, 0))
  assert.ok(wall)
  const garage = exits.garage[0]
  const { sim } = walker(2.435, garage.origin.z)
  const cross = (path: Passage, right: number) => {
    for (let i = 0; i < 22; i++) {
      const before = sim.position
      sim.step({ right, forward: 0, yaw: 0, sprint: false, jump: false }, [garage, wall])
      if (path.crosses(before, sim.position)) {
        sim.transfer(path, sim)
        return
      }
    }
    assert.fail('Failed to reach ' + path.to.wall[6])
  }
  cross(new Passage(garage, wall), 1)
  assert.ok(Math.abs(sim.position.z + 10.04) < 0.01)
  for (let i = 0; i < 9; i++)
    sim.step({ right: 1, forward: 0, yaw: 0, sprint: false, jump: false }, [garage, wall])
  cross(new Passage(wall, garage), -1)
  assert.ok(Math.abs(sim.position.z - garage.origin.z) < 0.01)
})

for (const sprint of [false, true]) {
  test('Turn in from the front door and climb and descend without jumping, sprint=' + sprint, () => {
    const { sim, walk } = walker(front[0], -2.78)
    const pos = walk(1, 0, 37)
    assert.ok(Math.abs(pos.x - flight.x) < 0.1)
    for (const direction of [1, -1]) {
      let last = sim.position
      for (let i = 0; i < 164; i++) {
        sim.step({ right: 0, forward: direction, yaw: 0, sprint, jump: false })
        const p = sim.position
        assert.ok(Math.abs(p.y - last.y) < 0.13, 'Unexpected step in camera height')
        if (direction === 1 ? p.z < -9.4 : p.z > -2.73) break
        last = p
      }
      if (direction === 1) {
        assert.ok(sim.position.z < -9.4 && Math.abs(sim.position.y - 4.114) < 0.02)
        assert.ok(sim.grounded)
      } else assert.ok(sim.position.z > -2.73 && Math.abs(sim.position.y - 0.914) < 0.02)
    }
  })
}
test('Cross under the stairs, enter Rick’s room and walk back to the foyer at ground level', () => {
  for (const offset of [-0.2, 0, 0.2]) {
    const { walk } = walker(front[0], passage.z + offset)
    const hall = walk(1, 0, 74)
    assert.ok(Math.abs(hall.x - bedroom.x) < 0.04)
    assert.ok(Math.abs(hall.y - 0.914) < 0.015)
    const desk = walk(0, -1, 88)
    assert.ok(desk.z > -1.6 && desk.z < -1)
    assert.ok(Math.abs(desk.y - 0.914) < 0.015)
    assert.ok(Math.abs(walk(0, 1, 88).z - hall.z) < 0.05)
    assert.ok(Math.abs(walk(-1, 0, 74).x - front[0]) < 0.05)
  }
})

test('The telescope stops a walk into the tripod and leaves a passage to the desk', () => {
  const [x, , z, width, , depth] = telescope
  const { walk } = walker(x, z - 1.5)
  assert.ok(Math.abs(walk(0, -1, 28).z - (z - depth / 2 - 0.332)) < 0.02)
  const aisle = walk(1, 0, 13)
  assert.ok(aisle.x > x + width / 2 + 0.332)
  assert.ok(walk(0, -1, 16).z > z)
})

test('Jerry’s closed door stops travel on the opposite side of the downstairs hall', () => {
  const door = residenceDoors().find(d => d.solid === studyDoor)!
  const { sim, walk } = walker(study.x, passage.z + 0.35)
  door.open = false
  for (let i = 0; i < 44; i++) {
    if (door.advance(dt, sim.position)) sim.placeDoor(door)
    walk(0, 0, 1)
  }
  assert.equal(door.progress, 0)
  const stop = walk(0, 1, 30)
  assert.ok(Math.abs(stop.z - (study.z + studyDoor[3] / 2 + 0.332)) < 0.02)
  assert.ok(Math.abs(stop.y - 0.914) < 0.015)
})

test('The man cave door swings inward, waits at the threshold and lets the player return', () => {
  const door = residenceDoors().find(d => d.solid === studyDoor)!
  const { sim, walk } = walker(study.x, -7.46)
  function move(open: boolean) {
    door.open = open
    for (let i = 0; i < 44; i++) {
      if (door.advance(dt, sim.position)) sim.placeDoor(door)
      walk(0, 0, 1)
    }
  }
  assert.ok(door.open)
  assert.equal(door.progress, 1)
  assert.ok(door.z < study.z)
  assert.ok(Math.abs(walk(0, 1, 15).z - study.z) < 0.13)
  move(false)
  assert.ok(door.blocked)
  move(true)
  assert.equal(door.progress, 1)
  assert.ok(walk(0, 1, 24).z < -10.16)
  move(false)
  assert.equal(door.progress, 0)
  move(true)
  assert.ok(walk(0, -1, 37).z > -7.8)
})

test('The route from the desk passes the recliner and reaches the glazed yard window', () => {
  const { walk } = walker(24.77, -10.12)
  assert.ok(walk(-1, 0, 61).x < 20.25)
  assert.ok(Math.abs(walk(0, 1, 70).z + 13.913) < 0.02, 'loveseat')
  const aisle = walk(1, 0, 28)
  assert.ok(Math.abs(aisle.x - studyWindow.x) < 0.12)
  assert.ok(Math.abs(walk(0, 1, 32).z + 15.108) < 0.02, 'glass')
})

test('Both ends and both sides of the dining table have a continuous walking route', () => {
  const { walk } = walker(8.7, -3.22)
  assert.ok(walk(1, 0, 58).x > 12.98)
  assert.ok(walk(0, 1, 53).z < -7.15)
  assert.ok(walk(-1, 0, 58).x < 8.77)
  assert.ok(walk(0, -1, 53).z > -3.3)
})

test('The dining room planter stops the player but leaves the lounge arch clear', () => {
  const [x, , z, , , depth] = diningPot
  const { walk } = walker(x, -6.94)
  assert.ok(Math.abs(walk(0, 1, 21).z - (z + depth / 2 + 0.332)) < 0.02)
  assert.ok(walk(-1, 0, 23).x < 9.2)
  assert.ok(walk(0, 1, 26).z < -9.1)
})

test('Walk behind the sofa table and around the angled chair to the TV', () => {
  const { walk } = walker(9.03, -8.97)
  assert.ok(walk(0, 1, 45).z < -12.21)
  assert.ok(walk(1, 0, 19).x > 10.36)
  assert.ok(walk(0, -1, 42).z > -9.23)
  assert.ok(walk(1, 0, 66).x > 15.26)
  assert.ok(walk(0, 1, 41).z < -12.16)
})

test('The patio grill leaves a through path between the slider and the yard', () => {
  const { walk } = walker(patio[0], -16.01)
  assert.ok(walk(0, 1, 48).z < -19.54)
  assert.ok(walk(0, -1, 40).z > -16.67)
  const grillStop = walk(1, 0, 40)
  assert.ok(grillStop.x > 15.1 && grillStop.x < 15.3)
  assert.ok(walk(-1, 0, 56).x < 11.1)
})

test('The downstairs bedroom can be closed from the hall, reopened and entered', () => {
  const door = residenceDoors().find((d) => d.solid === bedroomDoor)!
  const { sim, walk } = walker(21, -7.72)
  const move = (toggled: boolean) => {
    door.open = toggled
    for (let i = 0; i < 42; i++) {
      if (door.advance(dt, sim.position)) sim.placeDoor(door)
      walk(0, 0, 1)
    }
  }
  move(false)
  assert.equal(door.progress, 0)
  assert.ok(walk(0, -1, 36).z < -6.37)
  walk(0, 1, 16)
  move(true)
  assert.equal(door.progress, 1)
  assert.ok(walk(0, -1, 38).z > -5.8)
})

test('All four drawers extend independently and pause when the aisle is occupied', () => {
  const doors = residenceDoors()
  for (const solid of drawers) {
    const drawer = doors.find((d) => d.solid === solid)!
    drawer.open = true
    for (let i = 0; i < 40; i++) drawer.advance(dt, { x: 5.16, z: solid[2], y: 0.91 })
    assert.ok(drawer.blocked)
    assert.ok(drawer.progress > 0 && drawer.progress < 1)
    for (let i = 0; i < 40; i++) drawer.advance(dt, { x: 4.7, z: solid[2], y: 0.91 })
    assert.equal(drawer.progress, 1)
    assert.equal(drawer.x, solid[0] - 0.397)
    assert.ok(doors.every((d) => !drawers.includes(d.solid) || d === drawer || d.progress === 0))
    drawer.open = false
    for (let i = 0; i < 40; i++) drawer.advance(dt, { x: 4.7, z: solid[2] })
    assert.equal(drawer.x, solid[0])
  }
})

test('Storage panels pivot about the same hinge for aiming and physics', () => {
  for (const solid of [refrigerator, cupboard]) {
    const door = residenceDoors().find((d) => d.solid === solid)!
    door.open = true
    for (let i = 0; i < 40; i++) door.advance(dt, { x: 5, z: -3.7 })
    assert.equal(door.progress, 1)
    const hinge = new Vector3(solid[0], solid[1], solid[2] - solid[5] / 2)
    const ray = new Ray(hinge, new Vector3(0, 0, 1))
    assert.ok(door.localRay(ray).origin.distanceTo(hinge) < 1e-6)
    assert.ok(Math.abs(door.localRay(ray).direction.x) > 0.999)
  }
})

test('The crashed cruiser blocks the lawn, leaving a route around it to the front entrance', () => {
  const { walk } = walker(8.1, 9.5)
  const stop = walk(0, 1, 52)
  assert.ok(stop.z > 6.98 && stop.z < 7.07)
  assert.ok(walk(0, -1, 8).z > 7.5)
  assert.ok(Math.abs(walk(1, 0, 98).x - front[0]) < 0.05)
  const entrance = walk(0, 1, 140)
  assert.ok(entrance.z < -1.2 && entrance.z > -1.4)
  // The door projects farther than the skirt on the house side.
  const door = walker(7.1, 0.4).walk(0, -1, 40)
  assert.ok(door.z > 1.7 && door.z < 1.95)
})
