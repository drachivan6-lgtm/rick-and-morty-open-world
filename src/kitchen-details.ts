import * as T from 'three'
import { drawPrint, painting, printTexture } from './gallery'
import { foliage } from './lounge'
import { texture, type Workshop } from './workshop'

const cream = '#fff0cc', maple = '#b87540', walnut = '#76432b', brass = '#eca846'
const side = Math.PI / 2
const colors = ['#d45637', '#efad34', '#328c87']

export function fridgeArt({ box, decal, cylinder }: Workshop, door: T.Object3D) {
  function paper(map: T.CanvasTexture) {
    const c = map.image.getContext('2d')!
    c.strokeStyle = '#785643'
    c.lineWidth = 4
    c.strokeRect(0, 0, c.canvas.width, c.canvas.height)
    return map
  }
  // Keep the photo in the same hinge frame as its magnet.
  const snapshot = texture(300, 204, c => {
    c.fillStyle = cream
    c.fillRect(0, 0, 300, 204)
    c.save()
    c.translate(12, 12)
    drawPrint(c, 'cottage', 276, 174)
    c.restore()
  })
  door.attach(decal(6.521, 1.21, -5.13, 0.304, 0.211, -side, paper(snapshot)).rotateZ(0.095))
  decal(6.522, 1.69, -5.176, 0.337, 0.365, -side, paper(printTexture('rocket', 320, 340))).rotateZ(-0.078)
  const list = texture(186, 300, c => {
    c.fillStyle = '#fff3ca'
    c.fillRect(0, 0, 186, 300)
    c.fillStyle = c.strokeStyle = '#4f372e'
    c.font = 'bold 28px sans-serif'
    c.fillText('GROCERY', 20, 61)
    c.fillText('LIST', 62, 92)
    c.fillRect(22, 104, 142, 3)
    c.font = 'italic 29px serif'
    c.lineWidth = 2
    for (const [i, item] of ['Milk', 'Eggs', 'Bread', 'Fruit'].entries()) {
      c.strokeRect(21, 129 + i * 41, 18, 18)
      c.fillText(item, 55, 147 + i * 41)
    }
  })
  decal(6.522, 1.681, -4.784, 0.231, 0.374, -side, paper(list)).rotateZ(0.056)
  for (const [z, y, color] of [[-5.156, 1.865, '#da412e'], [-4.78, 1.866, brass]] as const)
    cylinder(6.507, y, z, 0.036, 0.034, color, 0.036, 'x')

  // Lid and wicker bread basket on top of the freezer.
  box(6.973, 1.987, -4.88, 0.648, 0.04, 0.959, '#cfdfdc')
  const x = 6.945, z = -5.076
  cylinder(x, 2.094, z, 0.192, 0.174, '#a05d2e', 0.228)
  for (let i = 0; i < 6; i++)
    cylinder(x, 2.027 + i * 0.029, z, 0.201 + i * 0.006, 0.023, i === 5 ? '#f3bb6b' : '#dc9449')
  for (let i = 0; i < 26; i++) {
    const a = i * Math.PI / 13
    box(x + 0.216 * Math.cos(a), 2.086, z + 0.216 * Math.sin(a), 0.014, 0.136, 0.014, '#edb769',
      -0.2 * Math.cos(a), 0.2 * Math.sin(a), false)
  }
}

