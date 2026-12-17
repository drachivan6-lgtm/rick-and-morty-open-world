import * as T from 'three'
import { ink } from './toon'

export function fitSkin(rig: T.Group, skin: T.Mesh) {
  skin.material = (rig.getObjectByName('Palm') as T.Mesh).material
  const outline = new T.Mesh(skin.geometry, ink)
  outline.morphTargetInfluences = skin.morphTargetInfluences
  skin.add(outline)
}

// Reuse the fitted right cuff and coat, with local +Y pointing towards the hand.
export function makeSleeve(rig: T.Group) {
  const cuff = rig.getObjectByName('Cuff')!.clone()
  const sleeve = rig.getObjectByName('CoatSleeve')!.clone()
  const forearm = new T.Group()
  forearm.add(cuff, sleeve)
  const length = sleeve.position.length()
  cuff.position.set(0, -0.006, 0)
  sleeve.position.set(0, -length - 0.019, 0)
  cuff.quaternion.identity()
  sleeve.quaternion.identity()
  return forearm
}
