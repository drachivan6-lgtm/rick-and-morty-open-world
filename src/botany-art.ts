import * as T from 'three'
import { casing } from './botany-equipment'
import { kit, mount } from './lab-kit'
import { disc } from './lab-instruments'

const brass = '#c18b43', iron = '#202f39', leather = '#855038'

// Only the printed surfaces use image maps. Share a single set of UV
// windows between the taped studies and the smaller folded seed packets.
export function greenhouseArt(room: T.Group, shelf: T.Group, loader: Pick<T.TextureLoader, 'load'>) {
  function print(name: string, tint: string) {
    const map = loader.load('/artwork/botany-' + name + '.webp')
    map.colorSpace = T.SRGBColorSpace
    map.anisotropy = 8
    return new T.MeshBasicMaterial({ map, color: tint })
  }
  const notes = print('notes', '#efe4d4')
  const rug = print('rug', '#bacdd1')

  const mat = mount(room, 'Eye flower mat', 11.75, 0, -10.298, Math.PI - 0.023)
  const edge = kit(mat)
  casing(edge, 0, 0.009, 0, 1.91, 0.018, 0.974, '#14252a')
  casing(edge, 0, 0.018, 0, 1.873, 0.013, 0.945, '#3c6561')
  edge.finish()
  const weave = new T.Mesh(new T.PlaneGeometry(1.84, 0.92), rug)
  weave.rotation.x = -Math.PI / 2
  weave.position.y = 0.025
  mat.add(weave)

  function study(parent: T.Group, id: number, x: number, y: number, z: number,
    w: number, tilt: number, packet = false) {
    const card = mount(parent, packet ? 'Seed packet' : 'Field study', x, y, z)
    card.rotation.z = tilt
    const k = kit(card)
    const geometry = new T.PlaneGeometry(w, w, 5, 6)
    const { uv, position } = geometry.attributes
    for (let i = 0; i < uv.count; i++) {
      const u = uv.getX(i), v = uv.getY(i)
      // The paper atlas splits just above the horizontal center.
      uv.setXY(i, (id % 2 + 0.01 + u * 0.98) / 2, id < 2 ? 0.548 + 0.45 * v : 0.004 + v * 0.537)
      if (!packet) position.setZ(i, w * (1 - v) ** 4 * (0.033 + 0.098 * u * u))
    }
    const page = new T.Mesh(geometry, notes)
    card.add(page)
    if (packet) {
      k.box(0, -w * 0.09, -0.014, w + 0.016, w * 1.42, 0.025, '#c38645')
      k.box(0, w * 0.552, 0.001, w + 0.017, 0.022, 0.011, '#ffdb88')
      disc(k, 0, w * 0.55, 0.009, 0.009, 0.007, iron)
    } else {
      k.box(0.005, -0.007, -0.006, w, w, 0.005, '#25343d')
      for (const s of [-1, 1])
        k.box(s * w * 0.39, w * 0.445, 0.006, w * 0.38, 0.033, 0.005, '#d7a663', 0, -s * 0.683)
    }
    k.finish()
  }

  const locker = mount(room, 'Specimen clippings', 10.096, 0, -9.7, Math.PI)
  study(locker, 3, 0.123, 2.113, 0, 0.457, -0.083)
  study(locker, 1, -0.263, 1.904, 0.001, 0.264, 0.156)
  study(locker, 2, 0.086, 1.567, 0.002, 0.33, -0.211)
  study(locker, 0, -0.083, 1.213, 0.003, 0.295, 0.089)
  for (const i of [0, 1]) {
    const x = 0.21 + i * 0.269
    study(shelf, i, x, 1.984, 0.159, 0.207, 0.095 - i * 0.153, true)
    const clip = kit(shelf)
    clip.part(new T.TorusGeometry(0.049, 0.008, 6, 14), brass, x, 2.222, 0.162, Math.PI / 2)
    clip.box(x, 2.148, 0.162, 0.056, 0.094, 0.041, brass)
    disc(clip, x, 2.14, 0.187, 0.014, 0.009, iron)
    clip.finish(true)
  }

  const pouch = mount(room, 'Seed pouch', 8.936, 0.916, -9.699, Math.PI)
  const k = kit(pouch)
  casing(k, 0, 0, 0.101, 0.683, 0.297, 0.165, '#606638', 0.046)
  casing(k, 0, 0.066, 0.184, 0.692, 0.078, 0.041, '#929056')
  for (const s of [-1, 1]) {
    k.box(s * 0.315, 0.115, 0.052, 0.053, 0.273, 0.059, leather)
    disc(k, s * 0.315, 0.219, 0.086, 0.022, 0.019, brass)
    disc(k, s * 0.29, 0.063, 0.208, 0.019, 0.016, brass)
  }
  k.finish(true)
  study(pouch, 0, -0.17, 0.189, 0.119, 0.171, 0.128, true)
  study(pouch, 2, 0.008, 0.169, 0.139, 0.159, -0.137, true)
  gloves(pouch, 0.193, 0.072, 0.233)
}

function gloves(parent: T.Group, x: number, y: number, z: number) {
  const pair = mount(parent, 'Garden gloves', x, y, z)
  pair.rotation.z = -0.203
  const k = kit(pair)
  for (const i of [0, 1]) {
    const u = -i * 0.047, v = i * 0.055
    const color = i ? '#6cb4a1' : '#3a766c'
    casing(k, u, 0, v, 0.158, 0.191, 0.062, color, 0.029)
    casing(k, u, 0.084, v - 0.035, 0.189, 0.072, 0.13, color)
    k.box(u, 0.084, v + 0.032, 0.173, 0.019, 0.006, '#c6cf78')
    for (let j = 0; j < 4; j++) {
      const a = (j - 1.5) * 0.113
      k.part(new T.CapsuleGeometry(0.019, [0.076, 0.108, 0.117, 0.099][j], 3, 8), color,
        u + (j - 1.5) * 0.044, -0.124 + (j === 0 ? 0.017 : 0), v, 0, a)
    }
    k.oval(u + 0.087, -0.041, v, 0.026, 0.069, 0.027, color, 0.423)
  }
  k.finish(true)
}
