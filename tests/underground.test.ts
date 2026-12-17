import assert from 'node:assert/strict'
import { test } from 'node:test'
import RAPIER from '@dimforge/rapier3d-compat'
import { Box3, Group, InstancedMesh, Mesh, Scene, Texture, Vector3 } from 'three'
import { plantRoom } from '../src/lab-botany'
import { tankLab } from '../src/lab-tank'
import { controlRoom } from '../src/lab-control'
import { specimenBank } from '../src/lab-bench'
import { kit } from '../src/lab-kit'
import { separator, tachometer } from '../src/lab-instruments'
import { toolRack } from '../src/lab-tools'
import { phoenixRow } from '../src/lab-phoenix'
import { LabActions } from '../src/lab-actions'
import { Motion, dt } from '../src/motion'
import { clear, exits, placement } from '../src/portals'
import { pitcherBed, gallery, sampler, controlChair, fixtures, consolePosition, passageBays, pods, reader, specimen } from '../src/underground-plan'

await RAPIER.init()
const walk = { forward: 1, right: 0, yaw: 0, sprint: false, jump: false }

test('each lab arrival supports a grounded two-metre walk from the portal', () => {
  for (const gate of exits.lab) {
    const start = gate.origin.clone().addScaledVector(gate.normal, 0.015)
    const sim = new Motion(start, 'lab')
    try {
      for (let i = 0; i < 28; i++) sim.step({ ...walk, yaw: gate.yaw + Math.PI }, [gate])
      assert.ok(gate.depth(sim.position) > 2, gate.id)
      assert.ok(sim.grounded, gate.id)
      assert.ok(Math.abs(gate.lateral(sim.position)) < 0.01, gate.id)
    } finally {
      sim.world.free()
    }
  }
})

test('walk straight through the passage into Mind Blowers and back without interacting', () => {
  const sim = new Motion({ x: 2, y: 0, z: -7 }, 'lab')
  try {
    const lab = new LabActions(sim)
    assert.equal(lab.hint({ x: 0, z: -3.05 }), '')
    for (const forward of [1, -1]) {
      for (let i = 0; i < 170; i++) {
        assert.equal(lab.hint(sim.position), '')
        sim.step({ ...walk, forward })
      }
      assert.ok(sim.grounded)
      if (forward === 1) assert.ok(sim.position.z < -19.5)
      else assert.ok(Math.abs(sim.position.z + 7) < 0.05)
    }
  } finally {
    sim.world.free()
  }
})

test('Phoenix tanks block walking and targeting only while deployed or moving', () => {
  const sim = new Motion({ x: 2, y: 0, z: 3 }, 'lab')
  try {
    const lab = new LabActions(sim)
    const shot = () => placement('lab', new Vector3(4, 1.65, 4.1), new Vector3(-1, 0, 0), [], lab.hidden)
    assert.equal(lab.lift, 0)
    assert.match(lab.hint(consolePosition), /Raise Phoenix/)
    assert.ok(pods.every((pod) => lab.hidden.has(pod)))
    assert.equal(shot()?.origin.x, -3)
    lab.use(consolePosition)
    assert.equal(shot(), undefined)
    for (let i = 0; i < 90; i++) lab.step(dt)
    assert.match(lab.hint(consolePosition), /Stow Phoenix/)
    for (let i = 0; i < 22; i++) sim.step(walk)
    assert.ok(sim.position.z > 2.9)
    lab.togglePhoenix()
    for (let i = 0; i < 90; i++) lab.step(dt)
    assert.ok(pods.every((pod) => lab.hidden.has(pod)))
    assert.equal(shot()?.origin.x, -3)
    for (let i = 0; i < 102; i++) sim.step(walk)
    assert.ok(sim.position.z < -4)
    lab.togglePhoenix()
    assert.equal(shot(), undefined)
    assert.ok(pods.every((pod) => !lab.hidden.has(pod)))
  } finally {
    sim.world.free()
  }
})

