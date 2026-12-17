import { wing } from './house-plan'
import type { Solid } from './layout'

// Dimensions in metres, aligned with the existing stair landing.
export const level = 3.2
export const sliderWall = -2.6,
  deckStart = sliderWall + 0.08,
  deckEdge = -0.36,
  deckCenter = (wing.west + wing.east) / 2,
  deckWidth = wing.east - wing.west,
  railHeight = 1.34
const sliderCenter = 23.26,
  sliderWidth = 2.56
export const balcony: Solid = [
  sliderCenter + sliderWidth / 4,
  level + 1.235,
  sliderWall + 0.06,
  sliderWidth / 2,
  2.47,
  0.064,
  'balcony',
]

export const blush = '#eea899',
  shellPink = '#f3ddd4',
  straw = '#f9dc91',
  hall = '#f4bbac',
  outside = '#ffefc9'
type Axis = 'x' | 'z'
type Opening = [center: number, width: number, kind: 'door' | 'window' | 'balcony']
export const partitions: { solid: Solid; axis: Axis; negative: string; positive: string }[] = []
export const openings: {
  axis: Axis
  at: number
  center: number
  width: number
  kind: Opening[2]
  color: string
}[] = []
const fixed: Solid[] = []
function wall(
  axis: Axis,
  at: number,
  start: number,
  end: number,
  negative: string,
  positive: string,
  gap?: Opening,
  portal = false,
) {
  function segment(a: number, b: number, lo: number, hi: number, kind = 'upstairs') {
    const c = (a + b) / 2,
      y = level + (hi + lo) / 2
    const solid: Solid =
      axis === 'x' ? [at, y, c, 0.16, hi - lo, b - a, kind] : [c, y, at, b - a, hi - lo, 0.16, kind]
    if (kind === 'glass') fixed.push(solid)
    else partitions.push({ solid, axis, negative, positive })
  }
  if (!gap) return segment(start, end, 0, 2.71, portal ? 'upper portal wall' : 'upstairs')
  const [center, width, kind] = gap
  openings.push({
    axis,
    at,
    center,
    width,
    kind,
    color:
      negative === shellPink || positive === shellPink
        ? '#589eb2'
        : negative === straw
          ? '#ad7046'
          : '#fff3d4',
  })
  const a = center - width / 2,
    b = center + width / 2
  segment(start, a, 0, 2.71)
  segment(b, end, 0, 2.71)
  segment(a, b, kind === 'window' ? 2.31 : kind === 'door' ? 2.17 : 2.48, 2.71)
  if (kind === 'window') {
    segment(a, b, 0, 0.91)
    segment(a, b, 0.91, 2.31, 'glass')
  }
  if (kind === 'balcony') segment(a, center, 0, 2.48, 'glass')
}
// The stair lands against Summer’s south wall. Both children's rooms
// open off the long side of the hall, beyond the stair enclosure.
export const hallEnd = wing.rear
export const hallBack = -10.48
export const hallCenter = (hallEnd + hallBack) / 2
export const parentsEntry = 20.2
export const mortyEntry = 23.6
export const divider = 21.62
wall('z', -15.52, 16.7, divider, outside, blush, [19.56, 1.52, 'window'])
wall('z', -15.52, divider, wing.east, outside, shellPink)
// The west closet projects over the lower roof. Its closed double doors
// and built-in case occupy the recess, leaving the full room width clear.
wall('x', 16.78, -15.44, -12.06, outside, blush)
wall('z', -12.14, 15.75, 16.7, outside, blush)
wall('x', 15.83, -12.06, -10.56, outside, blush)
wall('z', -10.48, 15.75, 16.86, blush, outside)
wall('x', divider, -15.44, -10.56, blush, shellPink, undefined, true)
wall('x', wing.east - 0.08, -15.44, -10.4, shellPink, outside, [-13, 1.28, 'window'])
wall('z', hallBack, 16.86, 17.34, blush, outside)
wall('z', hallBack, 17.34, divider, blush, hall, [parentsEntry, 1.18, 'door'])
wall('z', hallBack, divider, wing.east - 0.16, shellPink, hall, [mortyEntry, 1.06, 'door'])
// A cased opening turns the route 90 degrees at the top of the flight.
wall('x', 19.02, -10.4, -8.6, hall, hall, [hallCenter, 1.34, 'door'])
wall('x', wing.east - 0.08, -10.4, hallEnd, hall, outside)
wall('z', hallEnd, 19.1, wing.east - 0.16, hall, straw, [parentsEntry, 1.18, 'door'])
wall('x', wing.east - 0.08, hallEnd, sliderWall - 0.08, straw, outside)
// The upper flight wall continues up to the west wall of the suite.
wall('x', 19.02, -4.94, sliderWall - 0.08, outside, straw)
wall('z', sliderWall, wing.west, wing.east, straw, outside, [sliderCenter, sliderWidth, 'balcony'])

