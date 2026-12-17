import * as T from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { kit, mount, pipe, type Kit } from './lab-kit'
import { bezel, disc, screw } from './lab-instruments'
import { texture } from './workshop'

const ink = '#111e29', rubber = '#20333e', slate = '#425469', enamel = '#54858a'
const nickel = '#a4bbaf', ivory = '#e6d9ac', brass = '#bd8447', half = Math.PI / 2

// Keep the original atlas quadrant on a bowed screen. The luminous sweep
// shares its height with the ring around the specimen, even when paused.
function phosphor(parent: T.Group, x: number, y: number) {
  const map = new T.TextureLoader().load('/artwork/lab-biotech.webp')
  map.colorSpace = T.SRGBColorSpace
  map.anisotropy = 8
  map.offset.set(0.006, 0.006)
  map.repeat.set(0.488, 0.488)
  const glass = new T.PlaneGeometry(0.925, 0.936, 36, 36)
  const p = glass.attributes.position
  for (let i = 0; i < p.count; i++) {
    const u = p.getX(i) / 0.463, v = p.getY(i) / 0.468
    p.setXYZ(i, p.getX(i) * (1 - 0.034 * v ** 2), p.getY(i) * (1 - 0.034 * u ** 2),
      0.039 * (1 - u * u) * (1 - v * v))
  }
  const sweep = { value: -1 }
  const display = new T.MeshBasicMaterial({ map })
  display.onBeforeCompile = shader => {
    shader.uniforms.sweep = sweep
    shader.fragmentShader = 'uniform float sweep;\n' + shader.fragmentShader.replace('#include <opaque_fragment>', `
      vec2 st = (vMapUv - 0.006) / 0.488;
      vec2 edge = abs(st * 2. - 1.);
      float stripe = abs(st.y - sweep);
      float halo = (1.-smoothstep(.0,.075,stripe))*.115 + (1.-smoothstep(.002,.005,stripe))*.62;
      float diagonal = st.x + (1.-st.y)*.65;
      float glint = (1.-smoothstep(.018,.021,abs(diagonal-.162))) +
        (1.-smoothstep(.005,.007,abs(diagonal-.201)));
      outgoingLight *= 1. - .44*smoothstep(.72,1.,max(edge.x,edge.y));
      outgoingLight += vec3(.33,1.,.79)*halo + vec3(.085,.17,.19)*glint;
      outgoingLight += vec3(.006,.026,.032)*st.y;
      #include <opaque_fragment>
    `)
  }
  const screen = new T.Mesh(glass, display)
  screen.name = 'Convex scan glass'
  screen.position.set(x, y, 0.22)
  parent.add(screen)
  return (on: boolean, level: number) => {
    display.color.set(on ? '#ffffff' : '#86a8b7')
    sweep.value = on ? level : -1
  }
}

// The doodle is the same little one-eyed creature that's in the sample.
function sticker(desk: T.Group) {
  const map = texture(192, 192, c => {
    c.fillStyle = '#edd195'
    c.fillRect(0, 0, 192, 192)
    c.strokeStyle = '#443027'
    c.fillStyle = '#443027'
    c.lineCap = 'round'
    c.lineWidth = 6
    c.stroke(new Path2D('M50 72C40 16 153 15 142 74C139 130 45 119 50 72Z M66 60Q77 46 86 63 M90 87Q105 98 117 85'))
    c.beginPath()
    c.ellipse(113, 65, 14, 17, -0.22, 0, Math.PI * 2)
    c.fill()
    for (let i = 0; i < 5; i++) {
      const x = 68 + i * 14, y = 156 + 13 * Math.sin(i * 5)
      c.beginPath()
      c.moveTo(x, 109)
      c.bezierCurveTo(x + 11, 124, x - 12, 132, x + (i - 2) * 7, y)
      c.stroke()
    }
    c.stroke(new Path2D('M37 53L24 45M32 73L17 74M156 68L173 64M157 85L172 88M84 33L77 17M112 33L121 16'))
  })
  const paper = new T.Mesh(new T.PlaneGeometry(0.126, 0.132), new T.MeshBasicMaterial({ map }))
  paper.position.set(0.476, 1.433, 0.222)
  paper.rotation.z = -0.15
  desk.add(paper)
}

