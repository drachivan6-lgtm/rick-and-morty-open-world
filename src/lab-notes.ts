import * as T from 'three'
import { kit, mount } from './lab-kit'
import { paintFor } from './lab-paint'
import { texture } from './workshop'

const brass = '#bd9256', slate = '#303d49'

export function fieldBook() {
  const sheets = new T.TextureLoader().load('/artwork/lab-field-notes.webp')
  sheets.colorSpace = T.SRGBColorSpace
  sheets.anisotropy = 8
  const labels = ['IRIS – 07', 'BATCH 3', 'A-12', 'P-05', 'DO NOT FEED', 'NO. 6', 'B-14', 'COOLANT',
    'FILTER', 'SAMPLES', 'SPARES', 'FUSES', 'REJECTS', 'PHX / 03', 'COLD', 'SERUM']
  const tape = texture(1024, 1024, c => {
    c.fillStyle = '#ebd6a0'
    c.fillRect(0, 0, 1024, 1024)
    for (const [i, label] of labels.entries()) {
      c.save()
      c.translate(i % 4 * 256 + 128, Math.floor(i / 4) * 256 + 128)
      c.scale(1, 3.65)
      c.fillStyle = '#363245'
      c.font = 'bold 43px "Marker Felt", "Comic Sans MS", cursive'
      c.textBaseline = 'middle'
      c.textAlign = 'center'
      c.rotate(0.026 * Math.sin(i * 2))
      c.fillText(label, 0, 1, 217)
      if (i === 3 || i === 6) {
        c.fillStyle = '#b74238'
        c.rotate(-0.15)
        c.fillRect(-94, -4, 192, 6)
      }
      c.restore()
    }
  })
  // One sheet material and one tape material per chamber. UV margins
  // keep the neighbouring sketches away from the curled edges.
  const materials = new Map<T.Texture, T.Material>()
  function paper(parent: T.Group, map: T.Texture, cell: number, x: number, y: number, z: number,
    w: number, h: number, roll: number) {
    const n = map === sheets ? 2 : 4
    const g = new T.PlaneGeometry(w, h, 5, 6)
    const { uv, position } = g.attributes
    for (let i = 0; i < uv.count; i++) {
      const u = uv.getX(i), v = uv.getY(i)
      uv.setXY(i, (cell % n + 0.016 + 0.968 * u) / n, (n - 1 - Math.floor(cell / n) + 0.016 + 0.968 * v) / n)
      position.setZ(i, h * 0.067 * (1 - v) ** 4 * (0.32 + u * u))
    }
    g.computeVertexNormals()
    if (!materials.has(map))
      materials.set(map, paintFor(parent)?.shade(map) ?? new T.MeshBasicMaterial({ map }))
    const page = new T.Mesh(g, materials.get(map))
    page.position.set(x, y, z)
    page.rotation.z = roll
    parent.add(page)
  }

  function tag(parent: T.Group, id: number, x: number, y: number, z: number, width: number, tilt = 0) {
    paper(parent, tape, id, x, y, z, width, width * 0.285, tilt)
  }

  function sketch(parent: T.Group, id: number, x: number, y: number, z: number, width: number,
    tilt: number, clipped = true) {
    const board = mount(parent, ['Crown jelly', 'Still', 'Culture', 'Incubator'][id] + ' notes', x, y, z)
    board.rotation.z = tilt
    const k = kit(board)
    const h = width * 1.05
    if (clipped) {
      k.box(0, 0.012, 0, width + 0.048, h + 0.102, 0.026, '#8a5939')
      k.box(-0.003, -0.009, 0.017, width, h, 0.011, '#ccad7a', 0, -0.049)
      k.box(0, h * 0.5, 0.041, width * 0.45, 0.059, 0.036, slate)
      k.box(0, h * 0.5 - 0.024, 0.066, width * 0.47, 0.019, 0.022, '#94a1a1')
      k.part(new T.TorusGeometry(0.035, 0.009, 6, 20), slate, 0, h * 0.5 + 0.045, 0.048)
      k.part(new T.CylinderGeometry(0.014, 0.014, 0.09, 8), brass, 0, h * 0.5 + 0.063, 0.028, 0, 0, Math.PI / 2)
    } else {
      k.box(0.009, -0.009, 0.001, width, h, 0.005, '#243332')
      for (const s of [-1, 1])
        k.box(s * width * 0.374, h * 0.463, 0.015, 0.115, 0.034, 0.007, '#d7bb78', 0, -s * 0.57)
    }
    paper(board, sheets, id, 0, 0, clipped ? 0.025 : 0.008, width, h, 0)
    k.finish()
  }
  return { sketch, tag }
}
export type FieldBook = ReturnType<typeof fieldBook>