function slab(x0: number, x1: number, z0: number, z1: number, kind = 'upper floor'): Solid {
  return [(x0 + x1) / 2, kind === 'ceiling upstairs' ? 6.01 : 3.1, (z0 + z1) / 2, x1 - x0, 0.2, z1 - z0, kind]
}
export const upperFloors: Solid[] = [
  slab(15.75, 16.7, -12.22, -10.4),
  slab(16.7, wing.east, -15.6, -10.56),
  slab(wing.west, wing.east, -10.56, deckStart),
  slab(wing.west, wing.east, deckStart, deckEdge, 'deck'),
  // Cap the short, covered section above the first steps.
  slab(17.5, wing.west, -4.94, -1.6, 'stair roof'),
]
export const upperCeilings: Solid[] = [
  slab(15.75, 16.7, -12.22, -10.4, 'ceiling upstairs'),
  slab(16.7, wing.east, -15.6, -10.56, 'ceiling upstairs'),
  slab(19.02, wing.east, -10.56, deckStart, 'ceiling upstairs'),
  slab(wing.west, 19.02, -4.94, deckStart, 'ceiling upstairs'),
]
function furniture(x: number, z: number, w: number, d: number, h: number): Solid {
  return [x, level + h / 2, z, w, h, d, 'upstairs furniture']
}
export const beds = {
  summer: furniture(18.047, -12.91, 2.24, 1.58, 0.65),
  morty: furniture(23.21, -14.29, 1.14, 2.18, 0.65),
  parents: furniture(24.77, -5.02, 2.2, 2.04, 0.65),
}
export const desks = {
  summer: furniture(19.56, -15.06, 1.36, 0.62, 0.81),
  morty: furniture(24.97, -10.92, 1.46, 0.62, 0.81),
  parents: furniture(20.58, -3.07, 1.59, 0.68, 0.81),
}
export function deskChair(desk: Solid) {
  const office = desk === desks.parents
  return furniture(
    desk[0] + (desk === desks.summer ? 0.576 : 0.097),
    desk[2] + (desk === desks.summer ? 0.542 : -0.655),
    office ? 0.61 : 0.46,
    office ? 0.61 : 0.43,
    office ? 1.08 : 0.96,
  )
}
export const bench = furniture(23.405, -5.02, 0.462, 1.56, 0.51)
export const parentsDresser = furniture(19.375, -5.63, 0.45, 2.12, 0.86)
export const closets = [furniture(22.6, -7.98, 2.52, 1.08, 2.71), furniture(24.9, -7.98, 2.08, 1.08, 2.71)]
export const nightstands = [
  furniture(25.56, -6.48, 0.625, 0.662, 0.631),
  furniture(25.56, -3.56, 0.625, 0.662, 0.631),
]
export const summerCabinet = furniture(17.167, -14.618, 0.5, 1.318, 2.073)
export const summerDresser = furniture(18.069, -15.103, 1.164, 0.574, 1.263)
export const summerCloset = furniture(16.384, -11.31, 0.948, 1.498, 2.71)
export const summerSeat = furniture(18.184, -11.332, 1.077, 1.052, 0.737)
export const mortyStand = furniture(24.21, -15.075, 0.604, 0.572, 0.599)
export const mortySeat = furniture(24.677, -14.055, 0.969, 0.959, 0.725)
export const trunk = furniture(25.592, -13.036, 0.565, 1.123, 0.468)
export const hamper = furniture(25.604, -13.82, 0.402, 0.397, 0.626)
export const bookcase = furniture(21.965, -11.28, 0.49, 1.258, 2.161)
export const wardrobe = furniture(21.16, -14.32, 0.68, 1.78, 2.27)
export const upstairsFurniture: Solid[] = [
  ...Object.values(beds),
  ...Object.values(desks),
  ...Object.values(desks).map(deskChair),
  summerDresser,
  summerSeat,
  summerCabinet,
  summerCloset,
  wardrobe,
  mortyStand,
  bookcase,
  furniture(25.62, -14.69, 0.57, 1.22, 1.58),
  mortySeat,
  trunk,
  hamper,
  bench,
  parentsDresser,
  ...nightstands,
  ...closets,
]
export const upstairsSolids: Solid[] = [
  ...upperFloors,
  ...upperCeilings,
  ...fixed,
  ...partitions.map((p) => p.solid),
  balcony,
  [deckCenter, level + railHeight / 2, deckEdge, deckWidth, railHeight, 0.08, 'balcony rail'],
  ...[wing.west + 0.05, wing.east - 0.05].map((x): Solid => [
    x,
    level + railHeight / 2,
    (deckStart + deckEdge) / 2,
    0.1,
    railHeight,
    deckEdge - deckStart,
    'balcony rail',
  ]),
  ...upstairsFurniture,
]
