import * as T from 'three'
import { texture } from './workshop'
import { kit, type Kit } from './lab-kit'
import type { LabActions } from './lab-actions'
import { passage, passageFloor } from './lab-passage'
import { landing } from './lab-landing'
import { archiveFloor, memoryRoom } from './memory-room'
import { plantRoom, plantFloor } from './lab-botany'
import { tankLab } from './lab-tank'
import { tankFloor, reflectBath } from './tank-floor'
import { fixtures, floorGrate, openings, walls, labRoof } from './underground-plan'
import { mainFloor, mainRoom } from './lab-main'
import { controlRoom, controlFloor } from './lab-control'

const dark = '#182335',
  edge = '#101726',
  steel = '#526880',
  panelBlue = '#34475e'
const teal = '+#63ffde',
  pink = '+#ed5aff',
  ice = '+#b3f6ff',
  amber = '+#ffbb51'
const half = Math.PI / 2

function deck(scene: T.Scene) {
  // One continuous deck in XZ, with contact shadows, equipment pools and
  // guide lights painted in world metres. +Z points down the canvas.
  const map = texture(2048, 4096, (c) => {
    c.scale(102.4, 102.4)
    c.translate(4, 29)
    c.fillStyle = '#192333'
    c.fillRect(-4, -29, 20, 40)
    for (let i = -4; i < 16; i++)
      for (let j = -29; j < 11; j++) {
        c.fillStyle = (i + j) % 2 ? '#263449' : '#28364b'
        c.fillRect(i + 0.009, j + 0.009, 0.982, 0.982)
        c.fillStyle = '#3b4e65'
        c.fillRect(i + 0.015, j + 0.015, 0.968, 0.009)
        for (const x of [0.06, 0.94]) for (const y of [0.06, 0.94]) c.fillRect(i + x, j + y, 0.018, 0.018)
      }
    function pool(x: number, z: number, w: number, d: number, color: string) {
      c.save()
      c.translate(x, z)
      c.scale(w, d)
      const g = c.createRadialGradient(0, 0, 0, 0, 0, 1)
      g.addColorStop(0, color)
      g.addColorStop(1, 'transparent')
      c.fillStyle = g
      c.fillRect(-1, -1, 2, 2)
      c.restore()
    }
    for (const [x, , z, w, , d] of [...walls, ...fixtures]) {
      pool(x, z, w * 0.85 + 0.68, d * 0.85 + 0.68, '#020713ee')
    }
    plantFloor(c, pool)
    pool(9, -4, 4, 4, '#5bdbff55')
    for (const x of [1, 3]) {
      c.fillStyle = '#0a1525'
      c.fillRect(x - 0.07, -16.9, 0.14, 22.9)
      for (let j = 0; j < 25; j++) {
        const z = 5.56 - j * 0.91
        pool(x, z, 0.44, 0.79, '#75ffe85c')
        c.fillStyle = '#a1ffef'
        c.fillRect(x - 0.024, z - 0.23, 0.048, 0.46)
      }
    }
    mainFloor(c, pool)
    passageFloor(c)
    archiveFloor(c)
    controlFloor(c, pool)
    tankFloor(c, pool)
    for (const [x, z, , angle] of openings) {
      c.save()
      c.translate(x, z)
      c.rotate(-angle)
      c.fillStyle = '#101926'
      c.fillRect(-0.85, -0.16, 1.7, 0.32)
      c.fillStyle = '#e7ae54'
      for (let i = -0.8; i < 0.8; i += 0.17) c.fillRect(i, -0.12, 0.08, 0.24)
      c.restore()
    }
  })
  // The Botany grate spans a real sump. Keep the deck UVs continuous
  // across the new triangles and the collision floor intact under the bars.
  const deck = new T.Shape()
  deck.moveTo(-10, -20).lineTo(-10, 20).lineTo(10, 20).lineTo(10, -20).closePath()
  const sump = new T.Path()
  sump.absarc(floorGrate.x - 6, -9 - floorGrate.z, 0.759, 0, 2 * Math.PI, false)
  deck.holes.push(sump)
  const surface = new T.ShapeGeometry(deck, 32)
  const uv = surface.attributes.uv
  for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) / 20 + 0.5, uv.getY(i) / 40 + 0.5)
  const floor = new T.Mesh(surface, new T.MeshBasicMaterial({ map }))
  reflectBath(floor.material)
  floor.rotation.x = -half
  floor.position.set(6, 0, -9)
  scene.add(floor)
}

