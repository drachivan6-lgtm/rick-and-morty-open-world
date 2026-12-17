import * as T from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { aerate, kit, mount, pipe, taper, vessel, type Kit } from './lab-kit'
import { toolRack } from './lab-tools'
import { fieldBook, type FieldBook } from './lab-notes'
import { preserve, still } from './lab-samples'
import { diagnostics, hose, trolley } from './lab-hardware'
import { recovery } from './lab-recovery'
import { scanner } from './lab-scanner'
import { disc, separator } from './lab-instruments'
import { culturesInGlass, microscope, powerSupply, specimenBank } from './lab-bench'
import type { LabActions } from './lab-actions'
import { analyzer } from './underground-plan'

const dark = '#111a2b', armor = '#3a5061', silver = '#93b0b6', aqua = '+#71fce1'
const gold = '+#ffc257', half = Math.PI / 2

function cabinets(parent: T.Group, yellow: boolean, book: FieldBook) {
  const group = yellow ? mount(parent, 'Reagents', 6.92, 0, 3.55, -half)
    : mount(parent, 'Cold storage', -3, 0, 0.3, half)
  const k = kit(group)
  const { box, part } = k
  const w = yellow ? 2.5 : 2.7
  book.sketch(group, yellow ? 1 : 0, yellow ? -0.906 : -0.038, yellow ? 1.87 : 1.594, 0.929, 0.435, yellow ? 0.09 : -0.084)
  for (const x of yellow ? [0] : [-1.35, 1.35]) {
    const width = w - 0.31
    const light = yellow ? '+#ffea94' : '+#99e3fe'
    box(x, 1.55, 0.091, w - 0.04, 2.37, 0.166, light)
    for (const s of [-1, 1]) {
      box(x + s * (w / 2 - 0.068), 1.51, 0.409, 0.132, 2.516, 0.817, armor)
      part(new RoundedBoxGeometry(w - 0.012, s < 0 ? 0.421 : 0.216, 0.813, 2, 0.038),
        armor, x, s < 0 ? 0.211 : 2.775, 0.404)
    }
    for (let i = 0; i < 4; i++) {
      const y = 0.431 + i * 0.559
      box(x, y, 0.485, width + 0.076, 0.036, 0.632, yellow ? '#a58a55' : '#488099')
      box(x, y - 0.015, 0.801, width, 0.019, 0.015, light)
      samples(k, x, y + 0.019, width, i, yellow, book, group)
      if (i === 0) continue
      const u = x + (i % 2 ? -0.59 : 0.67)
      box(u, y - 0.016, 0.826, 0.264, 0.091, 0.034, dark)
      book.tag(group, (i + (yellow ? 4 : x > 0 ? 2 : 0)) % 8, u, y - 0.014, 0.846, 0.228, Math.sin(i) * 0.034)
    }
    // Glass and the shelf lip are separate from the contents.
    for (const s of [-1, 1]) {
      box(x + s * width / 2, 1.55, 0.833, 0.076, 2.4, 0.066, armor)
      for (const t of [-1, 1]) {
        box(x + s * (width / 2 - 0.073), 1.55 + t * 1.06, 0.835, 0.267, 0.11, 0.074, armor, 0, -s * t * 0.785)
        box(x + s * (width / 2 + 0.018), 1.55 + t * 0.694, 0.864, 0.114, 0.257, 0.071, dark)
        box(x + s * 0.095, 1.55 + t * 0.17, 0.878, 0.039, 0.045, 0.089, dark)
      }
      for (const t of [-1, 1]) {
        const u = x + s * (width / 2 + 0.016)
        k.drum(u, 1.55 + t * 0.694, 0.913, 0.047, 0.265, '#577286', 0.047, 12)
        for (const v of [-1, 1])
          k.drum(u, 1.55 + t * 0.694 + v * 0.091, 0.913, 0.053, 0.027, '#a18f64', 0.053, 12)
        box(x + s * 0.095, 1.55 + t * 0.17, 0.898, 0.081, 0.098, 0.076, '#ae8850')
        // The clipped corners carry two layers of weather stripping.
        for (const [offset, color] of [[0, dark], [0.025, '#628398']] as const)
          box(x + s * (width / 2 - 0.135 - offset), 1.55 + t * (1.001 - offset),
            0.858, 0.254, 0.026, 0.022, color, 0, -s * t * 0.785)
      }
      k.drum(x + s * 0.095, 1.55, 0.942, 0.03, 0.392, silver, 0.03, 12)
      k.drum(x + s * 0.095, 1.55, 0.942, 0.034, 0.222, '#413938', 0.034, 12)
      for (let j = 0; j < 3; j++) {
        const y = 0.14 + j * 0.056
        for (let l = -1; l <= 1; l++) {
          const u = x + s * 0.624 + l * 0.314
          box(u, y, 0.818, 0.272, 0.036, 0.024, dark)
          box(u, y + 0.005, 0.831, 0.235, 0.012, 0.007, yellow ? '+#d99849' : '+#5687a8')
        }
      }
      const shine = new T.Mesh(new T.PlaneGeometry(width / 2, 2.25),
        new T.MeshBasicMaterial({ color: '#f8ffff', transparent: true, depthWrite: false }))
      shine.material.onBeforeCompile = shader => {
        shader.vertexShader = 'varying vec2 pane;\n' + shader.vertexShader.replace('#include <begin_vertex>',
          '#include <begin_vertex>\n pane = uv;')
        shader.fragmentShader = 'varying vec2 pane;\n' + shader.fragmentShader.replace('#include <opaque_fragment>', `
          float u = pane.x - 1.33 * pane.y;
          diffuseColor.a = .018 + .14 * (1.-step(.055, abs(u+.5))) + .25 * (1.-step(.012, abs(u+.39)));
          #include <opaque_fragment>`)
      }
      shine.position.set(x + s * width / 4, 1.55, 0.848)
      group.add(shine)
    }
    box(x, 1.55, 0.836, 0.086, 2.334, 0.08, armor)
    for (const y of [0.388, 2.712]) box(x, y, 0.84, w - 0.241, 0.103, 0.08, armor)
    for (let i = 0; i < 3; i++) box(x - 0.11 + 0.11 * i, 2.808, 0.817, 0.079, 0.021, 0.015, i ? aqua : gold)
  }
  k.finish(true)
}