test('the memory reader cycles independently of Phoenix and keeps its selection across the lab', () => {
  const sim = new Motion({ x: reader.x, y: 0, z: reader.z + 1.4 }, 'lab')
  try {
    const lab = new LabActions(sim)
    assert.equal(lab.use({ x: 2, z: -18 }), false)
    assert.equal(lab.hint(sim.position, Math.PI), '')
    assert.equal(lab.use(sim.position, Math.PI), false)
    assert.match(lab.hint(sim.position), /Project memory/)
    assert.equal(lab.use(sim.position), true)
    assert.equal(lab.memory, 1)
    assert.match(lab.hint(sim.position), /Next memory/)
    assert.match(lab.hint(consolePosition), /Raise Phoenix/)
    lab.use(consolePosition)
    for (let i = 0; i < 100; i++) lab.step(dt)
    assert.equal(lab.memory, 1)
    lab.use(sim.position)
    assert.equal(lab.memory, 2)
    lab.use(sim.position)
    assert.equal(lab.memory, 3)
    assert.match(lab.hint(sim.position), /End projection/)
    lab.use(sim.position)
    assert.equal(lab.memory, 0)
    assert.equal(lab.lift, 1)
  } finally {
    sim.world.free()
  }
})

test('the C bays accept portals on the flat panels and reject the angled sills', () => {
  for (const { id, side, z } of passageBays) {
    const gate = exits.lab.find((e) => e.id === id)!
    assert.ok(clear(gate), id)
    const shoot = (at: number) => placement('lab', new Vector3(2, 1.65, at), new Vector3(side, 0, 0))
    assert.ok(shoot(z)?.origin.equals(gate.origin))
    assert.equal(shoot(z - 1.5), undefined)
    assert.equal(shoot(z + 1.5), undefined)
  }
})

test('the landing lift responds only while facing it, and can reverse partway through a trip', () => {
  const sim = new Motion({ x: specimen.x, y: 0, z: specimen.z + 1.49 }, 'lab')
  try {
    const lab = new LabActions(sim)
    assert.equal(lab.use(sim.position, Math.PI), false)
    assert.equal(lab.use({ x: 2, z: -15.5 }, -Math.PI / 2), false)
    assert.match(lab.hint(sim.position), /Send specimen/)
    lab.use(sim.position)
    for (let i = 0; i < 50; i++) lab.step(dt)
    assert.ok(lab.capsule > 0 && lab.capsule < 1)
    lab.use(sim.position)
    for (let i = 0; i < 55; i++) lab.step(dt)
    assert.equal(lab.capsule, 0)
    lab.use(sim.position)
    for (let i = 0; i < 100; i++) lab.step(dt)
    assert.equal(lab.capsule, 1)
    assert.match(lab.hint(sim.position), /Recall specimen/)
    assert.equal(lab.memory, 0)
    assert.equal(lab.lift, 0)
  } finally {
    sim.world.free()
  }
})

test('incubator scan is directional and independent of the tank lift', () => {
  const pos = { x: -1.12, y: 0, z: -3.8 }
  const sim = new Motion(pos, 'lab')
  try {
    const lab = new LabActions(sim)
    const toward = Math.PI / 2
    assert.equal(lab.use(pos, -toward), false)
    assert.equal(lab.use({ x: 1, z: pos.z }, toward), false)
    assert.equal(lab.scanning, true)
    assert.match(lab.hint(pos, toward), /Stop scan/)
    assert.equal(lab.reading(pos, toward), true)
    assert.equal(lab.use(pos, toward), true)
    assert.equal(lab.scanning, false)
    lab.use(consolePosition)
    for (let i = 0; i < 90; i++) lab.step(dt)
    assert.equal(lab.lift, 1)
    assert.match(lab.hint(pos, toward), /Scan incubator/)
    assert.equal(lab.use(pos, toward), true)
    assert.equal(lab.scanning, true)
  } finally {
    sim.world.free()
  }
})

test('the bench holds distinct solid tools that can move independently of their mounts', () => {
  const bench = new Group()
  const tools = toolRack(bench)
  bench.updateMatrixWorld()
  assert.equal(new Set(tools.map(t => t.name)).size, tools.length)
  for (const name of ['Adjustable wrench', 'Articulated grabber', 'Loop forceps', 'Inspection lens']) {
    const tool = tools.find(t => t.name === name)
    assert.ok(tool)
    const bounds = new Box3().setFromObject(tool, true)
    assert.ok(bounds.max.z - bounds.min.z > 0.06, name)
    assert.ok(bounds.min.z > 0.187 && bounds.max.z < 0.5, name)
    tool.traverse(obj => {
      if (obj instanceof Mesh) assert.ok(!obj.material.map, name)
    })
  }
  const lens = bench.getObjectByName('Inspection lens')!
  const original = lens.getWorldPosition(new Vector3())
  bench.getObjectByName('Adjustable wrench')!.position.z += 100
  assert.ok(lens.getWorldPosition(new Vector3()).equals(original))
})

