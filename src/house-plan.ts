import { streetLimits } from './block'
import type { Solid } from './layout'

// All room boundaries use the garage's coordinates. The wall segments below
// drive both the rendered surfaces and the Rapier collision layout.
export const sage = '#9ea969',
  butter = '#f6e5ad',
  peach = '#f4bbac',
  stucco = '#ffefc9',
  corridor = '#f2deaa',
  putty = '#b88e88'
type Axis = 'x' | 'z'
type Panel = { solid: Solid; axis: Axis; negative: string; positive: string }
export const panels: Panel[] = []
export const arches: {
  axis: Axis
  at: number
  center: number
  width: number
  negative: string
  positive: string
}[] = []
export const windows: { axis: Axis; at: number; center: number; width: number; base: number; top: number }[] =
  []
const statics: Solid[] = []
function section(
  axis: Axis,
  at: number,
  start: number,
  end: number,
  min: number,
  max: number,
  name: string,
): Solid {
  const c = (start + end) / 2,
    h = max - min,
    y = min + h / 2,
    w = end - start
  return axis === 'x' ? [at, y, c, 0.16, h, w, name] : [c, y, at, w, h, 0.16, name]
}
type Opening = [number, number, 'arch' | 'window' | 'front' | 'patio' | 'door', number?]
function wall(
  axis: Axis,
  at: number,
  start: number,
  end: number,
  negative: string,
  positive: string,
  openings: Opening[] = [],
  firstPanel = 'partition',
  lastPanel = 'partition',
) {
  const first = start
  function panel(a: number, b: number, lo = 0, hi = 2.94) {
    if (b - a > 0.001)
      panels.push({
        axis,
        negative,
        positive,
        solid: section(axis, at, a, b, lo, hi, a === first ? firstPanel : b === end ? lastPanel : 'partition'),
      })
  }
  for (const [center, width, kind, sill] of openings) {
    const left = center - width / 2,
      right = center + width / 2
    panel(start, left)
    if (kind === 'arch') {
      arches.push({ axis, at, center, width, negative, positive })
      panel(left, right, 2.52)
    } else if (kind === 'window') {
      const base = sill ?? 0.91,
        top = 2.42
      windows.push({ axis, at, center, width, base, top })
      panel(left, right, 0, base)
      panel(left, right, top)
      statics.push(section(axis, at, left, right, base, top, 'glass'))
    } else {
      panel(left, right, kind === 'door' ? 2.16 : kind === 'front' ? 2.34 : 2.48)
      if (kind === 'patio') statics.push(section(axis, at, left, center, 0, 2.48, 'glass'))
    }
    start = right
  }
  panel(start, end)
}
// The garage and front setback stay fixed. Preserve the width of the
// passage behind the sofa and allow a full turn at the foot of the stairs.
// Both exposed faces of the rear corner are stucco. Stop the painted walls at its edges.
wall('z', -15.52, 3.32, 3.48, stucco, stucco)
wall('x', 3.4, -15.44, -5.6, stucco, sage, [[-7.38, 1.98, 'window', 1.14]], 'kitchen wall')
wall('x', 7.5, -15.44, -1.76, sage, butter, [
  [-13, 1.71, 'arch'],
  [-3.3, 1.69, 'arch'],
])
wall('x', 13.68, -8.52, -1.76, butter, peach, [[-4.85, 1.85, 'arch']])
const terracotta = '#c36450'
wall('x', 17.42, -15.44, -8.6, butter, terracotta)
// The high end of the flight bridges a ground-floor passage. It opens
// into the cross hall between the man cave and the front bedroom.
export const passage = { z: -7.88, width: 1.16, height: 2.16 }
export const bedroom = { x: 21, z: -6.12, width: 1.12 }
// The front bedroom, cross halls and balcony stack on this wall line.
export const wing = { west: 18.94, east: 26.1, rear: -8.6 }
// Offset the man cave entrance along the hall, between the bookcase and the ideas board.
export const study = { x: 22.885, z: wing.rear, width: 1.14 }
// Both hall doors are modeled fully open, matching their initial colliders.
export const studyDoor: Solid = [
  study.x + study.width / 2, 1.075, study.z - study.width / 2, 0.07, 2.15, study.width, 'man cave door',
]
export const studyWindow = { x: 22.26, width: 1.16 }
wall('z', wing.rear, 17.5, wing.east, terracotta, corridor, [[study.x, study.width, 'door']])
wall('z', -15.52, 17.5, wing.east, stucco, terracotta, [[studyWindow.x, studyWindow.width, 'window']],
  'partition', 'den wall')
