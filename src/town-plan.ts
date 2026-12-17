import type { Solid } from './layout'

// The open world around the Smith block. Everything here is plain data so the
// physics, the renderer and the tests all agree on where things stand.
// The original street block (house, neighbours, front row, park) stays in the
// middle. Streets, houses, downtown and a school grow out of both ends.

export type Rect = { x0: number; z0: number; x1: number; z1: number }
const rect = (x0: number, z0: number, x1: number, z1: number): Rect => ({ x0, z0, x1, z1 })

export const world = { west: -156, east: 196, north: -88, south: 112 }
// The road ends sit inside the perimeter so a forest can close the view.
export const roadEnds = { west: -150, east: 190, north: -82, south: 106 }

export const mainStreet = { z: 13.7, half: 4.1 }
export const roadHalf = 4 // asphalt half width of every new street
export const walkHalf = 5.5 // outer edge of the sidewalk
// North-south avenues and east-west streets added by the town.
export const avenues = [-95, 70, 130]
export const streets = [
  { z: -45, x0: roadEnds.west, x1: -36 },
  { z: -45, x0: 51, x1: roadEnds.east },
  { z: 64, x0: roadEnds.west, x1: -48 },
  { z: 64, x0: 58, x1: roadEnds.east },
]

// What the original scene already occupies. Nothing new may stand here.
export const homeNorth = rect(-36, -66, 51, 24)
export const homeSouth = rect(-48, 24, 58, 108)
export const downtown = rect(74, 20, 128, 54)
export const schoolLot = rect(133, 20, 187, 52)
export const reserved = [homeNorth, homeSouth, downtown, schoolLot]
// The part of Main Street that the original scene already paves.
export const mainExisting = { x0: -92, x1: 108 }

export type Facing = { fx: number; fz: number }
export type Kind = 'house' | 'arcade' | 'cable' | 'diner' | 'school'
export type Building = {
  id: string
  kind: Kind
  x: number // center
  z: number
  w: number // lateral width, along the street
  d: number // depth, away from the street
  h: number // wall height
  fx: number // unit vector pointing to the street
  fz: number
  hue: number // palette index
  extras: number // bit set of decorations
}

export type Tree = { x: number; z: number; h: number; kind: number }
export type Car = { x: number; z: number; yaw: number; color: string }
export type Lamp = { x: number; z: number }

export const palette = ['#ffd08f', '#fab199', '#acd2c1', '#a5d4de', '#eddbae', '#e2958d', '#c9b8e8', '#f4e07b']
export const roofs = ['#88404e', '#494a65', '#93493c', '#5b6f4e', '#6a4f7a']

