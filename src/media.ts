import * as T from 'three'
import { texture, type Workshop } from './workshop'

const graphite = '#41464d',
  seam = '#181923',
  trim = '#717983'
export const display = { x: 16.836, y: 1.414, z: -12.22, width: 1.926, height: 1.078 }

export function television({ box, cylinder, part, decal }: Workshop) {
  const { x, y, z, width, height } = display
  // Low two-piece pedestal with a silver lip.
  box(16.96, 0.701, z, 0.427, 0.031, 0.879, seam)
  box(16.96, 0.72, z, 0.417, 0.008, 0.864, trim)
  box(16.96, 0.732, z, 0.405, 0.019, 0.849, graphite)
  box(16.929, 0.818, z, 0.102, 0.164, 0.286, graphite)
  box(16.929, 0.756, z, 0.165, 0.035, 0.369, seam)

  // The rear shell slopes in from the outer rim to the vented cover.
  const shell = new T.BoxGeometry(0.046, 1.162, 2.003)
  const p = shell.getAttribute('position')
  for (let i = 0; i < p.count; i++) {
    if (p.getX(i) > 0) p.setXYZ(i, p.getX(i), p.getY(i) * 0.85, p.getZ(i) * 0.91)
  }
  shell.computeVertexNormals()
  part(shell, '#50555b', new T.Matrix4().makeTranslation(16.977, 1.412, z))
  box(17.003, 1.412, z, 0.012, 0.992, 1.827, '#313439')
  for (const sign of [-1, 1]) {
    const at = z + sign * 0.65
    box(17.011, 1.119, at, 0.01, 0.163, 0.33, seam)
    for (let i = 0; i < 7; i++)
      box(17.017, 1.06 + i * 0.02, at, 0.006, 0.009, 0.305, graphite, 0, 0, false)
    for (let i = 0; i < 3; i++)
      box(17.011, 1.823 + i * 0.019, z + sign * 0.439, 0.006, 0.009, 0.804, seam, 0, 0, false)
  }

  box(16.921, 1.412, z, 0.068, 1.169, 2.011, graphite)
  box(16.885, 1.412, z, 0.009, 1.173, 2.015, seam)
  box(16.865, 1.412, z, 0.033, 1.178, 2.021, '#555c64')
  box(16.869, 1.412, z, 0.004, 1.18, 2.023, '#929ba3', 0, 0, false)

  // Cooling slots on both ends.
  for (const sign of [-1, 1]) {
    const end = z + sign * 1.006
    for (const h of [0.882, 1.942])
      cylinder(16.922, h, end, 0.007, 0.004, seam, 0.007, 'z')
    for (let i = 0; i < 14; i++)
      box(16.922, 1.63 + i * 0.019, end, 0.046, 0.009, 0.004, '#10131a', 0, 0, false)
  }

  // Recess the glass between four narrow rails. The live channel sits just
  // ahead of the painted reflection so it completely covers it when on.
  box(16.846, y, z, 0.009, 1.105, 1.952, seam)
  for (const sign of [-1, 1]) {
    box(16.844, y, z + sign * 0.992, 0.027, 1.174, 0.034, graphite)
    box(16.844, 1.412 + sign * 0.571, z, 0.027, 0.036, 1.95, graphite)
    for (let i = 0; i < 3; i++)
      box(16.83, 0.831 + 0.009 * i, z + sign * 0.625, 0.004, 0.004, 0.53, seam, 0, 0, false)
  }
  box(16.829, 0.841, z, 0.006, 0.016, 0.1, '#acb5bd')
  box(16.829, 0.841, -11.285, 0.007, 0.023, 0.059, seam)
  const reflection = texture(768, 432, (c) => {
    const shade = c.createLinearGradient(0, 0, 124, 432)
    shade.addColorStop(0, '#405466')
    shade.addColorStop(1, '#1c212f')
    c.fillStyle = shade
    c.fillRect(0, 0, 768, 432)
    c.transform(1, 0, -0.65, 1, 0, 0)
    c.fillStyle = '#bddcf815'
    for (const [left, span] of [[208, 118], [353, 36], [865, 170]])
      c.fillRect(left, 0, span, 432)
  })
  const glass = decal(x + 0.003, y, z, width, height, -Math.PI / 2, reflection)
  glass.material.transparent = false
  glass.material.depthWrite = true
}

