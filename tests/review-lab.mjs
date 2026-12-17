// Fixed art review views, independent of the player walkthrough and HUD.
import { chromium } from 'playwright-core'
import { mkdir } from 'node:fs/promises'
import { createServer } from 'vite'

const instruments = {
  scanner: [-0.62, 1.65, -4.622, -2.52, 1.925, -4.459, 52],
  scanning: [-0.62, 1.65, -4.622, -2.52, 1.925, -4.459, 52],
  keys: [-1.311, 1.65, -3.783, -2.32, 1.423, -3.83, 61],
  service: [-1.201, 1.65, -5.001, -2.48, 1.819, -5.15, 64],
}
const bench = {
  worktop: [2.67, 1.65, -3.72, 6.42, 1.525, -2.43, 74],
  toolboard: [2.38, 1.65, -2.35, 6.51, 1.558, -2.35, 67],
  power: [4.685, 1.65, -5.68, 6.46, 1.834, -5.77, 65],
  samples: [4.46, 1.65, 0.427, 6.42, 1.844, 0.527, 67],
  cultures: [5.141, 1.65, -2.553, 6.303, 1.243, -2.42, 54],
  pedestal: [2.984, 1.65, -3.994, 4.1, 1.103, -4.5, 58],
  consoleTop: [3.348, 1.65, -4.58, 4.12, 1.238, -4.5, 45],
  liveBench: [4.46, 1.65, 0.427, 6.42, 1.844, 0.527, 67],
}
const phoenix = {
  drift: [3.74, 1.65, 1.53, 2, 1.476, 1.77, 78],
  side: [-1.742, 1.65, 0.7, 2, 1.46, 0.7, 68],
  broken: [0.69, 1.65, -3.58, 2, 1.184, -2.7, 77],
  face: [1.124, 1.65, -1.963, 2, 2.145, -1, 53],
  small: [0.93, 1.65, 3.362, 2, 1.439, 4.1, 57],
  row: [5.521, 1.65, 0.673, 2, 1.53, 0.687, 71],
  adult: [0.27, 1.65, -1.95, 2, 1.52, -1, 69],
  child: [0.83, 1.65, 1.64, 2, 1.478, 2.4, 69],
  crown: [3.18, 2.27, -0.65, 2, 2.15, -1, 48],
}
const chamber = {
  ...bench,
  ...instruments,
  ...phoenix,
  supplies: [-0.472, 1.65, 6.102, -2.064, 1.496, 8.07, 71],
  cold: [-0.32, 1.65, 0.35, -2.35, 1.461, 0.17, 74],
  amber: [-0.32, 1.65, -4.98, -2.35, 1.394, -5.15, 74],
  stock: [4.23, 1.65, 3.1, 6.42, 1.459, 3.56, 71],
  rear: [3.52, 1.65, 4.52, 0.48, 1.69, 7.52, 70],
  surgery: [1.39, 1.65, 3.03, 1.37, 1.75, 7.5, 59],
  gurney: [3.7, 1.65, 5.2, 1.43, 1.21, 6.37, 62],
  jelly: [3.09, 1.65, 6.09, 1.71, 1.61, 7.66, 70],
  deck: [3.08, 1.65, -4.4, 4.1, 1.23, -4.5, 49],
  motor: [5.06, 1.65, -3.95, 6.37, 1.66, -4.86, 61],
  gauge: [5.58, 1.65, -5.72, 6.65, 2.03, -5.95, 71],
  sprout: [5.45, 1.65, 0.39, 6.34, 1.385, 0.22, 57],
  counter: [4.32, 1.65, -1.5, 6.5, 1.71, -2.72, 71],
  specimenDesk: [-0.74, 1.65, -3.28, -2.41, 1.63, -4.53, 65],
  ceiling: [1.74, 1.65, -1.77, 2, 3.4, -5.61, 75],
  longView: [2, 1.65, 4.88, 2, 1.65, -7.5, 63],
}
const botany = {
  potting: [8.98, 1.65, -17.11, 7.12, 1.652, -17.46, 70],
  doormat: [11.88, 1.65, -12.02, 11.75, 0, -10.298, 55],
  southAisle: [11.36, 1.65, -18.13, 11.6, 1.48, -9.75, 76],
  westAisle: [13.32, 1.65, -14.31, 7.5, 1.61, -15.44, 71],
  hoseDetail: [10.26, 1.65, -11.54, 9.46, 1.54, -9.63, 63],
  lockerDetail: [12.26, 1.65, -11.79, 13.45, 1.62, -9.66, 59],
  greenhouse: [11.357, 1.457, -9.702, 11.167, 1.419, -15.62, 79],
  flowers: [9.56, 1.55, -10.18, 7.655, 1.752, -12.02, 65],
  trumpet: [11.781, 1.67, -13.581, 13.11, 1.68, -15.96, 68],
  rootBed: [12.669, 1.241, -10.85, 14.35, 0.842, -10.94, 52],
  fromLanding: [7.594, 1.65, -15.48, 12.98, 1.453, -14.769, 71],
  irrigation: [9.4, 1.65, -13.02, 7.99, 0.812, -13.04, 59],
  nutrients: [12.951, 1.65, -17.931, 14.55, 1.63, -16.12, 66],
  lampSwitch: [11.65, 1.65, -14.5, 12.7, 0.175, -15.58, 58],
  sump: [11.39, 1.65, -13.42, 10.2, 0, -12.1, 62],
  hoseReel: [10.23, 1.65, -14.23, 11, 1.518, -9.6, 73],
}
const control = {
  controlFront: [12.49, 1.65, 1.39, 12.22, 1.67, 6.01, 62],
  controlReverse: [11.53, 1.65, 6.96, 12.09, 1.5, 1.15, 73],
  controlDoor: [9.58, 1.65, 5.96, 12.81, 1.54, 5.08, 79],
  controlDesk: [11.65, 1.65, 5.52, 11.68, 1.67, 7.89, 73],
  controlScope: [12.26, 1.65, 6.76, 13.52, 1.91, 7.22, 76],
  controlRoute: [10.93, 1.65, 6.51, 10.49, 1.53, 7.77, 72],
  controlKeys: [11.59, 1.65, 6.98, 11.48, 1.1, 7.81, 64],
  controlSeat: [11.33, 1.65, 4.42, 12.6, 1.37, 5.63, 72],
  controlWest: [12.61, 1.65, 3.34, 9.16, 1.57, 3.43, 69],
  controlFeed: [12.05, 1.65, 2.954, 14.49, 1.27, 2.65, 68],
}
const lift = {
  liftStation: [5.21, 1.65, -14.82, 5.09, 1.55, -16.84, 66],
  liftLeft: [3.18, 1.65, -15.44, 4.77, 1.52, -16.84, 73],
  liftRight: [6.64, 1.65, -15.37, 5.22, 1.57, -16.84, 72],
  liftGauge: [5.81, 1.65, -15.91, 6.1, 1.68, -16.84, 58],
  liftKeys: [4.42, 1.65, -15.79, 4.07, 1.29, -16.52, 65],
  liftScan: [3.9, 1.65, -15.8, 4.04, 1.49, -16.64, 61],
  liftLines: [5.84, 1.65, -15.31, 5.93, 0.62, -16.91, 55],
  liftMoving: [4.65, 1.65, -14.48, 5.06, 2.08, -16.84, 68],
  liftSent: [5.21, 1.65, -14.82, 5.09, 1.55, -16.84, 66],
}
const tank = {
  tankFront: [13.32, 1.65, 0.034, 10.281, 2.673, -4.553, 74],
  tankReverse: [11.24, 1.65, -8.97, 10.23, 2.15, -3.09, 75],
  tankWide: [14.46, 1.65, -2.95, 9.55, 2.48, -4.6, 70],
  tankLift: [12.13, 1.65, -1.72, 9.2, 1.7, -0.83, 73],
  tankPump: [11.576, 1.425, -5.124, 12.695, 0.742, -6.347, 65],
  tankBank: [10.923, 1.65, -5.899, 9.45, 1.38, -7.94, 72],
  tankDesk: [11.77, 1.65, -4.19, 10.67, 1.236, -4.45, 52],
  tankGallery: [7.71, 4.88, -7.739, 10.493, 2.541, -4.031, 72],
  tankCrown: [7.71, 4.88, -5.625, 9.55, 4.578, -4.45, 63],
  tankStairs: [13.55, 1.65, -1.55, 13.42, 2.11, -7.55, 71],
  sampling: [12.418, 1.707, -3.376, 9.88, 1.654, -4.436, 61],
}
const groups = { tank, phoenix, bench, scanner: instruments, chamber, botany, control, lift }
const views = Object.entries(groups).find(([name]) => process.argv.includes('--' + name))?.[1] ?? {
  ...botany,
  containment: [13.32, 1.65, 0.034, 10.281, 2.673, -4.553, 74],
  liftView: [14.63, 1.59, 0.036, 10.316, 2.691, -4.61],
  machinery: [11.576, 1.425, -5.124, 12.695, 0.742, -6.347, 65],
  overhead: [7.752, 4.88, -7.739, 10.493, 2.541, -4.031],
  sampling: [12.418, 1.707, -3.376, 9.88, 1.654, -4.436],
}
const server = await createServer({ server: { host: '127.0.0.1', port: 0, hmr: false } })
let browser
try {
  await mkdir('test-results/underground', { recursive: true })
  await server.listen()
  browser = await chromium.launch({ channel: 'chrome' })
  const page = await browser.newPage({ viewport: { width: 1600, height: 900 } })
  const errors = []
  page.on('pageerror', e => errors.push(e))
  page.on('console', m => { if (m.type() === 'error') errors.push(m.text()) })
  const body = '<body style="margin:0"><script type="module" src="/tests/lab-scene.mjs"></script></body>'
  await page.route('**/review.html', route => route.fulfill({ contentType: 'text/html', body }))
  await page.goto(server.resolvedUrls.local[0] + 'review.html')
  await page.waitForFunction(() => typeof window.view === 'function')
  for (const [name, position] of Object.entries(views)) {
    const raised = name in phoenix || name === 'deck'
    const scanning = name === 'scanner' ? false : undefined
    const capsule = name === 'liftMoving' ? 0.42 : name === 'liftSent' ? 1 : 0
    await page.evaluate(args => window.view(...args), [position, name === 'sampling', raised, scanning, name === 'liveBench', capsule])
    await page.screenshot({ path: 'test-results/underground/' + name + '.jpg', quality: 95 })
  }
  if (errors.length) throw new AggregateError(errors)
} finally {
  await browser?.close()
  await server.close()
}