function controlStrip(desk: T.Group, k: Kit) {
  const x = 0.558, y = 2.23
  const { box, part } = k
  // Recessed VU meter. Its face, scale, warning sector and pointer have
  // different depths so the needle is legible even from the keyboard.
  box(x, y + 0.049, 0.206, 0.257, 0.186, 0.048, ink)
  for (const [r, z, col] of [[0.119, 0.232, brass], [0.11, 0.234, ink], [0.102, 0.236, '+#ffe0a2']] as const)
    part(new T.CircleGeometry(r, 36, 0, Math.PI), col, x, y, z)
  part(new T.RingGeometry(0.068, 0.1, 10, 1, 0, 0.58), '#cc4935', x, y, 0.237)
  for (let i = -10; i <= 10; i++) {
    const a = i * 0.145, h = i % 2 ? 0.009 : 0.019
    box(x + (0.096 - h / 2) * Math.sin(a), y + (0.096 - h / 2) * Math.cos(a), 0.239,
      0.003, h, 0.002, ink, 0, -a)
  }
  box(x, y - 0.009, 0.242, 0.219, 0.014, 0.018, brass)
  disc(k, x, y, 0.25, 0.016, 0.015, rubber)
  const needle = mount(desk, 'Scan meter needle', x, y, 0.244)
  const pin = kit(needle, true)
  pin.part(new T.CylinderGeometry(0.0016, 0.0054, 0.089, 6), ink, 0, 0.044, 0)
  pin.finish()

  box(x, 2.023, 0.205, 0.225, 0.312, 0.036, rubber)
  for (const [i, color] of ['+#ffc355', '+#85ebbb', '+#ec774e'].entries()) {
    const v = 2.114 - i * 0.091
    disc(k, x, v, 0.229, 0.042, 0.02, ink)
    disc(k, x, v, 0.239, 0.035, 0.016, brass)
    if (i !== 1) k.oval(x, v, 0.246, 0.029, 0.029, 0.024, color)
    k.oval(x - 0.01, v + 0.009, 0.267, 0.008, 0.006, 0.004, '+#fffaca')
    box(x - 0.071, v, 0.226, 0.033, 0.012, 0.008, nickel)
  }
  for (const s of [-1, 1]) screw(k, x + 0.089 * s, 2.148, 0.226, 0.009)
  const live = new T.Mesh(new T.SphereGeometry(0.03, 16, 10), new T.MeshBasicMaterial({ color: '#315345' }))
  live.scale.z = 0.8
  live.position.set(x, 2.023, 0.246)
  desk.add(live)

  const v = 1.697
  disc(k, x, v, 0.216, 0.123, 0.027, ink)
  disc(k, x, v, 0.231, 0.115, 0.012, ivory)
  for (let i = -9; i <= 9; i++) {
    const a = i * 0.245
    box(x + 0.105 * Math.sin(a), v + 0.105 * Math.cos(a), 0.239, 0.004,
      i % 3 ? 0.011 : 0.02, 0.004, ink, 0, -a)
  }
  disc(k, x, v, 0.261, 0.085, 0.059, ink)
  for (let i = 0; i < 24; i++) {
    const a = i * Math.PI / 12
    box(x + 0.085 * Math.sin(a), v + 0.085 * Math.cos(a), 0.268, 0.012, 0.011, 0.051, slate, 0, -a)
  }
  disc(k, x, v, 0.293, 0.074, 0.018, brass)
  box(x + 0.013, v + 0.017, 0.306, 0.018, 0.087, 0.013, rubber, 0, -0.62)
  box(x + 0.028, v + 0.04, 0.315, 0.009, 0.041, 0.006, '+#ffe5a7', 0, -0.62)
  part(new T.ConeGeometry(0.021, 0.043, 3), brass, x, 1.836, 0.226, 0, Math.PI)
  return (on: boolean, level: number) => {
    needle.rotation.z = on ? -0.42 - level * 0.54 : 1.02
    live.material.color.set(on ? '#85ebbb' : '#315345')
  }
}

