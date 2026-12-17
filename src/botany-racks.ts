import * as T from 'three'
import { kit, mount, pipe, type Kit } from './lab-kit'
import { disc } from './lab-instruments'
import { casing, controls } from './botany-equipment'
import { nursery, trailingVine, type Species } from './botany-plants'
import { growBeds } from './underground-plan'

const iron = '#293c4b', steel = '#557678', lip = '#96ae9e', black = '#111c26'
const ice = '+#a8fff5', amber = '+#ffac49', brass = '#ca9146', half = Math.PI / 2

const rows: Species[][] = [
  ['fern', 'orchid', 'sundew', 'eyeBulb', 'bell'],
  ['bell', 'eyeBulb', 'fern', 'orchid', 'sundew'],
  ['eyeBulb', 'sundew', 'bell', 'fern', 'orchid', 'fern'],
  ['orchid', 'fern', 'sundew', 'eyeBulb', 'bell', 'orchid'],
  ['sundew', 'fern', 'orchid', 'bell'],
  ['eyeBulb', 'orchid', 'bell', 'fern'],
  ['eyeBulb', 'sundew'],
]

function cabinet(bed: T.Group, k: Kit, width: number, low: boolean) {
  const { box, part } = k
  const height = low ? 0.31 : 0.71
  box(0, 0.107, 0, width - 0.18, 0.21, 0.87, black)
  box(0, 0.119, 0, width - 0.21, 0.037, 0.89, '+#9b69f5')
  casing(k, 0, (height + 0.15) / 2, 0, width - 0.058, height - 0.15, 0.99, iron)
  for (const s of [-1, 1]) {
    const x = s * (width / 2 - 0.113)
    casing(k, x, 0.113, 0.384, 0.187, 0.226, 0.224, black)
    casing(k, x, 0.075, 0.384, 0.209, 0.114, 0.245, steel)
    disc(k, x, 0.076, 0.507, 0.024, 0.016, lip, 6)
  }
  if (low) return
  const count = Math.round(width / 0.86)
  const w = width / count
  for (let i = 0; i < count; i++) {
    const x = w * (i + 0.5 - count / 2)
    casing(k, x, 0.44, 0.496, w - 0.035, 0.487, 0.045, '#475760')
    casing(k, x, 0.44, 0.518, w - 0.097, 0.415, 0.033, black)
    if (i % 3 === 1) {
      controls(bed, x, Math.sin(x * 3.2 + width) * 1.15)
    } else {
      for (let j = -2; j <= 2; j++) {
        const u = x + j * 0.118
        casing(k, u, 0.44, 0.539, 0.084, 0.327, 0.043, iron)
        casing(k, u, 0.44, 0.562, 0.05, 0.273, 0.027, '+#809aed')
        box(u - 0.015, 0.451, 0.577, 0.008, 0.213, 0.005, '+#b0d7fe')
      }
    }
  }
  box(0, 1.98, -0.501, width, 2.74, 0.08, '#365960')
  for (let i = 0; i < 2; i++) {
    const y = 1.47 + i * 1.244
    box(0, y, -0.452, width, 1.09, 0.048, i ? '+#83c2c2' : '#567f7c')
    box(0, y + 0.48, -0.417, width, 0.067, 0.049, ice)
  }
  for (const s of [-1, 1]) {
    const x = s * (width / 2 - 0.062)
    casing(k, x, 1.97, -0.324, 0.118, 2.786, 0.319, iron)
    box(x, 1.97, -0.159, 0.039, 2.713, 0.028, ice)
    k.drum(x, 1.952, -0.077, 0.039, 2.602, steel)
    for (const y of [0.931, 1.868, 2.184, 3.115]) k.drum(x, y, -0.077, 0.052, 0.067, brass, 0.052, 8)
    for (const y of [1.804, 3.075]) {
      box(x, y, -0.082, 0.074, 0.087, 0.513, iron, 0, 0, -0.69)
      part(new T.CylinderGeometry(0.045, 0.045, 0.43, 10), steel, x, y + 0.065, 0.131, 0, 0, half)
    }
  }
  casing(k, 0, 3.319, 0, width, 0.126, 1.05, iron, 0.046)
  box(0, 3.335, 0.524, width - 0.12, 0.025, 0.024, ice)
}

