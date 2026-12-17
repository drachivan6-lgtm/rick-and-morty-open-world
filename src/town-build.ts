import * as T from 'three'
import { Batch } from './town-batch'
import { texture } from './workshop'
import {
  avenues, bounds, downtown, mainExisting, mainStreet, palette, plaza, pickleStatue, playground, pond, portalRing,
  roadEnds, roofs, schoolLot, streets, town, walkHalf, roadHalf, world, type Building,
} from './town-plan'

const asphalt = '#656677'
const walk = '#e4caba'
const curb = '#fff1cc'
const lawn = '#85c661'
const trim = '#fff1cc'
const glass = '#5f8fb0'
const doors = ['#754834', '#a6403b', '#2f6f73', '#d19a3f']
const greens = [['#3b9379', '#77b958', '#c4df5e'], ['#2f7d62', '#4e9a5a', '#8cc56a'], ['#4f9d4a', '#8dbb4b', '#d2dd62']]

type Span = [number, number]
// Remove the cut spans from [a, b].
function carve(a: number, b: number, cuts: Span[]): Span[] {
  let parts: Span[] = [[a, b]]
  for (const [c0, c1] of cuts) {
    parts = parts.flatMap(([p0, p1]): Span[] => {
      if (c1 <= p0 || c0 >= p1) return [[p0, p1]]
      const out: Span[] = []
      if (c0 > p0) out.push([p0, c0])
      if (c1 < p1) out.push([c1, p1])
      return out
    })
  }
  return parts.filter(([p0, p1]) => p1 - p0 > 0.01)
}

function label(text: string, w: number, h: number, bg: string, fg: string, border = fg, size = 0.62) {
  return texture(Math.round(w * 96), Math.round(h * 96), (c) => {
    c.fillStyle = bg
    c.fillRect(0, 0, c.canvas.width, c.canvas.height)
    c.strokeStyle = border
    c.lineWidth = 8
    c.strokeRect(8, 8, c.canvas.width - 16, c.canvas.height - 16)
    c.fillStyle = fg
    c.textAlign = 'center'
    c.textBaseline = 'middle'
    const lines = text.split('\n')
    const px = Math.min((c.canvas.height * size) / lines.length, c.canvas.width / (Math.max(...lines.map((l) => l.length)) * 0.5))
    c.font = `800 ${px}px 'Barlow Condensed', Impact, 'Arial Narrow', sans-serif`
    lines.forEach((line, i) => c.fillText(line, c.canvas.width / 2, (c.canvas.height * (i + 0.55)) / lines.length))
  })
}

function screens(w: number, h: number, hue: number) {
  return texture(256, Math.round((256 * h) / w), (c) => {
    const { width, height } = c.canvas
    const g = c.createLinearGradient(0, 0, width, height)
    g.addColorStop(0, `hsl(${hue}, 85%, 55%)`)
    g.addColorStop(0.5, `hsl(${hue + 70}, 90%, 62%)`)
    g.addColorStop(1, `hsl(${hue + 160}, 80%, 48%)`)
    c.fillStyle = g
    c.fillRect(0, 0, width, height)
    c.fillStyle = '#ffffff55'
    for (let i = 0; i < 9; i++) c.fillRect(0, (i * height) / 9, width, 2)
    c.fillStyle = '#ffffffcc'
    c.beginPath()
    c.ellipse(width * 0.5, height * 0.52, width * 0.16, height * 0.28, 0, 0, Math.PI * 2)
    c.fill()
    c.fillStyle = '#1b1b2a'
    c.beginPath()
    c.arc(width * 0.45, height * 0.46, 5, 0, 7)
    c.arc(width * 0.56, height * 0.46, 5, 0, 7)
    c.fill()
  })
}

