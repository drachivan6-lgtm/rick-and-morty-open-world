import { texture } from './workshop'

// The profile is painted once, including the controls. Only the hand moves.
export function profileCard() {
  return texture(240, 464, (c) => {
    const white = '#fffaff', ink = '#292044', coral = '#ff4265'
    function dot(x: number, y: number, r: number, color: string) {
      c.fillStyle = color
      c.beginPath()
      c.arc(x, y, r, 0, 2 * Math.PI)
      c.fill()
    }
    function fill(path: string, color: string) {
      c.fillStyle = color
      c.fill(new Path2D(path))
    }
    function heart(x: number, y: number, color: string) {
      c.save()
      c.translate(x, y)
      fill('M0 18 L-16 2 C-28 -15 -8 -24 0 -12 C8 -24 28 -15 16 2Z', color)
      c.restore()
    }
    c.fillStyle = white
    c.fillRect(0, 0, 240, 464)
    heart(120, 32, coral)
    c.save()
    c.beginPath()
    c.roundRect(8, 63, 224, 301, 14)
    c.clip()
    const sky = c.createLinearGradient(0, 63, 0, 364)
    sky.addColorStop(0, '#463394')
    sky.addColorStop(0.65, '#ff997a')
    sky.addColorStop(1, ink)
    c.fillStyle = sky
    c.fillRect(8, 63, 224, 301)
    dot(187, 127, 31, '#ffdaa3')
    fill('M135 152Q183 117 235 108Q194 138 135 152', '#ff9472')
    for (const [x, y] of [[36, 132], [66, 105], [214, 188], [122, 119], [21, 194]])
      dot(x, y, 3, white)
    // Mint-green alien, two antennae and a varsity jacket.
    fill('M23 327 Q24 274 116 267 Q206 272 213 327Z', ink)
    fill('M31 321 Q34 278 116 274 Q201 278 204 321Z', '#387fdd')
    for (const s of [-1, 1]) {
      const x = 113 + 44 * s
      c.strokeStyle = ink
      c.lineWidth = 9
      c.beginPath()
      c.moveTo(113 + 26 * s, 173)
      c.lineTo(x, 130)
      c.stroke()
      dot(x, 130, 12, ink)
      dot(x, 130, 8, '#76ffcf')
    }
    dot(113, 216, 75, ink)
    dot(113, 216, 69, '#70ecc4')
    for (const x of [83, 145]) {
      dot(x, 208, 30, ink)
      dot(x, 208, 25, white)
      dot(x + 5, 210, 8, ink)
    }
    fill('M85 246 Q113 255 145 241 Q120 291 85 246', ink)
    fill('M0 313H240V364H0Z', ink)
    c.font = 'bold 32px sans-serif'
    c.fillStyle = white
    c.fillText('Ziggy', 25, 349)
    dot(132, 339, 6, '#48f5b0')
    for (let i = 0; i < 3; i++) {
      c.fillStyle = i === 0 ? white : '#ffffff66'
      c.fillRect(18 + i * 70, 75, 64, 5)
    }
    c.restore()
    dot(48, 411, 33, coral)
    fill('M31 401L38 394L48 404L58 394L65 401L55 411L65 421L58 428L48 418L38 428L31 421L41 411Z', white)
    dot(120, 411, 24, '#4b98ff')
    fill('M120 395L125 406L137 406L127 414L130 426L120 419L110 426L113 414L103 406L115 406Z', white)
    dot(192, 411, 33, '#10cf9c')
    heart(192, 412, white)
  })
}
