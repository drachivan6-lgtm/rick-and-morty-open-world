import * as T from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { kit, pipe, type Kit } from './lab-kit'

const brass = '#dbb45e', edge = '#fff1aa', bronze = '#947038', steel = '#bdc6b7'
const gunmetal = '#51646b', ink = '#172831', rubber = '#343d35', half = Math.PI / 2

// Fabricate the rack in millimetres. Each tool's origin is its own pivot.
// Local +Z points into the room, X runs along the bench.
function lathed(k: Kit, x: number, y: number, z: number, r: number, h: number, color: string, angle = 0) {
  k.part(new T.CylinderGeometry(r, r, h, 16), color, x, y, z, 0, angle)
}
function hub(k: Kit, x: number, y: number, z: number, r: number, d: number, color: string) {
  k.part(new T.CylinderGeometry(r, r, d, 24), color, x, y, z, 0, 0, half)
}
function pivot(k: Kit, x: number, y: number, z: number, r: number) {
  hub(k, x, y, z, r, 22, ink)
  hub(k, x, y, z + 12, r * 0.83, 16, brass)
  hub(k, x, y, z + 23, r * 0.46, 11, bronze)
  k.box(x, y, z + 29, r * 0.65, 6, 3, ink, 0, 0.68)
}
function ring(k: Kit, x: number, y: number, z: number, r: number, tube: number, color: string) {
  k.part(new T.TorusGeometry(r, tube, 8, 32), color, x, y, z)
}
function plate(k: Kit, points: number[][], z: number, depth: number, color: string, holes: number[][] = []) {
  const shape = new T.Shape(points.map(([x, y]) => new T.Vector2(x, y)))
  for (const [x, y, r] of holes) {
    const hole = new T.Path()
    hole.absarc(x, y, r, 0, Math.PI * 2)
    shape.holes.push(hole)
  }
  k.part(new T.ExtrudeGeometry(shape, { depth, bevelSize: 4, bevelThickness: 5,
    bevelSegments: 1, curveSegments: 8 }), color, 0, 0, z - depth / 2)
}

function wrench(k: Kit) {
  plate(k, [[-578, 0], [-570, 46], [-538, 72], [85, 72], [144, 91], [275, 194],
    [324, 218], [389, 212], [449, 183], [521, 103], [388, 121], [302, -135], [271, -176],
    [196, -115], [89, -77], [-531, -77], [-570, -45]], 75, 58, brass, [[-502, 0, 36]])
  ring(k, -502, 0, 109, 43, 7, bronze)
  k.part(new RoundedBoxGeometry(516, 83, 12, 2, 6), bronze, -165, -1, 110)
  k.box(-166, 33, 118, 489, 6, 3, edge)
  plate(k, [[295, -109], [427, -36], [525, -56], [450, -136], [358, -158], [282, -155]],
    78, 42, bronze)
  k.box(241, -6, 111, 121, 142, 17, ink, 0, -0.36)
  for (let j = -2; j <= 2; j++) lathed(k, 242 + j * 9, -6 + j * 24, 126, 46, 16, brass, -0.36)
  k.box(332, 18, 110, 8, 326, 7, bronze, 0, -0.36)
  k.box(-213, 71, 100, 588, 6, 9, edge)
}

function grabber(k: Kit) {
  // A pierced handle, overlapping moving jaws and three separate hinge pins.
  plate(k, [[-779, 0], [-767, 57], [-735, 81], [-174, 81], [-85, 136], [28, 141],
    [116, 95], [176, 12], [97, -76], [-36, -139], [-171, -76], [-733, -76], [-767, -54]],
    72, 58, brass, Array.from({ length: 5 }, (_, i) => [-685 + i * 112, 0, 31]))
  k.box(-462, 79, 99, 536, 6, 9, edge)
  for (const s of [-1, 1]) {
    const path = [[37, 53], [84, 125], [204, 129], [316, 181], [446, 201], [557, 188],
      [649, 143], [712, 89], [749, 27], [665, 80], [589, 105], [534, 77],
      [506, 117], [415, 103], [378, 71], [346, 91], [287, 72], [248, 47], [185, 48], [121, -5]]
    plate(k, path.map(([x, y]) => [x, s * y]), s > 0 ? 85 : 46, 40, s > 0 ? brass : '#cda765')
    pipe(k, [[277, s * 165, 109], [443, s * 193, 109], [569, s * 173, 109], [671, s * 111, 109]], 6, edge)
    pivot(k, 219, s * 90, 112, 57)
  }
  hub(k, -39, 0, 112, 119, 26, bronze)
  pivot(k, -39, 0, 131, 77)
  for (const s of [-1, 1]) hub(k, -168, s * 33, 105, 12, 16, ink)
}

