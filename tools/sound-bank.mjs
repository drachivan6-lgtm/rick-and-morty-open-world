// Run with Node and FFmpeg (libopus). All sources are synthesized at 48 kHz.
// A single sprite keeps the complete palette to one fetch and one decode.
import { spawnSync } from 'node:child_process'
import { writeFileSync } from 'node:fs'

const sr = 48000
const { sin, cos, exp, PI, min, max, round, sqrt } = Math
const tau = PI * 2
let seed = 92415
const random = () => (seed = Math.imul(seed, 1664525) + 1013904223 >>> 0) / 4294967296
const range = (lo, hi) => lo + (hi - lo) * random()
const frames = t => round(t * sr)
const parts = [], cues = {}
let cursor = 0, mix

function render(name, seconds, build, seam = 0) {
  const size = frames(seconds), overlap = frames(seam)
  mix = new Float32Array(size + overlap)
  build(seconds + seam)
  // Fold the run-in over the tail. There is no silence between loop iterations.
  for (let i = 0; i < overlap; i++) {
    const fade = 0.5 - 0.5 * cos(PI * i / overlap)
    mix[i] = mix[i] * fade + mix[size + i] * (1 - fade)
  }
  let peak = 0
  for (let i = 0; i < size; i++) peak = max(peak, Math.abs(mix[i]))
  if (!Number.isFinite(peak) || !peak) throw new Error(name)
  for (let i = 0; i < size; i++) {
    const edge = seam ? 1 : min(1, i / 32, (size - i - 1) / 480)
    mix[i] = 0.85 * Math.tanh(1.7 * mix[i] / peak) * edge
  }
  // Padding isolates neighboring cues across codec frames.
  const pad = frames(0.06)
  parts.push(Buffer.from(mix.buffer, 0, size * 4), Buffer.alloc(pad * 4))
  cues[name] = [cursor / sr, seconds]
  cursor += size + pad
}

// Attack, exponential decay and a short safety taper, all in seconds.
function layer(start, length, level, attack, decay, sample) {
  const offset = frames(start), count = min(mix.length - offset, frames(length))
  for (let i = 0; i < count; i++) {
    const t = i / sr
    const env = min(1, t / attack, (count - i) / 240) * exp(-t / decay)
    mix[offset + i] += level * env * sample(t, i / count)
  }
}

function tone(start, length, level, hz, attack, decay, index = 0, ratio = 2) {
  let phase = 0
  layer(start, length, level, attack, decay, (t, u) => {
    phase += tau * (typeof hz === 'function' ? hz(t, u) : hz) / sr
    return sin(phase + index * sin(phase * ratio) * exp(-t / decay))
  })
}

// Resonant bandpass with a movable center. Scale by bandwidth so a low
// rumble and an airy transient can be balanced in roughly the same units.
function air(start, length, level, hz, q, attack, decay, motion = () => 1) {
  let x1 = 0, x2 = 0, y1 = 0, y2 = 0
  layer(start, length, level, attack, decay, (t, u) => {
    const w = tau * (typeof hz === 'function' ? hz(t, u) : hz) / sr
    const a = sin(w) / (2 * q)
    const x = random() * 2 - 1
    const y = (a * (x - x2) + 2 * cos(w) * y1 - (1 - a) * y2) / (1 + a)
    x2 = x1; x1 = x; y2 = y1; y1 = y
    return y * sqrt(3 / a) * motion(t, u)
  })
}

function knock(at, base, gain, decay = 0.035) {
  for (const [ratio, amount] of [[1, 1], [1.73, 0.52], [2.91, 0.36], [4.67, 0.22], [6.4, 0.13]]) {
    tone(at, decay * 6, gain * amount, base * ratio, 0.0007, decay / sqrt(ratio))
  }
  air(at, 0.054, gain * 0.62, base * 5, 0.65, 0.0006, 0.008)
}

function swish(at, len, gain, base) {
  air(at, len, gain, (_, u) => base * (0.5 + 2 * sin(PI * u)), 0.9,
    0.005, Infinity, (_, u) => sin(PI * u) ** 2)
}

