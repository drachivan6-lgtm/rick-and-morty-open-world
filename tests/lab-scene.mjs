import * as T from 'three'
import { underground } from '/src/underground.ts'
import { LabActions } from '/src/lab-actions.ts'
import { IllustratedView } from '/src/ink.ts'
const ink = new IllustratedView()
const renderer = new T.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true })
renderer.setSize(innerWidth, innerHeight)
document.body.append(renderer.domElement)
const scene = new T.Scene()
const loaded = new Promise(resolve => { T.DefaultLoadingManager.onLoad = resolve })
const update = underground(scene)
await loaded
const camera = new T.PerspectiveCamera(61, innerWidth / innerHeight, 0.02, 80)
window.view = ([x, y, z, tx, ty, tz, fov = 61], sample, raised, scanning, running, capsule = 0) => {
  const state = new LabActions({ setSolid() {} })
  if (raised) state.togglePhoenix()
  camera.fov = fov
  camera.updateProjectionMatrix()
  camera.position.set(x, y, z)
  camera.lookAt(tx, ty, tz)
  state.spinning = running
  state.growing = true
  state.sampling = sample
  if (scanning !== undefined) state.scanning = scanning
  state.step(2)
  state.capsule = capsule
  update(state, 1, true)
  ink.render(renderer, scene, camera)
}
