import type { Solid } from './layout'

// Convert floor plan coordinates (u,v) in metres to
// surface (X,Z) with X = v - 3 and Z = 8.5 - u. Both maps have floor Y = 0.
export const archive = { x: 2, z: -22.5 }
export const analyzer = { x: -2.52, z: -3.8 }
export const centrifuge = { x: 6.35, z: -4.29 }
export const reader = { x: 0.62, z: -22.04 }
export const hatch = { x: 0.14, z: -16.665, railZ: -16.96 }
export const specimen = { x: 5.06, z: -16.84 }
export const chairYaw = 0.68
export const height = 4
// The containment room alone has a raised roof. Both physics and
// rendering use these slabs, including the four walls above the common lintels.
export const tankHeight = 6.15
export const labRoof: Solid[] = [
  [1.94, 4.1, -9.5, 10.28, 0.2, 36.4, 'ceiling'],
  [11.14, 4.1, -18.56, 8.12, 0.2, 18.28, 'ceiling'],
  [11.14, 4.1, 4.56, 8.12, 0.2, 8.28, 'ceiling'],
  [11.04, tankHeight + 0.1, -4.5, 8.24, 0.2, 10.16, 'ceiling'],
]
for (const s of [-1, 1]) {
  const h = tankHeight - height
  labRoof.push([11.04 + s * 4.04, height + h / 2, -4.5, 0.16, h, 10.16, 'upper tank wall'],
    [11.04, height + h / 2, -4.5 + s * 5, 7.92, h, 0.16, 'upper tank wall'])
}
export const labSolids: Solid[] = [
  [6, -0.1, -9.5, 18.4, 0.2, 36.4, 'floor'],
  ...labRoof,
]
export const walls: Solid[] = []
function wall(x: number, z: number, w: number, d: number, kind = 'wall') {
  const solid: Solid = [x, height / 2, z, w, height, d, kind]
  walls.push(solid)
  labSolids.push(solid)
}
const alongZ = (x: number, a: number, b: number) => wall(x, (a + b) / 2, 0.16, b - a)
const alongX = (z: number, a: number, b: number) => wall((a + b) / 2, z, b - a, 0.16)

// Main chamber, tunnel and landing. Exterior walls sit outside the plan.
alongZ(-3.08, -7.66, 8.66)
alongX(8.58, -3, 7.08)
alongX(-7.58, -3, 0.5)
alongX(-7.58, 3.5, 7.08)
alongZ(7, -13.5, 5.2)
alongZ(7, 7, 8.5)
alongZ(0.42, -13.5, -7.5)
alongZ(3.58, -13.5, -7.5)
alongX(-13.58, -1.16, 0.5)
alongX(-13.58, 3.5, 7)
alongZ(-1.08, -17.66, -13.5)
alongX(-17.58, -1, 1)
alongX(-17.58, 3, 7)
alongZ(7, -19.66, -16.5)
alongZ(7, -14.5, -13.5)

// The two breaks in the sloping sills leave a flat approach for portals.
// The other side of the tunnel stays clear for the full two-metre exit walk.
export const passageBays = [
  { side: -1, z: -9.25, id: 'C1' },
  { side: 1, z: -11.75, id: 'C2' },
]
export const sillWidth = 0.6
export const passageSills: Solid[] = []
for (const { side, z } of passageBays) {
  for (const [a, b] of [[-13.5, z - 1.1], [z + 1.1, -7.5]]) {
    passageSills.push([2 + side * (1.5 - sillWidth / 2), 0.3, (a + b) / 2,
      sillWidth, 0.6, b - a, 'passage sill'])
  }
}
labSolids.push(...passageSills, [2, 3.63, -10.5, 3, 0.74, 6, 'passage roof'])

// Plant room, tank lab, control room and the short return.
alongX(-19.58, 7, 15.16)
alongZ(15.08, -19.5, 8.66)
for (const z of [-9.5, 0.5]) {
  alongX(z, 7, 10.75)
  alongX(z, 12.75, 15)
}
alongZ(9, 0.5, 5.2)
alongZ(9, 7, 8.5)
alongX(8.58, 8.92, 15)
for (const z of [5.12, 7.08]) alongX(z, 7, 9)

