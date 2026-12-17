import { texture, type Workshop } from './workshop'
import { drawings } from './prints'

// Crop each illustration before uploading it. Only the individual prints go to the
// GPU, so the mip chain never picks up a neighboring picture at a distance.
const sheets = {
  exterior: ['chestnut', 'plaster', 'redBrick', 'cedar'],
  parents: ['mare', 'peony', 'daffodils', 'horseMagazine', 'beachChairs', 'horseSketch', 'planner', 'links', 'embroidery'],
  'parents-rug': ['medallion'],
  morty: ['saturnTrip', 'orbitComic', 'zapComic', 'saucer', 'exercise', 'robot', 'volcano', 'gecko', 'shuttle'],
  'space-rug': ['spaceRug'],
  summer: ['pop', 'palms', 'live', 'festival', 'cleats', 'kitten', 'daisy', 'doodles', 'ticket'],
  den: ['oceanLiner', 'rough', 'course', 'golfMagazine', 'strike', 'beacon', 'scorecard', 'shipPlan', 'alpine'],
  rick: ['helix', 'starChart', 'planetCalendar', 'crystals', 'jellyfish', 'radioDish', 'orbitStudy', 'floppy', 'waveform'],
  yard: ['meadow', 'shingles', 'masonry', 'earth'],
  kitchen: ['grove', 'barn', 'rocket', 'redPlate', 'goldPlate', 'tealPlate', 'cottage', 'cereal', 'berries'],
  entrance: ['oranges', 'seaside', 'letter', 'keyDish'],
  garage: ['saturn', 'orbits', 'moon', 'galaxy', 'stars', 'solar', 'meter', 'suds', 'mission'],
  dining: ['tomatoes', 'sunflowerChina', 'spaghetti', 'garlicBread'],
  lounge: ['sprig', 'orbit', 'world'],
  research: ['notes'],
  paintings: [
    'bay',
    'butterfly',
    'umbrella',
    'sunflowers',
    'fairway',
    'golfer',
    'mustard',
    'pony',
    'daisies',
  ],
  miniatures: ['wedding', 'dog', 'friends', 'aloe', 'spruce', 'sunset', 'swallowtail', 'poppies', 'wren'],
  keepsakes: ['orchard', 'ducks', 'cabin', 'lemons', 'mustangs', 'coast'],
  landscapes: ['canoe', 'boat', 'foal', 'bridge', 'lighthouse', 'pears'],
  posters: ['devil', 'mollusk', 'beach', 'vest', 'spotlight', 'blond', 'lightning', 'soccer', 'band'],
} as const

type Tile = (typeof sheets)[keyof typeof sheets][number]
type Subject = Tile | keyof typeof drawings
type Context = CanvasRenderingContext2D
const prints: Partial<Record<Subject, (c: Context) => void>> = { ...drawings }

export async function loadGallery() {
  await Promise.all(
    Object.entries(sheets).map(async ([name, names]) => {
      const sheet = new Image()
      sheet.src = `/artwork/${name}.webp`
      await sheet.decode()
      if (names.length === 1) {
        prints[names[0]] = (c) => c.drawImage(sheet, 0, 0, 100, 125)
        return
      }
      // Two square prints sit above the full-width map on the lounge sheet.
      const rows = name === 'lounge' || names.length === 4 ? 2 : 3
      const cols = name === 'lounge' ? 2 : names.length / rows
      const w = sheet.width / cols,
        h = sheet.height / rows
      names.forEach((key, index) => {
        const width = key === 'world' ? sheet.width : w,
          x = (index % cols) * w,
          y = Math.floor(index / cols) * h
        prints[key] = (c) => c.drawImage(sheet, x + 4, y + 4, width - 8, h - 8, 0, 0, 100, 125)
      })
    }),
  )
}

const frames = {
  maple: '#ca9562',
  walnut: '#90563d',
  sage: '#919162',
  crimson: '#af4642',
  rose: '#b06d65',
  pine: '#447364',
}

