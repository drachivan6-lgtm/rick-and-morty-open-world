type Context = CanvasRenderingContext2D

function paper(c: Context, color: string) {
  c.fillStyle = color
  c.fillRect(0, 0, 100, 125)
}

function shape(c: Context, d: string, fill?: string) {
  const path = new Path2D(d)
  if (fill) {
    c.fillStyle = fill
    c.fill(path)
  }
  c.stroke(path)
}

// The three small mats to the right of the TV have a tiny flower in each.
function flower(petal: string, mount: string, lean: number) {
  return (c: Context) => {
    paper(c, mount)
    shape(c, 'M19 18H81V107H19Z', '#d2dc92')
    c.translate(50, 93)
    c.rotate(lean)
    c.lineWidth = 2.2
    shape(c, 'M0 0Q-1 -17 -2 -32M-7 -6L-19 -18M1 -2Q9 -15 20 -18')
    shape(
      c,
      'M-17 -40Q-31 -53 -15 -59Q-12 -72 -2 -65Q11 -75 15 -59Q29 -48 14 -40Q11 -32 0 -37Q-13 -31 -17 -40Z',
      petal,
    )
    shape(c, 'M-4 -52A3 3 0 1 1 2 -52A3 3 0 1 1 -4 -52', '#ffe8ac')
  }
}

function hills(c: Context) {
  paper(c, '#bde7f5')
  c.lineWidth = 0.6
  c.strokeStyle = '#7495a2'
  shape(
    c,
    'M32 22Q34 16 39 15Q43 1 48 10Q54 -5 59 12Q68 10 69 20Q51 26 32 22M86 17Q87 12 91 12Q93 2 97 6L102 4V18Z',
    '#fffef3',
  )
  c.strokeStyle = '#638e65'
  shape(c, 'M-2 28Q5 28 10 46Q19 37 25 43Q38 25 59 43Q83 29 104 38V130H-2Z', '#ace2ad')
  shape(c, 'M36 72Q76 18 98 43L105 44V129H36Z', '#80c381')
  shape(c, 'M-2 93Q29 36 45 51Q81 78 102 73V130H-2Z', '#63a74a')
  shape(c, 'M17 130Q49 91 89 107V129Z', '#4b8d44')
  c.strokeStyle = '#316045'
  shape(
    c,
    'M-1 88Q9 84 14 99Q20 97 26 109Q36 105 48 126H-2ZM56 126Q63 106 71 110Q75 97 81 99Q88 77 103 83V128Z',
    '#36684a',
  )
}

function trail(c: Context) {
  paper(c, '#c6e8f4')
  shape(c, 'M34 79Q78 26 104 49V126H33Z', '#366c42')
  shape(c, 'M-2 63Q27 30 43 48L78 80L-2 94Z', '#39784d')
  shape(c, 'M-2 67Q48 70 103 83V128H-2Z', '#72c554')
  shape(c, 'M45 73C5 83 92 96 51 98Q-4 101 21 128H84C43 105 107 109 88 95S26 80 50 74Z', '#f4cfc5')
}

function cone(c: Context) {
  paper(c, '#b9e3ed')
  shape(c, 'M-3 -2C39 -2 50 38 61 47S103 94 82 128H-2Z', '#40733f')
  shape(c, 'M-1 -2Q45 0 51 36Q59 86 -2 86Z', '#eac4bf')
  shape(c, 'M30 72C12 28 64 10 84 43Q97 66 66 75Z', '#d7af52')
  shape(c, 'M47 48L84 64Q88 69 70 78Q48 94 32 110Q35 65 47 48Z', '#d48d80')
  shape(c, 'M57 89L73 113Q55 101 41 111Z', '#92834e')
}

function clouds(c: Context) {
  paper(c, '#bce6f4')
  shape(
    c,
    'M-2 12Q20 6 29 23Q69 23 72 33Q66 39 -2 36ZM23 57Q45 47 55 51Q65 32 90 43L104 50V61Q41 58 23 57Z',
    '#fffdf0',
  )
  shape(c, 'M-2 85Q50 56 105 76V130H-2Z', '#35704b')
  shape(c, 'M-2 75Q42 74 105 112V130H-2Z', '#7cb55c')
}