test('the control chair and route switch have independent, persistent states', () => {
  const seat = { x: 12.6, y: 0, z: 3.26 }
  const desk = { x: 11.07, y: 0, z: 5.94 }
  const sim = new Motion(seat, 'lab')
  try {
    const lab = new LabActions(sim)
    assert.equal(lab.use(seat, 0), false)
    assert.equal(lab.use({ x: 12.6, z: 1.74 }, Math.PI), false)
    assert.match(lab.hint(seat, Math.PI), /Project network/)
    assert.equal(lab.use(seat, Math.PI), true)
    assert.equal(lab.projecting, true)
    assert.equal(lab.guiding, false)
    assert.match(lab.hint(desk, Math.PI), /Light route/)
    lab.use(desk, Math.PI)
    assert.equal(lab.guiding, true)
    assert.equal(lab.hint({ x: 8, z: 6.1 }, -Math.PI / 2), '')
    lab.use(consolePosition)
    for (let i = 0; i < 90; i++) lab.step(dt)
    assert.equal(lab.lift, 1)
    assert.match(lab.hint(seat, Math.PI), /Hide projection/)
    lab.use(seat, Math.PI)
    assert.equal(lab.projecting, false)
    assert.match(lab.hint(desk, Math.PI), /Turn off guide/)
    lab.use(desk, Math.PI)
    assert.equal(lab.guiding, false)
  } finally {
    sim.world.free()
  }
})

test('the short return stays open both ways, with a portal face on the control room wall', () => {
  const sim = new Motion({ x: 11.06, y: 0, z: 6.1 }, 'lab')
  try {
    for (const forward of [1, -1]) {
      for (let i = 0; i < 80; i++) sim.step({ ...walk, forward, yaw: Math.PI / 2 })
      assert.ok(sim.grounded)
      assert.ok(Math.abs(sim.position.z - 6.1) < 0.02)
      if (forward === 1) assert.ok(sim.position.x < 5.6)
      else assert.ok(sim.position.x > 10.77)
    }
    const west = placement('lab', new Vector3(11.02, 1.65, 3.62), new Vector3(-1, 0, 0))
    assert.ok(west && clear(west))
    assert.equal(placement('lab', new Vector3(11.07, 1.65, 6), new Vector3(0, 0, 1)), undefined)
  } finally {
    sim.world.free()
  }
})

const labTextures = { load: (name: string) => Object.assign(new Texture<HTMLImageElement>(), { name }) }

function walkFrom(x: number, z: number, yaw: number, steps: number) {
  const sim = new Motion({ x, y: 0, z }, 'lab')
  try {
    for (let i = 0; i < steps; i++) sim.step({ ...walk, yaw })
    assert.ok(sim.grounded && Math.abs(sim.position.y - 0.915) < 0.025)
    return sim.position
  } finally {
    sim.world.free()
  }
}

test('Control equipment stops the player while the gap behind the chair stays walkable', () => {
  const west = walkFrom(11.75, 2.34, Math.PI / 2, 50)
  assert.ok(west.x > 9.89 && west.x < 9.94)
  const east = walkFrom(12.25, 2.95, -Math.PI / 2, 50)
  assert.ok(east.x > 13.93 && east.x < 13.97)
  const behind = walkFrom(11, 6.91, -Math.PI / 2, 60)
  assert.ok(behind.x > 13.13 && behind.x < 13.19)
  assert.ok(Math.abs(behind.z - 6.91) < 0.01)
  const desk = walkFrom(11.07, 5.97, Math.PI, 40)
  assert.ok(desk.z > 7.12 && desk.z < 7.17)
  const seat = walkFrom(12.6, 3.8, Math.PI, 40)
  assert.ok(seat.z > 4.59 && seat.z < 4.64)
})