export function buildTown(scene: T.Scene) {
  const b = new Batch()
  const flat = (map: T.Texture, w: number, h: number, x: number, y: number, z: number, yaw = 0) => {
    const mesh = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ map }))
    mesh.position.set(x, y, z)
    mesh.rotation.y = yaw
    scene.add(mesh)
    return mesh
  }

  // ---- Ground ---------------------------------------------------------------
  // Four slabs wrap the original 210 m lawn at exactly its height.
  const big = 700
  const top = -0.02
  const slab = (x: number, z: number, w: number, d: number) => b.box(x, top - 0.3, z, w, 0.6, d, lawn, 0, 'ground')
  slab(-105 - big / 2, 0, big, big * 2)
  slab(105 + big / 2, 0, big, big * 2)
  slab(0, -105 - big / 2, 210, big)
  slab(0, 105 + big / 2, 210, big)

  // ---- Roads ----------------------------------------------------------------
  const strip = (x0: number, z0: number, x1: number, z1: number, color: string, y: number, h: number) =>
    b.box((x0 + x1) / 2, y - h / 2, (z0 + z1) / 2, x1 - x0, h, z1 - z0, color, 0, 'road')
  // East-west roads: Main Street beyond the original paving, then both side streets.
  type EW = { z: number; half: number; x0: number; x1: number; walkW: number }
  const ew: EW[] = [
    { z: mainStreet.z, half: 3, x0: roadEnds.west, x1: mainExisting.x0, walkW: 1.3 },
    { z: mainStreet.z, half: 3, x0: mainExisting.x1, x1: roadEnds.east, walkW: 1.3 },
    ...streets.map((s): EW => ({ z: s.z, half: roadHalf, x0: s.x0, x1: s.x1, walkW: walkHalf - roadHalf })),
  ]
  const avenueCuts: Span[] = avenues.map((a) => [a - roadHalf, a + roadHalf])
  for (const r of ew) {
    for (const [p0, p1] of [[r.x0, r.x1]] as Span[]) {
      strip(p0, r.z - r.half, p1, r.z + r.half, asphalt, 0, 0.1)
    }
    for (const side of [-1, 1]) {
      const near = r.z + side * r.half
      const far = r.z + side * (r.half + r.walkW)
      for (const [p0, p1] of carve(r.x0, r.x1, avenueCuts)) {
        strip(p0, Math.min(near, far), p1, Math.max(near, far), walk, -0.003, 0.07)
        strip(p0, Math.min(near, far) + (side < 0 ? 0 : r.walkW - 0.12), p1, Math.max(near, far) - (side < 0 ? r.walkW - 0.12 : 0), curb, 0.0005, 0.004)
      }
    }
    // Centre dashes.
    for (let x = r.x0 + 2; x < r.x1 - 2; x += 5) {
      if (avenues.some((a) => Math.abs(x - a) < roadHalf + 1.5)) continue
      b.box(x, 0.002, r.z, 2, 0.004, 0.14, '#ffd24a', 0, 'road')
    }
  }
  // Avenues cross the east-west roads, so they stop at every intersection.
  const crossBands: Span[] = [
    [mainStreet.z - mainStreet.half - 1.3, mainStreet.z + mainStreet.half + 1.3],
    ...streets.map((s): Span => [s.z - roadHalf - 0.2, s.z + roadHalf + 0.2]),
  ]
  const crossWalks: Span[] = [
    [mainStreet.z - mainStreet.half - 1.3, mainStreet.z + mainStreet.half + 1.3],
    ...streets.map((s): Span => [s.z - walkHalf, s.z + walkHalf]),
  ]
  for (const a of avenues) {
    for (const [p0, p1] of carve(roadEnds.north, roadEnds.south, crossBands)) {
      strip(a - roadHalf, p0, a + roadHalf, p1, asphalt, 0, 0.1)
    }
    for (const [p0, p1] of carve(roadEnds.north, roadEnds.south, crossWalks)) {
      for (const side of [-1, 1]) {
        const x0 = a + side * roadHalf
        const x1 = a + side * walkHalf
        strip(Math.min(x0, x1), p0, Math.max(x0, x1), p1, walk, -0.003, 0.07)
      }
    }
    for (let z = roadEnds.north + 2; z < roadEnds.south - 2; z += 5) {
      if (crossBands.some(([c0, c1]) => z > c0 - 1.5 && z < c1 + 1.5)) continue
      b.box(a, 0.002, z, 0.14, 0.004, 2, '#ffd24a', 0, 'road')
    }
  }
  // Zebra crossings where each avenue meets Main Street.
  for (const a of avenues) {
    for (const side of [-1, 1]) {
      for (let z = mainStreet.z - 2.6; z <= mainStreet.z + 2.7; z += 1) {
        b.box(a + side * (roadHalf + 2), 0.003, z, 2.4, 0.004, 0.5, '#f3ede0', 0, 'road')
      }
    }
  }

  // ---- Plaza, school yard and park ----------------------------------------------
  const paved = (r: { x0: number; z0: number; x1: number; z1: number }, color: string) =>
    strip(r.x0, r.z0, r.x1, r.z1, color, 0.004, 0.03)
  paved(plaza, '#d6cdbf')
  for (let x = plaza.x0 + 4; x < plaza.x1; x += 4) strip(x - 0.04, plaza.z0, x + 0.04, plaza.z1, '#b9afa0', 0.006, 0.03)
  for (let z = plaza.z0 + 4; z < plaza.z1; z += 4) strip(plaza.x0, z - 0.04, plaza.x1, z + 0.04, '#b9afa0', 0.006, 0.03)
  // A paved link between Main Street and the plaza, in front of the shops.
  paved({ x0: downtown.x0, z0: 17.8, x1: downtown.x1, z1: 21.3 }, '#d6cdbf')
  // The school forecourt.
  paved({ x0: schoolLot.x0, z0: 17.8, x1: schoolLot.x1, z1: 24.5 }, '#cfc7bb')
  paved({ x0: 138, z0: 47, x1: 184, z1: 52 }, '#9aa0a8')
  // Smith Park: the pond, paths, the playground sand.
  paved({ x0: 1, z0: 73, x1: 21, z1: 87 }, '#b9b1a4')
  strip(pond.x0, pond.z0, pond.x1, pond.z1, '#4fb7d6', 0.02, 0.03)
  strip(pond.x0 + 3, pond.z0 + 2, pond.x1 - 6, pond.z0 + 2.4, '#bfe7f2', 0.036, 0.004)
  strip(pond.x0 + 6, pond.z1 - 3, pond.x1 - 2, pond.z1 - 2.6, '#bfe7f2', 0.036, 0.004)
  for (const [x0, z0, x1, z1] of [
    [10.4, 54, 11.6, 73],
    [-45, 53.4, 58, 54.6],
    [20, 79.4, 56, 80.6],
    [41, 54, 42.4, 62],
  ])
    strip(x0, z0, x1, z1, '#e3c697', 0.003, 0.02)
  strip(playground.x - 5, playground.z - 5, playground.x + 5, playground.z + 5, '#e8d49a', 0.003, 0.02)

  // ---- Houses --------------------------------------------------------------------
  for (const house of town.buildings) {
    if (house.kind === 'house') home(b, house)
    else landmark(b, scene, house, flat)
  }

  // ---- Trees, cars, lamps -------------------------------------------------------
  for (const t of town.trees) tree(b, t.x, t.z, t.h, t.kind)
  for (const c of town.cars) car(b, c.x, c.z, c.yaw, c.color)
  for (const l of town.lamps) lamp(b, l.x, l.z)

  // ---- Plaza dressing ---------------------------------------------------------------
  pickle(b, pickleStatue.x, pickleStatue.z)
  for (const x of [84, 118]) {
    b.box(x, 0.45, 34, 2.2, 0.1, 0.7, '#8b5a3c')
    b.box(x, 0.8, 33.75, 2.2, 0.55, 0.1, '#8b5a3c')
    for (const s of [-1, 1]) b.box(x + s * 0.9, 0.22, 34, 0.1, 0.44, 0.6, '#3b3548')
  }
  for (const x of [80, 92, 110, 122]) {
    b.box(x, 0.2, 49, 2.2, 0.4, 2.2, '#b9afa0')
  }
  playgroundSet(b, playground.x, playground.z)

  // ---- World edge posts: a line of low hills that closes the view -------------------
  const { west, east, north, south } = world
  for (let i = 0; i < 44; i++) {
    const t = i / 44
    const spots: [number, number][] = [
      [west + t * (east - west), north - 6],
      [west + t * (east - west), south + 6],
      [west - 6, north + t * (south - north)],
      [east + 6, north + t * (south - north)],
    ]
    spots.forEach(([x, z], k) => {
      b.puff(x, 2.2, z, 11 + (i % 3) * 2, 6 + (i % 4), 11 + (k % 2) * 2, i % 2 ? '#5fa56a' : '#4e9660')
    })
  }

  return b.finish(scene)
}