function flask(k: Kit, x: number, y: number, z: number, r: number, liquid: string) {
  k.drum(x, y + r * 0.83, z, r, r * 1.66, liquid, r * 0.47, 16)
  k.drum(x, y + r * 1.93, z, r * 0.47, r * 0.54, '#8cb3bb', r * 0.28)
  k.drum(x, y + r * 2.49, z, r * 0.3, r * 0.66, silver)
  k.drum(x, y + r * 2.86, z, r * 0.396, r * 0.17, dark)
  const label = new T.CylinderGeometry(0.711 * r, 0.896 * r, 0.58 * r, 8, 1, true, -0.53, 1.06)
  k.part(label, '#fff0cc', x, y + r * 0.71, z)
  k.drum(x, y + 0.001, z, r * 1.118, 0.002, '#2b4351', r * 1.118, 16)
}

// Small clusters where a handle or a passing cart has chipped the enamel.
function cabinetWear(k: Kit) {
  function chip(x: number, y: number, z: number, length: number, roll: number) {
    const shape = new T.Shape()
    shape.moveTo(0, 0)
    shape.lineTo(length * 0.45, 0.003)
    shape.lineTo(length, -0.005)
    shape.lineTo(length * 0.6, -0.009)
    shape.lineTo(length * 0.24, -0.022)
    k.part(new T.ShapeGeometry(shape), '#a3a99f', x, y, z, 0, roll)
    k.box(x + 0.012, y - 0.027, z, 0.014, 0.007, 0.002, '#818b89', 0, roll - 0.42)
  }
  for (const [x, w] of [[-3.78, 0.093], [-1.962, 0.139], [-1.8, 0.036], [0.753, 0.074], [3.58, 0.167]])
    chip(x, 1.094, 0.934, w, -0.026)
  for (const [x, y, a] of [[-3.61, 0.49, -0.35], [-2.57, 0.517, -0.76], [-1.51, 0.234, 0.21],
    [-0.267, 0.79, 0.56], [0.682, 0.284, -0.46], [1.961, 0.717, 0.67], [3.907, 0.824, -0.65]])
    chip(x, y, 0.889, 0.069, a)
  // A peeling ringed planet sticker below the samples bin.
  const x = 2.438, y = 0.286
  k.box(x, y, 0.892, 0.214, 0.128, 0.005, '#eab758', 0, 0.18)
  disc(k, x, y, 0.895, 0.051, 0.004, dark)
  disc(k, x, y, 0.898, 0.042, 0.003, '#f2ce6b')
  k.part(new T.TorusGeometry(1, 0.068, 5, 28).scale(0.087, 0.023, 0.024), dark, x, y, 0.901, 0, 0.36)
  k.box(x + 0.083, y + 0.067, 0.897, 0.023, 0.022, 0.006, '#ede1c5', 0, -0.29)
}

