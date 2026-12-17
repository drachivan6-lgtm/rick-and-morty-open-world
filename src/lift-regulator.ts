import * as T from 'three'
import { kit, mount, pipe, type Kit } from './lab-kit'
import { bezel } from './lab-instruments'
import { lettering } from './control-lettering'

const ink = '#101b2c', slate = '#304860', ceramic = '#adc7d3', cyan = '+#6ceaff'
const half = Math.PI / 2

// One instanced draw for the three seven-segment digits. Clockwise from
// the top segment, with the center stroke last.
function pressureDigits(parent: T.Group) {
  const segments = new T.InstancedMesh(new T.BoxGeometry(0.048, 0.009, 0.004),
    new T.MeshBasicMaterial(), 21)
  segments.name = 'Pressure digits'
  parent.add(segments)
  const matrix = new T.Matrix4()
  const masks = [63, 6, 91, 79, 102, 109, 125, 7, 127, 111]
  const on = new T.Color('#b6fcff'), off = new T.Color('#14394d')
  const strokes = [[0,2],[1,1],[1,-1],[0,-2],[-1,-1],[-1,1],[0,0]]
  for (let d = 0; d < 3; d++) for (const [j, [u, v]] of strokes.entries()) {
    matrix.makeRotationZ(u ? half : 0).setPosition((d-1)*0.084 + u*0.029, v*0.029, 0.013)
    segments.setMatrixAt(7*d + j, matrix)
  }
  let previous = -1
  return (value: number) => {
    if (previous === value) return
    previous = value
    for (let d = 0; d < 3; d++) {
      const digit = Math.floor(value / 10 ** (2-d)) % 10
      for (let j = 0; j < 7; j++)
        segments.setColorAt(d*7+j, masks[digit] & (1 << j) ? on : off)
    }
    segments.instanceColor!.needsUpdate = true
  }
}

function pressure(parent: T.Group) {
  const panel = mount(parent, 'Lift pressure', 0, 1.832, 0.056)
  const k = kit(panel)
  k.box(0, 0, -0.024, 0.596, 0.592, 0.049, ink)
  bezel(k, 0, 0, -0.017, 0.61, 0.606, 0.055, 0.021, 0.036, slate)
  const digits = pressureDigits(panel)
  lettering(k, 'KPA', 0, -0.106, 0.011, 0.029, cyan)
  const count = 32
  const arc = new T.InstancedMesh(new T.BoxGeometry(0.019, 0.036, 0.005),
    new T.MeshBasicMaterial(), count)
  arc.name = 'Pressure scale'
  panel.add(arc)
  const matrix = new T.Matrix4()
  for (let i = 0; i < count; i++) {
    const a = (i / (count-1) - 0.5) * 4.65
    arc.setMatrixAt(i, matrix.makeRotationZ(-a).setPosition(Math.sin(a)*0.204, Math.cos(a)*0.204, 0.013))
    if (i % 3 === 0) k.box(Math.sin(a)*0.246, Math.cos(a)*0.246, 0.012, 0.004, 0.017, 0.005, cyan, 0, -a)
  }
  for (let i = -2; i <= 2; i++)
    k.box(i*0.056, -0.221, 0.008, 0.036, 0.009, 0.005, i ? '+#286683' : cyan)
  k.finish()
  const active = new T.Color('#5cf1dd'), off = new T.Color('#214456'), high = new T.Color('#ffb050')
  return (kPa: number) => {
    digits(kPa)
    const n = Math.round((kPa - 80) * count / 100)
    for (let i = 0; i < count; i++) arc.setColorAt(i, i >= 29 ? high : i < n ? active : off)
    arc.instanceColor!.needsUpdate = true
  }
}