function shell(k: Kit) {
  const { box, sign } = k
  for (const [x, y, z, w, h, d] of labRoof) box(x, y, z, w, h, d, dark)
  for (const [x, y, z, w, h, d, kind] of walls) {
    // The scanner alcove and passage have dedicated wall meshes.
    if (kind === 'shelves' || (z === -10.5 && d === 6) || x === -1.08) continue
    const vertical = w < d
    const len = Math.max(w, d)
    const color = x > 7 ? (z < -9 ? '#385665' : z < 1 ? '#354657' : '#453849') : '#334257'
    // Leave room inside the western wall for the recessed service doors.
    // Portal and collision planes stay on the original outer face.
    if (x === 9 && z > 0.5 && z < 5.2) box(x - 0.064, y, z, 0.032, h, d, edge)
    else box(x, y, z, w, h, d, color)
    const controlWall = (x === 9 && z > 0.5) || (x === 8 && (z === 5.12 || z === 7.08))
    if (controlWall || x === -3.08 || z === 8.58 || z === -7.58) continue
    // Keep all trim in the portal's 6 mm recess or above the opening.
    const band = (y: number, h: number, t: number, color: string) =>
      box(x, y, z, vertical ? t : len, h, vertical ? len : t, color)
    band(0.16, 0.32, 0.164, dark)
    band(0.27, 0.025, 0.166, steel)
    band(3.43, 1.14, 0.165, panelBlue)
    band(3.29, 0.57, 0.23, edge)
    band(3.02, 0.08, 0.25, steel)
    const lamp = x > 7 ? (z < -9 ? ice : z < 1 ? teal : '+#ff6153') : pink
    const n = Math.max(1, Math.round(len / 1.26))
    for (let i = 0; i < n; i++) {
      const offset = len * ((i + 0.5) / n - 0.5)
      const px = vertical ? x : x + offset,
        pz = vertical ? z + offset : z
      box(px, 3.29, pz, vertical ? 0.25 : (len / n) * 0.76, 0.16, vertical ? (len / n) * 0.76 : 0.25, lamp)
      box(px, 1.59, pz, vertical ? 0.165 : 0.026, 2.5, vertical ? 0.026 : 0.165, '#273346')
    }
  }
  for (const [x, z, w, turn] of openings) {
    if (z === 6.1) continue
    const across = (u: number, y: number, width: number, h: number, d: number, color: string) =>
      box(x + u * Math.cos(turn), y, z - u * Math.sin(turn), width, h, d, color, turn)
    across(0, 3.4, w, 1.2, 0.25, edge)
    across(0, 2.84, w, 0.085, 0.29, ice)
    for (const s of [-1, 1]) {
      across(s * (w / 2 + 0.033), 1.44, 0.095, 2.88, 0.27, dark)
      across(s * (w / 2 + 0.033), 1.53, 0.042, 1.64, 0.286, amber)
    }
  }
  const route: [number, number, number, string][] = [
    [6.85, -15.5, -half, 'BOTANY'],
    [7.15, -15.5, half, 'MAIN LAB'],
    [11.75, -9.65, Math.PI, 'CONTAINMENT'],
    [11.75, 0.35, Math.PI, 'CONTROL'],
    [11.75, 0.65, 0, 'CONTAINMENT'],
    [2, -17.29, 0, 'MIND BLOWERS'],
    [2, -17.71, Math.PI, 'EXIT'],
  ]
  for (const [x, z, turn, name] of route) sign(x, 3.24, z, 1.72, 0.34, name, '#affff0', turn)
}

export function underground(scene: T.Scene) {
  scene.background = new T.Color('#091427')
  scene.fog = new T.FogExp2('#142435', 0.024)
  const key = new T.DirectionalLight('#e4f7ff', 1.67)
  key.position.set(-5, 8, 4)
  scene.add(key, new T.HemisphereLight('#cfebff', '#b0a7d7', 1.72))
  deck(scene)
  const k = kit(scene)
  shell(k)
  k.finish()
  passage(scene)
  const animateLanding = landing(scene)
  const display = memoryRoom(scene)

  const updateRoom = mainRoom(scene)
  const updatePlants = plantRoom(scene)
  const updateTank = tankLab(scene)
  const updateControl = controlRoom(scene)
  return (state: LabActions, time: number, reduced: boolean) => {
    const { memory, capsule } = state
    updatePlants(state, time, reduced)
    updateTank(state, time, reduced)
    updateControl(state, time, reduced)
    animateLanding(capsule, time, reduced)
    display(memory)
    updateRoom(state, time, reduced)
  }
}