wall('x', wing.east - 0.08, -15.44, -8.68, terracotta, stucco)
wall('x', wing.east - 0.08, -8.52, bedroom.z, corridor, stucco)
wall('x', 19.02, -8.52, bedroom.z, peach, corridor, [[passage.z, passage.width, 'door']])
wall('x', 19.02, bedroom.z, -1.76, peach, putty)
wall('z', bedroom.z, 19.1, wing.east - 0.16, corridor, putty, [[bedroom.x, bedroom.width, 'door']])
wall('x', wing.east - 0.08, bedroom.z, 0.84, putty, stucco)
wall('x', 19.02, -1.76, 0.84, stucco, putty)
wall('z', 0.92, wing.west, wing.east, putty, stucco, [[22.52, 3.38, 'window', 0.82]])
wall('z', -1.68, 3.4, 7.5, sage, stucco)
wall('z', -1.68, 7.5, 13.68, butter, stucco, [[10.59, 3.36, 'window']])
wall('z', -1.68, 13.68, 17.5, peach, stucco, [[15.45, 1.2, 'front']])
wall('z', -1.68, 17.5, wing.west, peach, stucco)
wall('z', -8.6, 7.58, 13.68, butter, butter, [[9.07, 1.79, 'arch']])
wall('z', -8.6, 13.68, 17.34, butter, peach, [[15.45, 1.91, 'arch']])
wall('z', -15.52, 3.48, 7.5, stucco, sage, [[5.45, 2.34, 'window']])
wall('z', -15.52, 7.5, 17.5, stucco, butter, [[13.36, 3.62, 'patio']])