function indicators(panel: T.Group, k: Kit) {
  k.box(0, 1.148, 0.032, 0.587, 0.601, 0.064, slate)
  const sliders: T.Group[] = []
  for (let i = -1; i <= 1; i++) {
    const x = i * 0.18
    k.box(x, 1.15, 0.066, 0.142, 0.516, 0.031, ink)
    k.box(x, 1.15, 0.083, 0.025, 0.445, 0.008, '+#24607a')
    for (let j = -4; j <= 4; j++)
      k.box(x-0.042, 1.15 + 0.048*j, 0.084, j%2 ? 0.009 : 0.023, 0.004, 0.003, '+#7cabc6')
    const slider = mount(panel, 'Lift slider ' + (i+1), x, 1.15, 0.09)
    const s = kit(slider, true)
    s.box(0, 0, 0, 0.125, 0.077, 0.049, ceramic)
    s.box(0, 0, 0.025, 0.113, 0.022, 0.006, ink)
    s.box(0, 0, 0.029, 0.099, 0.01, 0.004, i ? cyan : '+#83ffba')
    s.finish()
    sliders.push(slider)
  }
  return (travel: number, flow: number) => {
    sliders[0].position.y = 1.028 + 0.256 * travel
    sliders[1].position.y = 1.097 + 0.211 * flow
    sliders[2].position.y = 1.232 - 0.244 * travel
  }
}

export function liftRegulator(station: T.Group, loader: Pick<T.TextureLoader, 'load'>) {
  const panel = mount(station, 'Lift regulator', 1.046, 0, -0.05)
  const k = kit(panel)
  k.box(0, 1.145, -0.28, 0.696, 2.275, 0.465, slate)
  k.box(0, 1.168, -0.054, 0.706, 2.186, 0.067, ink)
  k.box(0, 1.168, -0.024, 0.698, 2.159, 0.061, ceramic)
  k.box(0, 2.183, 0.009, 0.502, 0.036, 0.015, ink)
  k.box(0, 2.183, 0.018, 0.465, 0.011, 0.007, cyan)
  for (const s of [-1, 1]) {
    const x = 0.347*s
    k.box(x, 1.123, -0.297, 0.017, 2.112, 0.241, ink)
    k.box(x, 1.33, -0.296, 0.023, 1.581, 0.203, slate)
    for (let j = 0; j < 6; j++) k.box(x, 0.172+j*0.058, -0.295, 0.027, 0.016, 0.211, slate)
  }
  for (let i = 0; i < 3; i++) {
    const x = (i-1)*0.195, y = 2.92 + i*0.19
    pipe(k, [[x,2.24,-0.233], [x,y-0.177,-0.233], [x-0.055,y-0.039,-0.233],
      [x-0.183,y,-0.233], [-0.657,y,-0.233]], 0.053, '#677f94')
    k.drum(x, 2.31, -0.233, 0.078, 0.104, ink)
    k.drum(x, 2.329, -0.233, 0.08, 0.017, cyan)
  }
  const updatePressure = pressure(panel)
  const updateSliders = indicators(panel, k)
  // The printed warning is the only texture on the station.
  k.box(0, 0.518, 0.009, 0.425, 0.433, 0.022, slate)
  const map = loader.load('/artwork/specimen-lift.webp')
  map.colorSpace = T.SRGBColorSpace
  map.anisotropy = 8
  map.offset.set(0.006, 0.009)
  map.repeat.set(0.488, 0.514)
  const print = new T.Mesh(new T.PlaneGeometry(0.394, 0.402), new T.MeshBasicMaterial({ map }))
  print.name = 'Bite warning'
  print.position.set(0, 0.518, 0.021)
  panel.add(print)
  for (let i = -5; i <= 5; i++) k.box(i*0.044, 0.189, 0.01, 0.018, 0.074, 0.01, ink, 0, -0.27)
  k.finish()
  return (travel: number) => {
    // Illustrated pressure cycle, peaking when the carriage moves fastest.
    const flow = 4 * travel * (1 - travel)
    updatePressure(Math.round(101 + 49*flow + 9*travel))
    updateSliders(travel, flow)
  }
}