test('Control uses separate solid props and keeps the central glass clear above the desk', () => {
  const scene = new Scene()
  controlRoom(scene, labTextures)
  scene.updateMatrixWorld()
  const bounds = (name: string) => {
    const object = scene.getObjectByName(name)
    assert.ok(object, name)
    return new Box3().setFromObject(object, true)
  }
  scene.traverse(obj => {
    if (obj instanceof Mesh && obj.material.map)
      assert.ok(['Woven orbit', 'Scan glass', 'Valve pinout'].includes(obj.name), obj.name)
  })
  const seat = bounds('Control chair')
  assert.ok(Math.abs(seat.getCenter(new Vector3()).x - controlChair.x) < 0.02)
  assert.ok(seat.max.y < 2.63 && seat.min.z > controlChair.z - 0.73)
  for (const name of ['Left lever', 'Right lever', 'Tethered plug', 'Cable reel', 'Power cell 1',
    'Power cell 2', 'Isolation handle', 'Contact halo', 'Contact pad 0', 'Portrait 0']) {
    assert.ok(bounds(name).getSize(new Vector3()).z > 0.03, name)
  }
  for (const name of ['Cell panel', 'Cable dock', 'Tube tester', 'Patch bay']) {
    const [x, y, z, w, h, d] = fixtures.find(f => f[6] === name.toLowerCase())!
    const hull = new Box3().setFromCenterAndSize(new Vector3(x, y, z), new Vector3(w, h, d))
    assert.ok(hull.expandByScalar(0.01).containsBox(bounds(name)), name)
  }
  assert.ok(bounds('Scan glass').getSize(new Vector3()).z > 0.1)
  assert.ok(bounds('Receiver').max.y < bounds('tanks display').min.y)
  const glass = bounds('Canopy pane 2')
  assert.ok(glass.max.x - glass.min.x > 2)
  scene.traverse(obj => {
    if (!obj.name.endsWith(' display')) return
    const box = bounds(obj.name)
    assert.ok(box.max.y < 1.77 || box.max.x < 11.46 || box.min.x > 13.11, obj.name)
  })
})

test('the sampling probe can reverse in flight and collects only after reaching the bath', () => {
  const pos = { x: sampler.x + 1.46, y: 0, z: sampler.z }
  const sim = new Motion(pos, 'lab')
  try {
    const lab = new LabActions(sim)
    const toward = Math.PI / 2
    assert.equal(lab.use(pos, -toward), false)
    assert.equal(lab.use({ x: 13.7, z: pos.z }, toward), false)
    assert.match(lab.hint(pos, toward), /Lower sampling/)
    assert.equal(lab.use(pos, toward), true)
    for (let i = 0; i < 50; i++) lab.step(dt)
    assert.ok(lab.probe > 0 && lab.probe < 1)
    assert.equal(lab.sampled, false)
    assert.match(lab.hint(pos, toward), /Retract sampling/)
    lab.use(pos, toward)
    for (let i = 0; i < 51; i++) lab.step(dt)
    assert.equal(lab.probe, 0)
    lab.use(pos, toward)
    for (let i = 0; i < 120; i++) lab.step(dt)
    assert.equal(lab.probe, 1)
    assert.equal(lab.sampled, true)
    lab.use(pos, toward)
    lab.step(dt)
    assert.equal(lab.sampled, true)
    for (let i = 0; i < 120; i++) lab.step(dt)
    assert.equal(lab.sampled, false)
    assert.equal(lab.capsule, 0)
    assert.equal(lab.lift, 0)
    assert.equal(lab.scanning, true)
  } finally {
    sim.world.free()
  }
})

test('the tank mat stays walkable between solid equipment and both exits', () => {
  const console = walkFrom(12.5, -4.45, Math.PI / 2, 36)
  assert.ok(console.x > 11.18 && console.x < 11.27, String(console.x))
  const cart = walkFrom(11.6, -6.31, -Math.PI / 2, 24)
  assert.ok(cart.x > 11.77 && cart.x < 11.84, String(cart.x))
  const bank = walkFrom(9.55, -6.19, 0, 24)
  assert.ok(bank.z > -6.65 && bank.z < -6.57, String(bank.z))
  const cage = walkFrom(11.49, -0.91, Math.PI / 2, 28)
  assert.ok(cage.x > 10.4 && cage.x < 10.47, String(cage.x))
  assert.ok(walkFrom(11.66, -10.19, Math.PI, 155).z > 0.9)
  assert.ok(walkFrom(11.66, 1.21, 0, 155).z < -9.83)
})