function workbench(parent: T.Group, book: FieldBook) {
  const group = mount(parent, 'Instrument bench', 6.92, 0, -2.35, -half)
  const k = kit(group)
  const { box, drum, part } = k
  box(0, 0.512, 0.409, 8.98, 1.024, 0.824, dark)
  box(0, 1.039, 0.465, 9.02, 0.122, 0.936, '#627b77')
  box(0, 1.01, 0.935, 8.99, 0.046, 0.018, dark)
  box(0, 2.007, 0.076, 8.99, 1.799, 0.154, dark)
  box(0, 2.845, 0.491, 9.03, 0.144, 0.984, armor)
  for (let i = -2; i <= 2; i++) {
    const x = 1.79 * i
    box(x, 2.772, 0.636, 1.611, 0.049, 0.37, dark)
    for (const z of [0.56, 0.711]) box(x, 2.743, z, 1.51, 0.022, 0.101, '+#ffffd3')
    for (const s of [-1, 1]) {
      box(x + s * 0.762, 2.742, 0.636, 0.048, 0.044, 0.315, silver)
      for (const z of [0.56, 0.711]) drum(x + s * 0.762, 2.719, z, 0.012, 0.009, dark, 0.012, 6)
    }
    if (Math.abs(i) < 2) {
      box(x, 0.553, 0.843, 1.751, 0.741, 0.088, armor)
      book.tag(group, [11, 12, 9][i + 1], x - 0.337, 0.769, 0.892, 0.249, 0.046 * (i || -1))
      for (const s of [-1, 1]) {
        box(x + s * 0.121, 0.751, 0.921, 0.062, 0.083, 0.073, dark)
        const u = x + s * 0.817
        box(u, 0.301, 0.893, 0.089, 0.193, 0.04, '#b77947')
        for (const y of [0.241, 0.361, 0.867]) disc(k, u, y, 0.917, 0.017, 0.011, dark, 6)
        drum(u + s * 0.046, 0.301, 0.922, 0.022, 0.159, '#e1ae61', 0.022, 10)
        const guard = new T.Shape()
        guard.moveTo(0, 0)
        guard.lineTo(-s * 0.159, 0)
        guard.lineTo(0, -0.159)
        part(new T.ExtrudeGeometry(guard, { depth: 0.021, bevelEnabled: false }), '#ce9358',
          x + s * 0.859, 0.91, 0.886)
        disc(k, x + s * 0.121, 0.751, 0.918, 0.052, 0.037, '#cd9051', 10)
      }
      part(new T.CylinderGeometry(0.024, 0.024, 0.304, 12), silver, x, 0.753, 0.959, 0, half)
      for (let j = 0; j < 5; j++) box(x + 0.239 + j * 0.052, 0.757, 0.89, 0.023, 0.102, 0.015, dark, 0, -0.33)
      // A single mitred channel keeps the glowing core continuous at the elbows.
      for (const [z, r, color] of [[0.886, 0.109, dark], [0.897, 0.074, '+#6323bc'],
        [0.906, 0.023, '+#ac68fb']] as const) {
        const channel = new T.Shape()
        channel.moveTo(-0.696 - r * 0.84, 0.706 - r * 0.55)
        channel.lineTo(-0.497 - r * 0.54, 0.412 - r)
        for (let j = 1; j < 20; j++) {
          const y = r < 0.03 ? 0.008 * Math.sin(j * 7.7 + i) : 0
          channel.lineTo((j / 20 - 0.5) * 0.94, 0.412 - r + y)
        }
        channel.lineTo(0.497 + r * 0.54, 0.412 - r)
        channel.lineTo(0.696 + r * 0.84, 0.706 - r * 0.55)
        channel.lineTo(0.696 - r * 0.84, 0.706 + r * 0.55)
        channel.lineTo(0.497 - r * 0.54, 0.412 + r)
        channel.lineTo(-0.497 + r * 0.54, 0.412 + r)
        channel.lineTo(-0.696 + r * 0.84, 0.706 + r * 0.55)
        part(new T.ExtrudeGeometry(channel, { depth: 0.014, bevelEnabled: false }), color, x, 0, z)
      }
    } else {
      for (let j = 0; j < 3; j++) {
        const y = 0.287 + j * 0.258
        box(x, y, 0.846, 1.723, 0.225, 0.082, armor)
        for (const s of [-1, 1]) box(x + s * 0.331, y, 0.92, 0.07, 0.071, 0.099, dark)
        box(x, y, 0.974, 0.751, 0.072, 0.055, dark)
        box(x, y, 1.003, 0.391, 0.038, 0.014, '+#7988ff')
        box(x + 0.715, y, 0.89, 0.135, 0.067, 0.023, dark)
        for (const s of [-1, 1]) {
          disc(k, x + s * 0.81, y + 0.069, 0.89, 0.014, 0.01, silver, 8)
          box(x + s * 0.298, y, 0.978, 0.032, 0.078, 0.062, silver)
        }
        box(x + 0.715, y, 0.904, 0.091, 0.028, 0.013, j ? aqua : gold)
      }
    }
  }
  cabinetWear(k)
  toolRack(group)
  book.sketch(group, 2, -0.826, 1.518, 0.192, 0.304, -0.095, false)
  const pin = powerSupply(group, k)
  const monitor = specimenBank(group, k)
  coffeeBreak(k)
  sampleRack(k, group, book)
  microscope(group)
  culturesInGlass(group, k)
  still(k, -4.241, 1.1, 0.483, '#859951')
  preserve(k, -3.917, 1.1, 0.479, 1, false)
  flask(k, -3.641, 1.1, 0.58, 0.106, '#db7d55')
  flask(k, -4.094, 1.1, 0.745, 0.093, '#c1658a')
  book.tag(group, 1, -3.641, 1.179, 0.677, 0.137, -0.07)
  book.tag(group, 6, -4.094, 1.168, 0.831, 0.112, 0.104)
  // A pencil resting across the margin of the field notes.
  const pad = mount(group, 'Bench observations', -1.285, 1.11, 0.623, -0.236)
  pad.rotation.x = -half
  book.sketch(pad, 0, 0, 0, 0, 0.351, 0, false)
  part(new T.CylinderGeometry(0.014, 0.014, 0.307, 6), '#ffad3d', -1.212, 1.141, 0.756, -0.51, half)
  part(new T.CylinderGeometry(0.003, 0.014, 0.047, 8), '#efce93', -1.364, 1.141, 0.671, -0.51, half)
  part(new T.CylinderGeometry(0.016, 0.016, 0.022, 8), silver, -1.091, 1.141, 0.824, -0.51, half)
  k.oval(-1.073, 1.141, 0.833, 0.017, 0.014, 0.014, '#ca545a')
  const spin = separator(group, pin)
  box(-0.389, 1.113, 0.591, 1.27, 0.025, 0.544, '#2f535d')
  for (let j = 0; j <= 30; j++)
    box(-0.981 + j * 0.04, 1.126, 0.827, 0.005, 0.003, j % 5 ? 0.018 : 0.041, silver)
  const culture = mount(group, 'Curious culture', 0.021, 1.17, 0.58)
  const eye = kit(culture, true)
  pipe(eye, [[0, 0, 0], [-0.036, 0.049, 0.006], [0, 0.141, 0.018]], 0.018, '#add770')
  eye.oval(0, 0.151, 0.018, 0.058, 0.055, 0.051, '#d9ef93')
  eye.oval(0, 0.162, 0.059, 0.038, 0.036, 0.026, '#fff3c6')
  eye.oval(-0.01, 0.171, 0.081, 0.014, 0.018, 0.012, dark)
  eye.oval(-0.015, 0.178, 0.093, 0.004, 0.004, 0.002, '+#ffffff')
  for (let j = -1; j <= 1; j++)
    eye.oval(j * 0.027, 0.202 - Math.abs(j) * 0.007, 0.012, 0.006, 0.017, 0.006, '#8eb84e', -j * 0.64)
  eye.finish()
  for (let i = 0; i < 3; i++) {
    const x = -0.735 + 0.378 * i
    drum(x, 1.141, 0.561, 0.158, 0.041, silver)
    drum(x, 1.154, 0.561, 0.161, 0.009, armor)
    drum(x, 1.166, 0.561, 0.14, 0.013, ['#85639e', '#ac6889', '#ce7957'][i])
    part(new T.TorusGeometry(0.151, 0.009, 6, 32), '#b2d8d0', x, 1.17, 0.561, 0, 0, half)
    if (i === 1) for (const s of [-1, 1]) {
      taper(k, [[x, 1.172, 0.56], [x + 0.026 * s, 1.211, 0.56],
        [x + 0.049 * s, 1.247 + s * 0.021, 0.56]], 0.016, 0.009, '#8ca94f')
      k.oval(x + 0.049 * s, 1.247 + s * 0.021, 0.56, 0.023, 0.03, 0.018, '#c2df70')
    }
    for (let j = 0; j < 3 + i; j++) {
      const u = x + 0.091 * Math.cos(j * 7), v = 0.561 + 0.08 * Math.sin(j * 4 + i)
      k.oval(u, 1.182, v, 0.029, 0.018, 0.024, '#cbf78f')
    }
  }
  k.finish(true)
  return (state: LabActions, reduced: boolean, time: number) => {
    spin(state, reduced)
    monitor(reduced ? 0 : time, state.rotorSpeed)
    // The stalk turns toward the noise, then resumes looking around.
    culture.rotation.y = reduced ? 0 : -state.rotorSpeed + 0.38 * Math.sin(time * 1.37)
    culture.rotation.z = reduced ? 0 : 0.17 * Math.sin(time * 1.81) + state.rotorSpeed * 0.34
  }
}