// ---- Parts -------------------------------------------------------------------------

function tree(b: Batch, x: number, z: number, h: number, kind: number) {
  const palette3 = greens[kind % 3]
  const bark = '#784652'
  if (kind === 1) {
    b.cylinder(x, h * 0.2, z, 0.28, h * 0.4, bark, 0.2)
    for (let i = 0; i < 3; i++) {
      const r = h * (0.36 - i * 0.09)
      b.cylinder(x, h * (0.45 + i * 0.2), z, r, h * 0.34, palette3[i % 3], 0.02, 9)
    }
    return
  }
  b.cylinder(x, h * 0.29, z, 0.27, h * 0.58, bark, 0.16)
  const n = kind === 2 ? 5 : 6
  for (let i = 0; i < n; i++) {
    const a = i * 2.39 + x * 0.7
    const r = h * (0.17 + (i % 3) * 0.03)
    b.puff(
      x + Math.sin(a) * r * 0.9,
      h * (0.66 + i * (kind === 2 ? 0.07 : 0.05)),
      z + Math.cos(a) * r * 0.9,
      r * 1.3,
      r * 0.95,
      r * 1.2,
      palette3[Math.floor((i / n) * 3)],
    )
  }
}

function car(b: Batch, x: number, z: number, yaw: number, color: string) {
  // Long axis is z when yaw is 0, x otherwise.
  const along = yaw === 0 ? 'z' : 'x'
  const sx = along === 'z' ? 1.8 : 4.2
  const sz = along === 'z' ? 4.2 : 1.8
  b.box(x, 0.62, z, sx, 0.62, sz, color)
  const cab = along === 'z' ? [1.6, 0.55, 2.3] : [2.3, 0.55, 1.6]
  b.box(x, 1.2, z, cab[0], cab[1], cab[2], glass)
  b.box(x, 1.5, z, cab[0] - 0.1, 0.1, cab[2] - 0.1, color)
  for (const u of [-1.3, 1.3]) {
    for (const v of [-0.9, 0.9]) {
      const wx = along === 'z' ? x + v : x + u
      const wz = along === 'z' ? z + u : z + v
      b.box(wx, 0.32, wz, along === 'z' ? 0.25 : 0.7, 0.64, along === 'z' ? 0.7 : 0.25, '#2a2530')
    }
  }
}