export const front: Solid = [15.45, 1.165, -1.68, 1.18, 2.33, 0.092, 'front']
export const patio: Solid = [14.265, 1.235, -15.46, 1.81, 2.47, 0.064, 'patio']
export const flight = { x: 18.22, width: 1.44, start: -4.05, count: 16, run: 0.29, rise: 0.2, back: -10.56 }
const { x, width, start, count, run, rise, back } = flight
// The first eleven risers meet the floor. The rest start at the soffit,
// including the landing. The same cut is used by the walking incline.
const solidSteps = 11
export const stairReturn = start - solidSteps * run
export const treads = Array.from({ length: count }, (_, i): Solid => {
  const top = rise * (i + 1),
    base = i < solidSteps ? 0 : passage.height
  return [x, (top + base) / 2, start - (i + 0.5) * run, width, top - base, run, 'tread']
})
const end = start - count * run
const height = count * rise
export const landing: Solid = [
  x,
  (height + passage.height) / 2,
  (back + end) / 2,
  width,
  height - passage.height,
  end - back,
  'landing',
]
// The first four treads fit below the bedroom slab at y=3.0. The return
// sits on its back edge, leaving the rest of the flight open to the landing.
export const ceilings: Solid[] = [
  [x, passage.height + 0.008, passage.z, width, 0.032, 1.28, 'passage ceiling'],
  // Leave the lowered corner under the stair landing clear of the upper flight.
  [21.8, 2.95, -13.08, 8.6, 0.1, 5.04, 'house ceiling'],
  [22.52, 2.95, -9.54, 7.16, 0.1, 2.04, 'house ceiling'],
  [22.6, 2.95, -3.76, 7, 0.1, 9.52, 'house ceiling'],
  [18.22, 2.95, -3.27, 1.44, 0.1, 3.34, 'house ceiling'],
  [10.45, 2.95, -5.1, 14.1, 0.1, 7, 'house ceiling'],
  [10.45, 3.05, -12.1, 14.1, 0.3, 7, 'house ceiling'],
  [18.18, 6.055, -7.75, 1.68, 0.29, 5.62, 'upper ceiling'],
]
export const stairWalls: Solid[] = [
  [17.42, 4.455, -7.71, 0.16, 2.91, 5.7, 'upper wall'],
  [19.018, 4.425, -6.77, 0.164, 2.97, 3.66, 'upper wall'],
  [18.22, 4.555, -4.86, 1.44, 2.71, 0.16, 'upper wall'],
]
// The end seat faces the foyer arch. Two settings fit along each long edge.
export const diningTable: Solid = [10.59, 0.399, -4.85, 2.64, 0.798, 1.3, 'table']
export const diningPot: Solid = [10.81, 0.3, -8.13, 0.48, 0.6, 0.48, 'dining room pot']
export const diningClock: Solid = [13.32, 1.15, -8.165, 0.531, 2.3, 0.553, 'clock']
export const bedroomDoor: Solid = [
  bedroom.x - bedroom.width / 2,
  1.074,
  -5.49,
  0.064,
  2.148,
  1.09,
  'bedroom door',
]
export const officeChair: Solid = [24.44, 0.58, -12.9, 0.79, 1.16, 0.81, 'office chair']
export const studyFurniture: Solid[] = [
  [20.05, 0.61, -14.81, 2.88, 1.22, 1.13, 'loveseat'],
  [18.07, 0.81, -14.83, 0.68, 1.62, 0.68, 'table lamp'],
  [17.87, 0.32, -12.12, 0.67, 0.64, 2.76, 'media cabinet'],
  [17.61, 1.46, -12.12, 0.18, 1.26, 2.24, 'man cave TV'],
  [22.39, 0.68, -12.08, 1.4, 1.36, 1.22, 'recliner'],
  [22.18, 0.29, -11.02, 0.72, 0.58, 0.72, 'remote table'],
  [25.45, 1.13, -12.95, 0.9, 2.26, 2.84, 'computer desk'],
  officeChair,
  [25.42, 0.73, -14.93, 0.59, 1.46, 0.62, 'golf bag'],
  [25.61, 0.94, -11.07, 0.46, 1.88, 0.46, 'floor lamp'],
  [24.764, 0.311, -8.97, 1.816, 0.622, 0.501, 'low cabinet'],
  [20.34, 0.46, -8.97, 2.62, 0.92, 0.49, 'bookcase'],
]
export const telescope: Solid = [20.02, 0.89, 0.11, 0.94, 1.78, 0.88, 'telescope']
export const bedroomFurniture: Solid[] = [
  bedroomDoor,
  telescope,
  [19.63, 0.225, -4.11, 0.91, 0.45, 2.15, 'cot'],
  [19.67, 0.445, -5.71, 0.79, 0.89, 0.53, 'portable TV'],
  [19.83, 0.235, -2.62, 0.5, 0.47, 0.5, 'bedside table'],
  [25.42, 0.8, -5.43, 0.9, 1.6, 1.06, 'cartons'],
  [25.55, 0.432, -3.47, 0.69, 0.864, 2.26, 'drawers'],
  [25.63, 0.58, -1.57, 0.56, 1.16, 1.25, 'shelves'],
  [22.52, 0.395, 0.37, 2.28, 0.79, 0.83, 'desk'],
  [24.514, 0.77, -0.07, 1.06, 1.54, 1.46, 'storage'],
]
// The rotated back projects into the aisle along the front wall.
export const loungePot: Solid = [11.81, 0.21, -14.68, 0.43, 0.42, 0.43, 'living room pot']
export const coffeeTable: Solid = [13.72, 0.225, -12.15, 0.74, 0.45, 1.84, 'coffee']
export const armchair: Solid = [13.085, 0.592, -10.306, 1.335, 1.184, 1.34, 'chair']
// The chest faces diagonally into the lounge. Both walls need clearance for the top.
export const chest = { x: 16.68, z: -9.35, yaw: Math.PI / 4, width: 1.082, depth: 0.689 }
const chestSpan = (chest.width + chest.depth) * Math.SQRT1_2
export const refrigerator: Solid = [6.587, 0.701, -4.88, 0.122, 1.358, 1.056, 'refrigerator door']
export const cupboard: Solid = [3.8835, 2.135, -5.585, 0.044, 0.826, 0.451, 'cupboard']
export const drawers: Solid[] = [0.198, 0.39, 0.582, 0.774].map((y, i): Solid => [
  5.864,
  y,
  -10.665,
  0.43,
  0.174,
  0.594,
  'drawer ' + (i + 1),
])
export const umbrellaStand: Solid = [16.86, 0.24, -2.02, 0.334, 0.48, 0.334, 'umbrella stand']
export const furnishings: Solid[] = [
  refrigerator,
  cupboard,
  ...drawers,
  [3.8, 0.486, -6.91, 0.64, 0.972, 4.1, 'counter'],
  [6.93, 1.005, -4.88, 0.96, 2.01, 1.07, 'fridge'],
  [7.085, 0.486, -7.849, 0.67, 0.972, 4.846, 'counter'],
  [6.52, 0.494, -10.665, 1.8, 0.988, 0.786, 'peninsula'],
  [5.44, 0.396, -14.29, 1.52, 0.792, 0.92, 'breakfast'],
  [4.43, 0.52, -14.29, 0.48, 1.04, 0.48, 'seat'],
  [6.45, 0.52, -14.29, 0.48, 1.04, 0.48, 'seat'],
  [6.64, 0.38, -11.34, 0.48, 0.76, 0.48, 'stool'],
  [5.96, 0.38, -11.34, 0.48, 0.76, 0.48, 'stool'],
  diningTable,
  [7.82, 1.037, -5.6, 0.48, 2.074, 1.64, 'hutch'],
  diningClock,
  diningPot,
  [12.09, 0.54, -12.17, 1.04, 1.08, 2.67, 'sofa'],
  coffeeTable,
  armchair,
  loungePot,
  [11.65, 0.345, -10.119, 0.74, 0.69, 0.66, 'end table'],
  [11.314, 0.368, -12.17, 0.414, 0.736, 1.93, 'sofa table'],
  [14.044, 0.406, -7.182, 0.49, 0.812, 1.61, 'hall table'],
  [14.183, 0.221, -2.166, 0.638, 0.442, 0.468, 'laundry'],
  umbrellaStand,
  [16.94, 0.343, -12.22, 0.748, 0.686, 3.57, 'media'],
  [16.925, 1.412, -12.22, 0.19, 1.178, 2.02, 'tv'],
  [7.8, 1.165, -10.375, 0.426, 2.33, 2.46, 'books'],
  [chest.x, 0.429, chest.z, chestSpan, 0.858, chestSpan, 'chest'],
  [9.04, 0.46, -15.208, 1.49, 0.92, 0.44, 'console'],
  [16.71, 1.04, -15.06, 0.52, 2.08, 0.52, 'lamp'],
]
export const chairs = [
  ...[1, -1].flatMap((side) =>
    [-1, 1].map((seat) => [
      diningTable[0] + seat * 0.61,
      diningTable[2] + side * (diningTable[5] / 2 + 0.215),
      side > 0 ? 0 : Math.PI,
    ]),
  ),
  [diningTable[0] + diningTable[3] / 2 + 0.19, diningTable[2], Math.PI / 2],
]
export const grill: Solid = [16.157, 0.621, -16.772, 1.257, 1.202, 0.656, 'grill']
const { rear } = streetLimits
const sideWallEnd = -5.52
export const shed: Solid = [-2.7, 1.3, rear + 2.1, 3.22, 2.6, 2.95, 'shed']
export const shedFront = shed[2] + shed[5] / 2
export const shedDoors = [-1, 1].map((s): Solid =>
  [shed[0] + s * 0.516, 1.117, shedFront - 0.04, 1.028, 2.234, 0.08, s < 0 ? 'shed left' : 'shed right'])