function droplets(start, length, n, gain, base) {
  for (let i = 0; i < n; i++) {
    const f = base * range(0.5, 2.8)
    const dur = range(0.035, 0.164)
    tone(start + random() * length, dur, gain * range(0.25, 1),
      (_, u) => f * (1 + 1.65 * u), 0.002, dur * 0.22, 0.5, 1.43)
  }
}

const drift = t => 0.75 + 0.16 * sin(2.31 * t) + 0.11 * sin(4.14 * t) + 0.07 * sin(8.41 * t)
const wobble = t => 1 + 0.06 * sin(37 * t) + 0.04 * sin(71 * t)

// A common liquid, pitch-bent signature for all stages of portal travel.
render('launch', 0.58, () => {
  knock(0, 407, 0.69)
  knock(0.027, 235, 0.52)
  tone(0.008, 0.36, 1.13, t => 57 + 154 * exp(-32 * t), 0.003, 0.094)
  for (const f of [920, 946, 478])
    tone(0.012, 0.41, 0.29, t => (89 + f * exp(-14 * t)) * wobble(t), 0.005, 0.105, 1.52, 1.505)
  air(0.01, 0.42, 0.45, t => 340 + 5100 * exp(-20 * t), 1.6, 0.002, 0.074)
  swish(0.052, 0.33, 0.17, 430)
  droplets(0.05, 0.24, 21, 0.21, 410)
})
render('open', 1.35, () => {
  tone(0, 0.84, 0.95, t => 49 + 142 * exp(-30 * t), 0.008, 0.24, 0.4)
  air(0, 1, 0.36, t => 110 + 1600 * exp(-8 * t), 1.5, 0.01, 0.21, drift)
  for (const f of [196, 293.66, 392.6, 587.33]) {
    tone(0, 1.3, 0.17, t => f * (1 - 0.58 * exp(-10 * t) + 0.006 * sin(26 * t)), 0.063, 0.39, 0.93, 2.01)
  }
  droplets(0, 0.56, 49, 0.17, 305)
  swish(0, 0.49, 0.14, 2450)
})
render('fold', 0.71, () => {
  swish(0, 0.26, 0.49, 610)
  tone(0, 0.22, 0.54, (_, u) => 120 * 7 ** u, 0.135, 0.42, 1, 2.52)
  knock(0.194, 146, 0.68, 0.058)
  tone(0.19, 0.39, 0.69, t => 58 + 305 * exp(-42 * t), 0.002, 0.083)
  droplets(0.18, 0.13, 14, 0.23, 334)
})
render('cross', 1.21, () => {
  for (const f of [74, 111.3, 148, 295]) {
    tone(0, 1.1, 0.35, t => f * (0.73 + 2.7 * exp(-10 * t) + 0.27 * sin(5 * t)), 0.025, 0.29, 1.3, 1.01)
  }
  air(0, 1, 0.44, t => 128 + 2900 * exp(-14 * t), 0.7, 0.014, 0.22)
  swish(0.09, 0.64, 0.25, 1260)
  droplets(0.08, 0.63, 55, 0.24, 233)
})
render('vortex', 5, len => {
  for (const f of [73, 98, 147, 196.2, 294.2]) {
    tone(0, len, 0.09, t => f * (1 + 0.013 * sin(6.7 * t + f)), 0.01, Infinity, 0.6, 2.013)
  }
  air(0, len, 0.22, t => 196 + 83 * sin(4.1 * t), 1.5, 0.02, Infinity, drift)
  air(0, len, 0.089, t => 930 + 471 * sin(3.2 * t), 2.4, 0.02, Infinity, drift)
  droplets(0, len, 192, 0.21, 284)
}, 0.5)

