import { balcony, level } from './upstairs-plan'
import * as T from 'three'
import { residenceDoors } from './doors'
import { front, patio, bedroom, bedroomDoor, study, studyDoor, cupboard, refrigerator, drawers, shed, shedFront, shedDoors } from './house-plan'
import type { Motion } from './motion'
import { texture } from './workshop'
import { golfChannel } from './man-cave'
import { addJerry } from './jerry-smith'
import { JerryRoutine, television as caveDisplay } from './jerry-routine'
import type { Point } from './portals'
import { display } from './media'
import { frontRotation } from './daylight'
import { limitPointLights } from './occlusion'

export function houseActions(scene: T.Scene, sim: Motion) {
  const doors = residenceDoors()
  // Sparse diagonal highlights move with the glass instead of the camera.
  const glazing = texture(256, 384, (c) => {
    c.fillStyle = '#92ced8'
    c.fillRect(0, 0, 256, 384)
    c.fillStyle = '#ffffff'
    for (const offset of [0, 32]) {
      c.beginPath()
      c.moveTo(20 + offset, 302)
      c.lineTo(188 + offset, 64)
      c.lineTo(206 + offset, 64)
      c.closePath()
      c.fill()
    }
  })
  function block(
    parent: T.Object3D,
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    color: string,
    glass = false,
  ) {
    const mesh = new T.Mesh(
      new T.BoxGeometry(w, h, d),
      new T.MeshStandardMaterial({
        color: glass ? '#ffffff' : color,
        map: glass ? glazing : null,
        transparent: glass,
        opacity: glass ? 0.23 : 1,
        depthWrite: !glass,
        roughness: 0.65,
      }),
    )
    // At arm's length the pane can fill the screen. Skip distant lamps
    // on the glass and frame just as we do for the rest of the house.
    mesh.material.onBeforeCompile = limitPointLights
    mesh.position.set(x, y, z)
    mesh.receiveShadow = true
    parent.add(mesh)
  }
  const entry = new T.Group()
  const rotation = frontRotation(scene).value
  rotation.set(1, 0)
  entry.position.set(front[0], 0, front[2])
  const brown = '#754834',
    silver = '#736762',
    brass = '#d5a248',
    white = '#ffefcf'
  // The door is one collision leaf. Build the stiles around two real panes.
  block(entry, 0, 0.598, 0, front[3], 1.196, front[5], brown)
  block(entry, 0, 2.243, 0, front[3], 0.174, front[5], brown)
  block(entry, 0, 1.676, 0, 0.072, 0.96, front[5], brown)
  for (const s of [-1, 1]) {
    const x = s * 0.196
    block(entry, s * 0.351, 0.64, -0.052, 0.033, 0.918, 0.021, '#9e6139')
    block(entry, 0, 0.64 + s * 0.442, -0.052, 0.674, 0.034, 0.021, s < 0 ? '#bd7d4a' : '#593326')
    block(entry, s * 0.473, 1.676, 0, 0.234, 0.96, front[5], brown)
    block(entry, x, 1.676, 0, 0.277, 0.872, 0.017, '#a4c0c6', true)
    for (const sign of [-1, 1]) {
      block(entry, x + sign * 0.146, 1.676, 0, 0.036, 0.96, 0.116, '#54342a')
      block(entry, x, 1.676 + sign * 0.448, 0, 0.256, 0.064, 0.116, '#54342a')
    }
  }
  block(scene, front[0], 2.376, -1.68, front[3] + 0.205, 0.112, 0.254, white)
  for (const s of [-1, 1]) {
    block(scene, front[0] + s * (front[3] / 2 + 0.054), 1.165, -1.68, 0.105, 2.33, 0.244, white)
    block(entry, 0, 0.487, s * 0.057, 0.577, 0.128, 0.03, silver)
    block(entry, 0, 0.487, s * 0.076, 0.486, 0.053, 0.015, '#bba894')
    block(entry, -0.464, 1.014, s * 0.06, 0.135, 0.238, 0.035, brass)
    const knob = new T.Mesh(new T.SphereGeometry(0.072, 16, 12), new T.MeshStandardMaterial({ color: brass }))
    knob.material.onBeforeCompile = limitPointLights
    knob.position.set(-0.464, 1.014, s * 0.119)
    entry.add(knob)
  }
  // The cached sun map should exclude the whole opening. The moving
  // daylight projection adds the light through the panes and open gap.
  for (const piece of entry.children) piece.castShadow = true
  scene.add(entry)
  function leaf(x: number, z: number, width: number) {
    const g = new T.Group()
    g.position.set(x, 0, z)
    for (const s of [-1, 1]) {
      block(g, s * (width / 2 - 0.03), 1.237, 0, 0.059, 2.474, 0.062, silver)
      block(g, 0, 1.237 + s * 1.201, 0, width, 0.072, 0.062, silver)
    }
    block(g, 0, 1.237, 0, width - 0.09, 2.401, 0.015, '#98dcdf', true)
    scene.add(g)
    return g
  }
  function slidingDoor(panel: typeof patio, elevation: number) {
    const fixed = leaf(panel[0] - panel[3], panel[2] - 0.099, panel[3])
    const slider = leaf(panel[0], panel[2], panel[3])
    fixed.position.y = slider.position.y = elevation
    for (const s of [-1, 1])
      block(slider, panel[3] / 2 - 0.081, 1.146, s * 0.062, 0.063, 0.361, 0.094, '#4c4542')
    return slider
  }
  const groups = [
    entry,
    slidingDoor(patio, 0),
    slidingDoor(balcony, level),
    ...doors.slice(3).map((door) => scene.getObjectByName(door.solid[6])!),
  ]
  const names = [
    'front door',
    'patio door',
    'balcony door',
    'bedroom door',
    'man cave door',
    'refrigerator',
    'cupboard',
    ...drawers.map(() => 'drawer'),
    ...shedDoors.map(() => 'shed doors'),
  ]
  const switches = [
    { name: 'kitchen', x: 3.498, z: -4.635, yaw: Math.PI / 2 },
    { name: 'living room', x: 14.056, z: -8.697, yaw: Math.PI },
  ].map(({ name, x, z, yaw }) => {
    const plate = new T.Group()
    plate.position.set(x, 1.352, z)
    plate.rotation.y = yaw
    block(plate, 0, 0, 0, 0.139, 0.214, 0.027, '#fff3ce')
    block(plate, 0, 0, 0.016, 0.072, 0.113, 0.012, '#765b56')
    const rocker = new T.Group()
    block(rocker, 0, 0, 0, 0.054, 0.096, 0.043, '#ffb451')
    rocker.position.z = 0.036
    rocker.rotation.x = 0.32
    plate.add(rocker)
    scene.add(plate)
    const fixtures = scene.children.filter((o) => o.userData.circuit === name)
    return { name, plate, rocker, fixtures, on: true }
  })
  const hit = new T.Vector3()
  const bounds = new T.Box3()
  function nearby(camera: T.Camera, look: T.Vector3) {
    const ray = new T.Ray(camera.position, look)
    let target = -1,
      distance = 2.32
    for (const [i, control] of switches.entries()) {
      const point = control.plate.position
      if (
        ray.distanceToPoint(point) < 0.19 &&
        camera.position.distanceTo(point) < 1.9 &&
        (i === 0 ? camera.position.x > point.x : camera.position.z < point.z)
      )
        return doors.length + 1 + i
    }
    for (let i = 3; i < doors.length; i++) {
      const door = doors[i]
      const [x, y, z, w, h, d] = door.solid
      const eye = camera.position
      const hallDoor = door.solid === bedroomDoor || door.solid === studyDoor
      if (hallDoor) {
        const opening = door.solid === studyDoor ? study : bedroom
        const dz = eye.z - opening.z
        if (Math.abs(eye.x - opening.x) < 0.99 && Math.abs(dz) < 2.06 && dz * look.z < 0 && Math.abs(look.z) > 0.64)
          return i
      } else if (shedDoors.includes(door.solid)) {
        if (eye.z < shedFront && Math.abs(eye.x - shed[0]) > shed[3] / 2) continue
      } else {
        if (eye.x < 4.1 || eye.x > 6.49) continue
        if (door.solid === cupboard && eye.z > -4.17) continue
        if (door.solid === refrigerator && eye.z < -5.44) continue
      }
      bounds.min.set(x - w / 2 - 0.055, y - h / 2 - 0.007, z - d / 2 - 0.017)
      bounds.max.set(x + w / 2 + 0.055, y + h / 2 + 0.007, z + d / 2 + 0.017)
      const local = door.localRay(ray)
      // Also allow aiming into the open storage bay to close the panel.
      for (const test of door.progress > 0 && !hallDoor ? [local, ray] : [local]) {
        if (test.intersectBox(bounds, hit) && hit.distanceTo(test.origin) < distance) {
          target = i
          distance = hit.distanceTo(test.origin)
        }
      }
    }
    return target
  }
  // Station card for the space weather channel.
  const map = texture(768, 432, (c) => {
    const sky = c.createLinearGradient(0, 0, 0, 432)
    sky.addColorStop(0, '#1b1053')
    sky.addColorStop(1, '#da477a')
    c.fillStyle = sky
    c.fillRect(0, 0, 768, 432)
    c.fillStyle = '#ffeed1'
    for (let i = 0; i < 196; i++)
      c.fillRect((i * 409) % 768, (13 * i * i + 231) % 432, 2 + (i % 3), 2 + (i % 3))
    c.fillStyle = '#ffb944'
    c.beginPath()
    c.arc(508, 194, 128, 0, 2 * Math.PI)
    c.fill()
    c.strokeStyle = '#ffed87'
    c.lineWidth = 19
    c.beginPath()
    c.ellipse(508, 194, 245, 48, -0.41, 0, Math.PI * 2)
    c.stroke()
    c.font = 'bold 34px monospace'
    c.fillStyle = '#fff'
    c.fillText('CH  42', 32, 56)
    c.fillStyle = '#1f204f'
    c.fillRect(0, 345, 768, 87)
    c.fillStyle = '#55ffe0'
    c.fillText('RINGSIDE WEATHER', 32, 400)
  })
  const screen = new T.Mesh(new T.PlaneGeometry(display.width, display.height), new T.MeshBasicMaterial({ map }))
  screen.position.set(display.x, display.y, display.z)
  screen.rotation.y = -Math.PI / 2
  screen.visible = false
  const indicator = new T.Mesh(new T.SphereGeometry(0.007, 10, 6), new T.MeshBasicMaterial({ color: '#ff553c' }))
  indicator.position.set(16.825, 0.841, -11.273)
  const { screen: golf, birdie } = golfChannel()
  const jerry = new JerryRoutine()
  const actor = addJerry(scene)
  const caveRemote = actor.remote.position
  const golfTarget = doors.length + switches.length + 1
  scene.add(screen, indicator, golf)
  function target(camera: T.Camera) {
    const { x, z } = camera.position
    const look = camera.getWorldDirection(new T.Vector3())
    if (camera.position.y > 2.9) {
      const dz = balcony[2] - z
      return Math.abs(x - balcony[0]) < 1.46 &&
        Math.abs(dz) < 1.92 &&
        Math.abs(look.z) > 0.41 &&
        (look.z * dz > 0 || Math.abs(dz) < 0.51)
        ? 2
        : -1
    }
    if (
      Math.abs(x - front[0]) < 1.07 &&
      Math.abs(z + 1.68) < 2.06 &&
      Math.abs(look.z) > 0.41 &&
      (look.z * (-1.68 - z) > 0 || Math.abs(z + 1.68) < 0.51)
    )
      return 0
    if (
      Math.abs(x - patio[0]) < 1.46 &&
      Math.abs(z + 15.46) < 1.92 &&
      Math.abs(look.z) > 0.41 &&
      (look.z * (-15.46 - z) > 0 || Math.abs(z + 15.46) < 0.51)
    )
      return 1
    if (
      x > 11 &&
      x < 17.34 &&
      Math.abs(z + 12.22) < 1.81 &&
      (look.x > 0.63 || (Math.hypot(x - 13.55, z + 11.93) < 1.42 && look.y < -0.46))
    )
      return doors.length
    if (x > caveDisplay.x && x < 25.94 && z < -8.68 && z > -15.44) {
      const t = (caveDisplay.x - x) / look.x
      if (t > 0 && Math.abs(z + t * look.z - caveDisplay.z) < caveDisplay.width / 2 + 0.12 &&
          Math.abs(camera.position.y + t * look.y - caveDisplay.y) < caveDisplay.height / 2 + 0.12)
        return golfTarget
      if (camera.position.distanceTo(caveRemote) < 1.92 &&
          new T.Ray(camera.position, look).distanceToPoint(caveRemote) < 0.23)
        return golfTarget
    }
    return nearby(camera, look)
  }
  return {
    doors,
    jerry,
    switches,
    get weatherOn() { return screen.visible },
    get golfOn() { return golf.visible },
    animateJerry(reduced = false) {
      birdie.visible = jerry.putt > 12.76 && jerry.putt < 15.55
      actor.update(jerry, reduced)
    },
    hint(camera: T.Camera) {
      const i = target(camera)
      if (i < 0) return ''
      if (i === golfTarget) return golf.visible ? 'E   Turn TV off' : 'E   Turn TV on'
      if (i === doors.length) return screen.visible ? 'E   Turn TV off' : 'E   Turn TV on'
      if (i > doors.length) {
        const sw = switches[i - doors.length - 1]
        return 'E   Turn ' + sw.name + ' lights ' + (sw.on ? 'off' : 'on')
      }
      const door = doors[i]
      if (door.blocked) return 'Stand clear of the ' + names[i]
      if (door.progress !== Number(door.open)) return ''
      const open = door.open
      return 'E   ' + (open ? 'Close ' : 'Open ') + names[i]
    },
    use(camera: T.Camera) {
      const i = target(camera)
      if (i < 0) return false
      if (i === golfTarget) golf.visible = !golf.visible
      else if (i === doors.length) {
        screen.visible = !screen.visible
        indicator.material.color.set(screen.visible ? '#68ffc5' : '#ff553c')
      } else if (i > doors.length) {
        const sw = switches[i - doors.length - 1]
        sw.on = !sw.on
        sw.rocker.rotation.x *= -1
        for (const fixture of sw.fixtures) {
          if (fixture instanceof T.PointLight) fixture.userData.switchedOff = !sw.on
          else fixture.visible = sw.on
        }
      } else if (shedDoors.includes(doors[i].solid)) {
        const open = !doors[i].open
        for (const door of doors) if (shedDoors.includes(door.solid)) door.open = open
      } else doors[i].open = !doors[i].open
      return true
    },
    step(dt: number, player?: Point, portal?: Point) {
      if (jerry.step(dt, golf.visible, player, portal, doors)) golf.visible = true
      doors.forEach((door, i) => {
        if (!door.advance(dt, sim.position, jerry)) return
        groups[i].position.set(door.x, groups[i].position.y, door.z)
        groups[i].rotation.y = door.yaw
        if (door.solid === front) rotation.set(Math.cos(door.yaw), Math.sin(door.yaw))
        sim.placeDoor(door)
      })
    },
    get report() {
      return (
        doors
          .slice(0, 3)
          .map((d) => d.progress.toFixed(2))
          .join(' ') +
        ' TV ' +
        (screen.visible ? 'on' : 'off') +
        ' golf ' + (golf.visible ? 'on' : 'off') +
        ' ' +
        doors
          .slice(3)
          .map((d) => d.solid[6] + ' ' + d.progress.toFixed(2))
          .join(' ') +
        ' ' +
        switches.map((sw) => sw.name + ' ' + (sw.on ? 'on' : 'off')).join(' ')
      )
    },
  }
}
