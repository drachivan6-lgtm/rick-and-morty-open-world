import { insideDen } from './jerry-routine'
import { houseActions } from './house-actions'
import { drawAll, loadAssets, nextFrame, waitForGPU } from './warmup'
import * as T from 'three'
import RAPIER from '@dimforge/rapier3d-compat'
import { underground } from './underground'
import { LabActions } from './lab-actions'
import { type Room } from './layout'
import { Pair, Passage, Portals, exits, placement } from './portals'
import { PortalTransit } from './portal-transit'
import { PortalView } from './portal-view'
import { loadArt } from './art'
import { KitchenWalk } from './kitchen-walk'
import { garage } from './garage'
import { Motion, dt, eyeOffset } from './motion'
import type { Mixer } from './audio'
import { touchControls } from './touch'
import { Soundscape } from './soundscape'
import { openWorld, type Warp } from './town'

const canvas = document.querySelector('canvas')!
const menu = document.querySelector('main')!
const play = menu.querySelector('button')!
const status = document.querySelector('#error')!
const aim = document.querySelector<HTMLElement>('#aim')!
const debug = document.querySelector('pre')!

export async function main(audio: Mixer) {
  await RAPIER.init()
  const worlds = { garage: new Motion(), lab: new Motion({ x: 1.08, y: 0, z: -3.5 }, 'lab') }
  let room: Room = 'garage'
  let sim = worlds[room]
  const params = new URLSearchParams(location.search)
  const seed = Number(params.get('seed') ?? crypto.getRandomValues(new Uint32Array(1))[0]) >>> 0
  const delay = Math.max(0.38, Number(params.get('delay') ?? 0) / 1000 || 0)
  const portals = new Portals(seed, delay)
  const notice = document.querySelector<HTMLElement>('#notice')!
  let until = 0
  let ending: { pair: Pair; start: number } | undefined
  // During the one interpolation interval spanning a crossing, keep rendering
  // the source side until the eye (not just the physics body) crosses.
  let crossing: Passage | undefined
  let transfers = 0
  let started = false
  const renderer = new T.WebGLRenderer({ canvas, antialias: true })
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = T.PCFShadowMap
  renderer.shadowMap.autoUpdate = false
  renderer.shadowMap.needsUpdate = true
  const scenes = { garage: new T.Scene(), lab: new T.Scene() }
  const walk = new KitchenWalk()
  const breeze = await garage(scenes.garage, walk)
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)')
  const house = houseActions(scenes.garage, worlds.garage)
  const lab = new LabActions(worlds.lab)
  await nextFrame()
  const { animateLab, art } = await loadAssets(async () => {
    const models = loadArt(scenes, worlds)
    const animateLab = underground(scenes.lab)
    return { animateLab, art: await models }
  })
  const soundscape = new Soundscape(audio, house, lab, walk, art)
  // The open world around the street: town, collectibles and fast travel.
  const town = openWorld(scenes.garage, {
    tell: (message, seconds) => tell(message, seconds),
    cue: (name, volume, rate) => audio.cue(name, volume, rate),
  })
  const transit = new PortalTransit()
  const portalView = new PortalView(renderer, scenes)
  const camera = new T.PerspectiveCamera(67, 1, 0.04, 130)
  let redraw = true
  function resize() {
    redraw = true
    camera.aspect = innerWidth / innerHeight
    camera.updateProjectionMatrix()
    // Limit the cost of the multisampled scene and portal views on high-DPI screens.
    const pixels = document.documentElement.classList.contains('touch') ? 1280 * 720 : 1920 * 1080
    const budget = Math.sqrt(pixels / (innerWidth * innerHeight))
    renderer.setPixelRatio(Math.min(devicePixelRatio, 1.6, budget))
    renderer.setSize(innerWidth, innerHeight, false)
  }
  resize()
  window.addEventListener('resize', resize)
  const lines = new T.LineSegments(
    new T.BufferGeometry(),
    new T.LineBasicMaterial({ color: 0x50ffab, depthTest: false, transparent: true, opacity: 0.8 }),
  )
  lines.frustumCulled = false
  lines.visible = false

  // Settle the controller on the floor before the first input, without
  // advancing game time, NPC routines or the opening gesture.
  worlds.garage.placeBeth(walk.pose)
  worlds.garage.placeJerry(house.jerry)
  for (let i = 0; i < 3 && !sim.grounded; i++)
    sim.step({ forward: 0, right: 0, yaw: 0, sprint: false, jump: false })

  const keys = new Set<string>()
  let yaw = 0.88,
    pitch = -0.185,
    playing = false,
    jump = false
  let previousTime = performance.now(),
    lag = 0,
    time = 0
  const prev = new T.Vector3().copy(sim.position)
  const curr = prev.clone()
  const portrait = matchMedia('(orientation: portrait)')
  const touch = touchControls({
    look,
    turnItem: art.turnProp,
    primary: () => activate('left'),
    release: () => art.equipment.release(),
    link: () => activate('right'),
    clear,
    use,
    jump: () => { jump = true },
    item: () => switchItem(1, performance.now()),
    inspect: () => {
      if (touch.inspecting) {
        audio.cue('draw', 0.13, 1.14)
        tell('Swipe to turn the item · Tap Inspect to finish', 3)
      } else until = 0
    },
    light,
    sound: () => document.querySelector<HTMLInputElement>('#sound-toggle')!.click(),
    pause,
  })
  portrait.addEventListener('change', () => {
    if (portrait.matches && touch.active) pause()
  })
  function pause() {
    if (!playing) return
    redraw = true
    playing = false
    audio.play(false)
    keys.clear()
    if (touch.active) touch.hide()
    art.equipment.release()
    jump = false
    menu.hidden = false
    aim.hidden = true
    menu.querySelector('h1')!.textContent = 'PAUSED'
    play.querySelector('span')!.textContent = 'Resume'
    if (document.pointerLockElement === canvas) document.exitPointerLock()
  }
  function lockError() {
    audio.play(false)
    status.textContent = 'Mouse capture failed. Click again or open in a desktop browser.'
  }
  play.onclick = async () => {
    const touchMode = document.documentElement.classList.contains('touch')
    if (touchMode && portrait.matches) return
    status.textContent = ''
    audio.unlock()
    if (touchMode) {
      touch.select(art.equipment.selected)
      touch.show()
      startPlaying()
      return
    }
    try {
      await canvas.requestPointerLock()
    } catch {
      lockError()
    }
  }
  document.addEventListener('pointerlockerror', lockError)
  document.addEventListener('pointerlockchange', () => {
    if (touch.active) return
    if (document.pointerLockElement === canvas) startPlaying()
    else pause()
  })
  function startPlaying() {
    playing = true
    audio.play(true)
    if (!started) {
      started = true
      audio.cue('draw', 0.26)
      tell(touch.active ? 'Aim at a clear wall and tap Portal to visit the lab'
        : 'Left click a clear wall to visit the lab  ·  Right click to link  ·  R to clear', 3)
    }
    previousTime = performance.now()
    menu.hidden = true
    aim.hidden = false
    status.textContent = ''
  }
  window.addEventListener('blur', pause)
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) pause()
  })
  window.addEventListener('mousemove', (e) => {
    if (playing && !touch.active) look(e.movementX, e.movementY)
  })
  function look(dx: number, dy: number) {
    // Fast spins make Chromium report huge or bogus movement values. Drop the
    // spikes and cap the rest so one event can never flip the view.
    if (!Number.isFinite(dx) || !Number.isFinite(dy) || Math.abs(dx) > 600 || Math.abs(dy) > 600) return
    dx = T.MathUtils.clamp(dx, -180, 180)
    dy = T.MathUtils.clamp(dy, -180, 180)
    art.turn(dx, dy)
    yaw -= dx * 0.002
    if (yaw > Math.PI) yaw -= Math.PI * 2
    else if (yaw < -Math.PI) yaw += Math.PI * 2
    pitch = T.MathUtils.clamp(pitch - dy * 0.002, -1.5, 1.5)
  }
  function clear() {
    town.gun.close()
    art.interrupt()
    if (!portals.active && (portals.pending || portals.anchor)) audio.cue('fold', 0.38, 1.18)
    portals.close()
    until = 0
  }
  function light() {
    audio.cue('click', 0.22)
    tell(art.cycle(), 0.9)
  }
  function use() {
    art.interrupt()
    if (room === 'lab') {
      if (!lab.use(curr, yaw)) return reject('Face a nearby lab control')
      until = 0
    } else {
      const action = town.use(curr, time)
      if (action && action !== 'info') travel(action)
      else if (!action && !house.use(camera) && !art.inspect(time, camera.position)) {
        const away = camera.position.x < -34 || camera.position.x > 49 || camera.position.z > 18
        reject(away ? 'Nothing to use here' : camera.position.x > 3.4 && camera.position.z < 0
          ? 'Look at a nearby object to interact' : 'Move closer to the workbench')
      }
    }
  }
  // A portal ring in the town or in another dimension moves the player there.
  function travel(to: Warp) {
    audio.cue('cross', 0.64, 1.04)
    worlds.garage.teleport({ x: to.x, y: 0, z: to.z })
    curr.copy(worlds.garage.position)
    prev.copy(curr)
    yaw = to.yaw
    pitch = -0.185
    redraw = true
    tell(to.message, 4)
  }
  audio.onMute = message => tell(message, 1)
  window.addEventListener('keydown', (e) => {
    if (e.code === 'F3' && !play.disabled) {
      e.preventDefault()
      if (!e.repeat) {
        redraw = true
        debug.hidden = !debug.hidden
        lines.visible = !debug.hidden
      }
    }
    if (!playing) return
    if (e.code === 'Escape') {
      pause()
      return
    }
    if (!e.repeat && e.code === 'KeyR') clear()
    if (!e.repeat && e.code === 'KeyQ' && room === 'garage') {
      audio.cue('draw', 0.3, 1.25)
      tell(town.gun.cycle(), 3)
    }
    if (!e.repeat && e.code === 'KeyL') light()
    if (!e.repeat && e.code === 'KeyF') audio.cue('draw', 0.13, 1.14)
    if (!e.repeat && e.code === 'KeyE') use()
    keys.add(e.code)
    if (e.code === 'Space' && !e.repeat) jump = true
  })
  window.addEventListener('wheel', (event) => {
    if (!playing || !event.deltaY) return
    if (keys.has('KeyF')) art.turnProp(event.deltaY)
    else switchItem(event.deltaY, event.timeStamp)
  })
  function switchItem(delta: number, timestamp: number) {
    if (art.equipment.scroll(delta, timestamp)) {
      if (touch.active) touch.select(art.equipment.selected)
      audio.cue('draw', 0.32)
      until = 0
    }
  }
  window.addEventListener('keyup', (e) => keys.delete(e.code))
  function tell(message: string, seconds = 1.5) {
    notice.textContent = message
    until = time + seconds
  }
  function reject(message: string) {
    audio.cue('deny', 0.27)
    tell(message)
  }
  function aimAt() {
    // A turn and a click can both arrive between animation frames.
    const direction = new T.Vector3(0, 0, -1).applyEuler(new T.Euler(pitch, yaw, 0, 'YXZ'))
    return room === 'garage' ? placement(room, camera.position, direction, house.doors)
      : placement(room, camera.position, direction, [], lab.hidden)
  }
  document.addEventListener('contextmenu', (e) => e.preventDefault())
  window.addEventListener('mouseup', (e) => {
    if (e.button === 0) art.equipment.release()
  })
  document.addEventListener('mousedown', (e) => {
    if (!playing || document.pointerLockElement !== canvas) return
    if (e.button === 0 || e.button === 2) activate(e.button === 2 ? 'right' : 'left')
  })
  function activate(button: 'left' | 'right') {
    art.interrupt()
    if (!art.equipment.portalReady) {
      if (button === 'left') art.equipment.press(time)
      return
    }
    if (room === 'garage' && town.gun.mode > 0) {
      const issue = town.gun.fire(curr, yaw, time)
      if (issue) return reject(issue)
      audio.cue('launch', 0.62, 1 + Math.random() * 0.08)
      art.trigger(time)
      tell('Portal to ' + town.gun.label + ' open. Walk through it (R closes it).', 3.5)
      return
    }
    const site = aimAt()
    if (!site) return reject('Aim at a clear wall')
    const issue = portals.request(site, time, button)
    if (issue) return reject(issue)
    audio.cue('launch', 0.62, (button === 'right' ? 1.16 : 0.97) + Math.random() * 0.06)
    if (!portals.pending) audio.cue('signal', 0.32, 1.22, site.origin)
    ending = undefined
    art.trigger(time)
    if (!portals.pending) tell(touch.active ? 'Aim elsewhere and tap Portal to finish the link'
      : 'Left click another spot to complete the link', 3)
    else if (!portals.forming(room, time).length) tell('Retuning portal…', Math.min(delay, 10))
    else until = 0
  }
  const down = (key: string) => Number(keys.has(key))
  function frame(now: number) {
    const elapsed = Math.max(0, now - previousTime)
    previousTime = now
    requestAnimationFrame(frame)
    if (!playing && !redraw) return
    redraw = false
    const forward = down('KeyW') - down('KeyS') + touch.motion.forward
    const right = down('KeyD') - down('KeyA') + touch.motion.right
    const inspecting = keys.has('KeyF') || touch.inspecting
    if (playing) {
      lag += Math.min(0.1, elapsed / 1000)
      while (lag >= dt) {
        crossing = undefined
        lab.step(dt)
        prev.copy(curr)
        const paths = portals.active?.inRoom(room) ?? []
        walk.step(dt, room === 'garage' ? curr : undefined)
        worlds.garage.placeBeth(walk.pose)
        const denPortal = portals.active?.inRoom('garage').find(path => insideDen(path.from.origin))
        house.step(dt, room === 'garage' ? curr : undefined, denPortal?.from.origin)
        worlds.garage.placeJerry(house.jerry)
        const jumped = jump && sim.grounded
        sim.step(
          {
            forward,
            right,
            yaw,
            jump,
            sprint: touch.motion.sprint || keys.has('ShiftLeft') || keys.has('ShiftRight'),
          },
          paths.map((path) => path.from),
          portals.forming(room, time).map((fx) => fx.gate),
        )
        jump = false
        curr.copy(sim.position)
        soundscape.travel(room, prev, curr, sim.grounded, jumped)
        const view = paths.find((path) => path.crosses(prev, curr))
        if (view) {
          audio.cue('cross', 0.64, view.to.room === 'lab' ? 0.93 : 1.04)
          room = view.to.room
          sim.transfer(view, worlds[room])
          sim = worlds[room]
          yaw += view.rotation
          curr.copy(sim.position)
          crossing = view
          prev.copy(view.map(prev))
          transit.cross(view, time + dt)
          portals.crossed()
          transfers++
          ending = undefined
          until = 0
        }
        art.routine.step(dt, room, yaw, view, portals.active)
        time += dt
        lag -= dt
      }
    }
    camera.position.lerpVectors(prev, curr, lag / dt)
    camera.position.y += eyeOffset
    camera.rotation.set(pitch, yaw, 0, 'YXZ')
    const openings = portals.active?.inRoom(room) ?? []
    const spill = openings.map(({ from }) =>
      Math.max(
        0,
        1 -
          Math.hypot(
            camera.position.x - from.origin.x,
            camera.position.z - from.origin.z,
            camera.position.y - from.origin.y - 1.65,
          ) /
            3.45,
      ),
    )
    art.update(
      time,
      room,
      camera,
      sim.grounded && (forward !== 0 || right !== 0),
      spill,
      inspecting,
      sim.grounded,
      reducedMotion.matches,
      room === 'lab' && lab.reading(curr, yaw),
    )
    house.animateJerry(reducedMotion.matches)
    animateLab(lab, time, reducedMotion.matches)
    breeze(time, room === 'garage' ? camera.position : undefined, reducedMotion.matches)
    const warp = town.update(time, curr, yaw, playing && room === 'garage', reducedMotion.matches)
    if (warp) travel(warp)
    const previous = portals.active
    const opening = portals.pending?.from
    const issue = portals.update(room, curr, time, (view, index) => portalView.preview(camera, view, index))
    if (issue) reject(issue)
    const pair = portals.active
    if (playing) soundscape.update(room, curr, yaw, time, pair?.inRoom(room) ?? [])
    if (pair && previous !== pair) {
      audio.cue('open', 0.49, pair.local ? 1.12 : 1, opening?.origin)
      if (opening)
        art.portalOpened(
          time,
          opening.room,
          opening.origin,
          pair.local ? (opening === pair.left ? pair.right : pair.left).origin : undefined,
        )
      console.info('[portal]', { seed, room, exit: pair.local ? 'local' : pair.right.id })
    }
    if (previous && !pair) {
      audio.cue('fold', 0.46)
      ending = { pair: previous, start: time }
    }
    const job = portals.pending
    let fx = portals.forming(room, time)
    if (ending) {
      const size = 1 - (time - ending.start) / 0.21
      if (size > 0) fx = ending.pair.inRoom(room).map((v, i) => ({ gate: v.from, size, secondary: i === 1 }))
      else ending = undefined
    }
    const targeting = playing && art.equipment.portalReady
    const candidate = targeting ? aimAt() : undefined
    aim.hidden = !targeting || inspecting
    aim.classList.toggle('valid', !!candidate)
    let hint = playing && time >= until
      ? (room === 'garage' ? town.hint(curr) || house.hint(camera) : lab.hint(curr, yaw))
      : ''
    if (touch.active && hint) hint = hint.replace(/^E\s+(?:·\s+)?/, 'Use · ')
    if (hint && notice.textContent !== hint) notice.textContent = hint
    notice.hidden = !playing || (time >= until && !hint)
    if (!debug.hidden) {
      if (lines.parent !== scenes[room]) scenes[room].add(lines)
      const { vertices } = sim.world.debugRender()
      let attr = lines.geometry.getAttribute('position')
      if (!attr || attr.array.length !== vertices.length) {
        lines.geometry.dispose()
        lines.geometry = new T.BufferGeometry()
        attr = new T.BufferAttribute(vertices, 3)
        lines.geometry.setAttribute('position', attr)
      } else {
        attr.array.set(vertices)
        attr.needsUpdate = true
      }
    }
    if (!debug.hidden || params.has('telemetry')) {
      const view = pair?.inRoom(room)[0]
      debug.textContent = [
        'WORLD   ' + (room === 'garage' ? 'Garage A' : 'Underground B'),
        'FRAME   ' + elapsed.toFixed(1) + ' ms',
        'XYZ     ' +
          curr
            .toArray()
            .map((n) => n.toFixed(3))
            .join(' '),
        'STATE   ' + (playing ? 'active' : 'paused') + ' / ' + (sim.grounded ? 'ground' : 'air'),
        'LOOK    ' + yaw.toFixed(3) + ' ' + pitch.toFixed(3),
        'PORTAL  ' +
          (job
            ? 'preparing'
            : portals.closing
              ? 'closing'
              : view
                ? 'open'
                : portals.anchor
                  ? 'waiting'
                  : 'idle'),
        'TARGET  ' + (candidate?.id ?? 'blocked'),
        'PAIR    ' + (pair?.local ? 'local · left ↔ right' : view ? view.from.id + ' → ' + view.to.id : '—'),
        'SEED    ' + seed + '   TRIPS  ' + transfers,
        'ART     ' + art.report,
        'MORTY   ' + art.routine.position.x.toFixed(2) + ' ' + art.routine.position.z.toFixed(2),
        'HOUSE   ' + house.report,
        'JERRY   ' + house.jerry.activity + ' lean ' + house.jerry.lean.toFixed(2),
        'BREEZE  ' + (reducedMotion.matches ? 'still' : 'active'),
      ].join('\n')
    }
    let pull = 0
    if (crossing && crossing.to.depth(camera.position) < 0) {
      const reverse = new Passage(crossing.to, crossing.from)
      camera.position.copy(reverse.map(camera.position))
      camera.rotation.y -= crossing.rotation
      pull = transit.update(camera, crossing.from.room, pair, time, reducedMotion.matches)
      portalView.render(camera, crossing.from.room, time, pair)
      camera.position.copy(crossing.map(camera.position))
      camera.rotation.y += crossing.rotation
    } else {
      pull = transit.update(camera, room, pair, time, reducedMotion.matches)
      portalView.render(camera, room, time, pair, fx)
    }
    if (started) {
      transit.render(renderer)
      art.render(renderer, camera, pull)
    }
  }
  // Use the real illustrated render target, including shadows and outlines.
  await nextFrame()
  camera.position.copy(curr)
  camera.position.y += eyeOffset
  camera.rotation.set(pitch, yaw, 0, 'YXZ')
  art.update(0, room, camera, false, [], false, sim.grounded, reducedMotion.matches)
  await portalView.compile(camera)
  drawAll(scenes.garage, () => portalView.render(camera, 'garage', 0))
  transit.render(renderer, true)
  art.warmup(renderer, camera)
  await nextFrame()
  camera.position.set(0, 1.66, 2)
  camera.rotation.set(0, Math.PI, 0, 'YXZ')
  drawAll(scenes.lab, () => portalView.render(camera, 'lab', 0, new Pair(exits.lab[0], exits.lab[1])))
  await nextFrame()
  camera.position.set(-1.6, 1.66, 3.8)
  camera.rotation.y = 0.72
  drawAll(scenes.garage, () => portalView.preview(camera, new Passage(exits.garage[2], exits.garage[1]), 0))
  scenes.garage.add(lines)
  frame(performance.now())
  await waitForGPU(renderer)
}
