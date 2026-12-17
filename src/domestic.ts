import { drawPrint } from './gallery'
import * as T from 'three'
import { texture, type Workshop } from './workshop'

export function breakfast({ box, cylinder, part, oval, wire, decal }: Workshop) {
  // A towel folds over the lip and hangs in front of the cabinet.
  const cream = '#fff4cb',
    red = '#ef6040'
  for (let i = 0; i < 9; i++) {
    const z = -7.085 + 0.041 * i
    const tint = i === 1 || i === 7 ? cream : red
    const offset = 0.012 * Math.sin(1.7 * i)
    box(4.083, 0.994, z, 0.154, 0.022, 0.042, tint, 0, 0, false)
    box(4.157 + offset, 0.805, z, 0.026, 0.389 + 0.016 * Math.cos(i), 0.042, tint, 0.072, 0, false)
    for (const y of [0.654, 0.678]) box(4.182 + offset, y, z, 0.004, 0.011, 0.042, cream, 0.072, 0, false)
  }
  box(3.834, 0.918, -7.11, 0.38, 0.015, 0.458, '#7ad9e3')
  for (let i = 0; i < 29; i++) {
    const a = 2.4 * i,
      r = 0.033 * Math.sqrt(i)
    oval(
      3.834 + r * Math.sin(a),
      0.925 + 0.037 * Math.cos(i),
      -7.11 + r * Math.cos(a),
      0.052,
      0.049,
      0.054,
      i % 3 ? '#fffdf3' : '#d7f4fb',
    )
  }
  cylinder(3.431, 1.27, -6.575, 0.062, 0.17, '#e87136', 0.092)
  cylinder(3.431, 1.358, -6.575, 0.08, 0.008, '#614134')
  wire(
    [
      [3.431, 1.323, -6.505],
      [3.431, 1.32, -6.452],
      [3.431, 1.256, -6.452],
      [3.431, 1.241, -6.513],
    ],
    0.014,
    '#e87136',
  )
  wire(
    [
      [3.431, 1.358, -6.575],
      [3.449, 1.48, -6.575],
      [3.408, 1.59, -6.571],
    ],
    0.009,
    '#426d39',
  )
  for (const s of [-1, 1]) {
    const m = new T.Matrix4().makeRotationX(-s * 0.65).scale(new T.Vector3(0.028, 0.052, 0.095))
    part(
      new T.SphereGeometry(1, 12, 8),
      s > 0 ? '#99cb47' : '#66a14a',
      m.setPosition(3.422, 1.562, -6.575 + 0.068 * s),
    )
  }
  // An open carton, with the cereal rings modeled so they survive side views.
  box(3.875, 1.038, -5.052, 0.231, 0.128, 0.306, red)
  box(3.875, 1.04, -5.208, 0.214, 0.108, 0.012, '#663b3a')
  box(3.875, 1.106, -5.08, 0.226, 0.007, 0.102, '#ffd957')
  box(3.994, 1.039, -5.08, 0.009, 0.127, 0.102, '#ffd957')
  decal(
    3.875,
    1.112,
    -5.052,
    0.216,
    0.289,
    0,
    texture(184, 246, (c) => {
      c.fillStyle = '#e14338'
      c.fillRect(0, 0, 184, 246)
      c.font = '900 43px sans-serif'
      c.fillStyle = '#fff5cb'
      c.fillText('ORBIT', 22, 43)
      c.translate(0, 52)
      drawPrint(c, 'cereal', 184, 194)
    }),
    true,
  )
  box(3.876, 1.112, -5.244, 0.216, 0.009, 0.076, cream, 0, 0.26, false)
  for (const [i, tint] of ['#e25647', '#eac745', '#70af56', '#fea333', '#b060a0', '#f6d241'].entries()) {
    part(
      new T.TorusGeometry(0.021, 0.009, 7, 16),
      tint,
      new T.Matrix4()
        .makeRotationX(Math.PI / 2)
        .setPosition(3.934 + 0.093 * Math.sin(4 * i), 0.984, -5.242 - 0.072 * i),
    )
  }
}

