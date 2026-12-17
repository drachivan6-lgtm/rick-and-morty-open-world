import { flower, spray } from './garden'
import { lawnChairs } from './house-plan'
import { texture, type Workshop } from './workshop'

const wood = '#97512e', cream = '#fff1c8', iron = '#593643'

function seating(shop: Workshop) {
  const { box, cylinder, oval, wire } = shop
  for (const [x, , z] of lawnChairs) {
    for (const s of [-1, 1]) {
      const u = x + s * 0.317
      wire([[u, 1.074, z + 0.35], [u, 0.458, z + 0.165], [u, 0.052, z - 0.294],
        [u, 0.049, z + 0.298], [u, 0.403, z - 0.322], [u, 0.582, z - 0.256],
        [u, 0.604, z + 0.206]], 0.022, '#ced9cd', 30)
      box(u, 0.609, z - 0.012, 0.083, 0.039, 0.512, wood)
      cylinder(x, s > 0 ? 1.092 : 0.421, z + (s > 0 ? 0.35 : -0.308), 0.021, 0.682, cream, 0.021, 'x')
    }
    for (let i = -3; i <= 3; i++) {
      const color = i % 2 ? '#229a99' : '#fff3cb'
      box(x + i * 0.088, 0.42, z - 0.068, 0.088, 0.027, 0.492, color, 0, 0, false)
      box(x + i * 0.088, 0.757, z + 0.257, 0.088, 0.03, 0.697, color, 0, -1.307, false)
    }
  }
  const x = 11.724, z = -17.824
  cylinder(x, 0.557, z, 0.269, 0.052, wood)
  cylinder(x, 0.29, z, 0.048, 0.521, iron)
  cylinder(x, 0.067, z, 0.185, 0.079, iron, 0.079)
  for (const s of [-1, 1]) {
    const u = x + 0.105 * s
    cylinder(u, 0.695, z, 0.059, 0.222, s < 0 ? '#ffa334' : '#f67165', 0.074)
    cylinder(u, 0.805, z, 0.078, 0.026, cream)
    wire([[u, 0.807, z], [u + s * 0.024, 0.9, z], [u + s * 0.065, 0.921, z]], 0.008, '#d44338')
    oval(u, 0.693, z - 0.068, 0.037, 0.037, 0.008, cream)
  }
  // Condiments on the grill shelf and lower storage rack.
  for (let j = 0; j < 2; j++) {
    const v = -16.887 + j * 0.187
    cylinder(16.68, 1.022, v, 0.059, 0.212, j ? '#f5bb2a' : '#dd3825', 0.053)
    cylinder(16.68, 1.14, v, 0.045, 0.063, cream, 0.012)
    cylinder(16.68, 1.027, v, 0.058, 0.067, cream)
    cylinder(16.02 + j * 0.246, 0.349, -16.78, 0.106, 0.165, '#547677')
  }
}

