import * as T from 'three'
import { kit, mount } from './lab-kit'
import { paintFor } from './lab-paint'
import { sampler } from './underground-plan'

export function tankArt(room: T.Group, loader: Pick<T.TextureLoader, 'load'>) {
  function print(name: string) {
    const map = loader.load('/artwork/tank-' + name + '.webp')
    map.colorSpace = T.SRGBColorSpace
    map.anisotropy = 8
    return map
  }

  const mat = mount(room, 'Sampling mat', sampler.x + 0.81, 0, sampler.z, Math.PI / 2 - 0.031)
  const k = kit(mat)
  k.box(0, 0.007, 0, 1.89, 0.014, 0.966, '#111827')
  k.finish()
  const top = new T.Mesh(new T.PlaneGeometry(1.86, 0.93),
    new T.MeshBasicMaterial({ map: print('mat'), color: '#b8d5d9' }))
  top.rotation.x = -Math.PI / 2
  top.position.y = 0.0145
  top.name = 'Rubber tread'
  mat.add(top)

  function mark(parent: T.Group) {
    // Conform the enamel to the bottle, including the edges of the print.
    const wrap = new T.CylinderGeometry(0.165, 0.165, 0.238, 24, 1, true, -0.72, 1.44)
    const decal = new T.Mesh(wrap, paintFor(room)!.shade(print('decal')))
    decal.name = 'Water transfer mark'
    decal.position.y = 0.633
    parent.add(decal)
  }

  function scope(face: T.Group) {
    const scan = new T.Mesh(new T.PlaneGeometry(0.369, 0.369),
      new T.MeshBasicMaterial({ map: print('scope') }))
    scan.name = 'Plankton scan'
    scan.position.set(-0.027, 0.032, 0.136)
    face.add(scan)
  }
  return { mark, scope }
}

export type TankArt = ReturnType<typeof tankArt>