function loupe(k: Kit) {
  // Folded links at different depths keep the joints readable from the aisle.
  for (const [x1, y1, x2, y2, z] of [[-45, -283, 361, -136, 55], [361, -136, 419, 128, 79],
    [419, 128, 122, 215, 110]]) {
    const angle = Math.atan2(y2 - y1, x2 - x1)
    k.box((x1 + x2) / 2, (y1 + y2) / 2, z, Math.hypot(x2 - x1, y2 - y1), 65, 40, brass, 0, angle)
    pivot(k, x2, y2, 138, 52)
  }
  lathed(k, -44, -286, 108, 27, 247, bronze)
  for (const y of [-356, -288, -211]) lathed(k, -44, y, 108, 39, 32, steel)
  hub(k, 0, 0, 126, 214, 75, ink)
  hub(k, 0, 0, 158, 197, 49, gunmetal)
  ring(k, 0, 0, 184, 159, 16, brass)
  k.oval(0, 0, 185, 148, 148, 61, '#154555')
  k.oval(18, -36, 209, 99, 85, 42, '#1b827f')
  k.oval(-48, 77, 233, 50, 19, 9, '+#e7ffd1', 0.41)
  k.oval(-95, 29, 231, 12, 14, 11, '+#cdffdf')
  for (let j = 0; j < 8; j++) hub(k, 183 * Math.sin(j * Math.PI / 4), 183 * Math.cos(j * Math.PI / 4), 183, 9, 8, ink)
}

function caliper(k: Kit) {
  k.box(0, 0, 58, 61, 992, 41, brass)
  for (let j = 0; j < 38; j++)
    k.box(17, -464 + j * 24, 81, j % 4 ? 14 : 31, 4, 4, bronze)
  for (const s of [-1, 1])
    plate(k, [[-99, 0], [-99, 44], [82, 44], [161, 8], [161, 0]].map(([x, y]) => [x, 443 + s * (y + 61)]),
      s > 0 ? 58 : 93, 37, brass)
  k.box(0, 309, 86, 101, 154, 59, bronze)
  pivot(k, 0, 299, 128, 48)
  k.box(0, -477, 63, 83, 37, 55, bronze)
}

function forceps(k: Kit) {
  for (const s of [-1, 1]) {
    const z = 66 + s * 16
    ring(k, s * 78, -227, z, 62, 15, steel)
    pipe(k, [[s * 73, -167, z], [s * 59, -117, z], [-s * 18, 97, z], [-s * 34, 313, z]], 15, steel)
  }
  pivot(k, 0, 33, 98, 29)
}

function inductionCoil(k: Kit) {
  lathed(k, 0, 0, 92, 63, 647, bronze, half)
  for (let i = -6; i <= 6; i++)
    k.part(new T.TorusGeometry(77, 14, 8, 20), '#e68e58', 31 * i, 0, 92, half)
  for (const s of [-1, 1]) {
    lathed(k, s * 258, 0, 92, 93, 42, brass, half)
    lathed(k, s * 335, 0, 92, 36, 61, steel, half)
    pipe(k, [[s * 356, 0, 92], [s * 395, -23, 92], [s * 396, -132, 92], [s * 352, -172, 92],
      [s * 68, -172, 92], [s * 68, -119, 92]], 12, '#d98544')
    for (let i = 0; i < 3; i++) lathed(k, s * 68, -126 - i * 18, 92, 37, 13, steel)
  }
}

function probe(k: Kit, i: number) {
  lathed(k, 0, -72, 53, 26, 304, i % 2 ? bronze : gunmetal)
  for (let j = 0; j < 8; j++) lathed(k, 0, -199 + j * 35, 53, 29, 9, rubber)
  lathed(k, 0, 76, 53, 36, 36, steel)
  lathed(k, 0, 147, 53, 10, 112, steel)
  if (i % 3 === 0) ring(k, 0, 235, 53, 36, 10, steel)
  if (i % 3 === 1) k.oval(0, 247, 53, 38, 64, 15, steel)
  if (i % 3 === 2) pipe(k, [[0, 191, 53], [0, 216, 53], [42, 259, 53], [35, 293, 53]], 9, steel)
}

function scoop(k: Kit) {
  lathed(k, -103, 0, 64, 23, 949, steel, half)
  lathed(k, -340, 0, 64, 43, 489, gunmetal, half)
  for (let i = 0; i < 7; i++) lathed(k, -545 + 62 * i, 0, 64, 46, 16, brass, half)
  k.oval(435, 0, 64, 191, 91, 28, steel)
  for (let j = -1; j <= 1; j++) for (let i = -2; i <= 2; i++)
    hub(k, 435 + i * 48, j * 38, 82, 11, 21, ink)
}

function vial(k: Kit, color: string) {
  k.part(new T.CapsuleGeometry(48, 169, 4, 12), color, 0, 0, 65)
  for (const y of [-95, 95]) lathed(k, 0, y, 65, 57, 46, gunmetal)
  lathed(k, 0, 131, 65, 32, 32, brass)
  k.box(-20, 6, 109, 9, 97, 8, '+#fffab7')
  for (const s of [-1, 1]) k.oval(14, 23 * s, 112, 11, 14, 6, edge)
}

function tongs(k: Kit) {
  for (const s of [-1, 1]) {
    const path = [[-18, 30], [-46, 215], [-19, 305], [31, 317], [21, 213], [51, 74],
      [136, -29], [138, -161], [97, -285], [68, -285], [83, -64], [12, -9]]
    plate(k, path.map(([x, y]) => [s * x, y]), 76 + 21 * s, 30, steel)
    k.box(s * 89, -276, 76 + 21 * s, 63, 54, 53, rubber)
  }
  pivot(k, 0, 14, 119, 49)
}