function awning(shop: Workshop) {
  const { box, cylinder, oval, wire } = shop
  for (let i = 0; i < 16; i++) {
    box(9.813 + i * 0.458, 2.869, -17.25, 0.449, 0.018, 3.252, i % 3 ? '#934c33' : '#9a523a', 0, -0.106, false)
  }
  box(13.246, 3.051, -15.684, 7.363, 0.092, 0.122, '#783d2f')
  const bulbs = []
  for (let i = 0; i <= 16; i++) {
    const x = 10.04 + i * 6.39 / 16, y = 2.471 - 0.21 * Math.sin(i * Math.PI / 16)
    bulbs.push([x, y, -18.54])
    if (i > 0 && i < 16) {
      cylinder(x, y - 0.046, -18.54, 0.021, 0.093, iron)
      oval(x, y - 0.114, -18.54, 0.049, 0.065, 0.049, '#fff0a2')
    }
  }
  wire(bulbs, 0.009, iron, 32)
  for (const s of [-1, 1]) {
    const x = 13.235 + s * 3.195
    box(x - s * 0.294, 2.19, -18.44, 0.091, 0.824, 0.104, wood, s * 0.79)
    for (const y of [0.173, 2.381]) box(x, y, -18.44, 0.213, 0.223, 0.209, wood)
    const u = s < 0 ? 10.472 : 15.912
    spray(shop, u, 1.99, -18.171, 0.26, 13)
    for (let i = 0; i < 4; i++) {
      const path = []
      for (let k = 0; k < 6; k++) {
        const a = i * 1.674 + 0.211 * Math.sin(k)
        const p = u + 0.254 * Math.sin(a), v = -18.171 + 0.218 * Math.cos(a)
        const h = 1.956 - k * (0.079 + i * 0.013)
        path.push([p, h, v])
        oval(p, h, v, 0.061, 0.084, 0.048, k % 2 ? '#93b842' : '#4d872f')
      }
      wire(path, 0.009, '#4d7929')
    }
  }
  for (let j = 0; j < 20; j++) {
    const x = 7.944 + (j % 4) * 0.386 + Math.sin(j * 7) * 0.095
    const h = 0.226 + Math.floor(j / 4) * 0.375 + 0.104 * Math.cos(j)
    spray(shop, x, h, -15.837, 0.158, 4)
    if (j % 3) flower(shop, x, h + 0.05, -16.009, 0.102, j % 2 ? '#ff8b89' : '#e83f46')
  }
  box(13.316, 0.025, -16.06, 1.86, 0.012, 0.712, '#733926')
  box(13.316, 0.034, -16.06, 1.796, 0.011, 0.649, '#c4894e')
  for (let i = 0; i < 4; i++) box(13.316, 0.041, -16.298 + i * 0.156, 1.725, 0.002, 0.039, '#9e6139', 0, 0, false)
  // Two sets of post bolts and the metal hose bracket.
  box(16.46, 1.058, -15.752, 0.19, 0.059, 0.227, '#3c5151')
  cylinder(16.46, 1.093, -15.877, 0.049, 0.045, '#d9af66', 0.05, 'z')
}

function elevation(shop: Workshop) {
  const { box, cylinder, wire } = shop
  for (const [x, h, w, end] of [[9.95, 3.224, 13.5, 3.581], [21.421, 6.126, 9.87, 25.862]]) {
    box(x, h, -15.816, w, 0.134, 0.147, '#ffe2b4')
    box(x, h + 0.086, -15.859, w, 0.048, 0.097, '#965837')
    wire([[end, h, -15.849], [end, h - 0.226, -15.737], [end, 1.23, -15.739],
      [end, 0.24, -15.756], [end, 0.122, -15.996]], 0.066, cream, 27)
    for (let y = 0.681; y < h; y += 1.11) cylinder(end, y, -15.747, 0.077, 0.053, '#c49465')
  }
  for (const s of [-1, 1]) {
    const x = 19.56 + 1.081 * s
    box(x, 4.81, -15.653, 0.487, 1.511, 0.086, '#9c392e')
    for (let i = 0; i < 12; i++)
      box(x, 4.174 + i * 0.116, -15.706, 0.391, 0.104, 0.037, '#ca5137', 0, 0.23, false)
    box(19.56, 4.81 + 0.782 * s, -15.69, 1.815, 0.121, 0.21, wood)
  }
}

export function patioDetails(shop: Workshop) {
  seating(shop)
  awning(shop)
  elevation(shop)
}

