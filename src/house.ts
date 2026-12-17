import * as T from 'three'
import { studyWindow, arches, panels, windows, ceilings, flight, stairWalls, peach, sage, stucco } from './house-plan'
import { floorShadows } from './textiles'
import { texture, type Workshop } from './workshop'

const ivory = '#fff3d4'
export function shell(shop: Workshop) {
  const { box, part, decal } = shop
  // Use two thin leaves to paint each side of the same wall independently.
  for (const {
    solid: [x, y, z, w, h, d, kind],
    axis,
    negative,
    positive,
  } of panels) {
    const across = axis === 'x'
    for (const s of [-1, 1]) {
      const paint = s < 0 ? negative : positive
      const slab = (off: number, cy: number, thick: number, height: number, color: string) =>
        box(
          x + (across ? s * off : 0),
          cy,
          z + (across ? 0 : s * off),
          across ? thick : w,
          height,
          across ? d : thick,
          color,
          0,
          0,
          false,
        )
      slab(0.04, y, 0.08, h, paint)
      if (paint === stucco) continue
      if (y - h / 2 < 0.01 && kind !== 'kitchen wall' && kind !== 'den wall') slab(0.093, 0.068, 0.035, 0.136, ivory)
      if (y + h / 2 > 2.88 && x + (across ? s * 0.08 : 0) < 17.5) slab(0.101, 2.822, 0.052, 0.091, ivory)
    }
  }
  for (const { axis, center, at, width, negative, positive } of arches) {
    const across = axis === 'x',
      r = width / 2,
      spring = 2.52 - r
    const base = new T.Matrix4()
      .makeRotationY(across ? Math.PI / 2 : 0)
      .setPosition(across ? at : center, spring, across ? center : at)
    const extrude = (outline: T.Shape, offset: number, depth: number, color: string) => {
      const geo = new T.ExtrudeGeometry(outline, { depth, bevelEnabled: false, curveSegments: 26 })
      part(geo, color, base.clone().multiply(new T.Matrix4().makeTranslation(0, 0, offset)))
    }
    const corners = new T.Shape()
    corners.moveTo(-r, 0)
    corners.absarc(0, 0, r, Math.PI, 0, true)
    corners.lineTo(r, r + 0.002)
    corners.lineTo(-r, r + 0.002)
    corners.closePath()
    extrude(corners, -0.08, 0.08, negative)
    extrude(corners, 0, 0.08, positive)
    const molding = new T.Shape()
    molding.absarc(0, 0, r + 0.069, 0, Math.PI, false)
    molding.absarc(0, 0, r - 0.014, Math.PI, 0, true)
    molding.closePath()
    extrude(molding, -0.116, 0.232, ivory)
    // A shadow line around the arch continues down both jambs.
    for (const s of [-1, 1]) {
      const curve = Array.from({ length: 25 }, (_, i) => {
        const angle = (i * Math.PI) / 24
        return new T.Vector3((r + 0.052) * Math.cos(angle), (r + 0.052) * Math.sin(angle), s * 0.116)
          .applyMatrix4(base)
          .toArray()
      })
      shop.wire(curve, 0.005, '#ba9b71')
      for (const [x, , z] of [curve[0], curve[24]])
        box(x, spring / 2, z, 0.009, spring, 0.009, '#ba9b71', 0, 0, false)
    }
    for (const sign of [-1, 1]) {
      const p = center + sign * (r + 0.028)
      box(
        across ? at : p,
        spring / 2,
        across ? p : at,
        across ? 0.232 : 0.084,
        spring,
        across ? 0.084 : 0.232,
        ivory,
      )
    }
  }
  // Window glass catches a few pale strokes, leaving the view into the yard clear.
  const glass = texture(512, 256, (c) => {
    c.fillStyle = '#9fd5eb19'
    c.fillRect(0, 0, 512, 256)
    c.fillStyle = '#ffffff67'
    for (const x of [6, 21, 305, 334]) {
      c.beginPath()
      c.moveTo(x, 224)
      c.lineTo(x + 107, 31)
      c.lineTo(x + 107 + (x % 2 ? 7 : 13), 31)
      c.closePath()
      c.fill()
    }
  })
  for (const { axis, at, center, width, base, top } of windows) {
    const cross = axis === 'x'
    const frame = (u: number, y: number, w: number, h: number, depth: number, paint: string, offset = 0) =>
      box(
        cross ? at + offset : u,
        y,
        cross ? u : at + offset,
        cross ? depth : w,
        h,
        cross ? w : depth,
        paint,
        0,
        0,
        false,
      )
    decal(
      cross ? at : center,
      (top + base) / 2,
      cross ? center : at,
      width,
      top - base,
      cross ? Math.PI / 2 : at === -15.52 ? 0 : Math.PI,
      glass,
    )
    if (!cross && center === studyWindow.x) {
      // The wooden sash replaces the ivory frame, including both jambs.
      for (const sign of [-1, 1]) {
        frame(center + sign * width / 2, 1.665, 0.087, 1.67, 0.33, '#975538')
        frame(center, sign < 0 ? base : top, width + 0.18, 0.089, 0.35, '#ac6d47')
        frame(center + sign * 0.48, 2.04, 0.011, 0.69, 0.012, '#442b2d', 0.19)
      }
      frame(center, 1.665, width, 0.05, 0.113, '#8e4933')
      for (let i = 0; i < 10; i++)
        box(center, 2.351 - i * 0.071, at + 0.14, width - 0.07, 0.033, 0.063, '#79413b', 0, 0.39, 'sharp')
      continue
    }
    for (const s of [-1, 1]) {
      frame(center + (s * width) / 2, (top + base) / 2, 0.087, top - base + 0.13, 0.237, ivory)
      frame(center, s > 0 ? top : base, width + 0.17, 0.082, s > 0 ? 0.23 : 0.33, ivory)
    }
    const cols = cross || at === 0.92 ? 3 : 4
    for (let i = 1; i < cols; i++)
      frame(center + width * (i / cols - 0.5), (top + base) / 2, 0.036, top - base, 0.061, ivory)
    frame(center, (top + base) / 2, width, 0.044, 0.058, ivory)
    if (at === -1.68 || at === 0.92)
      for (const s of [-1, 1]) {
        frame(center + (s * width) / 2, (top + base) / 2, 0.115, top - base + 0.185, 0.062, '#935143', 0.135)
        frame(center, s > 0 ? top : base, width + 0.19, 0.096, 0.065, '#935143', 0.135)
      }
    if (!cross && at !== 0.92) {
      const sign = at === -1.68 ? -1 : 1
      const rod = at + sign * 0.235
      const shade = center > 7 ? '#d9766b' : '#f5dd78'
      const seam = center > 7 ? '#a84e4d' : '#cda44a'
      shop.cylinder(center, 2.59, rod, 0.022, width + 0.78, '#80533d', 0.022, 'x')
      for (const end of [-1, 1]) {
        shop.oval(center + end * (width / 2 + 0.39), 2.59, rod, 0.06, 0.045, 0.045, '#895433')
        for (let i = 0; i < 6; i++) {
          const u = center + end * (width / 2 - 0.255 + 0.097 * i)
          const h = 1.85 + 0.025 * Math.sin(i * 2)
          const z = rod + sign * 0.032
          shop.cylinder(u, 2.55 - h / 2, z, 0.07, h, shade, 0.052)
          shop.cylinder(u, 2.56, rod, 0.015, 0.109, seam)
          shop.cylinder(u, 2.566 - h, z, 0.071, 0.024, seam)
        }
      }
    }
  }
  for (const [x, y, z, w, h, d] of ceilings) box(x, y, z, w, h, d, '#fff1d2', 0, 0, false)
  // End the stair return inside the partition, clear of the pink paint on its far face.
  for (const [x, y, z, w, h, d] of stairWalls) {
    const inset = Math.max(0, (flight.back + 0.08 - (z - d / 2)) / 2)
    box(x, y, z + inset, w, h, d - 2 * inset, peach, 0, 0, false)
  }
  box(17.331, 4.455, -7.67, 0.02, 2.91, 5.62, stucco, 0, 0, false)

  const floor = texture(1536, 1536, (c) => {
    c.fillStyle = '#c38e6c'
    c.fillRect(0, 0, 1536, 1536)
    for (let i = 0; i < 49; i++)
      for (let j = -1; j < 6; j++) {
        const y = j * 326 + ((i * 177) % 326),
          x = i * 32
        c.fillStyle = ['#e3b281', '#e5b885', '#e7ba8a', '#e6b987', '#dfaf81'][(i * 3 + j + 6) % 5]
        c.fillRect(x + 0.6, y + 0.55, 30.85, 324.9)
        c.fillStyle = '#fff4c822'
        c.fillRect(x + 1, y + 1, 1, 324)
        for (let k = 0; k < 4; k++) {
          c.fillStyle = '#764c2917'
          c.fillRect(
            x + 3 + ((i * 7 + k * 13) % 26),
            y + 16 + ((i * 91 + k * 59) % 164),
            0.82,
            80 + ((i + k) % 65),
          )
        }
      }
  })
  floor.wrapS = floor.wrapT = T.RepeatWrapping
  floor.repeat.set(1.34, 1.3)
  decal(10.45, 0, -8.6, 14.1, 14, 0, floor, true)
  const hallFloor = floor.clone()
  hallFloor.repeat.set(0.81, 0.23)
  decal(21.72, 0, -7.32, 8.44, 2.4, 0, hallFloor, true)
  const approach = floor.clone()
  approach.repeat.set(0.14, 0.2)
  decal(18.22, 0, -3.02, 1.44, 2.52, 0, approach, true)
  floorShadows(shop)
  box(12.46, 0.003, -12.06, 9.76, 0.006, 6.76, '#b99477', 0, 0, false)
  for (let i = 0; i < 8; i++) box(8.03 + i * 1.266, 2.829, -12.06, 0.129, 0.15, 6.75, '#ac704a')
  // Finish the two open ends of the garage wall, and the corner of the hallway.
  box(3.41, 1.45, -4.91, 0.02, 2.9, 1.38, sage, 0, 0, false)
  box(3.41, 1.45, -2.41, 0.02, 2.9, 1.3, sage, 0, 0, false)
  box(3.41, 2.58, -3.64, 0.02, 0.64, 1.16, sage, 0, 0, false)
  box(3.436, 2.822, -3.91, 0.048, 0.091, 4.3, ivory, 0, 0, false)
}

export function pendant({ cylinder, part }: Workshop, x: number, z: number, y: number) {
  cylinder(x, 2.883, z, 0.089, 0.034, '#674638')
  cylinder(x, (2.9 + y) / 2, z, 0.015, 2.9 - y, '#67533d')
  cylinder(x, y + 0.116, z, 0.067, 0.081, '#ac713d', 0.04)
  part(
    new T.SphereGeometry(1, 32, 10, 0, Math.PI * 2, 0, Math.PI / 2),
    '#f4bc5f',
    new T.Matrix4().makeScale(0.325, 0.205, 0.325).setPosition(x, y - 0.085, z),
  )
  cylinder(x, y - 0.088, z, 0.332, 0.027, '#915935')
  cylinder(x, y - 0.101, z, 0.314, 0.008, '#fff3c9')
}
