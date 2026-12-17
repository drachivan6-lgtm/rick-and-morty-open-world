import { loadGallery } from './gallery'
import { nextFrame } from './warmup'
import { breakfast, movieNight, drapes } from './domestic'
import { upstairs } from './upstairs'
import { shell } from './house'
import { downstairs } from './downstairs'
import { kitchenPose, type KitchenWalk } from './kitchen-walk'
import { addBeth } from './beth-smith'
import { addSummer } from './summer-smith'
import { rooms } from './rooms'
import { backyard } from './yard'
import * as T from 'three'
import { kitchen } from './kitchen'
import { street } from './street'
import { daylightSky } from './sky'
import { solids } from './layout'
import { texture, workshop, type Workshop } from './workshop'
import { lab, utility } from './lab'

function concrete(random: () => number) {
  return texture(1280, 1920, (c) => {
    c.fillStyle = '#c2c1b6'
    c.fillRect(0, 0, 1280, 1920)
    for (let i = 0; i < 32000; i++) {
      c.fillStyle = random() < 0.5 ? '#392c1f0f' : '#ffffed1a'
      c.fillRect(random() * 1280, random() * 1920, random() * 4, random() * 3)
    }
    for (const [x, z, r] of [
      [0.23, 0.7, 0.175],
      [1.68, -2.61, 0.327],
      [-1.42, -0.33, 0.375],
      [1.3, 2.38, 0.29],
      [-0.27, -4, 0.193],
      [-1.77, 2.02, 0.16],
    ]) {
      c.save()
      c.translate((x + 3.2) * 200, (z + 5.6) * 200)
      c.rotate(random() * 5)
      c.beginPath()
      for (let j = 0; j < 90; j++) {
        const a = (j * Math.PI) / 45,
          radius = 200 * r * (1 + 0.15 * Math.cos(3 * a) + 0.12 * Math.sin(5 * a))
        c.lineTo(Math.cos(a) * radius * 1.41, Math.sin(a) * radius * 0.84)
      }
      c.closePath()
      c.fillStyle = '#777a6850'
      c.strokeStyle = '#514d394a'
      c.lineWidth = 2
      c.fill()
      c.stroke()
      c.restore()
    }
    for (const [x, z, w, d] of [
      [-2.85, -2, 0.74, 4.7],
      [0.1, -5.27, 3.98, 0.83],
      [2.99, -1.62, 0.92, 1.98],
      [-1.64, 1.11, 1.67, 0.61],
      [-1.43, -0.19, 0.61, 0.58],
    ]) {
      c.save()
      c.translate((x + 3.2) * 200, (z + 5.6) * 200)
      c.scale(w * 200, d * 200)
      const g = c.createRadialGradient(0, 0, 0, 0, 0, 1.45)
      g.addColorStop(0, '#2e2020cb')
      g.addColorStop(0.55, '#3b29235e')
      g.addColorStop(1, '#3b292300')
      c.fillStyle = g
      c.fillRect(-2, -2, 4, 4)
      c.restore()
    }
  })
}