// Sole scrape, padded heel and delayed forefoot. Vary their spacing and
// resonances independently even before playback pitch variation.
for (const floor of ['stone', 'timber', 'soft', 'lawn', 'alloy']) {
  for (let v = 0; v < 4; v++) render(floor + v, 0.32, () => {
    const hard = floor !== 'soft' && floor !== 'lawn'
    const toe = range(0.043, 0.082)
    const base = range(86, 118)
    for (const [at, amount] of [[0.008, 1], [toe, range(0.4, 0.76)]]) {
      air(at, 0.21, amount * 0.53, base, 1, 0.003, 0.041)
      air(at, 0.18, amount * 0.34, range(205, 380), 0.94, 0.002, 0.026)
      if (hard) {
        knock(at, base * 1.56, amount * 0.39)
        air(at, 0.084, amount * 0.27, range(1280, 2820), 0.81, 0.001, 0.013)
      }
      if (floor === 'timber') knock(at, base * 0.95, amount * 0.69, 0.062)
      if (floor === 'alloy') {
        for (const f of [411, 713, 1288, 2056]) tone(at, 0.24, amount * 0.098, f, 0.001, 0.065)
      }
    }
    swish(0, toe + 0.093, hard ? 0.098 : 0.184, hard ? 1110 : 568)
    const lawn = floor === 'lawn'
    for (let i = 0; i < (lawn ? 82 : 14); i++)
      air(range(0, 0.15), 0.022, range(0.024, lawn ? 0.24 : 0.075), range(1250, 6200), 1.44, 0.001, 0.004)
  })
}
render('leap', 0.38, () => {
  air(0, 0.24, 0.4, 139, 0.86, 0.013, 0.043)
  swish(0, 0.23, 0.32, 695)
  swish(0.05, 0.32, 0.16, 275)
})
render('land', 0.43, () => {
  air(0, 0.38, 0.66, 81, 0.9, 0.004, 0.081)
  knock(0.01, 91, 0.51, 0.054)
  swish(0.033, 0.31, 0.14, 414)
  knock(0.102, 366, 0.11)
})
render('draw', 0.46, () => {
  swish(0, 0.22, 0.27, 820)
  swish(0.132, 0.32, 0.17, 420)
  knock(0.188, 337, 0.29)
  knock(0.231, 779, 0.21)
  knock(0.255, 202, 0.25)
})
render('click', 0.16, () => {
  knock(0, 724, 0.61, 0.018)
  knock(0.019, 415, 0.91, 0.02)
})
render('box', 0.87, () => {
  swish(0, 0.19, 0.16, 570)
  knock(0.178, 272, 0.71)
  knock(0.231, 158, 0.82)
  knock(0.316, 517, 0.41)
  for (const [i, f] of [440, 659.25, 987.77].entries())
    tone(0.23 + i * 0.054, 0.48, 0.26, t => f * (1 - 0.52 * exp(-72 * t)), 0.005, 0.111, 0.9, 1.995)
})
render('piston', 1, len => {
  tone(0, len, 0.24, t => 96 + 22 * sin(tau * 8 * t), 0.01, Infinity, 1.4)
  air(0, len, 0.18, t => 642 + 102 * sin(tau * 8 * t), 1.75, 0.01, Infinity)
  for (let i = 0; i < 10; i++) {
    knock(0.058 + i / 8, 143, 0.56, 0.022)
    knock(0.117 + i / 8, 411, 0.27, 0.013)
  }
}, 0.25)

