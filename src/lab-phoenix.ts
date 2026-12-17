import * as T from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { kit, mount, pipe, vessel, type Kit } from './lab-kit'
import { sleeper } from './lab-sleeper'
import { hose } from './lab-hardware'
import { disc } from './lab-instruments'
import { consolePosition, podContents, pods } from './underground-plan'

const ink = '#112030', armor = '#395968', silver = '#7a9a9d'
const mint = '+#6cffdc', amber = '+#ffce67', half = Math.PI / 2

function indicatorColor(index: number) {
  const status = podContents[index]
  return status === 'broken' ? '+#ff5546' : status === 'empty' ? amber : mint
}

function controls(parent: T.Group) {
  const console = mount(parent, 'Phoenix console', consolePosition.x, 0, consolePosition.z, -half)
  const k = kit(console)
  const { box, drum, part, sign } = k
  box(0, 0.079, 0, 0.641, 0.158, 0.81, ink)
  box(0, 0.544, 0, 0.453, 0.932, 0.54, armor)
  for (let i = 0; i < 7; i++) box(0, 0.303 + 0.058 * i, 0.271, 0.342, 0.026, 0.018, ink)
  part(new RoundedBoxGeometry(0.671, 0.277, 0.815, 2, 0.064), silver, 0, 1.089, 0)
  box(0, 1.222, 0, 0.596, 0.039, 0.736, ink)
  box(0, 1.089, 0.404, 0.571, 0.178, 0.041, armor)
  sign(0, 1.089, 0.426, 0.446, 0.141, 'PHOENIX', '#7bffe1')
  for (const s of [-1, 1]) {
    disc(k, s * 0.252, 1.089, 0.427, 0.018, 0.009, '#dcb05c', 8)
    box(s * 0.252, 1.089, 0.433, 0.023, 0.005, 0.004, ink, 0, 0.61 * s)
    box(s * 0.334, 1.089, 0, 0.039, 0.172, 0.678, armor)
    box(s * 0.354, 1.089, 0.126, 0.012, 0.118, 0.35, ink)
    for (let i = 0; i < 5; i++) {
      box(s * 0.356, 1.089, -0.293 + i * 0.042, 0.012, 0.101, 0.021, ink, 0, 0, -0.29)
      const z = 0.258 - i * 0.066
      box(s * 0.361, 1.089, z, 0.016, 0.092, 0.046, silver)
      box(s * 0.371, 1.089, z, 0.012, 0.063, 0.033, indicatorColor(i))
    }
    for (const t of [-1, 1]) {
      box(s * 0.209, 0.555, t * 0.266, 0.039, 0.776, 0.039, ink)
      box(s * 0.209, 0.683, t * 0.266, 0.046, 0.041, 0.047, '#d3a154')
    }
  }
  // The sleeve enters the floor behind the pedestal, inside its collision box.
  hose(k, [[0, 0.62, -0.24], [0, 0.55, -0.352], [-0.08, 0.323, -0.356],
    [-0.07, 0.17, -0.35]], 0.041, ink)
  drum(-0.07, 0.173, -0.35, 0.059, 0.049, silver, 0.06, 8)
  for (const s of [-1, 1]) {
    for (const t of [-1, 1]) {
      drum(s * 0.268, 0.16, t * 0.35, 0.026, 0.021, silver, 0.026, 6)
      drum(s * 0.26, 1.243, t * 0.327, 0.012, 0.008, silver, 0.012, 8)
    }
    for (let i = 0; i < 3; i++)
      box(s * 0.228, 0.843 - i * 0.07, 0, 0.016, 0.03, 0.224, i === 2 ? amber : mint)
  }
  const sliders = mount(console, 'Five lift indicators', 0, 1.261, 0)
  const pointers = kit(sliders, true)
  for (let i = -2; i <= 2; i++) {
    const indicator = indicatorColor(2 - i)
    const x = i * 0.078 - 0.062
    box(x, 1.246, -0.163, 0.066, 0.019, 0.271, armor)
    box(x, 1.255, -0.163, 0.048, 0.01, 0.246, '+#09151e')
    for (let j = -2; j <= 2; j++)
      box(x, 1.261, -0.163 + j * 0.045, 0.027, 0.004, 0.028, i ? '+#32887d' : '+#ae7740')
    box(x, 1.25, -0.329, 0.033, 0.022, 0.018, indicator)
    pointers.box(x, 0.006, 0, 0.063, 0.012, 0.044, ink)
    pointers.box(x, 0.023, 0, 0.044, 0.004, 0.005, armor)
    pointers.box(x, 0.012, 0, 0.057, 0.019, 0.033, indicator)
  }
  pointers.finish()

  box(0.198, 1.248, 0, 0.124, 0.025, 0.586, silver)
  box(0.198, 1.261, 0, 0.077, 0.009, 0.495, ink)
  for (let i = -5; i <= 5; i++) box(0.198, 1.267, i * 0.043, 0.059, 0.005, 0.012, armor)
  for (const s of [-1, 1]) {
    box(0.198 + s * 0.053, 1.268, 0, 0.012, 0.019, 0.49, armor)
    for (const t of [-1, 1])
      box(0.198 + t * 0.016, 1.264, s * 0.268, 0.042, 0.01, 0.01, ink, t * s * 0.56)
  }
  const lever = mount(console, 'Lift handle', 0.198, 1.246, 0)
  const arm = kit(lever, true)
  arm.drum(0, 0.128, 0, 0.021, 0.27, silver)
  arm.drum(0, 0.051, 0, 0.034, 0.07, armor, 0.027)
  arm.part(new T.CapsuleGeometry(0.043, 0.124, 4, 16), ink, 0, 0.268, 0, 0, half)
  for (const s of [-1, 1])
    arm.part(new T.CylinderGeometry(0.044, 0.044, 0.02, 16), '#e4b85e', 0.065 * s, 0.268, 0, 0, half)
  for (let i = -3; i <= 3; i++)
    arm.part(new T.CylinderGeometry(0.045, 0.045, 0.006, 16), '#304052', i * 0.015, 0.268, 0, 0, half)
  for (let i = 0; i < 4; i++) {
    const r = 0.042 - i * 0.004
    arm.drum(0, 0.04 + i * 0.017, 0, r, 0.016, ink, r - 0.006, 16)
  }
  arm.drum(0, 0.201, 0, 0.027, 0.021, '#ce984d', 0.027, 12)
  arm.finish(true)

  drum(-0.064, 1.249, 0.162, 0.158, 0.022, armor, 0.158, 32)
  drum(-0.064, 1.266, 0.162, 0.146, 0.025, ink, 0.146, 32)
  for (let i = 0; i < 10; i++)
    part(new T.RingGeometry(0.112, 0.146, 5, 1, i * Math.PI / 5, 0.326),
      amber, -0.064, 1.28, 0.162, 0, 0, -half)
  k.finish(true)
  const button = new T.Mesh(new T.CylinderGeometry(0.092, 0.102, 0.061, 32), new T.MeshBasicMaterial())
  button.position.set(-0.064, 1.3, 0.162)
  console.add(button)
  const lens = kit(button, true)
  // Two swept wings on the moving cap, legible in both lift positions.
  for (const s of [-1, 1]) for (let i = 0; i < 3; i++)
    lens.box(s * (0.029 - i * 0.006), 0.031, -0.021 + i * 0.021,
      0.06 - i * 0.014, 0.004, 0.011, ink, 0.57 * s)
  lens.drum(0, 0.031, -0.028, 0.011, 0.005, ink, 0.011, 6)
  lens.oval(-0.035, 0.031, -0.061, 0.017, 0.002, 0.006, '+#ffe1b3')
  lens.finish()
  return (lift: number) => {
    const height = T.MathUtils.smoothstep(lift, 0, 1)
    sliders.position.z = -0.073 - 0.18 * height
    lever.rotation.x = 0.78 - 1.56 * height
    button.position.y = 1.266 + 0.033 * height
    button.material.color.set(lift === 1 ? '#ef5748' : lift === 0 ? '#72ffe9' : '#ffca55')
  }
}