// Short overlapping chords behind the curved shelves, outside the doorway.
export const shelfAngles = Array.from({ length: 22 }, (_, i) => ((i + 1.5) * Math.PI) / 12)
for (let i = 0; i <= 108; i++) {
  const a = Math.PI / 12 + (i / 108) * ((Math.PI * 11) / 6)
  wall(2 + 4.35 * Math.sin(a), -22.5 + 4.35 * Math.cos(a), 0.32, 0.32, 'shelves')
}
export const openings = [
  [7, -15.5, 2, Math.PI / 2],
  [11.75, -9.5, 2, 0],
  [11.75, 0.5, 2, 0],
  [9, 6.1, 1.8, Math.PI / 2],
  [7, 6.1, 1.8, Math.PI / 2],
  [2, -17.5, 2, 0],
] as const
for (const [x, z, w, turn] of openings)
  labSolids.push([x, 3.4, z, turn ? 0.25 : w, 1.2, turn ? w : 0.25, 'lintel'])

// Surgery to passage. From the cold wall the player sees these in reverse.
export const podContents = ['small', 'child', 'empty', 'adult', 'broken'] as const
export const pods: Solid[] = podContents.map((_, i) => [
  2,
  1.42,
  4.1 - i * 1.7,
  1.32,
  2.84,
  1.32,
  'Phoenix',
])
// The gap beyond the round bed is the walk out of D2 at z = -18.
export const pitcherBed = { x: 13.11, z: -15.96 }
export const plantLadder = { x: 10.36, z: -16.61 }
export const floorGrate = { x: 10.21, z: -12.19 }
export const pottingShelf = { x: 7.08, z: -17.46 }
export const growBeds = [
  { name: 'West nursery', x: 7.67, z: -11.98, width: 4.29, yaw: Math.PI / 2, tiers: 2 },
  { name: 'North nursery', x: 9.79, z: -18.91, width: 5.18, yaw: 0, tiers: 2 },
  { name: 'East cabinet', x: 14.43, z: -13.49, width: 3.17, yaw: -Math.PI / 2, tiers: 2 },
  { name: 'Root bed', x: 14.35, z: -10.86, width: 1.98, yaw: -Math.PI / 2, tiers: 1 },
] as const
export const tank = { x: 9.55, z: -4.45 }
export const sampler = { x: tank.x + 1.095, z: tank.z }
export const gallery = { height: 3.23, edge: -8.06, x: 14.11, width: 1.54, count: 17, run: 0.28 }
export const tankTreads: Solid[] = Array.from({ length: gallery.count }, (_, i) => [
  gallery.x, gallery.height - (i + 0.5) * gallery.height / gallery.count,
  gallery.edge + (i + 0.5) * gallery.run, gallery.width, gallery.height / gallery.count, gallery.run,
  'tank tread',
])
labSolids.push(...tankTreads)
export const switchboard = { x: 11.07, z: 7.59 }
export const controlChair = { x: 12.6, z: 5.63 }
export const consolePosition = { x: 4.1, z: -4.5 }
export const fixtures: Solid[] = [
  [hatch.x, 2, hatch.railZ - 0.21, 0.84, 4, 0.66, 'service ladder'],
  [specimen.x, 2, specimen.z, 1.18, 4, 1.18, 'specimen lift'],
  [specimen.x - 1.05, 1.02, specimen.z + 0.025, 1.02, 2.04, 0.91, 'lift terminal'],
  [6.11, 1.16, -17.07, 0.72, 2.32, 0.69, 'regulator'],
  [-0.81, 1.195, -7.29, 1.43, 2.39, 0.423, 'supply rack'],
  [6.358, 1.02, -7.18, 0.744, 2.04, 0.64, 'compressor'],
  [analyzer.x - 0.13, 1.85, analyzer.z, 0.732, 1.33, 1.475, 'monitor'],
  [0, 2, -3.5, 0.85, 4, 0.22, 'ladder'],
  [-2.57, 1.45, 0.3, 0.86, 2.9, 5.4, 'specimens'],
  [analyzer.x, 0.6, analyzer.z, 0.96, 1.2, 2.5, 'analyzer'],
  [-2.34, 1.25, -6.1, 1.32, 2.5, 1.26, 'incubator'],
  [6.47, 0.55, -2.35, 0.9, 1.1, 9, 'bench'],
  [6.71, 2, -2.35, 0.42, 1.8, 9, 'instrument rack'],
  [6.48, 1.45, 3.55, 0.88, 2.9, 2.5, 'reagents'],
  [-2.104, 1.42, 8.107, 1.46, 2.84, 0.78, 'recovery supplies'],
  [-0.2, 1.43, 7.68, 2.08, 2.86, 1.45, 'bay'],
  [2.5, 1.43, 7.68, 2.08, 2.86, 1.45, 'bay'],
  [1.58, 0.49, 6.25, 1.08, 0.98, 1.94, 'surgery'],
  [consolePosition.x, 0.62, consolePosition.z, 0.81, 1.24, 0.64, 'Phoenix console'],
  // Step along the recliner so the space beside the headrest stays walkable.
  ...[-0.63, 0, 0.63].map((t): Solid => [
    archive.x + t * Math.sin(chairYaw), t < 0 ? 0.94 : 0.47,
    archive.z + t * Math.cos(chairYaw), 0.87, t < 0 ? 1.88 : 0.94, 0.87, 'recliner',
  ]),
  [reader.x, 0.73, reader.z, 1.16, 1.46, 0.75, 'cart'],
  ...growBeds.map(({ x, z, width, yaw, tiers }): Solid => {
    const h = tiers === 2 ? 3.2 : 1.77
    return [x, h / 2, z, yaw ? 1.04 : width, h, yaw ? width : 1.04, 'planter']
  }),
  [pitcherBed.x, 1.42, pitcherBed.z, 1.81, 2.84, 1.81, 'trumpet planter'],
  [plantLadder.x, 2, plantLadder.z, 0.83, 4, 0.18, 'ladder'],
  [14.55, 1.44, -16.12, 0.84, 2.88, 1.69, 'nutrient station'],
  [pottingShelf.x + 0.24, 1.68, pottingShelf.z, 0.48, 2.1, 1.48, 'potting shelf'],
  [8.98, 1.51, -9.78, 1.22, 1.66, 0.4, 'watering hose'],
  [tank.x, 0.41, tank.z, 2.66, 0.82, 2.66, 'tank plinth'],
  [tank.x, 3.45, tank.z, 1.86, 5.4, 1.86, 'sample tank'],
  [sampler.x, 0.83, sampler.z, 0.53, 1.42, 0.95, 'sample terminal'],
  [9.17, 3.075, -0.94, 1.9, 6.15, 1.88, 'cage lift'],
  [9.36, 1.29, -8.09, 2.34, 2.58, 2.34, 'reservoirs'],
  [14.03, 0.89, -8.69, 1.64, 1.78, 1.15, 'pump bench'],
  [12.745, 0.79, -6.31, 1.26, 1.58, 1.6, 'transfer pump'],
  [11.04, 3.14, -8.74, 7.92, 0.18, 1.36, 'north catwalk'],
  [7.65, 3.14, -3.82, 1.14, 0.18, 8.48, 'west catwalk'],
  [10.78, 3.755, -8.102, 5.12, 1.05, 0.084, 'north rail'],
  [8.178, 3.755, -3.82, 0.084, 1.05, 8.48, 'west rail'],
  [7.25, 4.22, -5.15, 0.34, 1.67, 1.5, 'gallery relays'],
  [7.265, 1.465, -4.11, 0.37, 2.93, 4.117, 'filter pipes'],
  [7.994, 1.45, -5.862, 0.17, 2.9, 0.17, 'catwalk support'],
  ...tankTreads.flatMap(([x,y,z,w,,d], i) => i % 2 === 0 ? [-1,1].map((s): Solid =>
    [x + s * (w / 2 - 0.033), y + 0.54, z, 0.066, 1.48, 2 * d, 'stair rail']) : []),
  [11.82, 1.52, 7.99, 4.68, 3.04, 1.02, 'monitor bank'],
  [14.51, 1.56, 6.84, 0.96, 3.12, 3.23, 'relay column'],
  [13.865, 1.53, 6.896, 0.74, 3.06, 1.14, 'relay console'],
  [9.582, 1.48, 7.789, 0.99, 2.96, 1.26, 'return console'],
  [8, 1.445, 5.36, 1.31, 1.09, 0.32, 'cell panel'],
  [8, 1.445, 6.82, 1.31, 1.09, 0.36, 'cable dock'],
  [controlChair.x, 1.31, controlChair.z, 1.32, 2.62, 1.36, 'control chair'],
  [14.38, 0.695, 1.64, 1.21, 1.39, 1.81, 'power cabinet'],
  [14.78, 1.13, 3.91, 0.46, 2.26, 2.73, 'conduits'],
  [9.33, 1.47, 2.337, 0.5, 2.94, 0.73, 'tube tester'],
  [14.472, 1.44, 3.009, 0.376, 1.57, 1.21, 'patch bay'],
  [9.3, 1.27, 1.29, 0.45, 2.54, 1.34, 'relay rack'],
  [8, 3.4, 6.1, 2, 1.2, 1.8, 'return roof'],
]
labSolids.push(...fixtures, ...pods)
