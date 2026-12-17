import * as T from 'three'
import { ConvexGeometry } from 'three/addons/geometries/ConvexGeometry.js'
import { wing } from './house-plan'
import { deckEdge, deckStart } from './upstairs-plan'
import type { Workshop } from './workshop'
import type { Cladding, Point } from './cladding'

type Section = [z: number, height: number][]
type Structure = Pick<Workshop, 'part' | 'box'>
const fascia = '#64362c', ridge = '#70392b', cream = '#fff2d6'

// Hip caps follow the actual diagonal edges, including the short returns
// on the skirt under the balcony.
function cap({ part }: Structure, from: Point, to: Point, radius = 0.065) {
  const a = new T.Vector3(...from), b = new T.Vector3(...to)
  const along = b.clone().sub(a)
  const geometry = new T.CylinderGeometry(radius, radius, along.length() + 0.03, 7)
  const pose = new T.Matrix4().lookAt(a, b, new T.Vector3(0, 1, 0)).multiply(
    new T.Matrix4().makeRotationX(Math.PI / 2),
  )
  part(geometry, ridge, pose.setPosition(a.lerp(b, 0.5)))
}

export function roofline(shop: Structure, paint?: Cladding) {
  const { part, box } = shop
  function sweep(left: number, right: number, profile: Section, color: string) {
    const section = new T.Shape()
    section.moveTo(...profile[0])
    for (const point of profile.slice(1)) section.lineTo(...point)
    section.closePath()
    part(
      new T.ExtrudeGeometry(section, { depth: right - left, bevelEnabled: false }),
      color,
      new T.Matrix4().makeRotationY(-Math.PI / 2).setPosition(right, 0, 0),
    )
  }
  // Keep the main roof continuous across the dining room and the porch.
  // Stop the shorter section inside the hollow stair return.
  const frontWall = -1.6
  const pitch = (z: number) => 3.14 - (z - frontWall) * 0.451
  function bay(left: number, right: number, rear: Section, lip: number) {
    const first = rear[0]
    sweep(left, right, [[first[0], 2.978], ...rear, [frontWall, pitch(frontWall)], [frontWall, 2.978]], cream)
    const skin: Section = [...rear, [-1.29, pitch(-1.29)]]
    if (lip) skin[0] = [-15.8, 3.213]
    const top: Section = skin.map(([z, h]) => [z, h + 0.173])
    sweep(left - lip, right, [...skin, ...top.slice().reverse()], fascia)
    for (let i = 1; i < top.length; i++) {
      const [[a, y], [b, v]] = top.slice(i - 1, i + 1)
      const l = left - lip
      if (y < v)
        paint?.face('chestnut', [right, y + 0.006, a], [l, y + 0.006, a], [l, v + 0.006, b], [right, v + 0.006, b])
      else
        paint?.face('chestnut', [l, v + 0.006, b], [right, v + 0.006, b], [right, y + 0.006, a], [l, y + 0.006, a])
    }
  }
  const west = 16.7, east = wing.east
  bay(3.34, west, [[-15.6, 3.312], [-11.6, 5.292], [-5.42, pitch(-5.42)]], 0.14)
  bay(west, wing.west, [[deckStart - 0.04, pitch(deckStart - 0.04)]], 0)
  box(9.95, 5.486, -11.6, 13.52, 0.109, 0.162, ridge)
  box(9.95, pitch(-5.42) + 0.193, -5.42, 13.51, 0.089, 0.137, ridge)
  box(11.13, 3.004, -1.45, 15.62, 0.058, 0.31, fascia, 0, 0, false)
  box(11.07, 3.066, -1.287, 15.76, 0.116, 0.088, '#542d28')
  box(11.07, 3.006, -1.302, 15.76, 0.064, 0.117, '#ffe3b9')

  // Box in the unused space over the first treads. The ceiling stays at
  // its playable height and the suite and stair walls remain in place.
  const tail = -10.4
  box((west + wing.west) / 2, 4.64, deckStart - 0.05, wing.west - west, 2.99, 0.1, cream, 0, 0, false)
  box(west + 0.05, 4.7, (tail + deckStart) / 2, 0.1, 2.91, deckStart - tail, cream, 0, 0, false)
  // The closet projects a little beyond the west wall.
  box(16.19, 6.167, -11.31, 1.19, 0.142, 2.11, fascia)
  box(16.14, 6.298, -11.31, 1.132, 0.142, 2.12, ridge, 0.128)
  paint?.face('chestnut', [15.57, 6.307, -12.37], [15.57, 6.307, -10.25],
    [16.71, 6.454, -10.25], [16.71, 6.454, -12.37])

  // One hipped roof spans the upper rooms. A closed soffit hides both
  // ceiling heights and meets the rain gutter on the garden elevation.
  const l = west - 0.34, r = east + 0.34, f = deckStart + 0.36, b = -15.88
  const x = (l + r) / 2, z = (f + b) / 2
  box(x, 6.034, z, east - west, 0.242, 13.08, cream, 0, 0, false)
  box(x, 6.135, z, r - l, 0.082, f - b, '#ffdfac')
  box(x, 6.239, z, r - l, 0.149, f - b, fascia)
  const fl: Point = [l, 6.314, f], fr: Point = [r, 6.314, f]
  const bl: Point = [l, 6.314, b], br: Point = [r, 6.314, b]
  const a: Point = [x, 8.84, f - 3.14], end: Point = [x, 8.84, b + 3.14]
  // The roof is closed independently of the finish, including over the stairs.
  const hip = new ConvexGeometry([fl, fr, br, bl, a, end].map(p => new T.Vector3(...p)))
  part(hip, fascia, new T.Matrix4().makeTranslation(0, -0.008, 0))
  paint?.face('chestnut', fl, fr, a)
  paint?.face('chestnut', br, bl, end)
  paint?.face('chestnut', bl, fl, a, end)
  paint?.face('chestnut', fr, br, end, a)
  for (const corner of [fl, fr]) cap(shop, corner, a)
  for (const corner of [bl, br]) cap(shop, corner, end)
  cap(shop, a, end, 0.093)

  // Flared three-sided apron below the rail. The two hips end at the
  // newels so none of the sloped faces extend onto the walkable deck.
  const left = wing.west - 0.39, right = wing.east + 0.39
  const low = 2.927, high = 3.559, lip = 1.243
  const u: Point = [left, low, lip], v: Point = [right, low, lip]
  const p: Point = [wing.west, high, deckEdge], q: Point = [east, high, deckEdge]
  paint?.face('chestnut', u, v, q, p)
  paint?.face('chestnut', [left, low, deckStart], u, p, [wing.west, high, deckStart])
  paint?.face('chestnut', v, [right, low, deckStart], [east, high, deckStart], q)
  cap(shop, u, p, 0.047)
  cap(shop, v, q, 0.047)
  // Close the two triangular ends against the suite wall.
  for (const [outer, inner] of [[left, wing.west], [right, east]]) {
    const end = new T.Shape()
    end.moveTo(outer, low)
    end.lineTo(inner, high)
    end.lineTo(inner, low)
    end.closePath()
    part(new T.ExtrudeGeometry(end, { depth: 0.027, bevelEnabled: false }),
      fascia, new T.Matrix4().makeTranslation(0, 0, deckStart))
  }
  // The west soffit meets the foyer wall. Only the east side runs back to the deck start.
  for (const [y, h, color] of [[2.864, 0.124, fascia], [2.785, 0.06, '#ffe6bf']] as const) {
    box((left + right) / 2, y, (lip + 1) / 2, right - left, h, lip - 1, color)
    for (const [side, start] of [[left + 0.195, frontWall], [right - 0.195, deckStart]])
      box(side, y, (1 + start) / 2, 0.39, h, 1 - start, color)
  }
  box((left + right) / 2, high - 0.026, deckEdge, east - wing.west + 0.1, 0.103, 0.126, ridge)
  for (const side of [wing.west, east]) {
    box(side, high - 0.026, (deckEdge + deckStart) / 2, 0.125, 0.1, deckEdge - deckStart, ridge)
    box(side, (3 + high) / 2, (deckEdge + deckStart) / 2, 0.056, high - 3, deckEdge - deckStart, fascia)
  }
  box((left + right) / 2, (3 + high) / 2, deckEdge, east - wing.west, high - 3, 0.066, fascia)
}
