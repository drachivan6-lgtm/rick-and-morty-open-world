import { test } from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import { roofline } from '../src/roof'
import type { Workshop } from '../src/workshop'

// Ignore decorative trim, paint and the dish when testing coverage.
function structuralRoof() {
  const surfaces: T.Mesh[] = []
  const material = new T.MeshBasicMaterial({ side: T.DoubleSide })
  const shop: Pick<Workshop, 'part' | 'box'> = {
    part(g, _tint, pose) {
      if (g.type === 'CylinderGeometry') return
      surfaces.push(new T.Mesh(g.clone().applyMatrix4(pose), material))
    },
    box() {},
  }
  roofline(shop)
  return surfaces
}

test('The slope above the dining window is closed at the ridge and eaves', () => {
  const surfaces = structuralRoof()
  const ray = new T.Raycaster()
  for (const x of [3.51, 5.43, 8, 11, 15, 16.98, 18.22]) {
    for (let i = 0; i <= 70; i++) {
      const z = -4.5 + i * 0.044
      ray.set(new T.Vector3(x, 8, z), new T.Vector3(0, -1, 0))
      assert.ok(ray.intersectObjects(surfaces).length > 0, 'Missing roof over ' + [x, z])
    }
    // Looking up the front wall under the overhang, no path to the sky.
    for (const y of [2.99, 3.04, 3.09, 3.13]) {
      const eye = new T.Vector3(x, 1.65, 0.73)
      ray.set(eye, new T.Vector3(x, y, -1.605).sub(eye).normalize())
      ray.far = 3
      assert.ok(ray.intersectObjects(surfaces).length > 0, 'Open fascia at ' + [x, y])
    }
    ray.far = Infinity
  }
})

test('The balcony soffit stays outside the foyer and covers both exterior returns', () => {
  const trim: T.Box3[] = []
  roofline({
    part() {},
    box(x, y, z, w, h, d) {
      trim.push(new T.Box3().setFromCenterAndSize(new T.Vector3(x, y, z), new T.Vector3(w, h, d)))
    },
  })
  const foyer = new T.Box3(new T.Vector3(17.5, 0, -4.94), new T.Vector3(18.94, 2.9, -1.76))
  assert.ok(!trim.some(box => box.intersectsBox(foyer)), 'Roof trim protrudes below the foyer ceiling')
  for (const [x, z] of [[18.75, -1.57], [26.3, -2.49]]) {
    const underside = new T.Vector3(x, 2.78, z)
    assert.ok(trim.some(box => box.containsPoint(underside)), 'Missing soffit at ' + [x, z])
  }
})

test('The hip slopes to all four eaves and covers the stair return without covering the balcony', () => {
  const surfaces = structuralRoof()
  const height = (x: number, z: number) => {
    const ray = new T.Raycaster(new T.Vector3(x, 12, z), new T.Vector3(0, -1, 0))
    return ray.intersectObjects(surfaces)[0]?.point.y
  }
  const ridge = height(21.4, -9)
  assert.ok(ridge > 8)
  for (const [x, z] of [[16.7, -9], [26.1, -9], [21.4, -2.52], [21.4, -15.6], [17.12, -3.4]]) {
    const y = height(x, z)
    assert.ok(y > 6 && y < ridge - 1, 'Expected a pitched roof over ' + [x, z])
  }
  assert.equal(height(23.26, -1.42), undefined)
})