export function pantryDetails(shop: Workshop, doorZ: number) {
  const { box, cylinder, decal, part } = shop
  painting(shop, 6.85, 1.61, -1.791, 0.766, 1.009, Math.PI, 'grove', 'walnut', 0.033)
  // Two recessed panels on the open door facing the galley.
  for (const [cy, h] of [[1.554, 0.891], [0.538, 0.714]]) {
    for (const s of [-1, 1]) {
      box(3.86 + s * 0.346, cy, doorZ - 0.044, 0.026, h, 0.018, s < 0 ? '#77513a' : '#cb996c')
      box(3.86, cy + s * h / 2, doorZ - 0.044, 0.72, 0.023, 0.018, s > 0 ? '#77513a' : '#cb996c')
    }
  }
  const rug = texture(768, 384, c => {
    c.fillStyle = '#488b85'
    c.fillRect(0, 0, 768, 384)
    for (const [u, w, color] of [[5, 6, '#2b625d'], [53, 65, cream], [71, 22, '#e57339'],
      [127, 6, '#f8c46a']] as const) {
      c.fillStyle = color
      c.fillRect(u, 0, w, 384)
      c.fillRect(768 - u - w, 0, w, 384)
    }
    c.fillStyle = '#2c302f27'
    for (let x = 0; x < 768; x += 6) c.fillRect(x, 0, 2, 384)
    for (let y = 0; y < 384; y += 8) c.fillRect(0, y, 768, 1)
  })
  box(5.45, 0.016, -2.501, 1.878, 0.012, 0.83, '#31554b', 0, 0, false)
  decal(5.45, 0.023, -2.501, 1.856, 0.815, 0, rug, true)

  const dial = texture(256, 256, c => {
    c.textAlign = 'center'
    c.textBaseline = 'middle'
    c.font = 'bold 29px serif'
    c.fillStyle = '#532e29'
    for (let i = 1; i <= 12; i++) {
      const a = Math.PI * i / 6
      c.fillText(String(i), 128 + 102 * Math.sin(a), 128 - 102 * Math.cos(a))
    }
  })
  decal(4.052, 1.823, -1.856, 0.368, 0.368, Math.PI, dial)
  cylinder(4.052, 1.823, -1.878, 0.016, 0.016, walnut, 0.016, 'z')
  decal(4.146, 1.401, -1.885, 0.177, 0.141, Math.PI, printTexture('letter')).rotateZ(0.23)
  box(4.052, 1.366, -1.924, 0.477, 0.022, 0.02, maple)
  for (const [x, color] of [[3.97, brass], [4.146, '#e6d3ac']] as const) {
    cylinder(x, 1.277, -1.946, 0.016, 0.054, brass, 0.022, 'z')
    part(new T.TorusGeometry(0.034, 0.005, 6, 16), walnut, new T.Matrix4().makeTranslation(x, 1.244, -1.96))
    cylinder(x, 1.198, -1.963, 0.024, 0.012, color, 0.024, 'z')
    box(x, 1.144, -1.963, 0.015, 0.08, 0.012, color)
    box(x + 0.012, 1.115, -1.963, 0.022, 0.012, 0.012, color)
  }
}