// Drawings share a 100 × 125 coordinate system. Insets and mitres use
// physical proportions so the rails stay the same width on all four sides.
function picture(c: Context, key: Subject, inset: number) {
  const { width, height } = c.canvas
  c.save()
  c.translate(inset, inset)
  c.scale((width - 2 * inset) / 100, (height - 2 * inset) / 125)
  c.beginPath()
  c.rect(0, 0, 100, 125)
  c.clip()
  c.lineJoin = c.lineCap = 'round'
  c.strokeStyle = '#362934'
  c.lineWidth = 1.4
  drawPrint(c, key, 100, 125)
  c.restore()
}

export function painting(
  { box, decal }: Workshop,
  x: number,
  y: number,
  z: number,
  w: number,
  h: number,
  angle: number,
  key: Subject,
  frame: keyof typeof frames = 'maple',
  mat = 0,
  depth = Math.min(0.052, w * 0.12),
) {
  const side = Math.abs(Math.sin(angle)) > 0.5
  box(x, y, z, side ? depth : w, h, side ? w : depth, frames[frame])
  const scale = key === 'gallop' ? 1000 : Math.min(760, 600 / Math.max(w, h))
  const map = texture(Math.round(w * scale), Math.round(h * scale), (c) => {
    const { width: a, height: b } = c.canvas
    const rim = Math.round(Math.min(w * 0.085, 0.045) * scale)
    c.fillStyle = frames[frame]
    c.fillRect(0, 0, a, b)
    c.fillStyle = '#ffeac35c'
    c.fill(new Path2D(`M0 0H${a}L${a - rim} ${rim}H${rim}V${b - rim}L0 ${b}Z`))
    c.fillStyle = '#48223144'
    c.fill(new Path2D(`M0 ${b}L${rim} ${b - rim}H${a - rim}V${rim}L${a} 0V${b}Z`))
    c.strokeStyle = '#482d30'
    c.lineWidth = Math.max(1.5, scale * 0.004)
    c.strokeRect(0, 0, a, b)
    c.beginPath()
    for (const i of [0, a])
      for (const j of [0, b]) {
        c.moveTo(i, j)
        c.lineTo(i ? a - rim : rim, j ? b - rim : rim)
      }
    c.stroke()
    c.fillStyle = key === 'umbrella' ? '#f5da92' : '#fff4db'
    c.fillRect(rim, rim, a - rim * 2, b - rim * 2)
    const inset = rim + mat * scale
    picture(c, key, inset)
    c.strokeRect(inset, inset, a - 2 * inset, b - 2 * inset)
    c.lineWidth *= 1.6
    c.strokeRect(rim, rim, a - 2 * rim, b - 2 * rim)
  })
  map.name = key
  const face = depth / 2 + 0.001
  decal(x + face * Math.sin(angle), y, z + face * Math.cos(angle), w - 0.009, h - 0.009, angle, map)
}

export function printTexture(key: Tile, width = 180, height = 224) {
  const map = texture(width, height, (c) => picture(c, key, 0))
  map.name = key
  return map
}

// For small illustrations composited into an existing canvas, such as pinned notes.
export function drawPrint(c: Context, key: Subject, w: number, h: number) {
  const draw = prints[key]
  if (!draw) throw new Error(`Artwork not loaded: ${key}`)
  c.save()
  c.scale(w / 100, h / 125)
  draw(c)
  c.restore()
}

export function poster(
  shop: Workshop,
  x: number,
  y: number,
  z: number,
  w: number,
  h: number,
  angle: number,
  key: Subject,
  tilt: number,
) {
  const paper = texture(Math.round((512 * w) / h), 512, (c) => {
    const { width, height } = c.canvas
    c.fillStyle = '#fff3d4'
    c.fillRect(0, 0, width, height)
    picture(c, key, key === 'devil' || key === 'mollusk' ? 14 : 0)
    c.lineWidth = 5
    c.strokeStyle = '#42313b'
    c.strokeRect(0, 0, width, height)
    for (const u of [12, width - 12])
      for (const v of [13, height - 13]) {
        c.fillStyle = '#42313b'
        c.beginPath()
        c.arc(u, v, 5, 0, 2 * Math.PI)
        c.fill()
        c.fillStyle = '#dec9ab'
        c.fillRect(u - 3, v - 3, 3, 3)
      }
  })
  paper.name = key
  shop.decal(x, y, z, w, h, angle, paper).rotateZ(-tilt)
}
