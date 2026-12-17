import { spaceCruiser, landingMarks, disturbedGrass } from './cruiser'
import { surroundingLots } from './surroundings'
import { frontRow, gardens } from './front-row'
import { neighborhood, curbside } from './neighborhood'
import { exterior } from './exterior'
import { drawPrint } from './gallery'
import { streetLimits, streetscape } from './block'
import * as T from 'three'
import { type Workshop, texture } from './workshop'

function forecourt({ box, decal }: Workshop) {
  // Keep the walk and the drive above the painted lawn, with contact shade
  // under the planters and in the two recessed corners of the house.
  const grass = texture(1920, 900, c => {
    c.scale(60, 60)
    c.translate(5, 5.4)
    for (let i = 0; i < 4; i++) for (let j = 0; j < 2; j++) {
      c.save()
      c.translate(-5 + (i + i % 2) * 8, -5.4 + j * 16)
      c.scale(i % 2 ? -1 : 1, j ? -1 : 1)
      drawPrint(c, 'meadow', 8, 8)
      c.restore()
    }
    c.fillStyle = '#89c361ab'
    c.fillRect(-5, -5.4, 32, 15)
    landingMarks(c)
    for (const [x, z, w, d] of [
      [3.89, 1.448, 0.79, 0.8], [5.61, -1.32, 1.96, 0.75], [10.59, -0.83, 2.98, 1.08],
      [22.52, 1.92, 5.27, 1.398], [3.38, 0.8, 0.5, 4.65], [19, -0.48, 0.74, 3.08],
    ]) {
      c.save()
      c.translate(x, z)
      c.scale(w, d)
      const g = c.createRadialGradient(0, 0, 0, 0, 0, 1)
      g.addColorStop(0, '#243626c7')
      g.addColorStop(0.58, '#2e4e3269')
      g.addColorStop(1, '#2e4e3200')
      c.fillStyle = g
      c.fillRect(-1, -1, 2, 2)
      c.restore()
    }
  })
  decal(11, -0.012, 2.1, 32, 15, 0, grass, true)
  box(15.45, 0.008, 4.154, 1.6, 0.02, 11.235, '#edd5b3')
  for (const s of [-1, 1]) {
    const x = 15.45 + 0.876 * s
    box(x, 0.009, 4.154, 0.172, 0.03, 11.235, '#732d34')
    for (let i = 0; i < 28; i++)
      box(x, 0.019, -1.265 + 0.4 * i, 0.164, 0.032, 0.385, ['#ab3a47', '#b94f4d', '#a53844'][i % 3], 0, 0, false)
  }
  for (let i = 0; i < 6; i++)
    box(15.45, 0.019, 0.982 + i * 1.6, 1.58, 0.003, 0.013, '#bc9677', 0, 0, false)
}