function lamp(b: Batch, x: number, z: number) {
  b.cylinder(x, 2.1, z, 0.07, 4.2, '#3b3548')
  b.box(x, 4.25, z, 0.5, 0.12, 0.5, '#3b3548')
  b.box(x, 4.15, z, 0.34, 0.1, 0.34, '#fff3b0')
}

function pickle(b: Batch, x: number, z: number) {
  b.cylinder(x, 0.8, z, 1.9, 1.6, '#cfc7bb', 1.7, 12)
  b.cylinder(x, 1.65, z, 1.6, 0.14, '#9a9185', 1.5, 12)
  // Rick, in pickle form: a green bumpy cucumber with a face.
  b.cylinder(x, 3.4, z, 0.78, 3.4, '#5e9a3a', 0.62, 10)
  b.puff(x, 5.15, z, 0.62, 0.45, 0.62, '#6aa845')
  for (let i = 0; i < 14; i++) {
    const a = i * 2.4
    b.puff(x + Math.sin(a) * 0.74, 2.0 + (i % 7) * 0.45, z + Math.cos(a) * 0.74, 0.1, 0.1, 0.1, '#7ab84e')
  }
  // Face on the +z side, toward the plaza.
  for (const s of [-1, 1]) {
    b.puff(x + s * 0.27, 4.2, z + 0.7, 0.2, 0.17, 0.06, '#ffffff')
    b.puff(x + s * 0.27, 4.2, z + 0.74, 0.07, 0.07, 0.04, '#1b1b2a')
  }
  b.box(x, 3.7, z + 0.76, 0.5, 0.07, 0.05, '#7a2d2d')
  b.box(x - 0.15, 3.93, z + 0.76, 0.2, 0.05, 0.05, '#4c2c1b', 0, undefined)
  // Rick's wild blue-white hair, as a few tufts.
  for (let i = 0; i < 5; i++)
    b.puff(x + (i - 2) * 0.22, 5.35 + (i % 2) * 0.1, z, 0.16, 0.2, 0.18, '#b8e6f0')
}

