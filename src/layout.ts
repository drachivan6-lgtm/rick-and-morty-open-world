import { labSolids } from './underground-plan'
import { upstairsSolids } from './upstairs-plan'
import { blockFloor, blockBounds } from './block'
import { front, homeSolids } from './house-plan'
// Axis-aligned solids in meters. The garage opens toward +Z.
export type Solid = [
  x: number,
  y: number,
  z: number,
  width: number,
  height: number,
  depth: number,
  finish: string,
]
// From the driveway the lab is on the left, the kitchen on the right.
// The floor plan supplies proportions, not measurements. Units are meters.
export const spawn = { x: -0.14, y: 0, z: -1.62 }
export const houseDoor = { x: 3.2, z: -3.64, width: 1.16, height: 2.26 }
export const mugPosition = { x: -2.52, y: 0.963, z: -2.08 }
export const morty = { x: 1.48, z: -3, height: 1.44, width: 0.39, yaw: -0.85 }
const landing = { x: 8.1, z: 4.6 }
export const cruiser = {
  ...landing,
  yaw: Math.atan2(front[0] - landing.x, front[2] - landing.z),
}

function cruiserSolid(side: number, along: number, y: number, w: number, h: number, d: number, name: string): Solid {
  const { x, z, yaw } = cruiser
  return [x + side * Math.cos(yaw) + along * Math.sin(yaw), y,
    z - side * Math.sin(yaw) + along * Math.cos(yaw), w, h, d, name]
}

export const solids: Solid[] = [
  blockFloor,
  [0, 3.35, -0.8, 6.8, 0.2, 10, 'ceiling'],
  [-3.3, 1.625, -0.8, 0.2, 3.25, 9.6, 'wall'],
  [0, 1.625, -5.7, 6.8, 3.25, 0.2, 'wall'],
  // Keep a level passage between the kitchen jambs.
  [3.3, 1.625, -4.91, 0.2, 3.25, 1.38, 'wall'],
  [3.3, 1.625, 0.47, 0.2, 3.25, 7.06, 'wall'],
  [3.3, 2.755, houseDoor.z, 0.2, 0.99, houseDoor.width, 'beam'],
  [3.86, 1.12, -4.175, 1.08, 2.24, 0.074, 'door'],
  ...homeSolids,
  ...upstairsSolids,
  [0, 2.975, 4.1, 6.8, 0.55, 0.2, 'beam'],
  ...[-1, 1].map((s) => [s * 2.94, 1.35, 4.1, 0.92, 2.7, 0.2, 'wall'] as Solid),
  // Three worktop runs leave the center and the path to the kitchen clear.
  [-2.77, 0.482, -2.04, 0.86, 0.964, 7.12, 'bench'],
  [-1.46, 0.482, -5.17, 1.76, 0.964, 0.86, 'bench'],
  [-1.43, 0.482, 1.09, 1.82, 0.964, 0.86, 'bench'],
  [-1.4, 0.64, -0.19, 0.695, 1.28, 0.678, 'chair'],
  [-2.9, 1.75, -2.25, 0.6, 1.57, 5.6, 'apparatus'],
  [-1.47, 1.75, -5.43, 1.73, 1.52, 0.34, 'board'],
  [0.94, 0.59, -5.15, 3.04, 1.18, 0.9, 'laundry'],
  [2.78, 1.35, -1.59, 0.84, 2.7, 2.38, 'storage'],
  [2.95, 0.28, -2.95, 0.5, 0.56, 0.34, 'bucket'],

  // The recessed front of the house and the two-storey wing border the lawn.
  [5.709, 1.19, -1.435, 1.97, 2.38, 0.33, 'trellis'],
  [3.887, 0.64, 1.448, 0.833, 1.28, 0.833, 'planter'],
  [10.59, 0.55, -0.89, 4.08, 1.1, 1.42, 'plants'],
  [22.52, 0.62, 1.81, 7.16, 1.24, 1.56, 'planter'],
  // Overlapping chords leave the corners of the round skirt walkable.
  ...[[4.23, 1.28], [3.99, 2.17], [3.48, 2.96], [2.64, 3.73], [1.42, 4.16]].map(
    ([w, d]): Solid => [cruiser.x, 0.55, cruiser.z, w, 1.1, d, 'cruiser hull'],
  ),
  cruiserSolid(0.103, 0.21, 1.62, 2.1, 1.34, 2.06, 'canopy'),
  cruiserSolid(1.76, -0.5, 1.04, 0.87, 0.68, 0.9, 'engine'),
  cruiserSolid(-1.65, -0.5, 1.34, 0.87, 0.68, 0.9, 'engine'),
  cruiserSolid(2.17, 0.56, 0.9, 0.52, 1.8, 0.84, 'cruiser door'),
  ...blockBounds,
]

export type Room = 'garage' | 'lab'
export const layouts = { garage: solids, lab: labSolids }