// Hinges, sliding tracks, door seals and ceramic resonances.
render('hinge', 0.58, () => {
  knock(0, 344, 0.54)
  knock(0.048, 523, 0.23)
  swish(0.021, 0.51, 0.13, 184)
  for (let t = 0.084; t < 0.491; t += range(0.009, 0.019)) {
    const f = 265 + 88 * sin(11 * t) + range(-10, 10)
    tone(t, 0.092, range(0.018, 0.068), f, 0.001, 0.023, 1.3, 2.03)
  }
})
render('track', 0.58, () => {
  knock(0, 226, 0.52)
  air(0, 0.58, 0.32, 262, 1.74, 0.046, Infinity, (t, u) => drift(9 * t) * sin(PI * u))
  swish(0, 0.58, 0.107, 902)
  for (let i = 0; i < 10; i++) knock(0.05 + i * 0.05, 480, range(0.039, 0.121), 0.018)
})
render('seal', 0.52, () => {
  air(0, 0.42, 0.36, t => 190 + 3400 * exp(-16 * t), 1.1, 0.02, 0.084)
  knock(0.056, 119, 0.5, 0.053)
  swish(0.071, 0.42, 0.16, 260)
})
render('shut', 0.49, () => {
  air(0, 0.41, 0.51, 115, 1.41, 0.002, 0.074)
  knock(0.002, 93, 0.78, 0.059)
  knock(0.014, 214, 0.47)
  knock(0.043, 514, 0.19)
  knock(0.079, 310, 0.11)
})
render('cup', 0.64, () => {
  knock(0, 211, 0.63)
  for (const f of [827, 1305, 1920, 3425])
    tone(0.003, 0.61, 0.12, f, 0.001, 0.11, 0.082, 1.31)
  knock(0.036, 511, 0.22)
})
render('deny', 0.25, () => {
  knock(0, 506, 0.48)
  for (const [at, f] of [[0, 238], [0.077, 180]])
    tone(at, 0.129, 0.38, f, 0.005, 0.043, 1.3, 2.01)
})
render('signal', 0.55, () => {
  knock(0, 542, 0.54)
  for (const [i, f] of [587.33, 880].entries())
    tone(0.015 + i * 0.068, 0.43, 0.27, f, 0.004, 0.082, 0.66, 3.01)
})
render('display', 1.31, () => {
  swish(0, 0.347, 0.18, 1235)
  for (const [i, f] of [293.66, 440, 659.25, 739.99, 880].entries()) {
    tone(i * 0.059, 0.98, 0.25, t => f * (1 - 0.13 * exp(-49 * t)), 0.02, 0.245, 0.52, 2.99)
    tone(i * 0.059 + 0.164, 0.74, 0.068, f * 1.002, 0.02, 0.209)
  }
})
render('hydraulic', 0.96, () => {
  knock(0, 95, 1, 0.082)
  knock(0.059, 182, 0.57)
  air(0.038, 0.86, 0.32, t => 660 + 3200 * exp(-5 * t), 0.85, 0.019, 0.202)
  air(0, 0.76, 0.35, 91, 1.16, 0.03, 0.15)
})
render('motor', 2, len => {
  for (const f of [60, 120, 361, 480])
    tone(0, len, 46 / f, t => f + 2 * sin(tau * 3 * t), 0.01, Infinity, 0.45, 2)
  air(0, len, 0.23, 388, 1.02, 0.01, Infinity, t => 0.81 + 0.19 * cos(t * tau * 21))
  air(0, len, 0.085, 1702, 1.75, 0.01, Infinity)
}, 0.5)
render('scan', 3.5, len => {
  air(0, len, 0.16, 432, 2.1, 0.01, Infinity)
  for (let i = 0; i < 4; i++) {
    const start = 0.14 + i * 0.87
    tone(start, 0.24, 0.24, t => 869 + 217 * exp(-33 * t), 0.007, 0.041)
    swish(start, 0.71, 0.14, 1272)
  }
}, 0.18)
render('liquid', 4.5, len => {
  air(0, len, 0.23, 130, 1.91, 0.01, Infinity, drift)
  air(0, len, 0.16, 697, 0.88, 0.01, Infinity, drift)
  droplets(0, len, 251, 0.61, 178)
  droplets(0, len, 62, 0.29, 560)
}, 0.49)