// The shadow shares the actual mesh buffers. Project along the strip lights
// onto the backing, so deep objects cast longer silhouettes than thin ones.
const shadow = new T.MeshBasicMaterial({ color: '#172526', side: T.DoubleSide })
shadow.onBeforeCompile = shader => {
  shader.vertexShader = shader.vertexShader.replace('#include <begin_vertex>', `
    vec3 transformed = vec3(position.xy + position.z * vec2(.15, -.31), 2.);
  `)
}

export function toolRack(bench: T.Group) {
  const panel = new T.Group()
  panel.name = 'Tool rack'
  panel.position.set(-2.941, 2.772, 0.187)
  panel.scale.setScalar(0.001)
  bench.add(panel)
  const mounts = kit(panel)
  mounts.box(2385, -795, -21, 4770, 1590, 42, '#465f4b')
  for (const x of [30, 1060, 2860, 3450, 4350, 4740]) {
    mounts.box(x, -795, 0, 8, 1510, 3, ink)
    for (const y of [65, 747, 1520]) {
      hub(mounts, x + 24, -y, 4, 15, 8, bronze)
      mounts.box(x + 24, -y, 10, 18, 4, 6, ink, 0, -0.5)
    }
  }
  for (const y of [11, 1579]) mounts.box(2385, -y, 10, 4770, 22, 32, gunmetal)
  const tools: T.Group[] = []
  function hang(name: string, x: number, y: number, build: (k: Kit) => void, pins: number[][]) {
    const tool = new T.Group()
    tool.name = name
    tool.position.set(x, -y, 0)
    panel.add(tool)
    tools.push(tool)
    const k = kit(tool)
    build(k)
    k.finish(true)
    const body = tool.children[0] as T.Mesh
    const cast = new T.Mesh(body.geometry, shadow)
    cast.name = 'Cast shadow'
    cast.raycast = () => {}
    tool.add(cast)
    for (const [dx, dy, depth] of pins) {
      const px = x + dx, py = dy - y
      hub(mounts, px, py, 18, 32, 36, ink)
      mounts.box(px, py, depth / 2, 34, 26, depth, bronze)
      mounts.box(px, py + 18, depth, 39, 61, 19, brass)
      hub(mounts, px, py + 22, depth + 11, 9, 7, ink)
    }
  }
  hang('Adjustable wrench', 2563, 864, wrench, [[-336, -92, 130], [76, -90, 130]])
  hang('Articulated grabber', 1991, 442, grabber, [[-600, -93, 120], [195, -161, 133]])
  hang('Inspection lens', 3780, 320, loupe, [[-45, -341, 175], [415, 67, 151]])
  hang('Vernier caliper', 642, 773, caliper, [[-64, 420, 108], [42, -180, 95]])
  hang('Loop forceps', 3266, 757, forceps, [[-71, -177, 115], [71, -177, 115]])
  hang('Copper induction coil', 1541, 844, inductionCoil, [[-258, -99, 195], [258, -99, 195]])
  hang('Slotted sample scoop', 1785, 147, scoop, [[-441, -60, 127], [239, -41, 106]])
  hang('Long nose tongs', 4545, 399, tongs, [[-111, -63, 147], [111, -63, 147]])
  for (const [i, x] of [852, 979, 3574, 3771, 3968, 4165].entries())
    hang('Probe ' + (i + 1), x, i < 2 ? 612 : 1078, k => probe(k, i), [[0, 49, 108]])
  for (const [i, x] of [161, 349, 161, 349, 2982, 3155, 3328, 4451, 4619].entries())
    hang('Culture tube ' + (i + 1), x, i < 2 ? 217 : i < 4 ? 563 : i < 7 ? 214 : 1204,
      k => vial(k, i < 4 ? '#ea6e57' : '#9ecd56'), [[0, -106, 133]])
  for (const [i, x] of [153, 332, 889].entries())
    hang('Tweezers ' + (i + 1), x, 1093, k => {
      pipe(k, [[-55, -234, 58], [-30, 182, 58], [0, 234, 58], [30, 182, 58], [55, -234, 58]], 13, steel)
      k.box(0, 133, 58, 71, 108, 38, i ? bronze : gunmetal)
    }, [[0, 163, 106]])
  for (const [i, x] of [1570, 2700].entries())
    hang('Sample brush ' + (i + 1), x, 1223 + i * 61, k => {
      lathed(k, 0, 0, 58, 19, 796, steel, half)
      lathed(k, 224, 0, 58, 42, 366, brass, half)
      for (let j = 0; j < 6; j++) lathed(k, 92 + j * 54, 0, 58, 43, 15, bronze, half)
      for (let j = 0; j < 9; j++)
        lathed(k, -353 + j * 25, -51, 58, 12, 107, '#efe2a0', (j - 4) * 0.046)
    }, [[-128, -33, 99], [291, -55, 119]])
  mounts.finish(true)
  return tools
}
