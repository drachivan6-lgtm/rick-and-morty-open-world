import type { Solid } from './layout'
import type { Workshop } from './workshop'

// The street continues past the playable ends. Only the residence opens
// onto the near sidewalk. The rear wall and both adjoining lots stay closed.
export const streetLimits = { west: -23.4, east: 39.6, near: 9.68, far: 17.8, rear: -31 }
const { west, east, near, far, rear } = streetLimits
// The final utility poles mark the join between scenery and painted layers.
export const horizonX = [west - 37, east + 37]
const cx = (west + east) / 2,
  cz = (rear + far) / 2
export const blockFloor: Solid = [cx, -0.12, cz, east - west, 0.24, far - rear, 'floor']
// The open world begins at both ends of the street. Only the lots that were
// painted for viewing stay closed: the neighbours behind the house, the yards
// of the front row, and the rear wall. Their closed spans reach a little past
// the original block so the new streets meet them without a gap.
const closedNear = { west: west - 10.6, east: east + 9.4 }
const closedFar = { west: -48, east: 58 }
export const blockBounds: Solid[] = [
  [(closedNear.west + closedNear.east) / 2, 3, rear - 0.1, closedNear.east - closedNear.west + 0.4, 6, 0.2, 'boundary'],
  [(closedFar.west + closedFar.east) / 2, 3, far + 0.1, closedFar.east - closedFar.west + 0.4, 6, 0.2, 'boundary'],
  ...[
    [closedNear.west, -5.2],
    [27.2, closedNear.east],
  ].map(([a, b]): Solid => [(a + b) / 2, 3, (near + rear) / 2, b - a, 6, near - rear, 'neighbors']),
  ...[-5.1, 27.1].map((x): Solid => [x, 1.5, 2, 0.2, 3, 15.2, 'boundary']),
]

// Unbroken curbs, with the two edges of the asphalt tucked under the slabs.
export function streetscape({ box }: Workshop) {
  const span = 200
  box(cx, -0.051, 13.7, span, 0.1, 6, '#656677')
  for (const z of [near + 0.65, 17.1]) {
    box(cx, -0.038, z, span, 0.07, 1.3, '#e4caba')
    for (let i = -42; i <= 50; i++) box(i * 2, -0.001, z, 0.023, 0.002, 1.3, '#ad9991', 0, 0, false)
    box(cx, 0.001, z + (z < 12 ? 0.6 : -0.6), span, 0.015, 0.11, '#fff1cc', 0, 0, false)
  }
}