// Everything on the usable portal face stays behind the 6 mm film.
// The projecting shelf sits beyond the last clear exit, beside the chair.
function breakfastWall(shop: Workshop) {
  const { decal, box } = shop
  const boards = texture(2048, 320, c => {
    c.fillStyle = '#b3b58a'
    c.fillRect(0, 0, 2048, 320)
    for (let x = 0; x < 2048; x += 54) {
      c.fillStyle = '#858360'
      c.fillRect(x, 0, 2, 320)
      c.fillStyle = '#d7d4a9'
      c.fillRect(x + 2, 0, 3, 320)
    }
    for (const [y, h] of [[0, 23], [275, 45]]) {
      c.fillStyle = '#936e4e'
      c.fillRect(0, y, 2048, h)
      c.fillStyle = '#fff0cc'
      c.fillRect(0, y + 2, 2048, h - 5)
    }
    c.fillStyle = '#60462f42'
    c.fillRect(0, 23, 2048, 9)
  })
  decal(3.483, 0.502, -12.19, 6.5, 1, side, boards)
  painting(shop, 3.4815, 1.751, -11.44, 1.075, 0.879, side, 'barn', 'walnut', 0.045, 0.003)
  const plates = texture(960, 416, c => {
    for (const [i, key] of (['redPlate', 'goldPlate', 'tealPlate'] as const).entries()) {
      c.save()
      c.translate(160 + i * 320, i === 1 ? 145 : 254)
      c.shadowColor = '#3925169c'
      c.shadowBlur = 12
      c.shadowOffsetY = 10
      c.shadowOffsetX = -5
      c.fillStyle = '#5c3722'
      c.beginPath()
      c.arc(0, 0, 138, 0, Math.PI * 2)
      c.fill()
      c.clip()
      c.shadowColor = 'transparent'
      c.translate(-139, -139)
      drawPrint(c, key, 278, 278)
      c.restore()
    }
  })
  decal(3.483, 1.727, -13.017, 1.562, 0.677, side, plates)
  box(3.612, 1.801, -14.701, 0.264, 0.049, 1.042, maple)
  for (const z of [-14.268, -15.132]) {
    box(3.534, 1.663, z, 0.107, 0.232, 0.046, maple)
    box(3.612, 1.697, z, 0.057, 0.234, 0.041, maple, -0.722)
  }
  shop.cylinder(3.606, 1.684, -14.7, 0.013, 0.899, brass, 0.013, 'z')
  for (const [i, color] of colors.entries()) {
    const z = -14.327 - 0.112 * i, h = 0.378 - i * 0.021
    box(3.607, 1.826 + h / 2, z, 0.216, h, 0.107, color)
    for (const y of [1.857, 1.879, 1.798 + h])
      box(3.717, y, z, 0.005, 0.008, 0.096, '#ffce67', 0, 0, false)
    for (let j = 0; j < 5; j++) {
      const a = j * Math.PI * 0.4
      shop.oval(3.718, 2.017 + Math.cos(a) * 0.019, z + Math.sin(a) * 0.019, 0.006, 0.011, 0.011, cream)
    }
    hangingCup(shop, -14.434 - 0.241 * i, color)
  }
  const potZ = -14.974
  shop.cylinder(3.607, 1.919, potZ, 0.093, 0.184, cream, 0.124)
  shop.cylinder(3.607, 2, potZ, 0.131, 0.037, '#eeae65')
  foliage(shop, 3.61, 2.011, potZ, 0.55)
  shop.wire([[3.62, 2, potZ], [3.764, 2.055, potZ], [3.796, 1.824, potZ - 0.091],
    [3.789, 1.646, potZ - 0.075], [3.759, 1.392, potZ - 0.107]], 0.006, '#526b28')
  for (let i = 0; i < 10; i++) {
    const sign = i % 2 ? -1 : 1
    const pose = new T.Matrix4().makeRotationX(sign * 0.65)
      .setPosition(3.787, 1.946 - i * 0.059, potZ - 0.088 + 0.04 * sign)
    shop.part(new T.SphereGeometry(1, 10, 7).scale(0.019, 0.069, 0.037),
      ['#688722', '#91b036', '#47762d'][i % 3], pose)
  }
}

function hangingCup({ part, wire }: Workshop, z: number, color: string) {
  const pose = new T.Matrix4().makeRotationX(0.54).setPosition(3.625, 1.493, z)
  function piece(geo: T.BufferGeometry, y: number, paint: string) {
    part(geo.translate(0, y, 0), paint, pose)
  }
  piece(new T.CylinderGeometry(0.093, 0.081, 0.159, 20), 0, cream)
  piece(new T.CylinderGeometry(0.094, 0.094, 0.015, 20), 0.075, color)
  piece(new T.CylinderGeometry(0.085, 0.085, 0.004, 20), 0.083, '#ac8256')
  piece(new T.CylinderGeometry(0.082, 0.082, 0.016, 20), -0.073, color)
  wire([[0.043, -0.079], [0.064, -0.143], [0, -0.154], [-0.047, -0.078]]
    .map(([y, u]) => new T.Vector3(0, y, u).applyMatrix4(pose).toArray()), 0.013, color)
  wire([[3.608, 1.665, z - 0.092], [3.617, 1.691, z - 0.092], [3.644, 1.642, z - 0.092],
    [3.624, 1.594, z - 0.092], [3.587, 1.615, z - 0.092]], 0.007, brass)
}

function crossword() {
  return texture(300, 450, c => {
    c.fillStyle = '#fff8da'
    c.fillRect(0, 0, 300, 450)
    c.fillStyle = '#473534'
    c.font = 'bold 36px serif'
    c.fillText('Crossword', 10, 41)
    c.fillRect(12, 52, 276, 3)
    const grid = [
      '....#...#..', '....#...#..', '.......#...', '##.#.......', '....##..###',
      '...#...#...', '###..##....', '.......#.##', '...#.......', '..#...#....', '..#...#....',
    ]
    c.font = '9px serif'
    let clue = 1
    grid.forEach((row, i) => {
      for (let j = 0; j < row.length; j++) {
        const x = 14 + j * 25, y = 68 + i * 25
        if (row[j] === '#') c.fillRect(x, y, 25, 25)
        else {
          c.strokeRect(x, y, 25, 25)
          if (!i || !j || grid[i - 1][j] === '#' || row[j - 1] === '#')
            c.fillText(String(clue++), x + 2, y + 9)
        }
      }
    })
    for (let i = 0; i < 7; i++)
      for (const x of [14, 156]) c.fillRect(x, 361 + i * 12, 98 + 24 * Math.sin(i + x), 3)
  })
}