test('the tank lab has freestanding equipment and a tether that follows the probe', () => {
  const scene = new Scene()
  const update = tankLab(scene, labTextures)
  const sim = new Motion({ x: 11.72, y: 0, z: -4.5 }, 'lab')
  try {
    const lab = new LabActions(sim)
    update(lab, 1, true)
    scene.updateMatrixWorld()
    const bounds = (name: string) => {
      const obj = scene.getObjectByName(name)
      assert.ok(obj, name)
      return new Box3().setFromObject(obj, true)
    }
    const before = bounds('Sampling probe')
    const prints: string[] = []
    scene.traverse(obj => {
      if (obj instanceof Mesh && obj.material.map) prints.push(obj.material.map.name)
    })
    assert.deepEqual(prints.sort(), ['decal', 'mat', 'scope'].map(name => '/artwork/tank-' + name + '.webp'))
    assert.ok(bounds('Sampling mat').max.y < 0.02)
    assert.ok(bounds('Sample bath').containsBox(bounds('Bell plankton')))
    const plankton = bounds('Bell plankton')
    update(lab, 8, true)
    assert.ok(plankton.equals(bounds('Bell plankton')))
    update(lab, 8, false)
    assert.ok(!plankton.equals(bounds('Bell plankton')))
    const pointer = bounds('Probe readout')
    for (const name of ['Scissor gate', 'Bypass', 'Blue reservoir 2', 'Yellow gas cylinder', 'Wheeled vacuum pump',
      'Sample depth indicator', 'Gallery stairs', 'West catwalk', 'North catwalk']) {
      const size = bounds(name).getSize(new Vector3())
      assert.ok(Math.min(size.x, size.y, size.z) > 0.045, name)
    }
    lab.use(sim.position, Math.PI / 2)
    lab.step(2)
    update(lab, 2, true)
    scene.updateMatrixWorld()
    const after = bounds('Sampling probe')
    assert.ok(pointer.min.y - bounds('Probe readout').min.y > 0.3)
    assert.ok(before.min.y - after.min.y > 2.3)
    assert.ok(after.min.y < bounds('Sample bath').max.y && after.min.y > 1)
    assert.ok(bounds('Probe tether').intersectsBox(after))
  } finally {
    sim.world.free()
  }
})

test('the stairs reach the catwalk above Botany and descend to the original floor', () => {
  const sim = new Motion({ x: gallery.x, y: 0, z: -2.63 }, 'lab')
  try {
    const until = (yaw: number, done: () => boolean) => {
      for (let i = 0; i < 160 && !done(); i++) sim.step({ ...walk, yaw })
      assert.ok(done(), JSON.stringify(sim.position))
    }
    until(0, () => sim.position.z < -8.67)
    assert.ok(Math.abs(sim.position.y - gallery.height - 0.915) < 0.04)
    until(Math.PI / 2, () => sim.position.x < 7.72)
    until(Math.PI, () => sim.position.z > -3.2)
    assert.ok(sim.grounded && sim.position.y > 4)
    until(0, () => sim.position.z < -8.68)
    until(-Math.PI / 2, () => sim.position.x > gallery.x - 0.06)
    until(Math.PI, () => sim.position.z > -2.55)
    assert.ok(sim.grounded && Math.abs(sim.position.y - 0.915) < 0.035)
  } finally {
    sim.world.free()
  }
})

test('Botany shelf and hose stop the player while the mat, grate and both entrances stay clear', () => {
  const shelf = walkFrom(9.25, -17.46, Math.PI / 2, 36)
  assert.ok(shelf.x > 7.87 && shelf.x < 7.93)
  const reel = walkFrom(8.97, -12.06, Math.PI, 35)
  assert.ok(reel.z < -10.29 && reel.z > -10.35)
  assert.ok(walkFrom(11.75, -12.5, Math.PI, 52).z > -8.7)
  assert.ok(walkFrom(11.75, -8.6, 0, 52).z < -12.4)
  assert.ok(walkFrom(9.2, -12.19, -Math.PI / 2, 34).x > 11.6)
  assert.ok(walkFrom(5.98, -15.5, -Math.PI / 2, 42).x > 9)
  assert.ok(walkFrom(14.55, -18, Math.PI / 2, 53).x < 10.7)
})