function sampleRack(k: Kit, group: T.Group, book: FieldBook) {
  const x = 3.617
  for (const h of [1.132, 1.37]) {
    k.box(x, h, 0.627, 1.164, 0.054, 0.311, '#bd8847')
    k.box(x, h - 0.021, 0.781, 1.13, 0.021, 0.013, '#633a32')
  }
  for (const s of [-1, 1]) {
    k.box(x + s * 0.538, 1.269, 0.627, 0.064, 0.32, 0.331, '#956045')
    k.drum(x + s * 0.538, 1.434, 0.627, 0.029, 0.025, silver, 0.029, 6)
  }
  for (let i = 0; i < 6; i++) {
    const u = x - 0.401 + 0.16 * i
    k.drum(u, 1.398, 0.627, 0.074, 0.019, dark)
    if (i === 3) continue
    const h = 1.65 + 0.043 * Math.sin(i * 3.7)
    const fluid = ['#d3887b', '#a6c468', '#69a49f', '', '#af74b3', '#d99959'][i]
    k.drum(u, (1.209 + h) / 2, 0.627, 0.057, h - 1.209, '#accede')
    k.oval(u, 1.211, 0.627, 0.058, 0.057, 0.058, fluid)
    k.drum(u, 1.342, 0.627, 0.059, 0.266, fluid)
    k.drum(u, h, 0.627, 0.065, 0.029, silver)
    k.drum(u, h + 0.039, 0.627, 0.048, 0.057, '#ad6841', 0.056, 12)
    k.box(u - 0.023, 1.419, 0.68, 0.009, 0.35, 0.009, '+#e5ffff')
    book.tag(group, i, u, 1.523, 0.687, 0.105, i * 0.042)
  }
}