export function breakfastNook(shop: Workshop) {
  const { box, cylinder, oval, decal, part } = shop
  breakfastWall(shop)
  for (const x of [4.43, 6.45]) {
    const back = x + Math.sign(x - 5.44) * 0.202
    cylinder(x, 0.512, -14.29, 0.224, 0.048, '#bc4d36', 0.211)
    for (const s of [-1, 1]) box(back, 0.785, -14.29 + s * 0.19, 0.051, 0.658, 0.053, maple)
    for (const dz of [-0.093, 0, 0.093]) box(back, 0.792, -14.29 + dz, 0.031, 0.566, 0.049, '#d5924e')
    box(back, 1.058, -14.29, 0.061, 0.097, 0.415, maple)
  }
  const gingham = texture(384, 416, c => {
    c.fillStyle = '#faffd9'
    c.fillRect(0, 0, 384, 416)
    c.fillStyle = '#117e7f70'
    for (let i = 0; i < 416; i += 48) {
      c.fillRect(i, 0, 24, 416)
      c.fillRect(0, i, 384, 24)
    }
    c.strokeStyle = '#376c61'
    c.lineWidth = 3
    c.strokeRect(4, 4, 376, 408)
  })
  for (const x of [5.058, 5.823]) decal(x, 0.793, -14.288, 0.599, 0.672, 0, gingham, true)
  decal(5.751, 0.846, -14.39, 0.201, 0.31, 0, crossword(), true)
  cylinder(5.935, 0.806, -14.38, 0.012, 0.285, '#f4ad23', 0.012, 'z')
  cylinder(5.935, 0.806, -14.538, 0.002, 0.032, '#d8a66d', 0.012, 'z')
  cylinder(5.935, 0.806, -14.225, 0.013, 0.028, '#d47864', 0.013, 'z')
  cylinder(5.935, 0.806, -14.243, 0.014, 0.025, '#b8af98', 0.014, 'z')

  const x = 4.951, z = -14.236
  cylinder(x, 0.812, z, 0.131, 0.036, cream, 0.181)
  part(new T.TorusGeometry(0.167, 0.005, 6, 32).rotateX(side), '#dd6d38',
    new T.Matrix4().makeTranslation(x, 0.832, z))
  for (let i = 0; i < 2; i++) {
    const pose = new T.Matrix4().makeRotationY(i ? 0.32 : -0.17)
      .setPosition(x - 0.022 + 0.034 * i, 0.847 + 0.036 * i, z + 0.029 * i)
    for (const [w, y, color] of [[0.172, 0, '#b26027'], [0.151, 0.009, '#f2b357']] as const) {
      part(new T.BoxGeometry(w, 0.032, w * 0.836).translate(0, y, 0), color, pose)
      part(new T.CylinderGeometry(w * 0.547, w * 0.547, 0.032, 24).scale(1, 1, 0.46)
        .translate(0, y, -0.054), color, pose)
    }
  }
  box(x + 0.012, 0.918, z + 0.033, 0.066, 0.017, 0.052, '#ffec85')
  cylinder(5.112, 0.86, -14.53, 0.064, 0.134, '#bc3028')
  cylinder(5.112, 0.938, -14.53, 0.068, 0.026, '#ebb146')
  decal(5.112, 0.862, -14.465, 0.081, 0.076, 0, printTexture('berries', 112, 112))
  part(new T.TorusGeometry(0.074, 0.006, 6, 24).rotateX(side), '#3a8383',
    new T.Matrix4().makeTranslation(5.19, 0.96, -14.331))
  for (let i = 0; i < 9; i++)
    oval(5.149 + Math.sin(i * 5) * 0.065, 0.799, -14.061 + 0.047 * Math.cos(i * 4),
      0.007, 0.004, 0.005, maple)
}