function playgroundSet(b: Batch, x: number, z: number) {
  // Slide
  b.box(x - 0.6, 0.9, z - 1.4, 0.15, 1.8, 0.15, '#c3423f')
  b.box(x + 0.6, 0.9, z - 1.4, 0.15, 1.8, 0.15, '#c3423f')
  b.box(x, 1.8, z - 1.4, 1.5, 0.12, 0.9, '#e0b341')
  b.box(x, 0.95, z + 0.2, 0.9, 0.08, 3.3, '#7aa7d4', 0, undefined)
  // Swings
  for (const s of [-1, 1]) {
    b.beam(x + s * 2.5 - 3.2, 1.6, z + 4, 0.06, 3.4, 'z', '#8d8d99')
  }
  b.box(x - 3.2, 2.7, z + 4, 0.12, 0.12, 5.2, '#8d8d99')
  for (const s of [-1, 1]) {
    b.box(x - 3.2, 1.0, z + 4 + s * 1.2, 0.04, 2.6, 0.04, '#554c63')
    b.box(x - 3.2, 0.5, z + 4 + s * 1.2, 0.5, 0.06, 0.4, '#c3423f')
  }
}

// A local frame for a building: u runs along the street, v toward it.
function frame(h: Building) {
  const across = h.fz !== 0
  return {
    pos: (u: number, v: number): [number, number] => [h.x + (across ? u : v * h.fx), h.z + (across ? v * h.fz : u)],
    size: (su: number, sv: number): [number, number] => (across ? [su, sv] : [sv, su]),
    yaw: across ? 0 : Math.PI / 2,
    across,
  }
}

function home(b: Batch, h: Building) {
  const f = frame(h)
  const wall = palette[h.hue]
  const roof = roofs[h.hue % roofs.length]
  const door = doors[h.extras % doors.length]
  const lbox = (u: number, y: number, v: number, su: number, hh: number, sv: number, color: string) => {
    const [x, z] = f.pos(u, v)
    const [sx, sz] = f.size(su, sv)
    b.box(x, y, z, sx, hh, sz, color)
  }
  const floors = h.h / 3
  lbox(0, 0.22, 0, h.w + 0.3, 0.64, h.d + 0.3, '#b3a79a')
  lbox(0, 0.54 + h.h / 2, 0, h.w, h.h, h.d, wall)
  if (floors > 1) lbox(0, 3.52, 0, h.w + 0.14, 0.16, h.d + 0.14, trim)
  lbox(0, h.h + 0.62, 0, h.w + 0.3, 0.16, h.d + 0.3, trim)
  // Roof: the ridge runs along the street.
  const [rx, rz] = f.pos(0, 0)
  b.gable(rx, h.h + 0.7, rz, h.d + 1.5, 2.3 + (h.w > 10 ? 0.3 : 0), h.w + 0.9, roof, f.across)
  const doorSide = h.extras & 1 ? 1 : -1
  const doorU = doorSide * h.w * 0.27
  const front = h.d / 2
  // Door, frame, step and a small hood.
  lbox(doorU, 1.7, front + 0.04, 1.35, 2.3, 0.1, trim)
  lbox(doorU, 1.62, front + 0.09, 1.05, 2.12, 0.1, door)
  lbox(doorU + 0.32, 1.55, front + 0.16, 0.1, 0.1, 0.06, '#d5a248')
  lbox(doorU, 0.2, front + 0.7, 2.0, 0.4, 1.4, '#cbbdb0')
  lbox(doorU, 2.95, front + 0.8, 2.0, 0.12, 1.5, roof)
  for (const s of [-1, 1]) lbox(doorU + s * 0.9, 1.5, front + 1.35, 0.1, 2.9, 0.1, trim)
  // Windows.
  const window = (u: number, y: number, v: number, side: boolean) => {
    const wide = side ? [0.1, 1.3, 1.4] : [1.5, 1.3, 0.1]
    lbox(u, y, v, side ? wide[0] : wide[0], wide[1], side ? wide[2] : wide[2], trim)
    lbox(u, y, v + (side ? 0 : 0.05), side ? 0.14 : 1.25, 1.05, side ? 1.15 : 0.14, glass)
    lbox(u, y - 0.72, v + (side ? 0 : 0.14), side ? 0.3 : 1.7, 0.1, side ? 1.7 : 0.3, trim)
  }
  window(-doorSide * h.w * 0.26, 1.9, front + 0.03, false)
  window(doorSide * h.w * 0.02, 1.9, front + 0.03, false)
  if (floors > 1) for (const u of [-0.3, 0, 0.3]) window(u * h.w, 4.9, front + 0.03, false)
  for (const side of [-1, 1]) {
    for (let fl = 0; fl < floors; fl++) window(side * (h.w / 2 + 0.01), 1.9 + fl * 3, 0, true)
  }
  // Rear door glow.
  if (h.extras & 2) {
    lbox(h.w * 0.27, h.h + 3.0, -h.d * 0.15, 0.95, 3.4, 0.95, '#9a5b4a')
    lbox(h.w * 0.27, h.h + 4.78, -h.d * 0.15, 1.15, 0.14, 1.15, '#6d4a40')
  }
  // Shrubs by the front wall and a mailbox at the walk.
  for (const u of [-h.w * 0.42, h.w * 0.42]) {
    const [x, z] = f.pos(u, front + 0.55)
    b.puff(x, 0.5, z, 0.7, 0.55, 0.7, '#4e9a5a')
  }
  if (h.extras & 4) {
    const [x, z] = f.pos(doorU + 1.7, front + 2.65)
    b.box(x, 0.55, z, 0.1, 1.1, 0.1, '#fff1cc')
    b.box(x, 1.18, z, 0.34, 0.26, 0.5, '#ca4a41')
  }
  if (h.extras & 8) {
    // A low picket wall along the yard.
    for (const s of [-1, 1]) {
      const [x, z] = f.pos(s * (h.w / 2 + 0.9), front - h.d * 0.2)
      const [sx, sz] = f.size(0.08, h.d * 0.55)
      b.box(x, 0.4, z, sx, 0.8, sz, trim)
    }
  }
  // A path from the door to the walk.
  const [px, pz] = f.pos(doorU, front + 2.6)
  const [psx, psz] = f.size(1.3, 2.4)
  b.box(px, 0.01, pz, psx, 0.03, psz, '#d6cdbf', 0, 'road')
}