function keyboard(desk: T.Group, k: Kit) {
  const { box } = k
  box(0, 1.208, 0.293, 1.464, 0.084, 0.464, rubber)
  const tray = mount(desk, 'Sloping key deck', 0, 1.243, 0.343)
  tray.rotation.x = 0.192
  const pad = kit(tray)
  pad.part(new RoundedBoxGeometry(1.452, 0.082, 0.39, 2, 0.038), enamel, 0, 0, 0)
  pad.box(-0.15, 0.039, 0.003, 1.03, 0.017, 0.336, ink)
  // Wide space bar, staggered banks of stepped double-shot keys.
  for (let j = 0; j < 3; j++) for (let i = 0; i < 8; i++) {
    const wide = j === 2 && i === 2
    if (j === 2 && i > 2 && i < 6) continue
    const u = -0.579 + 0.12 * i + (wide ? 0.18 : j === 1 ? 0.027 : 0)
    const w = wide ? 0.463 : 0.104, z = (j - 1) * 0.101
    pad.box(u, 0.058, z, w, 0.035, 0.086, slate)
    pad.part(new RoundedBoxGeometry(w - 0.009, 0.039, 0.081, 1, 0.011),
      wide ? ivory : i === 7 && j === 0 ? '#de7951' : j === 1 ? nickel : '#81ac9b', u, 0.081, z)
    if (!wide) {
      pad.box(u, 0.102, z, 0.032, 0.003, 0.006, rubber, i % 2 ? 0 : half)
      if ((i + j) % 3 === 1) pad.box(u, 0.102, z, 0.006, 0.003, 0.026, rubber)
    }
  }
  const x = 0.534
  pad.box(x, 0.042, 0, 0.287, 0.018, 0.309, rubber)
  pad.drum(x, 0.067, 0, 0.123, 0.028, brass)
  pad.drum(x, 0.083, 0, 0.103, 0.021, ink)
  for (let i = 0; i < 6; i++) {
    const a = i * Math.PI / 3
    pad.drum(x + Math.sin(a) * 0.113, 0.081, Math.cos(a) * 0.113, 0.007, 0.006, rubber, 0.007, 6)
  }
  pad.finish()
  const key = mount(tray, 'Scan key', x, 0.095, 0)
  const cap = kit(key, true)
  cap.drum(0, 0, 0, 0.093, 0.079, '#ca792d', 0.085)
  cap.drum(0, 0.041, 0, 0.085, 0.009, '+#ffc04c', 0.081)
  cap.part(new T.TorusGeometry(0.039, 0.005, 6, 24), '#774420', 0, 0.047, 0, 0, 0, half)
  cap.box(0, 0.047, 0, 0.109, 0.004, 0.008, '#774420')
  cap.finish()
  // The lip is chipped through to the warm primer at the corners.
  const chip = new T.Shape()
  chip.moveTo(0, 0)
  for (const [u, v] of [[0.024, -0.004], [0.033, -0.016], [0.04, -0.007], [0.08, -0.009],
    [0.087, -0.004], [0.127, 0], [0.055, 0.003]]) chip.lineTo(u, v)
  for (const [u, scale] of [[-0.607, 1], [-0.46, 0.24], [0.13, 0.73], [0.233, 0.16]])
    k.part(new T.ShapeGeometry(chip).scale(scale, scale, 1), '#bb8757', u, 1.229, 0.546, 0, 0, -0.15)
  return key
}

export function scanner(parent: T.Group, base: Kit) {
  const desk = mount(parent, 'Scanner case', 0, 0.057, -0.024)
  const k = kit(desk)
  const { box, part } = k
  const x = -0.147, y = 1.916
  // The deep rear bell, rubber gasket and faceplate are separate castings.
  part(new RoundedBoxGeometry(1.377, 1.239, 0.427, 4, 0.137), slate, 0, 1.905, -0.215)
  part(new RoundedBoxGeometry(1.424, 1.241, 0.131, 3, 0.064), ink, 0, 1.892, -0.049)
  part(new RoundedBoxGeometry(1.493, 1.263, 0.283, 4, 0.132), '#385467', 0, 1.9, 0.054)
  part(new RoundedBoxGeometry(1.143, 1.159, 0.124, 3, 0.062), ink, x, y, 0.154)
  bezel(k, x, y, 0.205, 1.079, 1.093, 0.147, 0.047, 0.051, '#85ac99')
  bezel(k, x, y, 0.208, 0.992, 1.006, 0.118, 0.049, 0.028, rubber)
  // The upper bevel catches a broken line of warm enamel.
  for (const [u, v, w, a] of [[-0.435, 2.45, 0.179, 0.012], [-0.31, 2.451, 0.028, -0.03],
    [0.202, 2.451, 0.077, 0], [0.259, 2.446, 0.023, -0.191], [-0.479, 1.39, 0.096, 0.01]]) {
    box(u, v, 0.265, w, 0.006, 0.003, ivory, 0, a)
  }
  const display = phosphor(desk, x, y)
  for (const s of [-1, 1]) {
    screw(k, -0.676, y + s * 0.532, 0.207)
    screw(k, 0.369, y + s * 0.532, 0.207)
    screw(k, 0.649, y + s * 0.477, 0.198)
    box(0.57 * s, 1.206, -0.123, 0.16, 0.195, 0.427, rubber)
    for (let j = 0; j < 8; j++)
      box(s * 0.689, 1.597 + j * 0.063, -0.239, 0.012, 0.029, 0.173, ink)
  }
  // Old tape straddles the join and the handle has mismatched feet.
  pipe(k, [[-0.448, 2.492, -0.172], [-0.423, 2.584, -0.17], [-0.354, 2.607, -0.17],
    [0.18, 2.602, -0.17], [0.244, 2.584, -0.17], [0.269, 2.493, -0.172]], 0.037, rubber)
  for (const u of [-0.442, 0.267])
    box(u, 2.535, -0.17, 0.136, 0.047, 0.134, u < 0 ? nickel : brass)
  for (const v of [1.71, 2.221]) {
    box(-0.747, v, 0.037, 0.011, 0.062, 0.135, '#cfab73', 0, 0, 0.22)
    box(-0.721, v + 0.015, -0.066, 0.065, 0.063, 0.083, '#cfab73', -0.354, 0, 0.22)
  }
  sticker(desk)
  const dial = controlStrip(desk, k)
  k.finish()
  const key = keyboard(parent, base)
  return (on: boolean, level: number) => {
    key.position.y = on ? 0.066 : 0.095
    dial(on, level)
    display(on, level)
  }
}
