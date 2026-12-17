import * as T from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { ink, ramp } from './toon'

// Coordinates are millimetres in the fitted right hand's wrist space.
export function makeXP20(rig: T.Group, atlas: T.Texture) {
  const prop = new T.Group()
  prop.name = 'XP20'
  prop.scale.setScalar(0.001)
  prop.visible = false
  const body = new T.Group()
  body.position.y = 137
  prop.add(body)

  function paint(color: string) {
    return new T.MeshToonMaterial({
      color: new T.Color(color).multiplyScalar(0.68),
      emissive: new T.Color(color).multiplyScalar(0.29),
      gradientMap: ramp,
    })
  }
  const rose = paint('#f35392')
  const berry = paint('#932058')
  const plum = paint('#63234e')
  const lilac = paint('#a392d2')
  const violet = paint('#69489d')
  const silver = paint('#d7caf5')
  atlas.colorSpace = T.SRGBColorSpace
  atlas.anisotropy = 4
  const enamel = paint('#ffffff')
  enamel.map = enamel.emissiveMap = atlas
  const pink = new T.MeshBasicMaterial({ color: '#ff73ea' })
  function add(parent: T.Object3D, geometry: T.BufferGeometry, material: T.Material, outline = true) {
    const mesh = new T.Mesh(geometry, material)
    if (outline) mesh.add(new T.Mesh(geometry, ink))
    parent.add(mesh)
    return mesh
  }
  function round(parent: T.Object3D, material: T.Material, profile: number[][], outline = true) {
    const points = profile.map(([z, r]) => new T.Vector2(r, z))
    const part = add(parent, new T.LatheGeometry(points, 56), material, outline)
    part.rotation.x = Math.PI / 2
    return part
  }
  function tube(parent: T.Object3D, mat: T.Material, from: number, to: number, r: number, outline = true) {
    return round(
      parent,
      mat,
      [
        [from, 0],
        [from, r],
        [to, r],
        [to, 0],
      ],
      outline,
    )
  }
  function bead(parent: T.Object3D, material: T.Material, x: number, y: number, z: number, r: number) {
    const dot = add(parent, new T.SphereGeometry(r, 18, 12), material, false)
    dot.position.set(x, y, z)
    return dot
  }
  function cable(mat: T.Material, r: number, points: number[][]) {
    const curve = new T.CatmullRomCurve3(points.map(([x, y, z]) => new T.Vector3(x, y, z)))
    return add(body, new T.TubeGeometry(curve, 32, r, 10), mat)
  }

  // The atlas contains the shell and glass above the cap and moving head.
  // Leave a gutter inside each tile so filtering doesn't pick up its neighbours.
  function tile(
    geometry: T.BufferGeometry,
    col: number,
    row: number,
    coords: (i: number) => [number, number],
  ) {
    const uv = geometry.attributes.uv
    const inset = (x: number) => 0.012 + 0.976 * T.MathUtils.clamp(x, 0, 1)
    for (let i = 0; i < uv.count; i++) {
      const [u, v] = coords(i)
      uv.setXY(i, (col + inset(u)) / 2, (row + inset(v)) / 2)
    }
  }

  // Orient the print independently on each half so the lettering reads
  // left-to-right even when the player inspects the far side.
  function panel(parent: T.Group, profile: number[][], center: number, width: number, height: number) {
    const isShell = parent === body
    const points = profile.map(([z, r]) => new T.Vector2(r, z))
    for (const sign of [-1, 1]) {
      const geo = new T.LatheGeometry(points, 28, sign < 0 ? Math.PI : 0, Math.PI)
      const p = geo.attributes.position
      tile(geo, isShell ? 0 : 1, isShell ? 1 : 0, (i) => [
        0.5 - (sign * (p.getY(i) - center)) / width,
        0.5 - p.getZ(i) / height,
      ])
      add(parent, geo, enamel).rotation.x = Math.PI / 2
    }
  }
  const shellProfile = [
    [-151, 0],
    [-151, 43],
    [-149, 50],
    [-143, 56],
    [-127, 64],
    [-104, 72],
    [-78, 79],
    [-52, 82],
    [-28, 82],
    [-2, 78],
    [20, 70],
    [39, 58],
    [52, 43],
    [59, 29],
    [63, 0],
  ]
  panel(body, shellProfile, -56, 170, 142)
  // The moulded join runs between the two printed halves and under the caps.
  cable(
    berry,
    1.1,
    shellProfile.slice(1, -1).map(([z, r]) => [0, r, z]),
  )
  tube(body, berry, -154, -150, 43)
  tube(body, plum, -156, -154, 34, false)

  // Keep the handle on the exact rake of the existing fingers.
  const stem = rig.getObjectByName('Stem')!
  const handle = add(prop, new RoundedBoxGeometry(58, 176, 61, 4, 12), rose)
  handle.position.copy(stem.position).multiplyScalar(1000)
  handle.quaternion.copy(stem.quaternion)

  for (const sign of [-1, 1]) {
    cable(violet, 5, [
      [sign * 56, -45, 10],
      [sign * 59, -64, -17],
      [sign * 51, -74, -63],
      [sign * 46, -56, -106],
    ])
    bead(body, silver, sign * 46, -56, -106, 8)
    bead(body, silver, sign * 56, -45, 10, 8)
  }
  cable(silver, 2.8, [
    [0, 52, -131],
    [0, 71, -136],
    [0, 81, -155],
    [0, 85, -176],
  ])
  bead(body, violet, 0, 55, -130, 8)
  bead(body, pink, 0, 85, -176, 5)

  function canister(y: number, z: number, tilt: number) {
    const cell = new T.Group()
    body.add(cell)
    cell.position.set(0, y, z)
    cell.rotation.x = -tilt
    tube(cell, violet, -6, 6, 38)
    const glass = tube(cell, enamel, 6, 52, 34).geometry
    tile(glass, 1, 1, (i) => [
      T.MathUtils.pingpong(4 * glass.attributes.uv.getX(i)),
      (glass.attributes.position.getY(i) - 6) / 46,
    ])
    round(cell, lilac, [
      [49, 0],
      [49, 35],
      [51, 37],
      [61, 37],
      [64, 34],
      [64, 0],
    ])
    tube(cell, violet, 64, 65, 33, false)
    const cap = new T.CircleGeometry(32, 56)
    tile(cap, 0, 0, (i) => [cap.attributes.uv.getX(i), cap.attributes.uv.getY(i)])
    add(cell, cap, enamel, false).position.z = 65.3
  }
  canister(0, 55, 0)
  canister(62, 3, 1.07)

  // The head and striped plunger translate together inside the fixed collar.
  const head = new T.Group()
  head.name = 'XP20Head'
  body.add(head)
  tube(head, berry, -245, -82, 27)
  for (let z = -225; z < -90; z += 22) tube(head, plum, z, z + 2, 27.3, false)
  tube(head, plum, -252, -236, 32)
  panel(
    head,
    [
      [-343, 0],
      [-343, 14],
      [-339, 21],
      [-331, 27],
      [-319, 33],
      [-305, 38],
      [-288, 41],
      [-272, 41],
      [-258, 38],
      [-247, 33],
      [-242, 27],
      [-242, 0],
    ],
    -291,
    98,
    79,
  )
  tube(head, violet, -345, -342, 15, false)
  tube(head, pink, -346, -345, 11, false)
  const sparkle = bead(head, pink, -39, 9, -287, 6)
  sparkle.scale.set(0.35, 0.92, 1.8)
  return { prop, head }
}