// Draw the pad face in millimetres, with the cord pointing up the page.
// Local X, Y and extrusion depth become room Z, X and height respectively.
export function gamepads({ part, wire }: Workshop, wireless?: T.Matrix4) {
  const shape = new T.Shape()
  shape.moveTo(-84, 64)
  shape.bezierCurveTo(-128, 64, -138, 25, -146, -71)
  shape.bezierCurveTo(-151, -132, -110, -132, -88, -92)
  shape.bezierCurveTo(-61, -42, -55, -60, 0, -55)
  shape.bezierCurveTo(55, -60, 61, -42, 88, -92)
  shape.bezierCurveTo(110, -132, 151, -132, 146, -71)
  shape.bezierCurveTo(138, 25, 128, 64, 84, 64)
  shape.lineTo(-84, 64)
  const cross = new T.Shape()
  cross.moveTo(-11, 33)
  for (const [u, v] of [
    [11, 33], [11, 11], [33, 11], [33, -11], [11, -11], [11, -33],
    [-11, -33], [-11, -11], [-33, -11], [-33, 11], [-11, 11], [-11, 33],
  ]) cross.lineTo(u, v)
  const mold = (outline: T.Shape, depth: number, bevel: number) =>
    new T.ExtrudeGeometry(outline, {
      depth, curveSegments: 7, bevelSegments: 2, bevelSize: bevel, bevelThickness: bevel,
    })
  const bottom = mold(shape, 15, 10)
  const gasket = mold(shape, 4, 4)
  const face = mold(shape, 10, 9)
  const dpad = mold(cross, 9, 1.5)
  const button = new T.CylinderGeometry(1, 1, 1, 16).rotateX(Math.PI / 2)
  const bar = new T.BoxGeometry()
  const rubber = '#262636',
    edge = '#131523'
  const arrows = Array.from({ length: 4 }, (_, i) =>
    new T.CircleGeometry(7, 3, Math.PI / 2).translate(0, 23, 0).rotateZ(i * Math.PI / 2),
  )

  for (const [index, z] of [-11.376, -10.97].entries()) {
    const frame = wireless ?? new T.Matrix4()
      .makeRotationY(index ? 0.18 : -0.07)
      .multiply(new T.Matrix4().makeBasis(
        new T.Vector3(0, 0, 1), new T.Vector3(1, 0, 0), new T.Vector3(0, 1, 0),
      ))
      .scale(new T.Vector3(0.001, 0.001, 0.001))
      .setPosition(index ? 16.775 : 16.745, 0.686, z)
    function place(geo: T.BufferGeometry, color: string, u: number, v: number, h: number, w = 1, d = 1, height = 1) {
      const local = new T.Matrix4().makeScale(w, d, height).setPosition(u, v, h)
      part(geo, color, frame.clone().multiply(local))
    }
    const disc = (u: number, v: number, h: number, r: number, depth: number, color: string) =>
      place(button, color, u, v, h, r, r, depth)
    place(bottom, '#39394b', 0, 0, 10)
    place(gasket, edge, 0, 0, 30)
    place(face, wireless ? '#ffebc9' : index ? '#9a99af' : '#686988', 0, 0, 39)
    for (const s of [-1, 1]) {
      // Shoulder triggers, start/select keys and thumbsticks with inset caps.
      place(bar, rubber, s * 84, 71, 33, 54, 25, 29)
      place(bar, '#44455a', s * 84, 76, 48, 47, 13, 5)
      place(bar, edge, s * 19, 9, 60, 22, 10, 6)
      place(bar, '#d4d7dc', s * 19, 9, 64, 18, 7, 5)
      const u = s * 39
      disc(u, -32, 59, 25, 5, edge)
      disc(u, -32, 62, 22, 4, '#464858')
      disc(u, -32, 69, 12, 12, rubber)
      disc(u, -32, 77, 20, 9, edge)
      disc(u, -32, 82, 16, 2, '#4b4d60')
    }
    disc(-88, 13, 59, 39, 4, '#45465b')
    place(dpad, edge, -88, 13, 62)
    for (const arrow of arrows) place(arrow, '#969aac', -88, 13, 73)
    for (const [du, dv, color] of [
      [0, 26, '#ffcd45'], [26, 0, '#ff6049'], [0, -26, '#63e5a3'], [-26, 0, '#51acff'],
    ] as const) {
      disc(88 + du, 13 + dv, 60, 15, 6, edge)
      disc(88 + du, 13 + dv, 67, 11.5, 11, color)
    }
    place(bar, rubber, 0, 39, 59, 43, 13, 4)
    for (let i = 0; i < 2; i++)
      place(bar, index === i ? '#8df4dd' : '#585b69', i * 18 - 9, 39, 62, 13, 7, 3)

    if (wireless) return
    // Ribbed strain relief and two separate leads following the back of the shelf.
    place(bar, rubber, 0, 82, 28, 23, 36, 22)
    for (let i = 0; i < 3; i++) place(bar, edge, 0, 74 + 9 * i, 28, 26, 4, 25)
    const cord = (v: number, h: number) => new T.Vector3(0, v, h).applyMatrix4(frame).toArray()
    const back = 17.151 + index * 0.069
    const bend = [back, 0.694, z - 0.235]
    // Sample the tight curve separately from the long straight run.
    wire(
      [cord(96, 28), cord(145, 18), cord(238, 8),
        [back - 0.046, 0.694, z - 0.057], [back, 0.694, z - 0.15], bend],
      0.007,
      rubber,
    )
    wire(
      [bend, [back, 0.694, -12.68], [back - 0.025, 0.694, -13.13],
        [17.075 - index * 0.019, 0.73, -13.34 - index * 0.1]],
      0.007,
      rubber,
    )
  }
}