export function sideGarden(shop: Workshop) {
  const { box, cylinder, decal, wire, oval } = shop
  // Flush siding and a brick plinth keep the portal surfaces clear.
  const siding = texture(1024, 480, c => {
    c.fillStyle = '#ffedca'
    c.fillRect(0, 0, 1024, 480)
    for (let i = 0; i < 13; i++) {
      c.fillStyle = '#c99f79'
      c.fillRect(0, i * 31, 1024, 2)
      c.fillStyle = '#fff6db'
      c.fillRect(0, i * 31 + 2, 1024, 5)
    }
    c.fillStyle = '#964a46'
    c.fillRect(0, 370, 1024, 110)
    for (let j = 0; j < 4; j++) for (let i = -1; i < 16; i++) {
      c.fillStyle = ['#b65542', '#c4624f', '#b95c4a'][(j + i + 1) % 3]
      c.fillRect(i * 68 + j % 2 * 34, 373 + j * 27, 65, 24)
    }
    for (const x of [0, 1002]) {
      c.fillStyle = '#af7751'
      c.fillRect(x, 0, 22, 370)
      c.fillStyle = '#ffdc9f'
      c.fillRect(x + 2, 0, 18, 370)
    }
    const shadow = c.createLinearGradient(0, 0, 0, 89)
    shadow.addColorStop(0, '#5e32495c')
    shadow.addColorStop(1, '#5e324900')
    c.fillStyle = shadow
    c.fillRect(0, 0, 1024, 89)
  })
  decal(0, 1.625, -5.803, 6.797, 3.249, Math.PI, siding)
  decal(-3.403, 1.625, -0.9, 9.797, 3.249, -Math.PI / 2, siding)
  decal(3.317, 1.487, -11.98, 7.211, 2.972, -Math.PI / 2, siding)
  // The east passage is only 90 cm wide. Keep the service fittings
  // shallow enough to leave the full path between the pavers clear.
  for (const center of [-11.45, -3.15])
    decal(26.103, 1.49, center, 8.298, 2.978, Math.PI / 2, siding)
  const meter = -13.063
  cylinder(26.145, 1.512, meter, 0.032, 2.873, '#827c71')
  for (const y of [0.354, 1.097, 2.026, 2.727]) cylinder(26.145, y, meter, 0.043, 0.046, '#c5ad89')
  box(26.156, 1.563, meter, 0.097, 0.57, 0.415, '#788a8a')
  box(26.198, 1.563, meter, 0.034, 0.526, 0.369, '#b8cacf')
  cylinder(26.23, 1.604, meter, 0.149, 0.051, '#556473', 0.149, 'x')
  cylinder(26.258, 1.604, meter, 0.126, 0.013, '#eaf4e1', 0.126, 'x')
  box(26.268, 1.656, meter, 0.011, 0.047, 0.173, '#394755', 0, 0, false)
  for (let i = -1; i < 2; i++) cylinder(26.267, 1.568, meter + i * 0.063, 0.021, 0.01, '#5e737a', 0.021, 'x')
  for (let i = 0; i < 24; i++)
    box(26.548, 0.002, 0.658 - i * 0.751, 0.657, 0.025, 0.709, i % 3 ? '#d9c6a9' : '#cbb89c')
  box(0, 3.262, -5.851, 6.851, 0.159, 0.19, wood)
  box(3.264, 3.019, -10.73, 0.185, 0.138, 9.71, cream)
  for (const side of [true, false]) {
    const x = side ? 3.28 : 0, z = side ? -11.6 : -5.84
    box(x, 4.017, z, side ? 0.086 : 1.13, 0.685, side ? 1.13 : 0.086, '#345258')
    for (let j = 0; j < 6; j++)
      box(x - (side ? 0.066 : 0), 3.766 + j * 0.1, z - (side ? 0 : 0.066),
        side ? 0.058 : 1.016, 0.073, side ? 1.016 : 0.058, '#6d9991')
  }
  // Garden-side utility unit and flowers under the sink window.
  const z = -14.46
  box(2.91, 0.064, z, 0.793, 0.129, 1.369, '#bca993')
  box(2.917, 0.499, z, 0.671, 0.745, 1.262, '#acc4bb')
  box(2.917, 0.881, z, 0.721, 0.059, 1.299, '#e3ead7')
  cylinder(2.567, 0.505, z + 0.174, 0.316, 0.058, '#414e55', 0.316, 'x')
  for (let i = -5; i <= 5; i++) {
    const w = 2 * Math.sqrt(0.316 ** 2 - (0.054 * i) ** 2)
    box(2.532, 0.505 + i * 0.054, z + 0.174, 0.024, 0.016, w, '#cadbd2', 0, 0, false)
    box(2.536, 0.505, z + 0.174 + i * 0.054, 0.018, w, 0.016, '#cadbd2', 0, 0, false)
    box(2.578, 0.505 + i * 0.047, z - 0.376, 0.014, 0.018, 0.269, '#5f736e', 0, 0, false)
  }
  cylinder(2.511, 0.505, z + 0.174, 0.075, 0.024, '#628285', 0.075, 'x')
  wire([[3.09, 0.59, z + 0.596], [3.1, 0.63, z + 0.81], [3.271, 0.742, z + 0.881],
    [3.29, 1.198, z + 0.869], [3.332, 1.248, z + 0.869]], 0.037, '#816d57')
  for (let j = 0; j < 6; j++) {
    const v = -8.687 + j * 0.462
    oval(3.012, 0.235, v, 0.372, 0.37, 0.396, j % 2 ? '#579743' : '#408247')
    spray(shop, 2.907, 0.518, v, 0.287, 8)
  }
}