// Environmental beds. Add the short, recognizable events separately
// so their timing and position aren't coupled to the ambience loop.
render('reactor', 8, len => {
  for (const f of [49, 73.5, 98.25, 147, 195.75, 293.9]) {
    tone(0, len, 6.4 / f, t => f + 0.6 * sin(t * 1.9 + f), 0.01, Infinity, 0.38, 2.01)
  }
  air(0, len, 0.12, 118, 1.22, 0.01, Infinity, drift)
  air(0, len, 0.082, t => 387 + 124 * sin(1.69 * t), 3.66, 0.01, Infinity)
  air(0, len, 0.032, 1411, 1.13, 0.01, Infinity, drift)
}, 1)
render('interior', 6, len => {
  air(0, len, 0.21, 107, 0.87, 0.01, Infinity)
  air(0, len, 0.096, 373, 1.33, 0.01, Infinity, drift)
  air(0, len, 0.035, 1167, 0.97, 0.01, Infinity)
  for (const f of [60, 120, 180, 239, 359]) tone(0, len, 7 / f, f, 0.01, Infinity)
}, 0.5)
render('breeze', 11, len => {
  const gust = t => 0.62 + 0.19 * sin(1.53 * t) + 0.14 * sin(0.63 * t) + 0.08 * sin(4.54 * t)
  air(0, len, 0.148, 134, 0.83, 0.01, Infinity, gust)
  air(0, len, 0.134, t => 313 + 114 * sin(0.98 * t), 0.87, 0.01, Infinity, drift)
  air(0, len, 0.097, 930, 0.69, 0.01, Infinity, gust)
  air(0, len, 0.054, 4100, 0.88, 0.01, Infinity, t => gust(t) * drift(4 * t))
  for (let i = 0; i < 260; i++)
    air(random() * len, range(0.04, 0.25), 0.015, range(1990, 7200), 2.12, 0.01, 0.037)
}, 1.2)
for (let i = 0; i < 3; i++) render('bird' + i, 1.63, () => {
  let at = 0
  for (const note of [[1, 1.24, 1.06, 0.85], [1.32, 1.24, 1.13], [1, 1, 1.35, 1.27, 1.18, 1.1]][i]) {
    const dur = range(0.082, 0.189)
    tone(at, dur, range(0.38, 0.65), (t, u) => (1780 + 141 * i) * note *
      (1 + 0.18 * sin(4.7 * u - 0.6) + 0.026 * sin(196 * t)), 0.018, dur * 0.39, 0.16)
    at += dur + range(0.011, 0.121)
  }
})
render('tune', 0.59, () => {
  knock(0, 372, 0.65)
  air(0.018, 0.46, 0.23, 2210, 0.85, 0.003, 0.084)
  tone(0.012, 0.28, 0.27, t => 1580 * exp(-10 * t), 0.005, 0.061)
})
render('weather', 8, len => {
  air(0, len, 0.027, 1488, 1.81, 0.01, Infinity)
  for (const [i, f] of [293.66, 440, 554.37, 659.25, 392, 493.88, 587.33, 739.99].entries()) {
    tone(i * 0.5, 2.3, 0.21, f, 0.015, 0.47, 0.82, 2.01)
    tone(i * 0.5 + 0.334, 2.3, 0.056, f * 1.004, 0.01, 0.49)
    tone(i * 0.5 + 4, 2.3, 0.12, f * 0.75, 0.17, 0.59, 0.52, 2.01)
  }
}, 2)
render('claps', 2.81, () => {
  for (let i = 0; i < 211; i++) {
    const t = range(0, 2.56)
    air(t, 0.16, range(0.062, 0.42) * sin(PI * t / 2.56) ** 0.71, range(620, 2500), 1.24, 0.001, 0.025)
  }
  swish(0, 2.51, 0.18, 228)
})

const result = spawnSync('ffmpeg', ['-loglevel', 'error', '-y', '-f', 'f32le', '-ar', String(sr),
  '-ac', '1', '-i', '-', '-c:a', 'libopus', '-b:a', '112k', '-bitexact', 'src/sounds.ogg'],
  { input: Buffer.concat(parts), stdio: ['pipe', 'inherit', 'inherit'] })
if (result.error) throw result.error
if (result.status !== 0) process.exit(1)
writeFileSync('src/sounds.json', '{\n' + Object.entries(cues).map(([name, cue]) =>
  '  "' + name + '": ' + JSON.stringify(cue)).join(',\n') + '\n}\n')
console.log(Object.keys(cues).length, 'cues,', cursor / sr, 'seconds')