test('each Botany specimen is an independent 3D assembly with modeled foliage', () => {
  const scene = new Scene()
  plantRoom(scene, labTextures)
  scene.updateMatrixWorld()
  const plants: Group[] = []
  scene.traverse(obj => {
    if (obj instanceof Mesh && obj.material.map) {
      assert.match(obj.parent!.name, /^(Eye flower mat|Seed packet|Field study)$/)
    }
    if (obj instanceof Group && obj.userData.species) plants.push(obj)
  })
  assert.equal(plants.length, 33)
  assert.equal(new Set(plants.map(p => p.name)).size, plants.length)
  assert.equal(new Set(plants.map(p => p.userData.species)).size, 6)
  for (const plant of plants) {
    const size = new Box3().setFromObject(plant, true).getSize(new Vector3())
    assert.ok(Math.min(size.x, size.y, size.z) > 0.39, plant.name)
  }
  const [a, b] = plants.filter(p => p.userData.species === 'orchid')
  const before = new Box3().setFromObject(b, true)
  a.position.x += 1
  scene.updateMatrixWorld()
  assert.ok(new Box3().setFromObject(b, true).equals(before))
})

test('the Botany lamp opens the trumpets, reverses during growth and leaves the specimen lift alone', () => {
  const pos = { x: pitcherBed.x, y: 0, z: pitcherBed.z + 1.96 }
  const sim = new Motion(pos, 'lab')
  try {
    const state = new LabActions(sim)
    const scene = new Scene()
    const update = plantRoom(scene, labTextures)
    const crown = scene.getObjectByName('Trumpet crown')!
    const lever = scene.getObjectByName('Grow lamp lever')!
    const wheel = scene.getObjectByName('Extractor blades')!
    const drops = scene.getObjectByName('Irrigation drops')
    assert.ok(drops instanceof InstancedMesh)
    const height = (time: number) => {
      update(state, time, true)
      scene.updateMatrixWorld()
      return new Box3().setFromObject(crown, true).max.y
    }
    const closed = height(0)
    const off = lever.rotation.x
    const paused = drops.instanceMatrix.array.slice()
    update(state, 1, false)
    assert.notEqual(wheel.rotation.z, 0)
    assert.notDeepEqual(drops.instanceMatrix.array, paused)
    assert.equal(state.hint(pos, Math.PI), '')
    assert.equal(state.use(pos, Math.PI), false)
    assert.equal(state.use({ ...pos, z: pos.z + 1 }, 0), false)
    assert.match(state.hint(pos), /Turn on grow lamp/)
    assert.equal(state.use(pos), true)
    state.step(0.7)
    assert.ok(height(1) > closed)
    assert.ok(wheel.rotation.z === 0)
    assert.notEqual(lever.rotation.x, off)
    assert.deepEqual(drops.instanceMatrix.array, paused)
    assert.match(state.hint(pos), /Turn off grow lamp/)
    state.use(pos)
    state.step(0.8)
    assert.equal(height(2), closed)
    assert.equal(lever.rotation.x, off)
    state.use(pos)
    state.step(2)
    assert.equal(state.bloom, 1)
    assert.ok(height(3) > closed + 0.31 && height(3) < 3.46)
    assert.equal(height(3), height(12))
    assert.equal(state.capsule, 0)
    assert.equal(state.probe, 0)
  } finally {
    sim.world.free()
  }
})

test('the bench motor coasts and its switch never overrides a player facing Phoenix', () => {
  const pos = { x: 5.24, y: 0, z: -4.29 }
  const sim = new Motion(pos, 'lab')
  try {
    const lab = new LabActions(sim)
    const bench = -Math.PI / 2
    assert.match(lab.hint(pos, -bench), /Raise Phoenix/)
    assert.match(lab.hint(pos, bench), /Start centrifuge/)
    assert.match(lab.hint({ ...pos, x: 3.2 }, bench), /Raise Phoenix/)
    assert.equal(lab.use(pos, bench), true)
    lab.step(0.1)
    assert.ok(lab.lid > 0 && lab.lid < 1)
    assert.equal(lab.rotorSpeed, 0)
    lab.step(0.6)
    assert.equal(lab.lid, 1)
    assert.ok(lab.rotorSpeed > 0 && lab.rotorSpeed < 1)
    assert.equal(lab.lift, 0)
    assert.match(lab.hint(pos, bench), /Stop centrifuge/)
    lab.use(pos, bench)
    const angle = lab.rotorAngle
    lab.step(0.1)
    assert.ok(lab.rotorAngle > angle)
    assert.equal(lab.lid, 1)
    lab.step(2)
    assert.equal(lab.rotorSpeed, 0)
    assert.equal(lab.lid, 0)
    assert.equal(lab.scanning, true)
  } finally {
    sim.world.free()
  }
})