function rng(seed: number) {
  let s = seed >>> 0
  return () => {
    s = (s + 0x6d2b79f5) >>> 0
    let t = s
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

export function bounds(b: Pick<Building, 'x' | 'z' | 'w' | 'd' | 'fx' | 'fz'>): Rect {
  const sx = b.fz !== 0 ? b.w : b.d
  const sz = b.fz !== 0 ? b.d : b.w
  return rect(b.x - sx / 2, b.z - sz / 2, b.x + sx / 2, b.z + sz / 2)
}

const overlaps = (a: Rect, b: Rect, margin = 0) =>
  a.x0 < b.x1 + margin && a.x1 > b.x0 - margin && a.z0 < b.z1 + margin && a.z1 > b.z0 - margin

// Asphalt and sidewalks of every street and avenue, for placement tests.
export function roadRects(pad = 0): Rect[] {
  const out: Rect[] = []
  out.push(rect(roadEnds.west, mainStreet.z - walkHalf - 0.6 - pad, roadEnds.east, mainStreet.z + walkHalf + 0.6 + pad))
  for (const s of streets) out.push(rect(s.x0, s.z - walkHalf - pad, s.x1, s.z + walkHalf + pad))
  for (const a of avenues) out.push(rect(a - walkHalf - pad, roadEnds.north, a + walkHalf + pad, roadEnds.south))
  return out
}

const downtownBuildings: Building[] = [
  { id: 'blips', kind: 'arcade', x: 84, z: 26, w: 16, d: 9, h: 7.4, fx: 0, fz: -1, hue: 5, extras: 0 },
  { id: 'cable', kind: 'cable', x: 101, z: 26, w: 14, d: 9, h: 6.2, fx: 0, fz: -1, hue: 3, extras: 0 },
  { id: 'diner', kind: 'diner', x: 118, z: 26, w: 16, d: 9, h: 6.4, fx: 0, fz: -1, hue: 7, extras: 0 },
  { id: 'school', kind: 'school', x: 160, z: 36, w: 44, d: 22, h: 8.6, fx: 0, fz: -1, hue: 4, extras: 0 },
]

export const plaza = rect(76, 32, 126, 52)
export const portalRing = { x: 82.5, z: 42, yaw: Math.PI / 2 } // faces +x into the plaza
export const pickleStatue = { x: 101, z: 42 }
export const pond = rect(2, 74, 20, 86)
export const playground = { x: 42, z: 66 }
export const homeArrival = { x: -0.14, y: 0, z: -1.62 }

type Plan = {
  buildings: Building[]
  trees: Tree[]
  cars: Car[]
  lamps: Lamp[]
  solids: Solid[]
  seeds: { x: number; z: number; name: string }[]
}

function generate(): Plan {
  const random = rng(20260101)
  const pick = (a: number, b: number) => a + (b - a) * random()
  const buildings: Building[] = [...downtownBuildings]
  const trees: Tree[] = []
  const cars: Car[] = []
  const lamps: Lamp[] = []
  const blockers: Rect[] = [...reserved]
  const roads = roadRects(1)
  const inWorld = (r: Rect) =>
    r.x0 > roadEnds.west - 2 && r.x1 < roadEnds.east + 2 && r.z0 > roadEnds.north - 2 && r.z1 < roadEnds.south + 2
  const free = (r: Rect, margin: number) =>
    inWorld(r) &&
    !blockers.some((b) => overlaps(r, b, margin)) &&
    !roads.some((b) => overlaps(r, b, 0)) &&
    !buildings.some((b) => overlaps(r, bounds(b), margin))

  let count = 0
  // A row of houses whose fronts line up on one edge. `line` is the front edge.
  function row(axis: 'x' | 'z', line: number, from: number, to: number, facing: 1 | -1) {
    let t = from
    while (t < to) {
      const w = pick(8.5, 11.5)
      const d = pick(7.5, 9.5)
      const floors = random() < 0.45 ? 2 : 1
      const along = t + w / 2
      const b: Building = {
        id: 'house-' + count,
        kind: 'house',
        w,
        d,
        h: floors * 3,
        hue: Math.floor(random() * palette.length),
        extras: Math.floor(random() * 64),
        fx: axis === 'x' ? 0 : facing,
        fz: axis === 'x' ? facing : 0,
        x: axis === 'x' ? along : line - (facing * d) / 2,
        z: axis === 'x' ? line - (facing * d) / 2 : along,
      }
      if (free(bounds(b), 2.2)) {
        buildings.push(b)
        count++
        t += w + pick(3.5, 7)
      } else t += 3
    }
  }
  const front = roadHalf + 1.5 + 3 // asphalt, sidewalk, front yard
  const mainFront = mainStreet.half + 1.6 + 3
  const W = roadEnds.west + 4
  const E = roadEnds.east - 4
  // Main Street, both sides.
  row('x', mainStreet.z - mainFront, W, E, 1)
  row('x', mainStreet.z + mainFront, W, E, -1)
  // North Street and South Street.
  for (const s of streets) {
    row('x', s.z + front, s.x0 + 3, s.x1 - 3, -1) // south side, faces north
    row('x', s.z - front, s.x0 + 3, s.x1 - 3, 1) // north side, faces south
  }
  // The avenues, both sides.
  for (const a of avenues) {
    row('z', a + front, roadEnds.north + 3, roadEnds.south - 3, -1)
    row('z', a - front, roadEnds.north + 3, roadEnds.south - 3, 1)
  }

  // Driveway cars and yard trees.
  const carColors = ['#c3423f', '#3b6ea5', '#e0b341', '#4e8f6a', '#d9d5cf', '#5b4b7a']
  for (const b of buildings) {
    if (b.kind !== 'house') continue
    if (random() < 0.5) {
      // Local frame: u along the street, v toward the street. The driveway
      // runs beside the house, nose to the street.
      const u = (random() < 0.5 ? -1 : 1) * (b.w / 2 + 2.3)
      const v = b.d / 2 - 2.6
      const x = b.x + (b.fz !== 0 ? u : v * b.fx)
      const z = b.z + (b.fz !== 0 ? v * b.fz : u)
      const half = b.fz !== 0 ? [1.2, 2.6] : [2.6, 1.2]
      const spot = rect(x - half[0], z - half[1], x + half[0], z + half[1])
      if (free(spot, 0.4)) {
        cars.push({ x, z, yaw: b.fz !== 0 ? 0 : Math.PI / 2, color: carColors[Math.floor(random() * carColors.length)] })
        blockers.push(spot)
      }
    }
  }
  const treeFree = (x: number, z: number, r: number) => {
    const spot = rect(x - r, z - r, x + r, z + r)
    return free(spot, 0.8)
  }
  // Street trees and yard trees.
  for (const b of buildings) {
    if (b.kind !== 'house' || random() < 0.45) continue
    const out = b.d / 2 + 5.2
    const u = (random() - 0.5) * b.w * 0.7
    const x = b.x + (b.fz !== 0 ? u : out * b.fx)
    const z = b.z + (b.fz !== 0 ? out * b.fz : u)
    if (treeFree(x, z, 1.2)) {
      trees.push({ x, z, h: pick(4.5, 7), kind: Math.floor(random() * 3) })
      blockers.push(rect(x - 1.2, z - 1.2, x + 1.2, z + 1.2))
    }
  }
  // Fill the open land with a loose scatter of trees and a thick forest edge.
  for (let x = roadEnds.west - 4; x < roadEnds.east + 4; x += 8) {
    for (let z = roadEnds.north - 4; z < roadEnds.south + 4; z += 8) {
      const tx = x + random() * 7
      const tz = z + random() * 7
      const edge =
        tx < roadEnds.west + 4 || tx > roadEnds.east - 4 || tz < roadEnds.north + 4 || tz > roadEnds.south - 4
      if (random() < (edge ? 0.9 : 0.2) && treeFree(tx, tz, 1.4)) {
        trees.push({ x: tx, z: tz, h: pick(4, 8), kind: Math.floor(random() * 3) })
        blockers.push(rect(tx - 1.4, tz - 1.4, tx + 1.4, tz + 1.4))
      }
    }
  }
  // A tree hedge along the two rear flanks of the original block.
  for (const x of [-38, 53]) {
    for (let z = -64; z < 8; z += 5) {
      if (random() < 0.85) trees.push({ x: x + random() * 1.2, z: z + random(), h: pick(5, 8), kind: 1 })
    }
  }
  // Park trees. The pond and the play area stay open.
  for (let i = 0; i < 26; i++) {
    const x = pick(homeSouth.x0 + 3, homeSouth.x1 - 3)
    const z = pick(homeSouth.z0 + 30, homeSouth.z1 - 3)
    const clear = !overlaps(rect(x - 3, z - 3, x + 3, z + 3), pond, 3) &&
      Math.hypot(x - playground.x, z - playground.z) > 9
    if (clear && !trees.some((t) => Math.hypot(t.x - x, t.z - z) < 3.5)) {
      trees.push({ x, z, h: pick(5, 8.5), kind: Math.floor(random() * 3) })
    }
  }
  // Plaza trees in planters, in two rows.
  for (const x of [80, 92, 110, 122]) trees.push({ x, z: 49, h: 5, kind: 2 })

  // Street lamps on both sides of every road, away from the original lamp posts.
  function lampsAlong(axis: 'x' | 'z', line: number, from: number, to: number, skip?: Rect) {
    for (let t = from; t <= to; t += 28) {
      for (const side of [-1, 1]) {
        const x = axis === 'x' ? t : line + side * (walkHalf - 0.8)
        const z = axis === 'x' ? line + side * (walkHalf - 0.8) : t
        if (skip && x > skip.x0 && x < skip.x1 && z > skip.z0 && z < skip.z1) continue
        lamps.push({ x, z })
      }
    }
  }
  lampsAlong('x', mainStreet.z, roadEnds.west + 6, mainExisting.x0 - 4)
  lampsAlong('x', mainStreet.z, mainExisting.x1 + 6, roadEnds.east - 4)
  for (const s of streets) lampsAlong('x', s.z, s.x0 + 8, s.x1 - 8)
  for (const a of avenues) lampsAlong('z', a, roadEnds.north + 8, roadEnds.south - 8, rect(-1e3, 8, 1e3, 19))

  // ---- Collisions ----------------------------------------------------------
  const solids: Solid[] = []
  for (const b of buildings) {
    const r = bounds(b)
    solids.push([(r.x0 + r.x1) / 2, b.h / 2 + 0.6, (r.z0 + r.z1) / 2, r.x1 - r.x0, b.h + 1.2, r.z1 - r.z0, 'town ' + b.kind])
  }
  for (const t of trees) solids.push([t.x, 1.6, t.z, 0.7, 3.2, 0.7, 'town tree'])
  for (const c of cars) {
    const long = c.yaw === 0 ? [2.0, 4.6] : [4.6, 2.0]
    solids.push([c.x, 0.7, c.z, long[0], 1.4, long[1], 'town car'])
  }
  // Pickle Rick plinth and the portal ring's feet.
  solids.push([pickleStatue.x, 0.8, pickleStatue.z, 3.4, 1.6, 3.4, 'town statue'])
  solids.push([pickleStatue.x, 2.6, pickleStatue.z, 1.5, 3.6, 1.5, 'town statue'])
  for (const s of [-1, 1]) solids.push([portalRing.x, 0.9, portalRing.z + s * 1.7, 0.6, 1.8, 0.5, 'town ring'])
  // The pond's stone rim keeps people from wading through the water.
  const px = (pond.x0 + pond.x1) / 2, pz = (pond.z0 + pond.z1) / 2
  const pw = pond.x1 - pond.x0, pd = pond.z1 - pond.z0
  solids.push([px, 0.3, pond.z0, pw + 0.6, 0.6, 0.6, 'town rim'], [px, 0.3, pond.z1, pw + 0.6, 0.6, 0.6, 'town rim'])
  solids.push([pond.x0, 0.3, pz, 0.6, 0.6, pd, 'town rim'], [pond.x1, 0.3, pz, 0.6, 0.6, pd, 'town rim'])
  // Playground slide and benches.
  solids.push([playground.x, 0.9, playground.z, 2.2, 1.8, 3.4, 'town slide'])
  for (const x of [84, 118]) solids.push([x, 0.35, 34, 2.2, 0.7, 0.7, 'town bench'])
  // The yards behind the front row stay closed. The park opens at z = 52.
  solids.push([-48.1, 3, 35, 0.2, 6, 34.4, 'town wall'], [58.1, 3, 35, 0.2, 6, 34.4, 'town wall'])
  solids.push([5, 3, 52, 106.4, 6, 0.2, 'town wall'])
  // Perimeter. Ten metres of trees stand inside it.
  const { west, east, north, south } = world
  const cx = (west + east) / 2, cz = (north + south) / 2
  solids.push([cx, 3, north - 0.1, east - west, 6, 0.2, 'town edge'], [cx, 3, south + 0.1, east - west, 6, 0.2, 'town edge'])
  solids.push([west - 0.1, 3, cz, 0.2, 6, south - north, 'town edge'], [east + 0.1, 3, cz, 0.2, 6, south - north, 'town edge'])

  // ---- Mega Seeds ----------------------------------------------------------
  const wanted: [number, number, string][] = [
    [-72, 17.2, 'a sidewalk on Main Street'],
    [-100, -22, 'West Avenue'],
    [-122, 52, 'a quiet backyard'],
    [-62, -40, 'North Street'],
    [11, 71, 'the pond in Smith Park'],
    [44, 62, 'the playground'],
    [-30, 98, 'the far edge of the park'],
    [74, -12, 'East Avenue'],
    [101, 51, 'the plaza'],
    [152, 18, 'in front of the school'],
    [168, 72, 'the south side'],
    [142, -52, 'the north woods'],
  ]
  const seeds = wanted.map(([x, z, name]) => {
    // Nudge a seed out of any solid so it can always be reached.
    for (let r = 0; r < 14; r += 0.5) {
      for (let a = 0; a < 8; a++) {
        const sx = x + r * Math.cos((a * Math.PI) / 4)
        const sz = z + r * Math.sin((a * Math.PI) / 4)
        const blocked = solids.some(([cx2, , cz2, w, , d]) => Math.abs(sx - cx2) < w / 2 + 1.2 && Math.abs(sz - cz2) < d / 2 + 1.2)
        const inWorldNow = sx > roadEnds.west + 3 && sx < roadEnds.east - 3 && sz > roadEnds.north + 3 && sz < roadEnds.south - 3
        if (!blocked && inWorldNow) return { x: sx, z: sz, name }
      }
    }
    return { x, z, name }
  })
  return { buildings, trees, cars, lamps, solids, seeds }
}

export const town = generate()
export const townSolids = town.solids
export const seedCount = town.seeds.length

// ---- Other dimensions ---------------------------------------------------------
// Each one is a walled square far east of town, reached through a portal ring in
// the plaza. They share the garage scene and its physics, so they cost nothing
// until the player gets there.
export const dimensionHalf = 36
export type DimProp = { shape: 'tower' | 'blob' | 'mesa' | 'spire'; x: number; z: number; w: number; d: number; h: number; color: string; cap: string }
export type Dimension = {
  id: string
  name: string
  line: string
  cx: number
  cz: number
  sky: string
  fog: string
  ground: string
  tile: string
  wall: string
  tint: [number, number, number]
  entry: { x: number; z: number }
  spawn: { x: number; z: number }
  exit: { x: number; z: number }
  crystals: { x: number; z: number }[]
  props: DimProp[]
}
export const crystalsPerDimension = 5
const crystalPattern = [[-20, 8], [19, -3], [-8, -14], [10, -26], [-22, -24]]

function makeDimension(i: number, spec: Pick<Dimension, 'id' | 'name' | 'line' | 'sky' | 'fog' | 'ground' | 'tile' | 'wall' | 'tint'>, shapes: DimProp['shape'][], colors: string[], caps: string[]): Dimension {
  const cx = 500 + 200 * i
  const cz = 0
  const random = rng(7000 + i * 131)
  const flip = i === 1 ? -1 : 1
  const crystals = crystalPattern.map(([x, z]) => ({ x: cx + x * flip, z: cz + (i === 2 ? -z * 0.6 + 4 : z) }))
  const props: DimProp[] = []
  for (let tries = 0; props.length < 16 && tries < 600; tries++) {
    const shape = shapes[Math.floor(random() * shapes.length)]
    const w = 3 + random() * 4
    const d = shape === 'mesa' || shape === 'spire' ? w : 3 + random() * 4
    const h = shape === 'tower' ? 8 + random() * 16 : shape === 'mesa' ? 3 + random() * 4 : shape === 'spire' ? 6 + random() * 8 : 3 + random() * 3
    const x = cx + (random() * 2 - 1) * (dimensionHalf - 5)
    const z = cz + (random() * 2 - 1) * (dimensionHalf - 5)
    const r = Math.max(w, d) / 2 + 2.5
    if (crystals.some((c) => Math.hypot(c.x - x, c.z - z) < r + 2)) continue
    if (Math.abs(x - cx) < r + 3 && z > cz + 12) continue
    if (props.some((p) => Math.hypot(p.x - x, p.z - z) < r + Math.max(p.w, p.d) / 2)) continue
    const k = Math.floor(random() * colors.length)
    props.push({ shape, x, z, w, d, h, color: colors[k], cap: caps[k % caps.length] })
  }
  return {
    ...spec,
    cx,
    cz,
    entry: { x: 92 + 12 * i, z: 34.2 },
    spawn: { x: cx, z: cz + 29 },
    exit: { x: cx, z: cz + 33 },
    crystals,
    props,
  }
}

export const dimensions: Dimension[] = [
  makeDimension(
    0,
    { id: 'citadel', name: 'Citadel of Ricks', line: 'Every Rick here is the Rickest Rick. None of them will meet your eyes.', sky: '#0b2230', fog: '#1d4a5c', ground: '#43515c', tile: '#4d5e6a', wall: '#26323b', tint: [0.3, 0.9, 1] },
    ['tower', 'tower', 'tower'],
    ['#6f8794', '#8aa3b0', '#5b7380'],
    ['#4fe3ff', '#8dffe9'],
  ),
  makeDimension(
    1,
    { id: 'cronenberg', name: 'Cronenberg World', line: 'Everything here used to be a person. Do not make eye contact with the lamp posts.', sky: '#33141f', fog: '#6a3340', ground: '#7d5558', tile: '#8c6064', wall: '#4a2a30', tint: [1, 0.35, 0.6] },
    ['blob', 'blob', 'spire'],
    ['#d98a8a', '#c26a73', '#a8584f', '#e0a17e'],
    ['#ffe2cf'],
  ),
  makeDimension(
    2,
    { id: 'gazorpazorp', name: 'Gazorpazorp Desert', line: 'The wind here sounds like a very patient insult.', sky: '#e8a566', fog: '#dc9560', ground: '#c9774b', tile: '#d28555', wall: '#8f4a32', tint: [1, 0.6, 0.15] },
    ['mesa', 'mesa', 'spire'],
    ['#a8543a', '#b9653f', '#9c4a6e'],
    ['#f2c27c', '#ff8fd0'],
  ),
]

// Walls round each square. They are invisible solids, the dressing is drawn separately.
for (const d of dimensions) {
  const s = dimensionHalf
  townSolids.push(
    [d.cx, 3, d.cz - s - 0.1, 2 * s, 6, 0.2, 'dimension edge'],
    [d.cx, 3, d.cz + s + 0.1, 2 * s, 6, 0.2, 'dimension edge'],
    [d.cx - s - 0.1, 3, d.cz, 0.2, 6, 2 * s, 'dimension edge'],
    [d.cx + s + 0.1, 3, d.cz, 0.2, 6, 2 * s, 'dimension edge'],
  )
  for (const p of d.props) townSolids.push([p.x, p.h / 2, p.z, p.w * 0.9, p.h, p.d * 0.9, 'dimension prop'])
}

// The play area that contains a point: a dimension, or the town.
export function playBounds(x: number, z: number) {
  for (const d of dimensions) {
    if (Math.abs(x - d.cx) <= dimensionHalf + 2 && Math.abs(z - d.cz) <= dimensionHalf + 2) {
      return { west: d.cx - dimensionHalf, east: d.cx + dimensionHalf, north: d.cz - dimensionHalf, south: d.cz + dimensionHalf }
    }
  }
  return world
}
export function dimensionAt(x: number, z: number) {
  return dimensions.findIndex((d) => Math.abs(x - d.cx) <= dimensionHalf + 2 && Math.abs(z - d.cz) <= dimensionHalf + 2)
}