function facade(shop: Workshop) {
  const { box, cylinder, wire } = shop
  const cream = '#fff1cc',
    wood = '#653c32',
    brick = '#a84249'
  for (const s of [-1, 1]) {
    box(s * 2.94, 1.83, 4.198, 0.916, 1.84, 0.009, cream)
    box(s * 2.94, 0.459, 4.198, 0.916, 0.918, 0.009, brick)
    box(s * 2.482, 1.362, 4.109, 0.078, 2.724, 0.255, '#887361')
    box(s * 1.841, 4.421, -0.8, 4.426, 0.174, 10.86, wood, -s * 0.566)
    box(s * 1.841, 4.407, 4.663, 4.457, 0.162, 0.13, '#512e24', -s * 0.566)
    box(s * 2.405, 2.784, 1.88, 0.059, 0.089, 4.17, '#918877')
    box(s * 2.392, 2.342, 4.282, 0.061, 1.062, 0.085, '#988664', 0, 0.602)
  }
  // The return along the alley exposes the back gable.
  for (let i = 0; i < 13; i++)
    box(0, 3.387 + i * 0.164, -5.734, 6.69 - i * 0.512, 0.167, 0.124, cream, 0, 0, false)
  box(0, 2.979, 4.178, 6.8, 0.565, 0.046, cream)
  for (let i = 0; i < 13; i++) {
    const width = 6.8 - i * 0.528
    box(0, 3.33 + i * 0.166, 4.081, width, 0.17, 0.212, i < 2 ? cream : '#b29480', 0, 0, i >= 2)
    if (i > 1)
      for (let j = -5; j < 6; j++) {
        const x = j * 0.582 + (i % 2) * 0.291
        if (Math.abs(x) < width * 0.5)
          box(x, 3.33 + i * 0.166, 4.19, 0.011, 0.158, 0.008, '#77655a', 0, 0, false)
      }
  }
  // Raised garage door with two recessed panel rows.
  for (let j = 0; j < 4; j++) {
    box(0, 2.838, 4.33 - j * 0.637, 4.906, 0.096, 0.626, '#decdae')
    for (const s of [-1, 1]) box(s * 1.206, 2.78, 4.33 - j * 0.637, 2.248, 0.021, 0.486, '#c7b8a2')
  }
  box(0, 2.84, 4.666, 5.058, 0.145, 0.116, '#eee0bc')
  // Arched backboard and suspended net.
  cylinder(0, 3.836, 4.297, 0.858, 0.139, '#fff6db', 0.858, 'z')
  box(0, 3.496, 4.303, 1.713, 0.732, 0.161, '#fff6db', 0, 0, false)
  box(0, 3.551, 4.399, 0.797, 0.39, 0.045, '#b04146')
  const hoop = (a: number, y: number, r: number) => [r * Math.cos(a), y, 4.767 + r * Math.sin(a)]
  for (let i = 0; i < 14; i++) {
    const a = (2 * Math.PI * i) / 14
    for (const sign of [-1, 1])
      wire(
        [hoop(a, 3.407, 0.348), hoop(a + sign * 0.52, 3.209, 0.233), hoop(a + sign, 3.006, 0.177)],
        0.006,
        '#916f60',
      )
  }
  wire(
    Array.from({ length: 25 }, (_, i) => hoop((Math.PI * i) / 12, 3.414, 0.351)),
    0.033,
    '#b23933',
  )
}