// Two grow tubes and a narrower forward rail carrying the drip heads.
function lighting(k: Kit, y: number, width: number) {
  for (const z of [-0.235, 0.112, 0.333]) {
    const rail = z > 0.3
    const radius = rail ? 0.029 : 0.048
    k.part(new T.CylinderGeometry(radius, radius, width - 0.121, 12),
      rail ? steel : ice, 0, y, z, 0, half)
    for (const s of [-1, 0, 1]) {
      const x = s * (width / 2 - 0.109)
      k.box(x, y + 0.043, z, 0.075, 0.092, 0.089, iron)
      k.part(new T.CylinderGeometry(radius + 0.014, radius + 0.014, 0.096, 10), iron, x, y, z, 0, half)
    }
  }
}

function tray(k: Kit, width: number, y: number, low: boolean) {
  const edge = low ? '#b6854b' : lip
  casing(k, 0, y - 0.071, 0, width, 0.166, 1.048, low ? '#754f2a' : iron, 0.044)
  k.box(0, y - 0.112, 0.524, width - 0.164, 0.015, 0.015, edge)
  k.box(0, y, 0, width - 0.109, 0.051, 0.899, '#513726')
  for (const s of [-1, 1]) {
    casing(k, 0, y + 0.025, s * 0.479, width - 0.067, 0.065, 0.082, edge)
    casing(k, s * (width / 2 - 0.04), y + 0.025, 0, 0.079, 0.065, 0.983, edge)
    const x = s * (width / 2 - 0.088)
    casing(k, x, y - 0.049, 0.482, 0.161, 0.211, 0.128, steel)
    disc(k, x, y - 0.048, 0.546, 0.032, 0.017, black)
    disc(k, x, y - 0.048, 0.557, 0.023, 0.017, lip, 6)
  }
}

function basket(k: Kit, x: number, y: number, z: number, r: number, seed: number) {
  const { drum, part, oval } = k
  drum(x, y + 0.03, z, r + 0.028, 0.009, '#35232a')
  drum(x, y + 0.057, z, r * 0.91, 0.055, iron, r)
  drum(x, y + 0.08, z, r, 0.032, steel)
  drum(x, y + 0.097, z, r * 0.933, 0.011, '#322327')
  part(new T.TorusGeometry(r - 0.012, 0.014, 6, 24), lip, x, y + 0.096, z, 0, 0, half)
  for (let j = 0; j < 11; j++) {
    const a = seed + j * 2.397
    oval(x + 0.78 * r * Math.sin(a), y + 0.108, z + 0.76 * r * Math.cos(a),
      0.061, 0.025 + 0.012 * Math.sin(j), 0.047, j % 3 ? '#684631' : '#946e46', 0.32 * Math.sin(a))
    if (j % 2 === 0)
      drum(x + r * Math.sin(a), y + 0.104, z + r * Math.cos(a), 0.016, 0.018, iron, 0.016, 6)
  }
}

// Crooked wooden stakes. The eyes get their own warning instead of the usual sprout.
function marker(bed: T.Group, x: number, y: number, eye: boolean, lean: number) {
  const tag = mount(bed, eye ? 'Eye bulb warning' : 'Sprout marker', x, y + 0.225, 0.366, -lean)
  tag.rotation.z = lean
  const k = kit(tag)
  k.box(0, -0.107, -0.013, 0.036, 0.259, 0.021, '#d19a50')
  casing(k, 0, 0, 0, 0.172, 0.139, 0.019, '#ffdfa0')
  if (eye) {
    k.oval(0, 0, 0.011, 0.061, 0.039, 0.004, black)
    k.oval(0, 0, 0.014, 0.051, 0.03, 0.004, '+#fff1c7')
    disc(k, 0, 0, 0.018, 0.025, 0.004, '#a63138')
    disc(k, 0, 0, 0.021, 0.014, 0.004, black)
    for (const s of [-1, 0, 1]) k.box(s * 0.039, 0.038 - Math.abs(s) * 0.01, 0.011,
      0.007, 0.023, 0.004, black, 0, -s * 0.6)
  } else {
    k.box(0, -0.021, 0.011, 0.009, 0.044, 0.004, '#30472b', 0, 0.14)
    for (const s of [-1, 1])
      k.oval(s * 0.023, 0.017 + s * 0.006, 0.012, 0.033, 0.014, 0.004, '#3a7834', s * 0.61)
    k.box(0, -0.042, 0.012, 0.061, 0.007, 0.005, '#663921', 0, 0.062)
  }
  k.finish()
}