function home(shop: Workshop) {
  const { box, decal, oval, cylinder, wire } = shop
  const red = '#aa3b48'
  exterior(shop)
  forecourt(shop)
  box(22.52, 0.36, 1.825, 7.12, 0.721, 1.468, red)
  box(22.52, 0.733, 1.825, 7.21, 0.089, 1.54, '#bb5b59')
  // Satellite dish, angled stand and receiver.
  box(5.43, 4.592, -3.49, 0.117, 0.984, 0.113, '#544448')
  oval(5.43, 4.976, -3.389, 0.514, 0.46, 0.128, '#acbcc0')
  wire(
    [
      [5.43, 4.889, -3.277],
      [5.6, 5.068, -3.059],
      [5.781, 5.373, -2.899],
    ],
    0.037,
    '#6a6261',
  )
  cylinder(5.798, 5.379, -2.886, 0.086, 0.165, '#544448')
  // Tufts along the borders keep the path and the vehicle opening clear.
  for (let i = 0; i < 42; i++) {
    const x = 3.09 + ((i * 3.761) % 17.6),
      z = 2.92 + ((i * 2.091) % 6.024)
    if (x < 3.6 || Math.abs(x - 15.45) < 1.17) continue
    if (disturbedGrass(x, z)) continue
    for (const s of [-1, 0, 1])
      box(x + 0.044 * s, 0.028, z, 0.026, 0.13, 0.027, '#578739', -s * 0.61, 0, false)
  }
  // The brass tap feeds the coil hanging on the wall bracket.
  box(16.924, 0.976, -1.548, 0.254, 0.29, 0.074, '#58423c')
  box(16.924, 0.985, -1.366, 0.305, 0.041, 0.402, '#7b6661')
  box(16.924, 1.039, -1.165, 0.287, 0.135, 0.036, '#806760')
  cylinder(17.562, 1.094, -1.583, 0.106, 0.072, '#856140', 0.106, 'z')
  cylinder(17.562, 1.094, -1.439, 0.048, 0.252, '#d09c4f', 0.048, 'z')
  cylinder(17.562, 1.104, -1.313, 0.052, 0.245, '#ae7345')
  cylinder(17.562, 1.211, -1.313, 0.025, 0.225, '#a53b39', 0.025, 'x')
  wire([[17.562, 1.001, -1.313], [17.552, 0.494, -1.339], [17.186, 0.294, -1.356]], 0.028, '#31816a')

  for (let i = 0; i < 4; i++)
    wire(
      Array.from({ length: 25 }, (_, j) => [
        16.924 + 0.381 * Math.cos((j * Math.PI) / 12),
        0.594 + 0.444 * Math.sin((j * Math.PI) / 12),
        -1.42 + 0.043 * i,
      ]),
      0.029,
      '#34815d',
    )
  cylinder(3.887, 0.317, 1.448, 0.263, 0.631, '#a85a37', 0.404)
  cylinder(3.887, 0.597, 1.448, 0.434, 0.119, '#cc7750')
  cylinder(3.887, 0.656, 1.448, 0.376, 0.024, '#5e3833')
  // Taper each leaf to a point as it bends out over the terracotta rim.
  for (let j = 0; j < 22; j++) {
    const a = j * 2.39996, r = 0.233 + 0.421 * (j / 22)
    const leaf = new T.SphereGeometry(1, 7, 9)
    const pos = leaf.getAttribute('position')
    for (let k = 0; k < pos.count; k++) {
      const t = (pos.getY(k) + 1) / 2
      const h = t * (1.39 + 0.19 * Math.sin(j) - r * 2.064 * t)
      pos.setXYZ(k, pos.getX(k) * 0.097, h - pos.getZ(k) * 0.036, r * t + 0.048)
    }
    leaf.computeVertexNormals()
    shop.part(leaf, ['#6b9b42', '#43743b', '#93b442', '#387344'][j % 4],
      new T.Matrix4().makeRotationY(a).setPosition(3.887, 0.635, 1.448))
  }
  decal(
    0,
    0.002,
    6.883,
    5.08,
    5.806,
    0,
    texture(1024, 1136, (c) => {
      c.fillStyle = '#e3c697'
      c.fillRect(0, 0, 1024, 1136)
      const edge = c.createLinearGradient(0, 0, 1024, 0)
      edge.addColorStop(0, '#a4624261')
      edge.addColorStop(0.045, '#b7734300')
      edge.addColorStop(0.953, '#b7734300')
      edge.addColorStop(1, '#975a395e')
      c.fillStyle = edge
      c.fillRect(0, 0, 1024, 1136)
      for (let j = 0; j < 48; j++) {
        const u = (j * 337) % 1024,
          v = (j * 523) % 1136
        c.fillStyle = j % 3 ? '#af734629' : '#fffad94a'
        c.beginPath()
        c.ellipse(u, v, 2 + (j % 8), 2 + (j % 4), Math.sin(j), 0, Math.PI * 2)
        c.fill()
      }
      c.strokeStyle = '#ac885e'
      c.lineWidth = 3
      for (let i = 0; i < 4; i++) c.strokeRect(-2, i * 355, 1030, 355)
      c.beginPath()
      c.moveTo(512, 0)
      c.lineTo(512, 1136)
      c.stroke()
      for (const path of [
        [
          [0, 183],
          [89, 218],
          [125, 307],
          [201, 289],
          [231, 374],
          [227, 447],
          [315, 514],
          [344, 512],
          [370, 556],
        ],
        [
          [1024, 877],
          [977, 913],
          [940, 898],
          [892, 989],
          [843, 1024],
          [863, 1136],
        ],
      ]) {
        c.beginPath()
        for (const [x, y] of path) c.lineTo(x, y)
        c.stroke()
      }
      c.fillStyle = '#b6875845'
      c.beginPath()
      c.ellipse(734, 208, 54, 30, -0.65, 0, 2 * Math.PI)
      c.fill()
    }),
    true,
  )
}

