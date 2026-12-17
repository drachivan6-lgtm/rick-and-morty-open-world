import type { Kit } from './lab-kit'

// Continuous strokes on a 4 x 6 grid, extruded just above the panel.
const strokes: Record<string, string> = {
  A: '060110304146 0343', B: '06003041423303 3344453606', C: '401001051646',
  E: '40000646 0333', F: '400006 0333', H: '0006 4046 0343', I: '0040 2026 0646',
  K: '0006 400346', L: '000646', M: '0600234046', N: '06004640', O: '100105163645413010',
  P: '06003041423303', R: '06003041423303 2346', S: '40100102133344453606',
  T: '0040 2026', U: '000516364540', X: '0046 4006', Y: '002340 2326', ' ': '',
}

export function lettering(k: Kit, label: string, x: number, y: number, z: number, height: number, color: string) {
  const scale = height / 6
  for (const [i, char] of [...label].entries()) {
    for (const line of strokes[char].split(' ')) {
      for (let j = 0; j + 3 < line.length; j += 2) {
        const [u, v, a, b] = line.slice(j, j + 4).split('').map(Number)
        const cx = x + (6 * i - 3 * label.length + 1 + (u + a) / 2) * scale
        const cy = y + (3 - (v + b) / 2) * scale
        k.box(cx, cy, z, (Math.hypot(a - u, b - v) + 0.66) * scale, 0.95 * scale, scale * 0.32,
          color, 0, Math.atan2(v - b, a - u))
      }
    }
  }
}