function landmark(
  b: Batch,
  scene: T.Scene,
  h: Building,
  flat: (map: T.Texture, w: number, hh: number, x: number, y: number, z: number, yaw?: number) => T.Mesh,
) {
  const r = bounds(h)
  const front = h.z - h.d / 2 // these all face -z, toward Main Street
  const cx = h.x
  const y0 = 0.22
  const body = (color: string) => b.box(cx, y0 + h.h / 2, h.z, h.w, h.h, h.d, color)
  const sign = (text: string, w: number, hh: number, y: number, bg: string, fg: string, x = cx) =>
    flat(label(text, w, hh, bg, fg), w, hh, x, y, front - 0.06, Math.PI)
  const windows = (n: number, y: number, color: string, wide = 1.8, hh = 1.4) => {
    const gap = h.w / n
    for (let i = 0; i < n; i++) {
      const x = r.x0 + gap * (i + 0.5)
      b.box(x, y, front - 0.04, wide + 0.3, hh + 0.3, 0.1, trim)
      b.box(x, y, front - 0.08, wide, hh, 0.1, color)
    }
  }
  void scene
  if (h.kind === 'arcade') {
    body('#4a3470')
    b.box(cx, y0 + h.h + 0.2, h.z, h.w + 0.5, 0.4, h.d + 0.5, '#2a1c47')
    // Neon trim and lit cabinets in the windows.
    for (const y of [1.0, h.h - 0.2]) b.box(cx, y, front - 0.07, h.w, 0.14, 0.1, '#ff5fc8')
    windows(4, 3.0, '#ffe27a', 2.2, 1.6)
    b.box(cx - 4.5, 1.7, front - 0.07, 2.2, 3.0, 0.12, '#1b1230')
    b.box(cx - 4.5, 1.55, front - 0.14, 1.7, 2.6, 0.1, '#7cf2ff')
    sign('BLIPS\n& CHITZ', 6.4, 2.3, h.h - 1.9, '#251540', '#ff6ad5')
    flat(label('ARCADE · OPEN', 3.4, 0.8, '#251540', '#7cf2ff', '#7cf2ff', 0.6), 3.4, 0.8, cx + 4.6, 1.8, front - 0.08, Math.PI)
  } else if (h.kind === 'cable') {
    body('#4aa3df')
    b.box(cx, y0 + h.h + 0.2, h.z, h.w + 0.5, 0.4, h.d + 0.5, '#2b6a98')
    windows(2, 1.9, '#1f2f44', 2.4, 1.8)
    for (let i = 0; i < 3; i++) {
      const w = 2.6
      flat(screens(w, 1.7, i * 110), w, 1.7, cx - 3.4 + i * 3.4, h.h - 1.4, front - 0.07, Math.PI)
    }
    sign('INTERDIMENSIONAL\nCABLE', 8.6, 1.8, h.h - 3.9 + 1.2, '#16324a', '#ffd24a')
    // A dish on the roof.
    b.cylinder(cx + 3, y0 + h.h + 0.9, h.z, 0.1, 1.0, '#8d8d99')
    b.cylinder(cx + 3, y0 + h.h + 1.7, h.z - 0.3, 1.2, 0.3, '#e9e6e2', 0.2, 12)
  } else if (h.kind === 'diner') {
    body('#e9d8a6')
    b.box(cx, y0 + h.h + 0.2, h.z, h.w + 0.5, 0.4, h.d + 0.5, '#b0373a')
    windows(4, 2.0, '#6fa9c4', 2.2, 1.5)
    // Striped awning along the whole front.
    for (let i = 0; i < 16; i++) {
      const x = r.x0 + (i + 0.5) * (h.w / 16)
      b.box(x, 3.7, front - 0.8, h.w / 16, 0.12, 1.7, i % 2 ? '#fff6e0' : '#c3423f')
    }
    sign("SZECHUAN\nSAUCE SHACK", 6.6, 1.9, h.h - 1.1, '#7a1f24', '#ffe27a')
    // A sauce bottle the size of a person, on the roof.
    b.cylinder(cx + 5, y0 + h.h + 1.4, h.z, 0.8, 2.4, '#b0373a', 0.8, 12)
    b.cylinder(cx + 5, y0 + h.h + 3.1, h.z, 0.34, 1.2, '#b0373a', 0.28, 10)
    b.cylinder(cx + 5, y0 + h.h + 3.85, h.z, 0.3, 0.3, '#ffe27a', 0.3, 10)
  } else if (h.kind === 'school') {
    body('#b4553f')
    b.box(cx, y0 + h.h + 0.2, h.z, h.w + 0.6, 0.4, h.d + 0.6, '#f3ebd7')
    windows(8, 2.2, '#6fa9c4', 2.4, 1.8)
    windows(8, 5.8, '#6fa9c4', 2.4, 1.8)
    // Central entrance, steps and the clock tower.
    b.box(cx, 1.9, front - 0.5, 7, 3.6, 1.4, '#f3ebd7')
    b.box(cx, 1.5, front - 0.62, 3.2, 3.0, 0.14, '#4c3a2e')
    b.box(cx, 0.15, front - 1.9, 7.5, 0.3, 2.4, '#cfc7bb')
    b.box(cx, y0 + h.h + 2.8, h.z, 5.4, 5.6, 5.4, '#b4553f')
    b.gable(cx, y0 + h.h + 5.6, h.z, 6.4, 2.4, 6.2, '#4b3b52', true)
    flat(label('12', 1.6, 1.6, '#fff6e0', '#2a1c47', '#2a1c47', 0.7), 1.6, 1.6, cx, y0 + h.h + 3.4, front + 2.7 - 0.0, Math.PI)
    sign('HARRY HERPSON\nHIGH SCHOOL', 9.4, 1.9, 7.4, '#2a1c47', '#fff6e0', cx - 11)
    // Flagpole.
    b.cylinder(cx + 14, 5, front - 4, 0.08, 10, '#d0d0d8')
    b.box(cx + 14.6, 9.2, front - 4, 1.2, 0.8, 0.04, '#c3423f')
  }
}