function glazing(bed: T.Group, k: Kit, width: number) {
  for (const s of [-1, 1]) {
    const glass = new T.Mesh(new T.BoxGeometry(width / 2, 2.461, 0.022),
      new T.MeshBasicMaterial({ color: '#80e7e9', transparent: true, opacity: 0.118, depthWrite: false }))
    glass.position.set(s * width / 4, 2.06, 0.561)
    bed.add(glass)
    const x = s * 0.106
    pipe(k, [[x, 1.391, 0.562], [x, 1.426, 0.642], [x, 1.682, 0.642], [x, 1.717, 0.562]], 0.021, lip)
    for (const y of [1.39, 1.717]) disc(k, x, y, 0.57, 0.044, 0.044, brass, 8)
    for (const y of [1.031, 3.051]) k.drum(s * (width / 2 - 0.055), y, 0.62, 0.041, 0.219, steel)
  }
  for (const s of [-1, 0, 1]) {
    k.box(s * (width / 2 - 0.035), 2.041, 0.564, 0.074, 2.509, 0.094, iron)
    k.box(s * (width / 2 - 0.035), 2.041, 0.614, 0.023, 2.451, 0.015, ice)
  }
}

export function nurseries(room: T.Group) {
  const grow = nursery()
  const tips: T.Vector3[] = []
  let row = 0
  for (const { x, z, width, yaw, tiers, name } of growBeds) {
    const bed = mount(room, name, x, 0, z, yaw)
    bed.updateMatrix()
    const k = kit(bed)
    const low = tiers === 1
    cabinet(bed, k, width, low)
    for (let level = 0; level < tiers; level++) {
      const y = (low ? 0.441 : 0.831) + level * 1.244
      const rail = level ? 3.194 : 1.872
      tray(k, width, y, low)
      if (!low) lighting(k, rail, width)
      const selection = rows[row++]
      const spacing = (width - 0.125) / selection.length
      selection.forEach((species, i) => {
        const px = spacing * (i + 0.5 - selection.length / 2)
        const pz = 0.046 * Math.sin(2.42 * i)
        basket(k, px, y, pz, spacing * 0.414, i + row)
        const size = spacing * (1.028 + 0.075 * Math.sin(row + 5.3 * i))
        const plant = grow(bed, species, i, px, y + 0.104, pz, size)
        if (!low) {
          plant.scale.y = Math.min(plant.scale.y, (rail - y - 0.166) / 1.09)
          const u = px - spacing * 0.191
          k.drum(u, rail - 0.012, 0.333, 0.043, 0.076, iron, 0.043, 10)
          k.drum(u, rail - 0.064, 0.333, 0.014, 0.036, brass, 0.033, 8)
          tips.push(new T.Vector3(u, rail - 0.08, 0.333).applyMatrix4(bed.matrix))
        }
        if (species === 'eyeBulb' || (species === 'fern' && i === 0))
          marker(bed, px + spacing * 0.318, y, species === 'eyeBulb', 0.235 * Math.sin(row * 2 + i))
        if (i % 2 === 0) {
          casing(k, px, y - 0.042, 0.531, 0.164, 0.088, 0.034, black)
          for (let j = -1; j <= 1; j++)
            k.box(px + j * 0.04, y - 0.042, 0.553, 0.022, 0.045, 0.013, j === 1 ? amber : ice)
        }
      })
    }
    if (name === 'East cabinet') {
      glazing(bed, k, width)
      trailingVine(bed)
    }
    k.finish(true)
  }

  // A bead swells under each nozzle, then falls under gravity. Stagger the
  // timing across the room so only a few drops are in flight at once.
  const drops = new T.InstancedMesh(new T.SphereGeometry(1, 8, 6),
    new T.MeshBasicMaterial({ color: '#62e4ff' }), tips.length)
  drops.name = 'Irrigation drops'
  drops.instanceMatrix.setUsage(T.DynamicDrawUsage)
  drops.boundingSphere = new T.Box3().setFromPoints(tips).expandByScalar(1).getBoundingSphere(new T.Sphere())
  room.add(drops)
  const matrix = new T.Matrix4()
  return (time: number) => {
    tips.forEach(({ x, y, z }, i) => {
      const t = (time + i * 1.832) % 4.7
      const r = 0.017 * Math.min(1, t / 4.26)
      const fall = Math.max(0, t - 4.26)
      drops.setMatrixAt(i, matrix.makeScale(r, r * 1.58, r).setPosition(x, y - r - 4.9 * fall * fall, z))
    })
    drops.instanceMatrix.needsUpdate = true
  }
}
