import * as T from 'three'
import { kit } from './lab-kit'
import { controlChair } from './underground-plan'

// A shallow relief on each luminous tile gives the network depth from the
// side. Each tile has a pivot, so the small portraits can turn independently.
function tile(parent: T.Group, id: number, x: number, y: number, z: number, size: number, glyph: number) {
  const node = new T.Group()
  node.name = (glyph > 5 ? 'Waveform ' : 'Portrait ') + id
  node.position.set(x, y, z)
  node.rotation.y = -x * 0.205
  node.scale.setScalar(size)
  parent.add(node)
  const k = kit(node)
  const { box, oval } = k
  const amber = '+#ed9623', outline = '+#ac501c', yellow = '+#ffce36'
  const w = glyph > 5 ? 1.59 : 0.795, h = glyph > 5 ? 0.474 : 0.96
  box(0, 0, 0, w, h, 0.035, '+#fff899')
  box(0, 0, 0.019, w - 0.041, h - 0.041, 0.014, '+#ffef42')
  if (glyph > 5) {
    for (const y of glyph === 6 ? [0] : [-0.105, 0.105])
      for (let j = -11; j <= 11; j++)
        box(j * 0.061, y, 0.044, 0.04, 0.043 + 0.129 * Math.abs(Math.sin(j * 1.354)), 0.04, outline)
  } else {
    oval(0, -0.371, 0.053, 0.262, 0.116, 0.047, outline)
    oval(0, -0.381, 0.075, 0.231, 0.091, 0.049, amber)
    if (glyph !== 4) for (let i = -4; i <= 4; i++) {
      const a = i * 0.52
      k.part(new T.ConeGeometry(0.081, 0.172, 5), outline, Math.sin(a) * 0.254,
        0.047 + Math.cos(a) * 0.284, 0.052, 0, -a)
    }
    oval(0, 0.014, 0.072, 0.191, 0.296, 0.093, outline)
    oval(0, 0.014, 0.093, 0.169, 0.273, 0.091, yellow)
    for (const s of [-1, 1]) {
      oval(s * 0.076, 0.063, 0.177, 0.076, 0.076, 0.032, '+#fff577')
      oval(s * 0.076 + (glyph % 2 ? 0.017 : -0.017), 0.061, 0.209, 0.02, 0.022, 0.012, outline)
    }
    box(0, 0.159, 0.17, 0.298, 0.036, 0.02, outline, 0, (glyph - 2) * 0.044)
    oval(0, -0.031, 0.181, 0.029, 0.061, 0.056, amber)
    box(0, -0.142, 0.184, 0.129, 0.021, 0.019, outline, 0, glyph === 3 ? 0.28 : -0.09)
    if (glyph === 2) box(-0.078, 0.061, 0.219, 0.155, 0.122, 0.033, outline)
    if (glyph === 5) k.part(new T.ConeGeometry(0.17, 0.192, 6), amber, 0, -0.253, 0.136, 0, Math.PI)
  }
  k.finish()
}

export function projection(room: T.Group) {
  const panel = new T.Group()
  panel.name = 'Projected network'
  panel.position.set(controlChair.x, 1.983, controlChair.z - 0.384)
  panel.rotation.y = Math.PI
  room.add(panel)
  // Each record references a parent node. X and Y in the front elevation,
  // then distance towards the viewer, size and glyph.
  const nodes = [
    [-1, 0, 0.286, 0.032, 0.301, 0],
    [0, -0.544, 0.617, 0.034, 0.213, 1], [1, -0.916, 0.878, 0.091, 0.193, 5],
    [2, -1.329, 0.79, 0.276, 0.143, 4], [1, -1.112, 0.389, 0.331, 0.263, 3],
    [4, -1.452, 0.067, 0.421, 0.185, 7], [4, -0.711, 0.102, 0.356, 0.153, 2],
    [6, -0.858, -0.314, 0.211, 0.216, 1], [7, -1.208, -0.558, 0.282, 0.183, 0],
    [8, -1.435, -0.73, 0.43, 0.147, 6], [7, -0.532, -0.546, 0.143, 0.131, 7],
    [0, 0.055, 0.924, 0.061, 0.231, 2], [11, -0.289, 1.066, 0.145, 0.107, 6],
    [11, 0.418, 1.045, 0.165, 0.134, 1], [0, 0.548, 0.568, 0.141, 0.251, 3],
    [14, 0.882, 0.919, 0.216, 0.153, 0], [15, 1.345, 0.847, 0.314, 0.159, 7],
    [14, 1.009, 0.346, 0.203, 0.173, 2], [17, 1.527, 0.441, 0.338, 0.235, 1],
    [17, 0.601, 0.004, 0.182, 0.181, 5], [19, 0.832, -0.306, 0.166, 0.25, 4],
    [20, 1.482, -0.397, 0.314, 0.192, 3], [21, 1.682, -0.626, 0.376, 0.154, 7],
    [20, 0.646, -0.71, 0.213, 0.144, 1], [14, 0.63, 0.841, 0.081, 0.118, 6],
    [1, -0.342, 0.395, 0.117, 0.128, 6], [18, 1.523, 0.052, 0.292, 0.127, 2],
    [4, -1.429, 0.466, 0.344, 0.123, 6], [8, -0.842, -0.857, 0.273, 0.128, 1],
  ]
  const links: T.Vector3[] = []
  for (const [i, [parent, x, y, z, size, glyph]] of nodes.entries()) {
    tile(panel, i, x, y, z, size, glyph)
    if (parent < 0) continue
    const [, px, py, pz] = nodes[parent]
    const bend = new T.Vector3((px + x) / 2, py, (pz + z) / 2)
    links.push(new T.Vector3(px, py, pz), bend, bend, new T.Vector3(x, y, z))
  }
  panel.add(new T.LineSegments(new T.BufferGeometry().setFromPoints(links),
    new T.LineBasicMaterial({ color: '#fff899', transparent: true, depthWrite: false })))
  return (visible: boolean, t: number, reduced: boolean) => {
    panel.visible = visible
    panel.position.y = 1.983 + (reduced ? 0 : 0.018 * Math.sin(t * 1.4))
  }
}
