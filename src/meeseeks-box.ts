import * as T from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { ink, ramp } from './toon'
import { fitSkin, makeSleeve } from './view-hands'

const ease = T.MathUtils.smoothstep
const up = new T.Vector3(0, 1, 0)
const boxScale = 0.212 / 172
const buttonHeight = 114
export const pressDuration = 0.52

// Scale the lid, inlays and button together from the same 172-unit pattern.
function casing() {
  const box = new T.Group()
  box.scale.setScalar(boxScale)
  function paint(color: string) {
    return new T.MeshToonMaterial({
      color: new T.Color(color).multiplyScalar(0.67),
      emissive: new T.Color(color).multiplyScalar(0.32),
      gradientMap: ramp,
    })
  }
  function outlined(geometry: T.BufferGeometry, color: string) {
    const mesh = new T.Mesh(geometry, paint(color))
    mesh.add(new T.Mesh(geometry, ink))
    box.add(mesh)
    return mesh
  }
  outlined(new RoundedBoxGeometry(172, 172, 172, 3, 3), '#397879')

  // Trace the stepped border once and rotate it around each edge.
  const border: number[][] = []
  for (let i = 0; i < 4; i++) {
    for (let [x, y] of [
      [-79, 79],
      [-22, 79],
      [-14, 66],
      [14, 66],
      [22, 79],
    ]) {
      for (let j = 0; j < i; j++) [x, y] = [y, -x]
      border.push([x, y])
    }
  }
  const face = new T.Group()
  function panel(path: number[][], color: string, depth: number, scale = 1) {
    const shape = new T.Shape(path.map(([x, y]) => new T.Vector2(x * scale, y * scale)))
    const plane = new T.Mesh(new T.ShapeGeometry(shape), paint(color))
    plane.position.z = depth
    face.add(plane)
  }
  panel(border, '#8ad5ca', 86.15)
  panel(border, '#102f34', 86.4, 0.954)
  const inset = [
    [-46, -21],
    [-46, 21],
    [-20, 46],
    [20, 46],
    [46, 21],
    [46, -21],
    [20, -46],
    [-20, -46],
  ]
  panel(inset, '#08191f', 86.6, 1.07)
  panel(inset, '#38d6ae', 86.8)
  panel(inset, '#54ffbc', 87, 0.944)
  for (const x of [-15, 15])
    panel(
      [
        [x - 1, -40],
        [x - 2, 15],
        [x, 40],
        [x + 2, 29],
        [x + 1, -39],
      ],
      '#20c89c',
      87.2,
    )
  for (let i = 0; i < 4; i++) {
    const side = face.clone()
    side.rotation.y = (Math.PI * i) / 2
    box.add(side)
  }
  const lid = new T.Group()
  lid.add(...face.children.slice(0, 2))
  lid.rotation.x = -Math.PI / 2
  box.add(lid)

  const rim = outlined(new T.CylinderGeometry(37, 39, 5, 64), '#0a242d')
  rim.position.y = 89
  const button = outlined(
    new T.LatheGeometry(
      [
        [0, -27],
        [31, -27],
        [32, -25],
        [32, -5],
        [31, -2],
        [29, 0],
        [0, 0],
      ].map(([x, y]) => new T.Vector2(x, y)),
      64,
    ),
    '#2379ad',
  )
  button.name = 'MeeseeksButton'
  button.position.y = buttonHeight
  function disk(radius: number, height: number, color: string) {
    const face = new T.Mesh(new T.CircleGeometry(radius, 64), new T.MeshBasicMaterial({ color }))
    face.rotation.x = -Math.PI / 2
    face.position.y = height
    button.add(face)
    return face
  }
  disk(30, 0.1, '#a4f6ff')
  disk(29, 0.2, '#35c8ff')
  const highlight = disk(8, 0.3, '#ecffff')
  highlight.scale.set(1.25, 0.59, 1)
  highlight.position.set(-11, 0.3, -16)
  highlight.rotation.z = 0.5
  return { box, button }
}

export function makeMeeseeksBox(rig: T.Group, hands: T.Group) {
  const root = new T.Group()
  root.name = 'MeeseeksBox'
  root.visible = false
  rig.add(root)
  const { box, button } = casing()
  const press = hands.getObjectByName('BoxPress') as T.Mesh
  fitSkin(rig, press)
  const lines = press.getObjectByName('PalmLines') as T.Mesh
  lines.material = new T.MeshBasicMaterial({ color: '#623e40', side: T.DoubleSide })
  const left = makeSleeve(rig)
  const right = makeSleeve(rig)
  right.scale.set(0.92, 1, 0.92)
  const palm = new T.Group()
  palm.add(press)
  root.add(box, palm, left, right)
  const direction = new T.Vector3()

  const rightWrist = new T.Vector3(0.075, 0.028, 0.021)
  const leftElbow = new T.Vector3(-0.4, -0.44, 0.29)
  // End the supporting sleeve behind the base, even at full inspection.
  left.name = 'BoxSupport'
  left.position.set(-0.101, -0.127, -0.025)
  left.quaternion.setFromUnitVectors(up, direction.subVectors(left.position, leftElbow).normalize())
  const rightElbow = new T.Vector3(0.61, 0.155, 0.31)

  return {
    root,
    update(age: number, time: number, reducedMotion: boolean) {
      // Drive the hand and cap from the same stroke while they touch.
      const reach = ease(age, 0, 0.17) * (1 - ease(age, 0.34, pressDuration))
      const push = ease(age, 0.17, 0.235) * (1 - ease(age, 0.264, 0.34))
      const hover = 1 - reach
      const drift = reducedMotion ? 0 : 0.003 * Math.sin(time * 2.7)
      root.position.y = -0.005 * push
      button.position.y = buttonHeight - 16 * push
      palm.position.set(0.128 * hover, button.position.y * boxScale + (0.048 + drift) * hover, 0.025 * hover)
      palm.rotation.set(0.095 * hover, -0.36, -0.045 * hover, 'YXZ')
      right.position.copy(rightWrist).applyQuaternion(palm.quaternion).add(palm.position)
      right.quaternion.setFromUnitVectors(up, direction.subVectors(right.position, rightElbow).normalize())
    },
    inspect(angle: number) {
      box.rotation.y = 0.75 + 0.37 * angle
    },
  }
}