export function street(scene: T.Scene, shop: Workshop, random: () => number) {
  home(shop)
  spaceCruiser(scene, shop)
  streetscape(shop)
  // The painted road continuation is gone: the open world builds the real road.
  neighborhood(shop)
  curbside(shop)
  const { box } = shop
  const leaves: { matrix: T.Matrix4; color: T.Color }[] = []
  function puff(x: number, y: number, z: number, r: number, h: number, d: number, color: string) {
    leaves.push({
      matrix: new T.Matrix4().makeScale(r, h, d).setPosition(x, y, z),
      color: new T.Color(color),
    })
  }
  const cream = '#fff1cc',
    bark = '#784652',
    green = ['#3b9379', '#77b958', '#c4df5e']
  box(0, -0.17, 0, 210, 0.3, 210, '#85c661')
  for (const x of [-5.13, 27.3]) {
    for (let i = 0; i < 25; i++) {
      const z = 4 + i * 0.223
      puff(x, 0.661, z, 0.49, 0.517 + random() * 0.417, 0.4, '#567834')
    }
    box(x, 0.33, 6.764, 0.332, 0.668, 5.75, '#a8654e')
    box(x, 0.69, 6.764, 0.393, 0.077, 5.75, '#ecbf89')
  }
  for (const x of [9.37, 10.52, 11.75, 19.73, 20.84, 21.94, 23.06, 24.18, 25.31]) {
    const z = x > 14 ? 1.81 : -0.89
    const y = (x > 14 ? 0.907 : 0.475) + 0.067 * Math.cos(x * 3)
    puff(x, y, z, 0.883, 0.545, x > 14 ? 0.64 : 0.691, '#568548')
    for (let i = 0; i < 5; i++) {
      const a = 2.4 * i + x
      puff(x + 0.513 * Math.cos(a), y + 0.247 + 0.166 * Math.sin(a * 2.27),
        z + 0.375 * Math.sin(a), 0.431, 0.362, 0.373, i % 2 ? '#749c49' : '#89ad4d')
    }
  }
  function tree(x: number, z: number, h: number) {
    const lean = 0.28 * Math.sin(x + z)
    shop.cylinder(x, h * 0.29, z, 0.275, h * 0.58, bark, 0.16)
    for (const s of [-1, 1]) {
      shop.wire(
        [
          [x, h * 0.32, z],
          [x + s * 0.52 + lean, h * 0.52, z + 0.135],
          [x + s * 1.05, h * 0.74, z + s * 0.41],
        ],
        0.119,
        bark,
      )
    }
    for (let i = 0; i < 9; i++) {
      const a = i * 2.39 + x,
        r = h * (0.18 + random() * 0.101)
      const u = x + Math.sin(a) * r + lean,
        v = z + Math.cos(a) * r,
        y = h * (0.68 + i * 0.046)
      puff(u, y, v, r * 1.28, r * 0.91, r * 1.09, green[Math.floor(i / 3)])
      if (i % 2 === 0)
        puff(u + 0.69 * r, y + 0.13 * r, v + 0.55 * r, r * 0.59, r * 0.62, r * 0.71, green[Math.floor(i / 3)])
    }
  }
  frontRow(shop, puff)
  gardens(shop, puff)
  // Vary the setbacks and leave open space in front of each picture window.
  for (const [x, z, height] of [
    [-21, 23, 5.1],
    [-8.3, 21.5, 6.21],
    [9.05, 21.72, 4.76],
    [19.1, 22.64, 6.33],
    [33, 20, 4.49],
  ])
    tree(x, z, height)
  for (const [x, z, h] of [
    [-10.6, 26, 6.4],
    [-6.97, 27, 8],
    [7.25, 32, 8.6],
    [18.66, 28, 8.23],
    [21.4, 26, 6.84],
    [22.75, 26, 5.5],
  ]) {
    puff(x, h * 0.48, z, 1.14, h * 0.57, 1.12, '#488e67')
    puff(x - 0.17, h * 0.72, z - 0.13, 0.94, h * 0.38, 0.86, '#9cc95b')
  }
  // Stagger the skyline in depth so gaps between houses have parallax.
  for (let i = 0; i < 30; i++) {
    const u = -46 + i * 3.4
    puff(u, 1, 44 + 2 * Math.cos(i), 6.8, 6.5 + 3.1 * Math.cos(i * 1.527), 5.24, '#7eb99f')
    puff(
      u + 0.83,
      1.54,
      36 + 3 * Math.sin(i),
      4.3,
      4.77 + 2.42 * Math.sin(i * 2.813),
      3.7,
      i % 2 ? '#579572' : '#87ba65',
    )
  }
  surroundingLots(shop, puff, tree)
  for (const s of [-1, 1]) {
    for (let i = 0; i < 8; i++) tree(s * (6 + i * 3), streetLimits.rear - 24 + random() * 4, 4 + random() * 4)
    box(s > 0 ? 27.57 : -6.37, 0.59, 9.18, 0.13, 1.18, 0.13, cream)
    box(s > 0 ? 27.57 : -6.37, 1.14, 9.18, 0.42, 0.33, 0.68, '#ca4a41')
    box(s > 0 ? 27.57 : -6.37, 1.13, 8.82, 0.35, 0.23, 0.05, bark)
  }
  const foliage = new T.SphereGeometry(1, 15, 10)
  const positions = foliage.getAttribute('position')
  const shades = []
  for (let i = 0; i < positions.count; i++) {
    const t = (positions.getY(i) + 1) / 2
    const a = positions.getX(i),
      b = positions.getZ(i)
    const bulge =
      1 + 0.075 * Math.sin(5 * a + 2 * b) * Math.cos(6 * b - t * 5) + 0.024 * Math.cos(10 * a - 4 * b)
    positions.setXYZ(i, a * bulge, (2 * t - 1) * bulge, b * bulge)
    const light = T.MathUtils.smoothstep(t - 0.15 * a + 0.09 * b, 0.31, 0.99)
    shades.push(0.27 + light, 0.46 + 0.74 * light, 0.74 + 0.13 * light)
  }
  foliage.deleteAttribute('normal')
  foliage.setAttribute('color', new T.Float32BufferAttribute(shades, 3))
  // Distant hedges and trees shouldn't force every leaf in the block
  // through the vertex shader whenever a single tree is visible.
  const clusters = new Map<string, typeof leaves>()
  // Paint leaf clusters once. The top-to-bottom color ramp is baked into the
  // shared crown, so the foliage doesn't evaluate the interior lights per pixel.
  const dapples = texture(512, 256, (c) => {
    c.fillStyle = '#dedfea'
    c.fillRect(0, 0, 512, 256)
    for (let i = 0; i < 28; i++) {
      const x = 14 + 484 * ((i * 0.618034) % 1),
        y = 36 + 155 * ((i * 0.3781) % 1)
      c.fillStyle = i % 3 ? '#fffbd1' : '#b0c1ce'
      for (const s of [-1, 1]) {
        c.beginPath()
        c.ellipse(x + s * 4, y, 5.2, 2.88, -s * 0.64, 0, 2 * Math.PI)
        c.fill()
      }
    }
  })
  dapples.anisotropy = 1
  dapples.wrapS = T.RepeatWrapping
  const material = new T.MeshBasicMaterial({ vertexColors: true, map: dapples })
  const wind = { value: 0 }
  material.onBeforeCompile = (shader) => {
    shader.uniforms.wind = wind
    shader.vertexShader =
      'uniform float wind;\n' +
      shader.vertexShader.replace(
        '#include <begin_vertex>',
        `
      #include <begin_vertex>
      vec3 anchor=instanceMatrix[3].xyz;
      vMapUv.x += fract(anchor.x*.78 + anchor.z*.51);
      transformed.x += .027 * (position.y+1.) * sin(wind*1.36 + anchor.x*.83 + anchor.z*.47);
    `,
      )
    shader.fragmentShader = shader.fragmentShader.replace(
      '#include <opaque_fragment>',
      `
      float tint=smoothstep(.57,.72,vMapUv.y);
      outgoingLight *= mix(vec3(.81,.88,.99),vec3(1.37,1.19,.86),tint);
      #include <opaque_fragment>
    `,
    )
  }
  for (const leaf of leaves) {
    const pos = leaf.matrix.elements
    const key = [Math.floor(pos[12] / 12), Math.floor(pos[14] / 12)].join('/')
    let group = clusters.get(key)
    if (!group) clusters.set(key, (group = []))
    group.push(leaf)
  }
  for (const group of clusters.values()) {
    const batch = new T.InstancedMesh(foliage, material, group.length)
    group.forEach(({ matrix, color }, i) => {
      batch.setMatrixAt(i, matrix)
      batch.setColorAt(i, color)
    })
    batch.castShadow = true
    scene.add(batch)
  }
  return (time: number) => {
    wind.value = time
  }
}
