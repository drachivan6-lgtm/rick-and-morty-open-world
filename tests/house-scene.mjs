import { JerryRoutine } from '/src/jerry-routine.ts'
import { garage } from '/src/garage.ts'
import { houseActions } from '/src/house-actions.ts'
import { shedDoors } from '/src/house-plan.ts'
import { IllustratedView } from '/src/ink.ts'
import { PortalView } from '/src/portal-view.ts'
import { exits, Pair, placement } from '/src/portals.ts'
import * as T from 'three'
const scene = new T.Scene()
const animate = await garage(scene)
const actions = houseActions(scene, { position: { x: 0, z: 0 }, placeDoor() {} })
const renderer = new T.WebGLRenderer({ canvas: document.querySelector('canvas'), antialias: true })
renderer.setSize(innerWidth, innerHeight)
renderer.shadowMap.enabled = renderer.shadowMap.needsUpdate = true
renderer.shadowMap.autoUpdate = false
renderer.shadowMap.type = T.PCFShadowMap
const camera = new T.PerspectiveCamera(67, innerWidth / innerHeight, 0.04, 130)
const ink = new IllustratedView()
let linked
window.view = ([x, z, tx, ty, tz, eye = 1.65, portalZ, openShed = false, jerry], time = 0) => {
  animate(time)
  for (const door of actions.doors) if (shedDoors.includes(door.solid)) door.open = openShed
  Object.assign(actions.jerry, new JerryRoutine())
  actions.step(1)
  if (jerry) {
    const [activity, elapsed, lean = 0, flinch = 0] = jerry
    const pose = actions.jerry
    const visitor = { x: 22.8, y: 0.9, z: -9.4 }
    for (let i = 0; i < 12000 && pose.activity !== activity; i++) {
      pose.step(1 / 60, true, i ? undefined : visitor)
    }
    if (pose.activity !== activity) throw Error('Jerry never reached ' + activity)
    Object.assign(pose, { elapsed, time: elapsed, lean, flinch, stride: 0 })
  }
  actions.animateJerry()
  camera.position.set(x, eye, z)
  camera.rotation.order = 'YXZ'
  camera.lookAt(tx, ty, tz)
  if (portalZ !== undefined) {
    const gate = placement('garage', new T.Vector3(x, eye, portalZ), new T.Vector3(-1, 0, 0))
    if (!gate) throw new Error('Blocked kitchen portal at ' + portalZ)
    linked ??= new PortalView(renderer, { garage: scene, lab: new T.Scene() })
    linked.render(camera, 'garage', 0, new Pair(gate, exits.garage[0]))
    return
  }
  ink.render(renderer, scene, camera)
}

// Pan around the fixed review pose. Include the illustration pass in the
// frame and draw totals, but leave shader compilation out of the samples.
window.benchmark = async frames => {
  const next = () => new Promise(requestAnimationFrame)
  const yaw = camera.rotation.y
  const samples = []
  renderer.info.autoReset = false
  let last = await next()
  for (let i = -20; i < frames; i++) {
    camera.rotation.y = yaw + 0.15 * Math.sin(2 * Math.PI * i / frames)
    animate((20 + i) / 60, camera.position)
    renderer.info.reset()
    ink.render(renderer, scene, camera)
    const now = await next()
    const { triangles, calls } = renderer.info.render
    if (i >= 0) samples.push({ ms: now - last, triangles, calls })
    last = now
  }
  renderer.info.autoReset = true
  const percentile = (key, p = 0.5) =>
    samples.map(s => s[key]).sort((a, b) => a - b)[Math.ceil(samples.length * p) - 1]
  return {
    fps: +(frames * 1000 / samples.reduce((sum, s) => sum + s.ms, 0)).toFixed(1),
    medianMs: +percentile('ms').toFixed(1),
    p95Ms: +percentile('ms', 0.95).toFixed(1),
    triangles: percentile('triangles'),
    calls: percentile('calls'),
  }
}
