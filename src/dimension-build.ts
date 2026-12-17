import type * as T from 'three'
import { Batch } from './town-batch'
import { dimensionHalf as H, dimensions } from './town-plan'

// Draws the walled squares of the other dimensions with the same flat, baked
// look as the town. Everything is merged per square, so it is one draw call each
// and nothing is drawn unless the player is close enough to see it.
export function buildDimensions(scene: T.Scene) {
  const b = new Batch()
  for (const d of dimensions) {
    const key = (name: string) => 'dim-' + d.id + '-' + name
    // Floor, with a plain checker so the distance reads while walking.
    b.box(d.cx, -0.06, d.cz, 2 * H + 10, 0.1, 2 * H + 10, d.ground, 0, key('floor'))
    for (let gx = -H; gx < H; gx += 8) {
      for (let gz = -H; gz < H; gz += 8) {
        if (((gx + gz) / 8) % 2 === 0) b.box(d.cx + gx + 4, 0.0, d.cz + gz + 4, 8, 0.03, 8, d.tile, 0, key('floor'))
      }
    }
    // A solid-looking rim behind the invisible walls.
    const t = 3
    b.box(d.cx, 4, d.cz - H - t / 2, 2 * H + 2 * t, 8, t, d.wall, 0, key('rim'))
    b.box(d.cx, 4, d.cz + H + t / 2, 2 * H + 2 * t, 8, t, d.wall, 0, key('rim'))
    b.box(d.cx - H - t / 2, 4, d.cz, t, 8, 2 * H, d.wall, 0, key('rim'))
    b.box(d.cx + H + t / 2, 4, d.cz, t, 8, 2 * H, d.wall, 0, key('rim'))
    for (const p of d.props) {
      if (p.shape === 'tower') {
        b.box(p.x, p.h / 2, p.z, p.w, p.h, p.d, p.color, 0, key('props'))
        b.box(p.x, p.h + p.h * 0.1, p.z, p.w * 0.66, p.h * 0.2, p.d * 0.66, p.color, 0, key('props'))
        b.box(p.x, p.h * 0.75, p.z, p.w + 0.25, 0.35, p.d + 0.25, p.cap, 0, key('props'))
        b.box(p.x, p.h + p.h * 0.2 + 0.2, p.z, p.w * 0.3, 0.4, p.d * 0.3, p.cap, 0, key('props'))
      } else if (p.shape === 'blob') {
        b.puff(p.x, p.h * 0.5, p.z, p.w * 0.55, p.h * 0.5, p.d * 0.55, p.color)
        b.puff(p.x + p.w * 0.35, p.h * 0.3, p.z - p.d * 0.2, p.w * 0.3, p.h * 0.3, p.d * 0.3, p.color)
        b.puff(p.x - p.w * 0.3, p.h * 0.75, p.z + p.d * 0.1, p.w * 0.28, p.h * 0.3, p.d * 0.28, p.color)
        // An eye or three, always on the side facing the portal.
        for (const dx of [-0.25, 0.25]) {
          b.puff(p.x + dx * p.w, p.h * 0.58, p.z + p.d * 0.5, 0.38, 0.38, 0.2, p.cap)
          b.puff(p.x + dx * p.w, p.h * 0.58, p.z + p.d * 0.5 + 0.12, 0.15, 0.15, 0.1, '#25121a')
        }
      } else if (p.shape === 'mesa') {
        b.cylinder(p.x, p.h / 2, p.z, p.w * 0.55, p.h, p.color, p.w * 0.46, 9)
        b.cylinder(p.x, p.h * 0.3, p.z, p.w * 0.57, p.h * 0.18, p.cap, p.w * 0.55, 9)
      } else {
        b.cylinder(p.x, p.h / 2, p.z, p.w * 0.5, p.h, p.color, 0.04, 6)
        b.cylinder(p.x, p.h * 0.08, p.z, p.w * 0.62, p.h * 0.16, p.cap, p.w * 0.5, 6)
      }
    }
  }
  return b.finish(scene)
}