test('the specimen trace responds to rotor speed even with its sweep held still', () => {
  const bench = new Group()
  const monitor = specimenBank(bench, kit(bench))
  const trace = bench.getObjectByName('Specimen pulse')!
  monitor(0, 0)
  const idle = trace.scale.y
  monitor(0, 1)
  assert.ok(trace.scale.y > idle)
  monitor(2.1, 0)
  assert.equal(trace.scale.y, idle)
})

test('the physical tachometer follows the motor even with reduced motion', () => {
  const sim = new Motion({ x: 5.2, y: 0, z: -4.29 }, 'lab')
  try {
    const bench = new Group()
    const needle = tachometer(bench, 0, 0, 0)
    const update = separator(bench, needle)
    const rotor = bench.getObjectByName('Vial carousel')!
    const cover = bench.getObjectByName('Cover hinge')!
    const state = new LabActions(sim)
    update(state, false)
    const idle = needle.rotation.z
    assert.ok(cover.rotation.x < 0)
    state.spinning = true
    for (let i = 0; i < 100; i++) state.step(dt)
    update(state, false)
    assert.ok(needle.rotation.z < idle)
    assert.ok(Math.abs(cover.rotation.x) < 1e-6)
    assert.ok(rotor.rotation.y > 0)
    const running = needle.rotation.z
    update(state, true)
    assert.equal(rotor.rotation.y, 0)
    assert.equal(needle.rotation.z, running)
    assert.ok(new Box3().setFromObject(needle, true).getSize(new Vector3()).z > 0.01)
  } finally {
    sim.world.free()
  }
})

test('Phoenix has a broken shell at the passage, an empty center and three suited occupants', () => {
  const scene = new Group()
  const update = phoenixRow(scene)
  update(1, 0, false)
  const row = scene.getObjectByName('Phoenix lift')!
  const shell = row.getObjectByName('Shattered glass')!
  const domes = row.children.filter(o => o.name === 'Phoenix dome')
  const figures = row.children.filter(o => o.name.startsWith('Clone '))
  assert.equal(shell.position.z, pods[4][2])
  assert.deepEqual(domes.map(o => o.position.z), pods.slice(0, 4).map(p => p[2]))
  assert.deepEqual(figures.map(o => o.position.z), [pods[0][2], pods[1][2], pods[3][2]])
  update(1, 11, true)
  const still = figures.map(o => o.position.y)
  update(1, 23, true)
  assert.deepEqual(figures.map(o => o.position.y), still)
  update(1, 23, false)
  assert.notDeepEqual(figures.map(o => o.position.y), still)
  update(0, 23, false)
  assert.equal(row.visible, false)
  scene.updateMatrixWorld()
  assert.ok(new Box3().setFromObject(shell).max.y < 0)
})

test('floating Phoenix clones clear the tray, glass and rounded cap', () => {
  const scene = new Group()
  const update = phoenixRow(scene)
  const point = new Vector3()
  for (const time of [0, 2, 4, 6, 8, 10, 12, 14, 16]) {
    update(1, time, false)
    scene.updateMatrixWorld()
    for (const size of ['adult', 'child', 'small']) {
      const figure = scene.getObjectByName('Clone ' + size)!
      let low = Infinity, radiusSq = 0
      figure.traverse(node => {
        if (!(node instanceof Mesh)) return
        const positions = node.geometry.attributes.position
        for (let i = 0; i < positions.count; i++) {
          point.fromBufferAttribute(positions, i).applyMatrix4(node.matrixWorld)
          low = Math.min(low, point.y)
          // Above the straight wall, measure from the centre of the hemisphere.
          const dx = point.x - figure.position.x, dz = point.z - figure.position.z
          const dy = Math.max(0, point.y - 2.272)
          radiusSq = Math.max(radiusSq, dx * dx + dy * dy + dz * dz)
        }
      })
      assert.ok(low > 0.295 && radiusSq > 0 && radiusSq < 0.559 ** 2, size + ' at ' + time)
    }
  }
})