// Four strips of four exposures. Offset the near and far limbs and fold the
// knees under the body between strides, keeping the rider above the saddle.
function gallop(c: Context) {
  paper(c, '#514041')
  c.scale(1 / 4, 1 / 4)
  for (let i = 0; i < 16; i++) {
    c.save()
    c.translate((i % 4) * 100, Math.floor(i / 4) * 125)
    const phase = (i * Math.PI) / 8
    c.fillStyle = '#cec6cc'
    c.fillRect(1, 2, 98, 121)
    c.fillStyle = '#a69ba0'
    c.fillRect(1, 103, 98, 5)
    c.translate(46, 67 + 5 * Math.sin(2 * phase))
    c.scale(1, 1.82)
    c.lineWidth = 1.6
    const leg = (front: number, offset: number, tint: string) => {
      const t = phase + offset
      const x = 14 * front
      const foot = x - front * Math.cos(t) * 19
      const knee = (x + foot) / 2 + front * 6
      const y = 21 - 9 * Math.max(0, -Math.sin(t) * front) - 5 * Math.abs(Math.cos(t))
      const path = new Path2D(`M${x} 1L${knee} 10L${foot} ${y}l3 1`)
      c.lineWidth = 4
      c.stroke(path)
      c.lineWidth = 1.9
      c.strokeStyle = tint
      c.stroke(path)
      c.strokeStyle = '#372435'
      c.lineWidth = 1.6
    }
    leg(-1, -0.5, '#713b37')
    leg(1, -0.7, '#713b37')
    shape(c, `M-12 -3Q-23 -9 -41 ${5 * Math.sin(phase)}Q-35 2 -16 0Z`, '#452834')
    shape(
      c,
      'M-19 4C-27 -12 -9 -11 4 -8Q14 -6 21 -16Q26 -22 31 -21L34 -24L34 -19L43 -13L40 -9L32 -12Q28 -13 26 -6Q24 6 14 6Q4 10 -11 5L-16 9Z',
      '#a76252',
    )
    leg(-1, 0.6, '#aa6555')
    leg(1, 0.2, '#aa6555')
    shape(c, 'M-11 -9L8 -10L6 -3H-9Z', '#eee0c4')
    shape(c, 'M-7 -10L0 -23L6 -21L1 -14L10 -19L13 -16L3 -10L7 -7L2 2H-1L1 -6Z', '#41303a')
    shape(c, 'M-1 -23Q0 -32 7 -27L11 -25L7 -25L6 -21Z', '#392d37')
    shape(c, 'M12 -16Q25 -10 36 -15')
    c.restore()
  }
}

function magnet(c: Context) {
  paper(c, '#54b599')
  shape(c, 'M15 102V48C15 -1 85 -1 85 48V102H66V48C66 22 34 22 34 48V102Z', '#ae1639')
  for (const x of [15, 66]) {
    shape(c, `M${x} 82h19v20h-19Z`, '#d4d8d1')
    c.fillStyle = '#ffffff88'
    c.fill(new Path2D(`M${x + 1} 83h12l-12 15Z`))
  }
  shape(c, 'M1 118L14 103L12 109L19 106ZM100 114L83 109L89 114L85 115L100 119', '#7efbea')
}

function buddha(c: Context) {
  paper(c, '#91cee2')
  shape(c, 'M7 7H93V118H7Z', '#a84085')
  shape(c, 'M50 12A22 25 0 1 0 50.1 12M62 21Q58 27 62 35Q66 32 62 21', '#8accdf')
  shape(
    c,
    'M31 80L29 62Q27 54 41 53L38 49L41 40Q51 21 59 39L63 49L57 53Q70 52 70 62L69 80Q92 69 84 89Q78 104 49 103Q21 104 16 89Q7 71 31 80Z',
    '#171521',
  )
  c.fillStyle = '#201528'
  c.font = 'bold 9px monospace'
  c.textAlign = 'center'
  c.fillText('DARTH BUDDHA', 50, 114)
}

function reptiles(c: Context) {
  paper(c, '#ded5a8')
  c.lineWidth = 1.1
  c.fillStyle = '#302b24'
  c.font = 'bold 12px monospace'
  c.textAlign = 'center'
  c.fillText('THE REPTILE', 50, 10)
  shape(c, 'M0 13H100')
  shape(c, 'M34 28Q59 7 80 25Q93 22 92 27L80 29L77 33H71L69 29H54L51 33H46L45 29Z', '#986b50')
  shape(
    c,
    'M13 34Q7 44 26 44L23 40L30 42L33 44L43 43Q56 38 58 43Q57 46 45 46L49 50H44L39 46H28L19 50L19 46Q5 45 13 34Z',
    '#b37b44',
  )
  shape(
    c,
    'M9 65L21 60L23 57L26 59L32 57L34 59Q57 54 68 60Q91 62 89 49Q100 65 72 65L78 69H68L62 65H38L32 69H24L27 66Z',
    '#71934c',
  )
  shape(c, 'M9 83Q3 73 21 75Q26 71 34 76Q50 74 46 83L53 86L31 83L18 86Z', '#438870')
  shape(
    c,
    'M84 74C38 70 103 90 57 89C-14 89 -4 108 49 105Q70 105 71 114Q81 122 86 114C90 98 39 103 23 99C9 92 99 100 79 85Q63 74 84 74Z',
    '#855267',
  )
  shape(c, 'M81 117L84 121L94 120M84 121L88 124M20 96L20 101M43 90L47 94M66 90L69 94M51 102L47 105')
  shape(
    c,
    'M43 28Q51 17 64 19L74 28M55 28L57 20M34 61L38 64M51 61L55 64M12 80L20 83L34 79L43 83M32 44L28 46M21 75L16 78',
  )
  c.fillStyle = '#301e27'
  for (const [x, y] of [
    [87, 25],
    [53, 43],
    [23, 61],
    [25, 76],
    [81, 113],
  ]) {
    c.beginPath()
    c.ellipse(x, y, 1.9, 0.88, 0, 0, Math.PI * 2)
    c.fill()
  }
  for (const [x, y, label] of [
    [61, 38, 'Tortoise'],
    [33, 55, 'Gecko'],
    [41, 73, 'Crocodile'],
    [28, 118, 'Python'],
  ] as const) {
    c.font = 'bold 4.7px serif'
    c.fillText(label, x, y)
  }
}

