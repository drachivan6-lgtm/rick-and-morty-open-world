import { texture, type Workshop } from './workshop'
import { chairs, diningTable, furnishings } from './house-plan'

// Indirect floor shadows are baked once, so they also appear in portal views.
export function floorShadows({ decal }: Workshop) {
  const map = texture(1536, 1536, (c) => {
    c.scale(1536 / 14.1, 1536 / 14)
    c.translate(-3.4, 15.6)
    function shade(x: number, z: number, w: number, d: number, alpha: number) {
      c.save()
      c.translate(x, z)
      c.scale(w, d)
      const g = c.createRadialGradient(0, 0, 0, 0, 0, 1)
      g.addColorStop(0, '#35192d')
      g.addColorStop(0.54, '#381a2bc4')
      g.addColorStop(1, '#381a2b00')
      c.globalAlpha = alpha
      c.fillStyle = g
      c.fillRect(-1, -1, 2, 2)
      c.restore()
    }
    for (const [x, , z, w, , d, kind] of furnishings) {
      if (kind === 'tv' || kind === 'coffee') continue
      shade(x, z, 0.68 * w + 0.12, 0.68 * d + 0.12, 0.32)
    }
    shade(17.31, -2.046, 0.344, 0.27, 0.42)
    for (const [x, z] of chairs) shade(x, z, 0.42, 0.39, 0.26)
    for (const a of [-1, 1])
      for (const b of [-1, 1]) {
        shade(
          diningTable[0] + a * (diningTable[3] / 2 - 0.058),
          diningTable[2] + b * (diningTable[5] / 2 - 0.058),
          0.17,
          0.15,
          0.55,
        )
        for (const [x, z] of chairs) shade(x + a * 0.203, z + b * 0.203, 0.102, 0.1, 0.44)
      }
  })
  decal(10.45, 0.011, -8.6, 14.1, 14, 0, map, true)
}

export function rug(shop: Workshop, x: number, z: number, w: number, d: number, runner: boolean) {
  const edge = runner ? '#823b32' : '#927138'
  shop.box(x, 0.017, z, w, 0.012, d, edge, 0, 0, false)
  const map = texture(512, 1024, (c) => {
    c.fillStyle = runner ? '#be5243' : '#cda747'
    c.fillRect(0, 0, 512, 1024)
    for (const i of [9, 16]) {
      c.lineWidth = i === 9 ? 4 : 1.6
      c.strokeStyle = i === 9 ? edge : runner ? '#e88964' : '#f1cc6e'
      c.strokeRect(i, i, 512 - 2 * i, 1024 - 2 * i)
    }
    for (let i = 0; i < 460; i++) {
      const px = ((i * 199) % 490) + 11,
        py = ((i * i * 73 + 17 * i) % 990) + 17
      c.fillStyle = i % 2 ? '#43221a36' : '#fffad43d'
      c.fillRect(px, py, 1.5 + (i % 5), 2)
    }
    if (runner) {
      c.strokeStyle = '#ffcb81'
      c.lineWidth = 22
      c.strokeRect(29, 27, 454, 970)
      c.strokeStyle = '#ea9956'
      c.lineWidth = 3
      c.strokeRect(46, 41, 420, 942)
      c.fillStyle = '#a34230'
      const diamond = new Path2D('M0 -9L8 0 0 9 -8 0Z')
      function motif(x: number, y: number) {
        c.save()
        c.translate(x, y)
        c.fill(diamond)
        c.restore()
      }
      for (let i = 0; i <= 42; i++)
        for (const x of [29, 483]) motif(x, 27 + i * 970 / 42)
      for (let i = 1; i < 15; i++)
        for (const y of [27, 997]) motif(29 + i * 454 / 15, y)
    } else {
      // Stepped corners follow the two bands on the chair throw.
      c.lineWidth = 3
      c.strokeStyle = '#ffe39b'
      c.strokeRect(17, 24, 478, 976)
      for (const a of [-1, 1]) for (const b of [-1, 1]) {
        c.save()
        c.translate(256, 512)
        c.scale(a, b * 1.5)
        c.stroke(new Path2D('M0 316H206V292H230V316H206M230 292V0'))
        c.fillStyle = '#ffe39b'
        c.fill(new Path2D('M218 298l6 6-6 6-6-6Z'))
        c.restore()
      }
      // Coffee table contact and the four splayed feet.
      const shade = (x: number, y: number, w: number, h: number) => {
        c.save()
        c.translate(x, y)
        c.scale(w, h)
        const g = c.createRadialGradient(0, 0, 0, 0, 0, 1)
        g.addColorStop(0, '#5e322991')
        g.addColorStop(1, '#48232b00')
        c.fillStyle = g
        c.fillRect(-1, -1, 2, 2)
        c.restore()
      }
      shade(250, 523, 147, 396)
      for (const a of [-1, 1]) for (const b of [-1, 1]) shade(250 + a * 60, 523 + b * 255, 32, 45)
    }
  })
  const across = runner && w > d
  const face = shop.decal(x, 0.024, z, (across ? d : w) - 0.018, (across ? w : d) - 0.018, 0, map, true)
  if (across) face.rotateZ(Math.PI / 2)
  if (runner) for (const s of [-1, 1]) for (let i = 0; i < 48; i++) {
    const length = 0.063 + 0.01 * Math.sin(i * 2.4)
    const offset = ((i + 0.5) / 48 - 0.5) * (across ? d : w)
    const end = s * ((across ? w : d) + length) / 2
    shop.box(x + (across ? end : offset), 0.016, z + (across ? offset : end),
      across ? length : 0.022, 0.008, across ? 0.022 : length, i % 4 ? '#ffe19d' : '#dc955a', 0, 0, false)
  }
}