// Title music. Eight bars at 75 BPM. Let the tails and dotted echoes wrap
// into the next phrase so the splash and the main menu share one loop.
const beat = 0.8
const cycle = frames(32 * beat)
const stereo = new Float32Array(2 * cycle)
const chords = [
  [38, 53, 57, 60, 64], [34, 53, 57, 60, 62],
  [41, 52, 57, 60, 67], [36, 52, 55, 62, 69],
  [38, 53, 57, 60, 64], [31, 50, 55, 58, 65],
  [34, 53, 57, 60, 62], [36, 52, 55, 62, 67],
]
function play(at, note, instrument, gain, pan) {
  const hz = 440 * 2 ** ((note - 69) / 12)
  const offset = frames(at * beat)
  const keys = instrument === 'keys', bass = instrument === 'bass'
  const duration = keys ? 3.9 : 5.3
  const spread = keys ? 0.16 : bass ? 0 : 0.32
  let phase = 0
  for (let i = 0; i < frames(duration); i++) {
    const t = i / sr
    const a = phase += tau * hz * (1 + 0.0016 * sin(t * 4.7 + at) + 0.005 * exp(-27 * t)) / sr
    const env = keys
      ? (1 - exp(-108 * t)) * exp(-1.64 * t)
      : (1 - exp(-(bass ? 7 : 2.8) * t)) * exp(-0.3 * t) / (1 + exp(4 * (t - 3.47)))
    const v = gain * env * min(1, (duration - t) * 4)
    const core = keys
      ? sin(a + 0.67 * exp(-4.3 * t) * sin(2.003 * a)) + 0.11 * sin(4.01 * a) * exp(-7 * t)
      : sin(a) + 0.27 * sin(2 * a) + 0.09 * sin(3 * a)
    const j = ((offset + i) % cycle) * 2
    stereo[j] += v * (core + spread * sin(a * 1.0037)) * sqrt(1 - pan)
    stereo[j + 1] += v * (core + spread * sin(a * 0.9969)) * sqrt(1 + pan)
  }
}
for (const [bar, [bass, ...notes]] of chords.entries()) {
  play(4 * bar, bass, 'bass', 0.34, 0)
  notes.forEach((note, i) => play(4 * bar + i * 0.058, note, 'pad', 0.105, i % 2 ? 0.4 : -0.4))
}
for (const [at, note, strength] of [
  [0.26, 69, 1], [1.01, 72, 0.75], [1.52, 76, 0.58], [3.53, 69, 0.73],
  [4.23, 65, 0.86], [6.76, 62, 0.53], [7.54, 60, 0.44],
  [8.52, 64, 0.92], [9.5, 67, 0.72], [10.26, 72, 0.46],
  [12.02, 69, 0.78], [13.52, 67, 0.54], [15.25, 64, 0.39],
  [16.26, 69, 0.87], [17.02, 72, 0.75], [17.53, 76, 0.56], [18.77, 79, 0.41],
  [20.02, 77, 0.67], [21.54, 74, 0.63], [22.25, 69, 0.39],
  [24.02, 65, 0.69], [25.78, 69, 0.67], [26.54, 72, 0.56],
  [28.27, 67, 0.72], [29.51, 62, 0.66], [30.26, 64, 0.47],
]) play(at, note, 'keys', strength * 0.35, 0.23 * sin(1.7 * at))

const dry = stereo.slice()
for (const [seconds, gain] of [[0.073, 0.13], [0.126, 0.071], [0.6, 0.21], [1.2, 0.084], [1.8, 0.042]]) {
  const delay = frames(seconds)
  for (let i = 0; i < cycle; i++) {
    const j = (i + delay) % cycle
    stereo[2 * j] += gain * dry[2 * i + 1]
    stereo[2 * j + 1] += gain * dry[2 * i]
  }
}
const music = spawnSync('ffmpeg', ['-loglevel', 'error', '-y', '-f', 'f32le', '-ar', String(sr),
  '-ac', '2', '-i', '-', '-af', 'volume=0.56', '-c:a', 'libopus', '-b:a', '128k', '-bitexact', 'src/title.ogg'],
  { input: Buffer.from(stereo.buffer), stdio: ['pipe', 'inherit', 'inherit'] })
if (music.error) throw music.error
if (music.status !== 0) process.exit(1)