// A forgotten drink, complete with its own ecosystem.
function coffeeBreak(k: Kit) {
  const x = 2.617, z = 0.694
  k.drum(x - 0.024, 1.103, z - 0.029, 0.154, 0.004, '#324751')
  k.part(new T.TorusGeometry(0.103, 0.008, 6, 32, 5.31), '#705344', x - 0.23, 1.102, z, 0.59, 0, -half)
  k.drum(x, 1.222, z, 0.104, 0.243, '#b43e3a', 0.124)
  k.drum(x, 1.34, z, 0.129, 0.021, '#ffe1a3')
  k.drum(x, 1.352, z, 0.11, 0.005, '#472f32')
  k.part(new T.TorusGeometry(0.069, 0.021, 8, 24), '#b43e3a', x + 0.137, 1.228, z)
  // The cafe mug has a crooked smile and an old chip in its glaze.
  disc(k, x, 1.23, z + 0.115, 0.075, 0.022, '#ffcb52')
  for (const s of [-1, 1]) k.oval(x + 0.024 * s, 1.251, z + 0.127, 0.006, 0.013, 0.004, dark)
  pipe(k, [[x - 0.041, 1.223, z + 0.127], [x, 1.199, z + 0.127], [x + 0.047, 1.23, z + 0.127]], 0.005, dark)
  k.box(x - 0.074, 1.326, z + 0.097, 0.021, 0.027, 0.005, '#ffe1a3', -0.65, 0.36)
  // Two leaves reaching around a teaspoon.
  k.box(x + 0.058, 1.452, z, 0.02, 0.234, 0.01, silver, 0, -0.28)
  k.oval(x + 0.09, 1.564, z, 0.019, 0.034, 0.007, silver, -0.28)
  pipe(k, [[x, 1.347, z], [x - 0.027, 1.398, z], [x - 0.015, 1.479, z]], 0.01, '#84af5b')
  k.oval(x - 0.075, 1.462, z, 0.078, 0.026, 0.035, '#94c959', -0.47)
  k.oval(x + 0.012, 1.504, z, 0.056, 0.022, 0.026, '#bbdb5a', 0.97)
  // Tape and scuffs on the lip beside the dishes.
  k.box(2.31, 1.041, 0.948, 0.164, 0.056, 0.004, '#d0b680', 0, -0.11)
  for (let i = 0; i < 5; i++)
    k.box(-0.94 + i * 0.053, 1.067 + 0.008 * Math.cos(i * 5), 0.936,
      0.019 + 0.009 * (i % 3), 0.005, 0.006, '#a5b1a3', 0, -0.33)
}