export function movieNight({ box, cylinder, oval, part, decal }: Workshop) {
  const x = 13.784,
    z = -12.277
  cylinder(x, 0.548, z, 0.091, 0.19, '#ec533c', 0.145)
  cylinder(x, 0.648, z, 0.151, 0.02, '#fff2c4')
  for (let i = 0; i < 14; i++) {
    const a = (i * Math.PI) / 7
    const m = new T.Matrix4().makeRotationY(a).multiply(new T.Matrix4().makeRotationX(0.265))
    part(
      new T.BoxGeometry(0.028, 0.19, 0.008),
      '#fff2c4',
      m.setPosition(x + 0.119 * Math.sin(a), 0.548, z + 0.119 * Math.cos(a)),
    )
  }
  for (let i = 0; i < 37; i++) {
    const r = 0.021 * Math.sqrt(i)
    oval(
      x + r * Math.sin(i * 2.39),
      0.72 - 0.54 * r + 0.01 * Math.sin(i),
      z + r * Math.cos(i * 2.39),
      0.03,
      0.026,
      0.034,
      i % 4 ? '#fff1c1' : '#f5c46a',
    )
  }
  for (const [px, pz] of [[13.715, -12.061], [13.81, -12.013], [13.852, -12.083]]) {
    oval(px, 0.469, pz, 0.022, 0.018, 0.019, '#ffdc89')
    oval(px + 0.014, 0.48, pz - 0.01, 0.016, 0.016, 0.018, '#fff3c6')
    oval(px - 0.011, 0.483, pz + 0.008, 0.015, 0.013, 0.016, '#fff7da')
  }
  // Two tickets for the channel on the television.
  decal(
    13.917,
    0.453,
    -11.88,
    0.203,
    0.134,
    0,
    texture(256, 168, (c) => {
      c.translate(10, 38)
      c.rotate(-0.16)
      for (let i = 0; i < 2; i++) {
        c.fillStyle = i ? '#ffcd64' : '#ed8052'
        c.fillRect(0, 0, 199, 74)
        c.fillStyle = '#653243'
        c.font = 'bold 34px monospace'
        c.fillText('CH 42', 13, 48)
        for (let j = 0; j < 12; j++) c.fillRect(132 + j * 5, 9, 1 + (j % 3), 56)
        c.translate(21, 41)
        c.rotate(0.24)
      }
    }),
    true,
  )
}

// Only the free hems move. Leave the patio opening and the sliding leaf clear.
export function drapes(scene: T.Scene) {
  const cloth = new T.MeshStandardMaterial({ side: T.DoubleSide, roughness: 1, vertexColors: true })
  const rod = new T.Mesh(
    new T.CylinderGeometry(0.026, 0.026, 4.81, 12),
    new T.MeshStandardMaterial({ color: '#79473e' }),
  )
  rod.rotation.z = Math.PI / 2
  rod.position.set(13.36, 2.638, -15.175)
  scene.add(rod)
  const time = { value: 0 }
  cloth.onBeforeCompile = (shader) => {
    shader.uniforms.seconds = time
    shader.vertexShader =
      'uniform float seconds;\n' +
      shader.vertexShader.replace(
        '#include <begin_vertex>',
        `
      #include <begin_vertex>
      transformed.z+=.076*pow(1.-uv.y,2.)*sin(seconds*1.72+uv.x*3.+modelMatrix[3].x);
    `,
      )
  }
  for (const s of [-1, 1]) {
    const g = new T.PlaneGeometry(0.564, 2.475, 48, 14)
    const p = g.getAttribute('position'),
      uv = g.getAttribute('uv'),
      colors = []
    for (let i = 0; i < p.count; i++) {
      const u = uv.getX(i),
        v = uv.getY(i),
        f = Math.cos(10 * Math.PI * u)
      const band = v < 0.051 || v > 0.945
      const color = new T.Color(band ? '#edb75c' : '#529992').multiplyScalar(0.92 + 0.14 * f)
      colors.push(color.r, color.g, color.b)
      p.setXYZ(i, p.getX(i) * (1.12 - 0.33 * v), p.getY(i) + 0.016 * f, 0.064 * f + 0.089 * (1 - v))
    }
    g.setAttribute('color', new T.Float32BufferAttribute(colors, 3))
    g.computeVertexNormals()
    const mesh = new T.Mesh(g, cloth)
    mesh.position.set(13.36 + s * 2.08, 1.379, -15.17)
    scene.add(mesh)
  }
  return (seconds: number) => {
    time.value = seconds
  }
}