function pedestal(k: Kit, x: number, z: number, broken: boolean) {
  const { drum, box } = k
  drum(x, 0.039, z, 0.729, 0.078, ink, 0.72, 10)
  drum(x, 0.152, z, 0.698, 0.156, armor, 0.616, 10)
  drum(x, 0.232, z, 0.63, 0.073, ink, 0.615, 32)
  drum(x, 0.269, z, 0.555, 0.035, broken ? armor : mint, 0.555, 48)
  drum(x, 0.289, z, 0.471, 0.012, broken ? ink : '+#bcffeb', 0.471, 48)
  for (let i = 0; i < 10; i++) {
    const a = (i + 0.5) * Math.PI / 5
    const lug = (d: number, w: number, h: number, color: string) =>
      box(x + d * Math.sin(a), 0.176, z + d * Math.cos(a), w, h, 0.071, color, a, 0, -0.39)
    if (i % 5 === 0 || i % 5 === 4) {
      lug(0.639, 0.16, 0.215, ink)
      lug(0.656, 0.113, 0.147, amber)
    } else lug(0.613, 0.024, 0.132, mint)
  }
  for (const s of [-1, 1]) {
    const side = z + s * 0.588
    k.part(new T.CapsuleGeometry(0.063, 1.278, 4, 12), armor, x, 0.873, side)
    drum(x, 0.875, side, 0.068, 0.045, mint)
    k.oval(x, 1.505, side, 0.068, 0.078, 0.068, broken ? '+#ff6049' : '+#24dca2')
  }
}