function incubator(parent: T.Group, book: FieldBook) {
  const desk = mount(parent, 'Incubator diagnostics', analyzer.x, 0, analyzer.z, half)
  const k = kit(desk)
  const { box, part } = k
  part(new RoundedBoxGeometry(2.49, 1.082, 0.944, 2, 0.081), '#427078', 0, 0.548, 0)
  box(0, 1.12, 0, 2.507, 0.086, 0.963, silver)
  for (const x of [-0.606, 0.606]) {
    box(x, 0.561, 0.471, 1.066, 0.726, 0.046, dark)
    box(x, 0.56, 0.505, 1.018, 0.681, 0.041, '#446d71')
    book.tag(desk, x < 0 ? 11 : 14, x, 0.613, 0.529, 0.266, -0.04)
    for (const s of [-1, 1]) box(x + s * 0.208, 0.761, 0.572, 0.048, 0.068, 0.103, dark)
    part(new T.CylinderGeometry(0.026, 0.026, 0.453, 12), silver, x, 0.761, 0.618, 0, half)
    for (let i = 0; i < 9; i++) box(x - 0.32 + 0.08 * i, 0.419, 0.529, 0.038, 0.193, 0.015, dark, 0, -0.21)
  }
  const monitor = scanner(desk, k)
  book.sketch(desk, 3, 0.955, 0.803, 0.645, 0.371, -0.136)
  diagnostics(desk, k)
  flask(k, -0.948, 1.301, 0.168, 0.134, '#b481cc')
  for (const s of [-1, 1]) {
    pipe(k, [[0.66, 2.128 + 0.067 * s, -0.213], [1.029, 2.165 + 0.087 * s, -0.224],
      [1.306, 1.936 + 0.059 * s, -0.209], [1.83, 1.773 + 0.061 * s, -0.066],
      [2.361, 2.207, 0.417]], 0.022, s > 0 ? '#a95941' : '#407381')
  }
  k.finish(true)

  const stand = mount(parent, 'Amber incubator', -2.34, 0, -6.1, half)
  const base = kit(stand)
  base.drum(0, 0.095, 0, 0.607, 0.19, dark, 0.557, 12)
  base.drum(0, 0.207, 0, 0.54, 0.077, gold, 0.539, 12)
  for (const s of [-1, 1]) {
    base.box(s * 0.391, 0.514, 0, 0.135, 0.649, 0.261, armor)
    base.part(new T.CylinderGeometry(0.17, 0.17, 0.24, 16), silver, s * 0.417, 0.728, 0, 0, half)
    base.part(new T.CylinderGeometry(0.124, 0.124, 0.041, 16), dark, s * 0.545, 0.728, 0, 0, half)
    base.part(new T.CylinderGeometry(0.078, 0.078, 0.045, 8), '#cca264', s * 0.57, 0.728, 0, 0, half)
    base.box(s * 0.593, 0.728, 0, 0.012, 0.019, 0.12, dark, 0, 0, 0.62)
  }
  base.drum(0, 0.255, 0, 0.552, 0.052, armor, 0.517, 12)
  base.drum(0, 0.286, 0, 0.341, 0.022, dark, 0.334, 12)
  for (let i = 0; i < 8; i++) {
    const a = i * Math.PI / 4 + 0.393
    base.drum(0.457 * Math.cos(a), 0.286, 0.457 * Math.sin(a), 0.034, 0.021, silver, 0.033, 6)
  }
  hose(base, [[0, 2.38, 0.336], [0, 2.604, 0.371], [0.181, 2.775, 0.207],
    [0.297, 2.748, -0.243], [0.303, 2.699, -0.66]], 0.072, '#596978')
  base.finish(true)
  const jar = mount(stand, 'Suspension', 0, 1.334, 0)
  jar.rotation.x = 0.302
  const tank = kit(jar)
  tank.drum(0, -0.769, 0, 0.406, 0.34, armor, 0.51)
  for (const y of [-0.603, 0.806]) {
    tank.drum(0, y, 0, 0.509, 0.115, dark)
    tank.drum(0, y, 0, 0.515, 0.034, gold)
    tank.drum(0, y + (y < 0 ? 0.066 : -0.066), 0, 0.44, 0.022, '+#ffe897')
  }
  for (const s of [-1, 1]) {
    const x = s * 0.315
    tank.box(x, 0.091, -0.317, 0.066, 1.53, 0.053, armor, -s * 0.79)
    for (const y of [-0.604, 0.807]) {
      tank.box(x, y, 0.375, 0.095, 0.143, 0.093, armor, s * 0.72)
      tank.box(x, y, 0.402, 0.034, 0.051, 0.079, silver, s * 0.72)
    }
  }
  tank.box(0, -0.752, 0.463, 0.312, 0.132, 0.082, dark)
  for (let i = 0; i < 5; i++)
    tank.box((i - 2) * 0.054, -0.752, 0.51, 0.034, 0.084, 0.024, i < 3 ? gold : armor)
  for (const y of [-0.609, 0.81]) for (const s of [-1, 1]) {
    const a = s * 1.358
    tank.box(0.503 * Math.sin(a), y, 0.503 * Math.cos(a), 0.131, 0.197, 0.066, '#b28146', a)
    tank.part(new T.CylinderGeometry(0.039, 0.039, 0.035, 6), silver,
      0.54 * Math.sin(a), y, 0.54 * Math.cos(a), a, 0, half)
  }
  tank.drum(0, 0.936, 0, 0.472, 0.166, armor, 0.296)
  vessel(jar, 0.445, 1.41, '#ffad16', false).position.y = -0.6
  for (let i = 0; i < 6; i++) {
    const x = Math.sin(i * 2.1) * 0.14
    tank.oval(x, 0.231 + 0.072 * Math.cos(i * 2.1), i < 3 ? 0.077 : -0.076, 0.182, 0.174, 0.144, '#fcac54')
    const tip = x - 0.028, y = -0.309 - 0.023 * i, z = 0.034 * i
    taper(tank, [[x, 0.233, -0.03], [x, -0.064, 0.095], [x + 0.103, -0.191, 0.032],
      [tip, y, z]], 0.032, 0.009, '#ed9449')
    tank.oval(tip, y, z, 0.019, 0.026, 0.019, '+#ffdd79')
    const a = (i - 2.5) * 0.39
    tank.oval(0.23 * Math.sin(a), 0.32 + 0.044 * Math.cos(a), 0.028 + 0.177 * Math.cos(a),
      0.032, 0.017, 0.025, '#db7745', -a)
  }
  const stream = aerate(jar, 0, -0.53, 0, 0.378, 1.26, '#ffe896')
  for (const s of [-1, 1]) {
    pipe(tank, [[s * 0.078, 0.342, 0.17], [s * 0.169, 0.318, 0.213], [s * 0.196, 0.26, 0.201],
      [s * 0.164, 0.238, 0.219], [s * 0.152, 0.199, 0.21]], 0.009, '#b76141')
    tank.oval(s * 0.15, 0.097, 0.221, 0.038, 0.094, 0.047, '#ca714e', s * 0.35)
  }
  tank.oval(0, 0.103, 0.218, 0.158, 0.153, 0.126, '+#fff69e')
  tank.oval(0.026, 0.091, 0.333, 0.067, 0.077, 0.024, dark)
  tank.oval(0.053, 0.126, 0.356, 0.019, 0.019, 0.012, '+#ffffff')
  tank.drum(0, 1.045, 0, 0.226, 0.068, dark, 0.226, 12)
  tank.drum(0, 1.093, 0, 0.174, 0.045, silver, 0.166, 12)
  tank.finish(true)
  const ring = new T.Mesh(new T.TorusGeometry(0.456, 0.022, 8, 48), new T.MeshBasicMaterial({ color: '#87ffaa' }))
  ring.rotation.x = half
  jar.add(ring)
  return (scanning: boolean, time: number, reduced: boolean) => {
    stream(reduced ? 0 : time)
    ring.visible = scanning
    const level = reduced ? 0.5 : 0.5 + 0.5 * Math.sin(time * 2.1)
    ring.position.y = -0.48 + 1.16 * level
    monitor(scanning, level)
  }
}