export const shedWalls: Solid[] = [
  [shed[0], 1.3, shed[2] - 1.415, 3.22, 2.6, 0.12, 'shed wall'],
  [shed[0], 2.42, shedFront - 0.06, 2.068, 0.36, 0.12, 'shed header'],
  [shed[0], 2.622, shed[2], 3.22, 0.05, 2.95, 'shed ceiling'],
]
for (const s of [-1, 1]) {
  shedWalls.push([shed[0] + s * 1.55, 1.3, shed[2], 0.12, 2.6, 2.95, 'shed side'])
  shedWalls.push([shed[0] + s * 1.32, 1.3, shedFront - 0.06, 0.58, 2.6, 0.12, 'shed jamb'])
}
export const pottingBench: Solid = [shed[0], 0.45, shed[2] - 1.04, 2.72, 0.9, 0.61, 'potting bench']
export const picnic: Solid = [20.31, 0.395, -20.77, 2.42, 0.79, 1.87, 'picnic table']
export const swing: Solid = [19.86, 0.31, -25.97, 0.92, 0.62, 0.36, 'tree swing']
export const beds: Solid[] = [-27.1, -23.17].map(z => [26.26, 0.21, z, 1.16, 0.42, 1.7, 'garden bed'])
export const lawnChairs: Solid[] = [10.991, 12.464].map(x => [x, 0.505, -17.857, 0.698, 1.01, 0.744, 'patio chair'])
export const gardenTree: Solid = [21.4, 1.6, rear + 5.3, 0.49, 3.2, 0.49, 'tree']
export const gardenHedges: Solid[] = [
  [6.9, 0.52, rear + 0.75, 4, 1.04, 1.2, 'hedge'],
  [19.9, 0.52, rear + 0.84, 3, 1.04, 1.2, 'hedge'],
  [24.9, 0.52, rear + 1.28, 4, 1.04, 1.2, 'hedge'],
]
export const yard: Solid[] = [
  grill,
  [10.136, 0.235, -18.095, 0.386, 0.47, 0.386, 'patio pot'],
  [16.399, 0.235, -18.079, 0.386, 0.47, 0.386, 'patio pot'],
  [10.456, 0.368, -16.153, 0.607, 0.736, 0.602, 'patio pot'],
  [5.492, 0.319, -15.916, 3.682, 0.638, 0.615, 'hedge'],
  [21.8, 0.329, -15.934, 7.98, 0.658, 0.643, 'hedge'],
  [2.91, 0.456, -14.46, 0.798, 0.912, 1.368, 'condenser'],
  [2.991, 0.335, -7.52, 0.643, 0.67, 2.83, 'hedge'],
  [11, 0.7175, rear - 0.1, 32, 1.435, 0.2, 'garden wall'],
  ...[-5.1, 27.1].map((x): Solid => [
    x, 1.46, (rear + sideWallEnd) / 2, 0.2, 2.92, sideWallEnd - rear, 'garden wall',
  ]),
  ...shedWalls,
  ...shedDoors,
  pottingBench,
  [shed[0] + 1.25, 0.77, shed[2] + 0.03, 0.435, 1.54, 1.37, 'shed shelves'],
  [-0.8, 0.283, -28.64, 0.572, 0.566, 1.58, 'garden pots'],
  ...lawnChairs,
  [11.724, 0.29, -17.824, 0.53, 0.58, 0.53, 'patio table'],
  picnic,
  [picnic[0], 1.59, picnic[2], 0.087, 1.6, 0.087, 'parasol'],
  swing,
  ...beds,
  gardenTree,
  ...gardenHedges,
  [10.04, 1.36, -18.44, 0.14, 2.72, 0.14, 'post'],
  [16.43, 1.36, -18.44, 0.14, 2.72, 0.14, 'post'],
]
export const homeSolids: Solid[] = [
  ...panels.map((p) => p.solid),
  ...statics,
  ...studyFurniture,
  studyDoor,
  ...bedroomFurniture,
  front,
  patio,
  [5.45, 1.18, -1.84, 1.68, 2.36, 0.16, 'pantry'],
  ...ceilings,
  ...stairWalls,
  ...treads,
  landing,
  [x - width / 2 + 0.03, 1.45, (start + stairReturn) / 2, 0.083, 2.9, start - stairReturn, 'banister'],
  [
    x - width / 2 + 0.03,
    passage.height + 0.99,
    (stairReturn + end) / 2,
    0.083,
    1.98,
    stairReturn - end,
    'banister',
  ],
  [x, passage.height / 2, stairReturn + 0.06, width, passage.height, 0.12, 'under stairs'],
  ...furnishings,
  ...chairs.map(([x, z]): Solid => [x, 0.513, z, 0.48, 1.026, 0.48, 'seat']),
  ...yard,
]