function sunrise(c: Context) {
  paper(c, '#97c5d5')
  shape(c, 'M19 54A33 32 0 1 1 83 54', '#f4c769')
  shape(c, 'M50 0V15M12 8L25 22M77 21L92 6M1 30L15 36M87 33L100 26')
  shape(c, 'M-1 67L27 40L42 61L69 36L102 52V130H-1Z', '#869943')
  shape(c, 'M-1 89L56 52L100 83V128H0Z', '#934432')
  shape(c, 'M-3 127Q20 85 60 81Q90 77 99 59Q96 87 70 95Q37 104 35 128Z', '#f6bc56')
}

function doodle(c: Context) {
  paper(c, '#efe9db')
  c.lineWidth = 3
  shape(c, 'M20 99C1 93 13 40 33 33C54 24 73 38 80 46C96 66 73 97 55 95Z', '#8ca8d5')
  shape(c, 'M39 81C25 73 43 48 59 59C71 71 56 89 39 81Z', '#bb355a')
  shape(c, 'M62 43L68 58L78 53L72 67L78 76L65 72L58 80L60 66L51 58L62 58Z', '#f1ce6b')
}

export const drawings = {
  titanic,
  ideas,
  doodle,
  sunrise,
  coral: flower('#ee9574', '#d5b078', -0.05),
  blue: flower('#729fcc', '#dbe57d', 0.09),
  pink: flower('#e98989', '#e5c181', -0.12),
  hills,
  trail,
  cone,
  clouds,
  gallop,
  magnet,
  buddha,
  reptiles,
}

function titanic(c: Context) {
  paper(c, '#abd2d8')
  c.lineWidth = 0.55
  c.strokeStyle = '#39404b'
  shape(c, 'M0 25Q13 7 18 19Q28 0 42 21L59 24Q52 32 0 31M67 37Q83 14 92 31Q99 22 107 34V38Z', '#e3ece1')
  shape(c, 'M-2 78Q22 74 51 77T102 74V129H-2Z', '#4e909c')
  for (const x of [32, 43, 54, 65]) {
    shape(c, 'M' + x + ' 57l-1 -21h4l1 21Z', '#ad6645')
    c.fillStyle = '#313340'
    c.fillRect(x - 1, 35, 4, 6)
  }
  shape(c, 'M8 64L20 27L35 58M20 66V21M68 58L80 31L93 65M80 27V66')
  shape(c, 'M14 67V58H26V51H74V58H87V67Z', '#f3e4c9')
  shape(c, 'M4 62Q48 70 96 60L87 81H12Z', '#292d39')
  c.fillStyle = '#dec784'
  for (let i = 0; i < 32; i++) c.fillRect(12 + i * 2.4, 70, 0.89, 1.7)
  c.fillStyle = '#cbebdf'
  for (let i = 0; i < 50; i++) c.fillRect((i * 43) % 98, 82 + (i * 7) % 41, 5, 1.1)
  c.scale(1, 1.63)
  c.font = 'bold 17px serif'
  c.fillStyle = '#142f3a'
  c.fillText('TITANIC', 14, 70, 72)
}

function ideas(c: Context) {
  paper(c, '#faf4e9')
  c.scale(1, 1.65)
  c.textAlign = 'center'
  c.fillStyle = c.strokeStyle = '#3368a1'
  c.font = 'bold italic 9px cursive'
  c.fillText("JERRY’S IDEAS", 50, 15, 88)
  c.lineWidth = 0.68
  shape(c, 'M13 18Q44 17 87 18')
  c.font = 'italic 6px cursive'
  c.fillText('OOH-LA-LOVE', 50, 29)
  c.fillText('CUPIDR', 50, 40)
  c.fillText('LOVEFINDERRZ', 50, 54)
  c.strokeStyle = c.fillStyle = '#bf4144'
  c.beginPath()
  c.ellipse(50, 52, 29, 8, 0.03, 0, Math.PI * 2)
  c.stroke()
  shape(c, 'M84 36L74 44L76 40M74 44L79 43')
  c.fillText('BEST!', 86, 34)
}
