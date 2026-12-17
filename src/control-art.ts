import * as T from 'three'
import { kit, mount } from './lab-kit'

export function controlArt(room: T.Group, loader: Pick<T.TextureLoader, 'load'>) {
  function print(name: string, tint = '#ffffff') {
    const map = loader.load('/artwork/control-' + name + '.webp')
    map.colorSpace = T.SRGBColorSpace
    map.anisotropy = 8
    return new T.MeshBasicMaterial({ map, color: tint })
  }

  const mat = mount(room, 'Orbit rug', 12.85, 0, 4.11, Math.PI - 0.056)
  const k = kit(mat)
  k.box(0, 0.008, 0, 1.86, 0.016, 0.95, '#13172a')
  k.box(0, 0.017, 0, 1.83, 0.011, 0.927, '#88724f')
  for (const s of [-1, 1]) for (let i = -16; i <= 16; i++) {
    const len = 0.055 + 0.017 * Math.cos(i * 3.43 + s)
    k.box(s * (0.91 + len / 2), 0.01, i * 0.026, len, 0.008, 0.016, '#998566', Math.sin(i) * 0.16)
  }
  k.finish()
  const weave = new T.Mesh(new T.PlaneGeometry(1.81, 0.905), print('rug', '#bac3db'))
  weave.name = 'Woven orbit'
  weave.rotation.x = -Math.PI / 2
  weave.position.y = 0.023
  mat.add(weave)

  const scopes = print('scopes')
  function scan(unit: T.Group, index: number, width: number) {
    // Convex CRT glass. Inset the atlas by two pixels to avoid bleeding.
    const g = new T.PlaneGeometry(width, width * 0.5625, 24, 14)
    const { uv, position } = g.attributes
    for (let i = 0; i < uv.count; i++) {
      const u = uv.getX(i), v = uv.getY(i)
      uv.setXY(i, (index % 2 + 0.003 + u * 0.994) / 2, (index < 2 ? 0.502 : 0.002) + v * 0.496)
      position.setZ(i, width * 0.27 * u * (1 - u) * v * (1 - v))
    }
    const glass = new T.Mesh(g, scopes)
    glass.name = 'Scan glass'
    glass.position.z = 0.049
    unit.add(glass)
  }
  const wiring = print('wiring', '#dcc8b3')
  function manual(bank: T.Group) {
    const book = mount(bank, 'Service manual', 1.799, 1.061, 0.73, 0.14)
    book.scale.setScalar(0.86)
  const b = kit(book)
    b.box(0, 0.007, 0, 0.312, 0.014, 0.319, '#783f3a')
    b.box(0, 0.028, 0, 0.297, 0.031, 0.306, '#c5ad84')
    for (let i = 0; i < 7; i++)
      b.part(new T.TorusGeometry(0.026, 0.004, 6, 12), '#283749', -0.145, 0.036, (i - 3) * 0.04)
    b.finish()
    const diagram = new T.Mesh(new T.PlaneGeometry(0.286, 0.303), wiring)
    diagram.name = 'Valve pinout'
    diagram.position.y = 0.045
    diagram.rotation.x = -Math.PI / 2
    book.add(diagram)
  }
  return { scan, manual }
}

export type ControlArt = ReturnType<typeof controlArt>