export async function garage(scene: T.Scene, walk?: KitchenWalk) {
  await loadGallery()
  let seed = 134
  const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647
  const shop = workshop(scene)
  const { box, decal, wire, light } = shop
  decal(0, 0, -0.8, 6.4, 9.6, 0, concrete(random), true)
  const paints: Record<string, string> = { beam: '#ac9482', wall: '#988278', ceiling: '#736150' }
  for (const [x, y, z, w, h, d, kind] of solids) {
    if (paints[kind]) box(x, y, z, w, h, d, kind === 'wall' && z === -5.7 ? '#b59c95' : paints[kind])
  }
  // Studs are flush in the portal area. Their exposed faces elsewhere
  // project far enough to support shelves, wire runs and the bulletin board.
  for (const s of [-1, 1]) {
    for (let i = 0; i < 13; i++) {
      const z = -5.515 + 0.78 * i
      if (s > 0 && Math.abs(z + 3.64) < 0.71) continue
      // Include the full span of the horizontal rail to the next stud.
      // Its trailing end must also sit behind the portal film.
      const flat = z + 0.78 >= (s > 0 ? -0.4 : 1.52)
      box(s * (flat ? 3.248 : 3.144), 1.57, z, 0.104, 3.14, 0.136, '#92755e')
      if (i < 12 && Math.abs(z + 3.97) > 0.82)
        box(s * (flat ? 3.242 : 3.152), 1.204, z + 0.39, 0.092, 0.102, 0.744, '#876e56')
    }
    box(s * 3.153, 3.065, -0.8, 0.154, 0.206, 9.6, '#a58971')
    if (s < 0) box(-3.244, 0.079, -0.8, 0.094, 0.158, 9.6, '#634f42')
    else {
      box(3.244, 0.079, -4.91, 0.094, 0.158, 1.38, '#634f42')
      box(3.244, 0.079, 0.47, 0.094, 0.158, 7.06, '#634f42')
    }
    if (s === 1)
      wire(
        [
          [3.137, 1.127, -2.84],
          [3.102, 2.58, -2.84],
          [3.12, 2.795, -3.18],
          [3.124, 2.8, -4.47],
          [3.102, 2.144, -4.624],
        ],
        0.023,
        '#47403a',
      )
  }
  for (const x of [-3.1, -2, -1, 0.0, 1, 2, 3.1]) {
    box(x, 3.109, -0.8, 0.146, 0.263, 9.62, '#988677')
    box(x - 0.056, 3.111, -0.8, 0.013, 0.028, 9.57, '#706159', 0, 0, false)
  }
  for (const x of [-2.49, -0.814, 0.814, 2.49]) {
    for (const z of [-3.66, -0.422]) {
      box(x, 3.009, z, 0.369, 0.135, 2.124, '#96938a')
      for (const dx of [-0.082, 0.082]) light(x + dx, 2.933, z, 0.069, 0.056, 1.979, '#f9fff1')
    }
  }
  for (const x of [-1.64, 0, 1.59]) box(x, 1.619, -5.598, 0.025, 3.228, 0.008, '#856969')
  // The blind beside the shelving sits flush with the wall so the
  // membrane and crossing plane stay aligned when a portal covers it.
  decal(
    3.195,
    1.845,
    1.523,
    1.49,
    1.188,
    -Math.PI / 2,
    texture(512, 400, (c) => {
      c.fillStyle = '#594637'
      c.fillRect(0, 0, 512, 400)
      c.fillStyle = '#a1896b'
      c.fillRect(5, 5, 502, 390)
      c.fillStyle = '#3d3f32'
      c.fillRect(18, 18, 476, 364)
      for (let i = 0; i < 15; i++) {
        c.fillStyle = '#64654f'
        c.fillRect(19, 22 + i * 24, 474, 20)
        c.fillStyle = '#7e8067'
        c.fillRect(19, 22 + i * 24, 474, 3)
      }
    }),
  )
  // Workshop clutter stays on the perimeter, leaving a continuous aisle.
  lab(shop)
  utility(shop)
  await nextFrame()
  shell(shop)
  kitchen(shop)
  breakfast(shop)
  movieNight(shop)
  const curtains = drapes(scene)
  await nextFrame()
  rooms(shop)
  const beth = addBeth(scene)
  const summer = addSummer(scene)
  downstairs(shop)
  await nextFrame()
  facade(shop)
  const breeze = street(scene, shop, random)
  backyard(shop, random)
  await nextFrame()
  shop.finish()
  await nextFrame()
  upstairs(scene)
  scene.fog = new T.FogExp2('#b1d9fa', 0.0135)
  scene.add(new T.HemisphereLight('#d3eaff', '#f3c7ba', 1.42))
  const sun = new T.DirectionalLight('#ffe6b4', 3.54)
  sun.position.set(-20, 35, 42.5)
  const clouds = daylightSky(scene, sun.position)
  sun.castShadow = true
  // The upstairs rear corner reaches y=19.9 in the sun camera. Outside
  // this range a hard wedge of direct light appears through the walls.
  Object.assign(sun.shadow.camera, { left: -44, right: 53, bottom: -28, top: 43, near: 0.5, far: 116 })
  sun.shadow.mapSize.set(4096, 3072)
  sun.shadow.bias = -0.000065
  sun.shadow.normalBias = 0.018
  scene.add(sun)
  function lamp(
    x: number,
    y: number,
    z: number,
    color: string,
    power: number,
    range: number,
    circuit?: string,
  ) {
    const l = new T.PointLight(color, power, range)
    l.position.set(x, y, z)
    l.userData.circuit = circuit
    scene.add(l)
  }
  // The key above the bench casts one cached shadow map for stationary props.
  const key = new T.SpotLight('#ffe9ca', 15.2, 6, 1.26, 0.63)
  key.position.set(-1.26, 2.77, -3.04)
  key.target.position.set(-2.58, 0.85, -3.15)
  key.castShadow = true
  key.shadow.mapSize.set(1024, 1024)
  key.shadow.normalBias = 0.007
  key.shadow.bias = -0.00016
  key.shadow.radius = 3
  key.shadow.intensity = 0.63
  scene.add(key, key.target)
  lamp(-2.7, 2.224, -28.9, '#ffe2a1', 9, 3.3)
  lamp(13.13, 2.21, -17.59, '#ffd388', 7.5, 5.66)
  lamp(5.43, 2.25, -7.41, '#fff4cd', 9, 4.73, 'kitchen')
  lamp(5.44, 1.91, -14.29, '#ffdc9c', 10.8, 5.2, 'kitchen')
  lamp(5.38, 2.47, -10.85, '#ffe9c3', 5.1, 4.35, 'kitchen')
  lamp(10.59, 2.07, -4.85, '#ffdc9e', 16, 6.4)
  lamp(15.46, 2.32, -5.132, '#ffda96', 15.8, 6.15)
  lamp(13.955, 1.94, -6.15, '#ffb452', 3.8, 2.1)
  lamp(15.86, 2.19, -3.27, '#ffcd85', 5.8, 4.1)
  lamp(20.13, 2.52, -12.24, '#ffe4b9', 12.5, 5.4)
  lamp(24.31, 2.5, -12.23, '#ffefce', 10.1, 4.65)
  lamp(18.07, 1.38, -14.83, '#ffbb60', 2.6, 1.8)
  lamp(22.52, 2.54, -7.37, '#ffefc3', 7.4, 4.85)
  lamp(22.38, 2.5, -2.97, '#ffdcac', 15, 6.2)
  lamp(23.05, 1.24, 0.25, '#ffca73', 2.3, 1.65)
  lamp(19.2, 5.33, -13, '#ffeece', 11, 4.15)
  lamp(23.82, 5.34, -13, '#ffd7a1', 11.6, 4.04)
  lamp(24.21, 4.203, -15.075, '#ff962e', 1.26, 1.18)
  lamp(25.111, 4.381, -10.943, '#ffc45a', 1.13, 0.96)
  for (const x of [20.45, 24.13]) lamp(x, 5.316, -9.54, '#ffebc5', 6.4, 3.47)
  lamp(24.61, 4.77, -6.48, '#ffe4b4', 2.4, 2.92)
  lamp(22.52, 5.312, -5.02, '#ffdda6', 11.2, 4.47)
  for (const z of [-6.48, -3.56]) lamp(25.56, 4.2, z, '#ffa444', 1.37, 1.32)
  lamp(20.78, 5.322, -3.07, '#ffb559', 2.37, 2.15)
  lamp(18.22, 5.28, -7.89, '#ffecce', 10, 5.5)
  lamp(13.34, 2.44, -12.07, '#fff1d2', 16.3, 7.2, 'living room')
  lamp(5.27, 2.195, -3.92, '#ffda94', 12.6, 5.5, 'kitchen')
  lamp(-0.86, 2.32, 2.53, '#c9eeff', 4.8, 5.3)
  lamp(-0.54, 2.57, -3.91, '#ffdeb7', 5.3, 3.6)
  lamp(2.612, 1.973, -4.488, '#ffb355', 3.12, 3.15)
  lamp(1.46, 2.5, -1.625, '#e1edff', 8.95, 5.8)
  lamp(-1.93, 1.399, 1.062, '#ffe7ba', 1.55, 2.969)
  return (time: number, viewer?: T.Vector3Like, reduced = false) => {
    const ambient = reduced ? 0 : time
    breeze(ambient)
    clouds(ambient)
    curtains(ambient)
    beth(walk?.pose ?? kitchenPose(ambient))
    summer(time, viewer, reduced)
  }
}