export function equipment(room: T.Group) {
  const book = fieldBook()
  trolley(room, book)
  cabinets(room, false, book)
  cabinets(room, true, book)
  const spin = workbench(room, book)
  const scan = incubator(room, book)
  const animateBays = recovery(room)
  return (state: LabActions, time: number, reduced: boolean) => {
    animateBays(reduced ? 0 : time)
    spin(state, reduced, time)
    scan(state.scanning, time, reduced)
  }
}

// Two staggered rows leave space behind the front flasks for the taller stocks.
function samples(k: Kit, center: number, bottom: number, width: number, shelf: number, warm: boolean, book: FieldBook, group: T.Group) {
  const { drum, box, oval } = k
  const shade = warm ? '#ba8855' : '#609ab7'
  const pale = warm ? '#ffda84' : '#a9eaff'
  const fluids = warm ? ['#e6878b', '#a8dd5d', '#a781ba', '#ffbc55'] : ['#54d4db', '#699bd1', '#86cfbc', '#82abdd']
  const seed = shelf * 11 + (warm ? 1 : center < 0 ? 4 : 7)
  const n = warm ? 6 : shelf === 3 && center < 0 ? 8 : shelf === 0 ? 6 : 7
  for (let j = 0; j < n; j++) {
    const i = seed + j * (center > 0 ? 5 : 3)
    const x = center + ((j + 0.5) / n - 0.5) * (width - 0.085)
    const z = 0.591 + 0.033 * Math.sin(i * 19)
    if ((shelf === 1 && j === (center > 0 ? 4 : 1)) || (shelf === 3 && j === n - 2 && center < 0)) {
      still(k, x, bottom, z, warm ? '#bc6786' : '#987fae')
      continue
    }
    if ((shelf === 0 && (seed + j) % 4 < 2) || (shelf === 2 && (j === 1 || j === n - 2))) {
      preserve(k, x, bottom, z, (seed + j + (center > 0 ? 1 : 0)) % 3, warm)
      continue
    }
    const fluid = fluids[i % 4]
    const h = 0.326 + 0.043 * ((i + j) % 5)
    if ((i + j) % 3 !== 1) {
      drum(x - 0.057, bottom + h * 0.43, 0.308, 0.084, h * 0.86, shade, 0.08, 12)
      drum(x - 0.057, bottom + h * 0.93, 0.308, 0.051, h * 0.14, silver, 0.048, 12)
    }
    switch (i % 7) {
      case 0:
      case 5: {
        const r = i % 7 ? 0.108 : 0.139
        oval(x, bottom + r, z, r, r, r, fluid)
        drum(x, bottom + 0.023, z, r * 0.78, 0.046, shade, r * 0.89, 14)
        if (i % 7 === 0) {
          drum(x, bottom + 0.307, z, 0.047, 0.179, pale)
          drum(x, bottom + 0.404, z, 0.059, 0.035, silver)
        } else {
          pipe(k, [[x, bottom + 0.172, z], [x, bottom + 0.263, z],
            [x - 0.074, bottom + 0.335, z], [x + 0.062, bottom + 0.397, z],
            [x, bottom + 0.468, z]], 0.025, pale)
          drum(x, bottom + 0.465, z, 0.042, 0.033, shade)
        }
        oval(x - r * 0.44, bottom + r * 1.407, z + r * 0.794, 0.019, 0.036, 0.013, '+#efffff', -0.5)
        break
      }
      case 1:
      case 6:
        flask(k, x, bottom, z, 0.118 + (i % 3) * 0.011, fluid)
        break
      case 2:
        for (const y of [0.024, 0.154])
          box(x, bottom + y, z, 0.299, 0.029, 0.104, shade)
        for (const t of [-1, 0, 1]) {
          const u = x + t * 0.102, height = (0.85 + t * 0.106) * h
          drum(u, bottom + height / 2, z, 0.036, height, pale, 0.036, 12)
          drum(u, bottom + height, z, 0.044, 0.022, shade, 0.044, 12)
          drum(u, bottom + height * 0.311, z, 0.037, height * 0.499, fluids[(i + t) % 4], 0.037, 12)
        }
        break
      default: {
        const r = 0.128
        drum(x, bottom + h * 0.426, z, r, h * 0.85, fluid, r, 16)
        drum(x, bottom + h * 0.886, z, r, 0.054, pale, r * 0.75, 16)
        drum(x, bottom + h * 0.953, z, r * 0.857, 0.044, shade, r * 0.857, 16)
        const y = bottom + h * 0.48
        if (i % 2) {
          oval(x, y, z + 0.098, 0.084, 0.083, 0.051, '#fff1aa')
          oval(x + 0.012, y, z + 0.144, 0.028, 0.047, 0.013, dark)
          for (const s of [-1, 1]) oval(x + s * 0.035, y - 0.081, z + 0.127, 0.015, 0.041, 0.013, '#e37793', s * 0.42)
        } else book.tag(group, i % 8, x, y, z + r + 0.001, 0.166, -0.1)
        box(x - 0.083, y, z + 0.099, 0.011, 0.196, 0.009, '+#ecfaff')
      }
    }
  }
}