// Looking from the cold wall, the shattered shell is at the passage end.
// A low bite out of the near side reveals the high shards on the far side.
function shattered(row: T.Group, x: number, z: number) {
  const shell = mount(row, 'Shattered glass', x, 0.275, z)
  const k = kit(shell, true)
  const lip = [0.18, 0.27, 0.06, 0.1, 0.56, 0.28, 0.46, 1.31, 1.03, 1.19, 1.95, 1.76, 1.81,
    1.32, 1.52, 0.89, 1.16, 0.36, 0.6, 0.07, 0.17, 0.08, 0.12, 0.04]
  const vertices: number[] = [], indices: number[] = []
  function point(i: number, h: number, r = 0.559) {
    const a = i * Math.PI * 2 / lip.length
    return new T.Vector3(-r * Math.cos(a), h, r * Math.sin(a))
  }
  for (let i = 0; i < lip.length; i++) {
    const next = lip[(i + 1) % lip.length]
    const p = point(i, lip[i]), q = point(i + 1, next)
    // Join the split edges with a narrow rim that catches the tank light.
    vertices.push(...point(i, 0).toArray(), ...p.toArray())
    const b = i * 2, n = (b + 2) % (lip.length * 2)
    indices.push(b, n, b + 1, n, n + 1, b + 1)
    const edge = new T.CylinderGeometry(0.009, 0.009, p.distanceTo(q) + 0.009, 6)
    edge.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), q.clone().sub(p).normalize()))
    const mid = p.lerp(q, 0.5)
    k.part(edge, i % 3 ? '+#9cfbe9' : '+#5accc6', mid.x, mid.y, mid.z)
  }
  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.Float32BufferAttribute(vertices, 3))
  g.setIndex(indices)
  g.computeVertexNormals()
  shell.add(new T.Mesh(g, new T.MeshBasicMaterial({ color: '#67dbd7', opacity: 0.32,
    transparent: true, depthWrite: false, side: T.DoubleSide })))
  for (const [i, h] of [[4, 0.52], [10, 1.94], [14, 1.51], [16, 1.15]]) {
    const crack = [[i, h], [i - 0.19, h - 0.18], [i + 0.26, h - 0.221], [i - 0.38, h - 0.4]]
    pipe(k, crack.map(([j, y]) => point(j, y).toArray()), 0.005, '+#bcfff5')
  }
  // The coolant and splinters stay inside the moving tray.
  k.oval(0, 0.024, 0, 0.485, 0.014, 0.479, '#428e8e')
  for (let j = 0; j < 8; j++) {
    const a = 2.4 * j, r = 0.187 + 0.071 * (j % 4)
    k.part(new T.TetrahedronGeometry(0.097).scale(0.79, 0.19, 1.67), '#89ebe1',
      r * Math.cos(a), 0.043, r * Math.sin(a), a, j * 0.043)
  }
  k.finish()
}

export function phoenix(scene: T.Group) {
  const updateControls = controls(scene)
  const updateRow = phoenixRow(scene)
  return (lift: number, time: number, reduced: boolean) => {
    updateControls(lift)
    updateRow(lift, time, reduced)
  }
}

export function phoenixRow(scene: T.Group) {
  const row = new T.Group()
  row.name = 'Phoenix lift'
  scene.add(row)
  const k = kit(row, true)
  const figures: T.Group[] = []
  const filled = pods.filter((_, i) => podContents[i] !== 'broken')
  const bubbles = new T.InstancedMesh(new T.SphereGeometry(1, 8, 6),
    new T.MeshBasicMaterial({ color: '#b5ffed' }), filled.length * 18)
  bubbles.instanceMatrix.setUsage(T.DynamicDrawUsage)
  row.add(bubbles)
  const matrix = new T.Matrix4()
  for (const [i, [x, , z]] of pods.entries()) {
    const contents = podContents[i]
    pedestal(k, x, z, contents === 'broken')
    if (contents === 'broken') {
      shattered(row, x, z)
      continue
    }
    const dome = vessel(row, 0.559, 2.577, '#35f2da')
    dome.name = 'Phoenix dome'
    dome.position.set(x, 0.254, z)
    if (contents !== 'empty') figures.push(sleeper(row, contents, x, z))
  }
  k.finish(true)
  return (lift: number, time: number, reduced: boolean) => {
    row.visible = lift > 0
    row.position.y = -2.91 * (1 - T.MathUtils.smoothstep(lift, 0, 1))
    if (!row.visible) return
    const t = reduced ? 0 : time
    figures.forEach((figure, i) => {
      figure.position.y = 1.38 + Math.sin(t * 0.84 + i * 2.63) * 0.042
      figure.rotation.z = Math.sin(t * 0.39 + i) * 0.064
    })
    for (let i = 0; i < bubbles.count; i++) {
      const [x, , z] = filled[Math.floor(i / 18)]
      const a = i * 2.399 + t * 0.071
      const u = ((Math.sin(i * 83.1 + 11) + 1) * 131.67 + t * (0.078 + 0.019 * (i % 4))) % 1
      const r = (0.005 + 0.002 * (i % 4)) * Math.sin(u * Math.PI)
      bubbles.setMatrixAt(i, matrix.makeScale(r, r, r)
        .setPosition(x + 0.43 * Math.sin(a), 0.29 + 2.26 * u, z + 0.43 * Math.cos(a)))
    }
    bubbles.instanceMatrix.needsUpdate = true
  }
}
