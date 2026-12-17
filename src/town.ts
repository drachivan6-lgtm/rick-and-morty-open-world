import * as T from 'three'
import type { Cue } from './audio'
import { buildDimensions } from './dimension-build'
import { buildTown } from './town-build'
import { crystalsPerDimension, dimensionAt, dimensions, homeArrival, pickleStatue, playBounds, portalRing, seedCount, town, townSolids } from './town-plan'

type Hooks = { tell: (message: string, seconds?: number) => void; cue: (name: Cue, volume: number, rate?: number) => void }
type Point = { x: number; y: number; z: number }
// Where a portal puts the player down, and which way they face (yaw 0 looks toward -z).
export type Warp = { x: number; z: number; yaw: number; message: string }

const seedKey = 'garage.megaSeeds'
const crystalKey = 'garage.schmeckles'
const bestKey = 'garage.rushBest'
const skyDefault = '#b1d9fa'

const swirl = {
  vertexShader: `varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
  fragmentShader: `
    varying vec2 vUv;
    uniform float time;
    uniform vec3 tint;
    uniform float recolor;
    void main(){
      vec2 p = vUv*2.-1.;
      float r = length(p);
      if (r > 1.) discard;
      float a = atan(p.y, p.x);
      float w = a*3. - time*2.2 + r*7.;
      float wave = .5+.5*sin(w*2. + 9.*r - time*3.);
      float foam = .5+.5*cos(w + 40.*r + time);
      vec3 col = mix(vec3(.02,.32,.07), vec3(.3,1.,.14), wave*.6+foam*.4);
      col += .55*pow(wave,6.)*vec3(.6,1.,.3);
      col = mix(vec3(.85,1.,.55), col, smoothstep(0.,.3,r));
      col += vec3(.5,1.,.2)*smoothstep(.82,1.,r)*.7;
      col = mix(col, vec3(dot(col, vec3(.3,.6,.1)))*tint*1.5, recolor);
      gl_FragColor = vec4(col,1.);
      #include <colorspace_fragment>
    }`,
}

// Spots with a line of flavour to read. The door positions follow the plan.
const places = [
  { x: 84, z: 20.2, r: 3.4, hint: 'E · Blips and Chitz', msg: 'Blips and Chitz is closed. Someone left Roy: A Life Well Lived running on every cabinet.' },
  { x: 101, z: 20.2, r: 3.4, hint: 'E · Interdimensional Cable', msg: '“Ants in My Eyes Johnson” is playing on every screen in the window.' },
  { x: 118, z: 20.2, r: 3.4, hint: 'E · Szechuan Sauce Shack', msg: 'Sold out. A note on the door reads: “No, Rick. Not even for the finale.”' },
  { x: 160, z: 23.6, r: 4.2, hint: 'E · Harry Herpson High', msg: 'Harry Herpson High. Morty’s school, locked up tight. Even the vice principal’s car is gone.' },
  { x: 11, z: 71, r: 4, hint: 'E · Look at the pond', msg: 'A single duck watches you. It does not blink. You decide not to ask what it knows.' },
]

// Episode references. Press E at each one. Zone -1 is the town, 0..2 are the dimensions.
type Egg = { zone: number; dx: number; dz: number; shape: 'ball' | 'box' | 'cone' | 'ring'; color: string; name: string; msg: string }
const eggs: Egg[] = [
  { zone: -1, dx: 92, dz: 49, shape: 'ball', color: '#f08ab0', name: 'Plumbus', msg: 'A plumbus. Everyone has one at home. First you take the dinglebop, then you smooth it out with a bunch of schleem…' },
  { zone: -1, dx: 110, dz: 49, shape: 'box', color: '#46c8f0', name: 'Meeseeks Box', msg: '“I’m Mr. Meeseeks! Look at me!” Press the button, make a wish. Keep it simple, like “take two strokes off my golf game”.' },
  { zone: -1, dx: 120, dz: 46, shape: 'box', color: '#d8402a', name: 'Szechuan Sauce', msg: 'Szechuan dipping sauce, 1998. Rick would burn this whole town for it.' },
  { zone: -1, dx: 122, dz: 40, shape: 'cone', color: '#f2d24a', name: 'Mr. Poopybutthole', msg: '“Ooh-wee! Hey, Morty!” Mr. Poopybutthole’s bench. He promises he is not a hallucination. Probably.' },
  { zone: 0, dx: 9, dz: 30, shape: 'ring', color: '#9fe8ff', name: 'Council of Ricks', msg: 'The Council of Ricks table. Seven chairs for the Smartest Ricks. No Mortys allowed. That’s the point.' },
  { zone: 1, dx: 9, dz: 30, shape: 'ball', color: '#d05a7a', name: 'Rick Potion #9', msg: 'Rick Potion #9. A flu cure that turned all of Earth into Cronenbergs. Rick: “Just pretend it never happened.”' },
  { zone: 2, dx: -9, dz: 30, shape: 'cone', color: '#d86a24', name: 'Raising Gazorpazorp', msg: 'Raising Gazorpazorp. Morty Jr. grew up here in a week and was not at all how Morty hoped.' },
]
const eggKey = 'garage.eggs'

// Rick's Rush: a sprint along the streets, through every ring before the clock runs out.
const rushStart = { x: 86, z: 48 }
const rushPoints = [
  [70, 38], [70, 18], [50, 13.7], [20, 13.7], [-15, 13.7], [20, 13.7], [50, 13.7], [70, 18], [78, 38],
]
const rushLimit = 60

function label(text: string, color: string) {
  const canvas = document.createElement('canvas')
  canvas.width = 512
  canvas.height = 128
  const c = canvas.getContext('2d')!
  c.fillStyle = '#10171a'
  c.fillRect(0, 0, 512, 128)
  c.strokeStyle = color
  c.lineWidth = 8
  c.strokeRect(6, 6, 500, 116)
  c.fillStyle = color
  c.font = '700 44px "Barlow Condensed", sans-serif'
  c.textAlign = 'center'
  c.textBaseline = 'middle'
  c.fillText(text.toUpperCase(), 256, 68, 480)
  const map = new T.CanvasTexture(canvas)
  map.colorSpace = T.SRGBColorSpace
  const mesh = new T.Mesh(new T.PlaneGeometry(3, 0.75), new T.MeshBasicMaterial({ map, side: T.DoubleSide }))
  return mesh
}

export function openWorld(scene: T.Scene, hooks: Hooks) {
  const meshes = [...buildTown(scene), ...buildDimensions(scene)]
  const dynamic = new T.Group()
  dynamic.name = 'Open world objects'
  scene.add(dynamic)
  const clockUniform = { value: 0 }

  // ---- Portals ------------------------------------------------------------------
  // `n` points to the side a player walks in from. Crossing the plane in the ring's
  // opening takes the warp.
  type Portal = { x: number; z: number; nx: number; nz: number; hint: string; warp: Warp; off?: boolean }
  const portals: Portal[] = []
  const frameMaterial = new T.MeshBasicMaterial({ color: '#46534a' })
  function ring(x: number, z: number, yaw: number, tint: [number, number, number] | null, title: string, titleColor: string) {
    const group = new T.Group()
    group.position.set(x, 1.75, z)
    group.rotation.y = yaw
    group.add(new T.Mesh(new T.TorusGeometry(1.55, 0.22, 10, 36), frameMaterial))
    const glow = tint ? new T.Color(tint[0], tint[1], tint[2]).getStyle() : '#8dff6b'
    group.add(new T.Mesh(new T.TorusGeometry(1.55, 0.07, 6, 36), new T.MeshBasicMaterial({ color: glow })))
    group.add(
      new T.Mesh(
        new T.CircleGeometry(1.5, 40),
        new T.ShaderMaterial({
          ...swirl,
          uniforms: { time: clockUniform, tint: { value: new T.Vector3(...(tint ?? [1, 1, 1])) }, recolor: { value: tint ? 0.88 : 0 } },
          side: T.DoubleSide,
        }),
      ),
    )
    for (const s of [-1, 1]) {
      const foot = new T.Mesh(new T.BoxGeometry(0.5, 1.8, 0.5), frameMaterial)
      foot.position.set(s * 1.7, -0.85, 0)
      group.add(foot)
    }
    const sign = label(title, titleColor)
    sign.position.set(0, 2.55, 0)
    group.add(sign)
    dynamic.add(group)
    return group
  }

  ring(portalRing.x, portalRing.z, portalRing.yaw, null, 'Home', '#8dff6b')
  portals.push({
    x: portalRing.x,
    z: portalRing.z,
    nx: 1,
    nz: 0,
    hint: 'E · Step through the portal home',
    warp: { x: homeArrival.x, z: homeArrival.z, yaw: 0.88, message: 'Home again. The seeds are still out there.' },
  })
  dimensions.forEach((d) => {
    ring(d.entry.x, d.entry.z, 0, d.tint, d.name, '#ffffff')
    portals.push({
      x: d.entry.x,
      z: d.entry.z,
      nx: 0,
      nz: 1,
      hint: 'E · Step through to ' + d.name,
      warp: { x: d.spawn.x, z: d.spawn.z, yaw: 0, message: d.name + '. ' + d.line },
    })
    ring(d.exit.x, d.exit.z, 0, d.tint, 'Back to town', '#8dff6b')
    portals.push({
      x: d.exit.x,
      z: d.exit.z,
      nx: 0,
      nz: -1,
      hint: 'E · Step through back to town',
      warp: { x: d.entry.x, z: d.entry.z + 3.2, yaw: Math.PI, message: 'Back in town.' },
    })
  })
  // ---- Portal gun: a free-standing portal wherever the player stands -------------
  const modes = [
    { name: 'Lab (walls)', warp: undefined as Warp | undefined, tint: [0.4, 1, 0.3] as [number, number, number] },
    ...dimensions.map((d) => ({
      name: d.name,
      warp: { x: d.spawn.x, z: d.spawn.z, yaw: 0, message: d.name + '. ' + d.line } as Warp,
      tint: d.tint,
    })),
    { name: 'Town plaza', warp: { x: 98, z: 38.5, yaw: Math.PI, message: 'Back in the plaza.' } as Warp, tint: [0.4, 1, 0.3] as [number, number, number] },
  ]
  let mode = 0
  const gunRing = ring(0, 0, 0, [1, 1, 1], '', '#fff')
  gunRing.remove(gunRing.children[gunRing.children.length - 1])
  gunRing.visible = false
  const gunPortal: Portal = { x: 0, z: 0, nx: 0, nz: 1, hint: 'E · Step through the gun portal', warp: modes[1].warp!, off: true }
  portals.push(gunPortal)
  let gunUntil = 0
  const gun = {
    get mode() {
      return mode
    },
    get label() {
      return modes[mode].name
    },
    cycle() {
      mode = (mode + 1) % modes.length
      return mode === 0 ? 'Portal gun: lab portals on walls' : 'Portal gun set to ' + modes[mode].name + '. Click to open a portal.'
    },
    // Opens the portal a few metres ahead of the player, facing them.
    fire(player: Point, yaw: number, time: number): string | undefined {
      const here = dimensionAt(player.x, player.z)
      if (here < 0 && player.z < 8 && Math.abs(player.x) < 45) return 'Step outside first'
      const fx = -Math.sin(yaw)
      const fz = -Math.cos(yaw)
      const room = playBounds(player.x, player.z)
      for (const reach of [3.6, 2.8, 2.2]) {
        const x = player.x + fx * reach
        const z = player.z + fz * reach
        if (x < room.west + 2 || x > room.east - 2 || z < room.north + 2 || z > room.south - 2) continue
        if (townSolids.some((o) => Math.abs(x - o[0]) < o[3] / 2 + 1.6 && Math.abs(z - o[2]) < o[5] / 2 + 1.6)) continue
        const m = modes[mode]
        gunPortal.x = x
        gunPortal.z = z
        gunPortal.nx = -fx
        gunPortal.nz = -fz
        gunPortal.warp = m.warp!
        gunPortal.off = false
        gunRing.position.set(x, 1.75, z)
        gunRing.rotation.y = Math.atan2(-fx, -fz)
        const swirlMaterial = (gunRing.children[2] as T.Mesh).material as T.ShaderMaterial
        swirlMaterial.uniforms.tint.value.set(...m.tint)
        swirlMaterial.uniforms.recolor.value = mode === 0 || mode === modes.length - 1 ? 0 : 0.88
        ;((gunRing.children[1] as T.Mesh).material as T.MeshBasicMaterial).color.setRGB(...m.tint)
        gunRing.visible = true
        gunUntil = time + 90
        return undefined
      }
      return 'No room for a portal here'
    },
    close() {
      gunPortal.off = true
      gunRing.visible = false
    },
    expire(time: number) {
      if (!gunPortal.off && time > gunUntil) gun.close()
    },
  }
  const sides = portals.map(() => 0)

  // ---- Collectibles -------------------------------------------------------------
  function load(key: string, max: number) {
    const set = new Set<number>()
    try {
      for (const i of JSON.parse(localStorage.getItem(key) ?? '[]') as number[]) {
        if (Number.isInteger(i) && i >= 0 && i < max) set.add(i)
      }
    } catch {
      // Storage may be blocked. Progress then lasts for the session only.
    }
    return set
  }
  function save(key: string, set: Set<number>) {
    try {
      localStorage.setItem(key, JSON.stringify([...set]))
    } catch {
      // See above.
    }
  }
  const seedsFound = load(seedKey, seedCount)
  const crystalsFound = load(crystalKey, dimensions.length * crystalsPerDimension)

  const seedGeometry = new T.SphereGeometry(0.17, 12, 9)
  seedGeometry.scale(1, 1.5, 1)
  const seedMaterial = new T.MeshBasicMaterial({ color: '#ffd84a' })
  const crystalGeometry = new T.OctahedronGeometry(0.3, 0)
  crystalGeometry.scale(1, 1.6, 1)
  const haloGeometry = new T.TorusGeometry(0.5, 0.03, 6, 24)
  const haloMaterial = new T.MeshBasicMaterial({ color: '#fff7b0' })
  const beamGeometry = new T.CylinderGeometry(0.07, 0.07, 40, 8, 1, true)
  const beamMaterial = (color: string) =>
    new T.MeshBasicMaterial({ color, transparent: true, opacity: 0.3, blending: T.AdditiveBlending, depthWrite: false, fog: false })

  type Item = { x: number; z: number; name: string; zone: number; id: number; group: T.Group; core: T.Mesh; halo: T.Mesh }
  const items: Item[] = []
  function addItem(x: number, z: number, name: string, zone: number, id: number, geometry: T.BufferGeometry, material: T.Material, beam: T.Material, found: boolean) {
    const group = new T.Group()
    group.position.set(x, 0, z)
    const core = new T.Mesh(geometry, material)
    const halo = new T.Mesh(haloGeometry, haloMaterial)
    const column = new T.Mesh(beamGeometry, beam)
    column.position.y = 20
    group.add(core, halo, column)
    group.visible = !found
    dynamic.add(group)
    items.push({ x, z, name, zone, id, group, core, halo })
  }
  const seedBeam = beamMaterial('#fff08a')
  town.seeds.forEach((s, i) => addItem(s.x, s.z, s.name, -1, i, seedGeometry, seedMaterial, seedBeam, seedsFound.has(i)))
  dimensions.forEach((d, zone) => {
    const color = new T.Color(d.tint[0], d.tint[1], d.tint[2])
    const material = new T.MeshBasicMaterial({ color })
    const beam = beamMaterial(color.getStyle())
    d.crystals.forEach((c, k) => {
      const id = zone * crystalsPerDimension + k
      addItem(c.x, c.z, 'a Schmeckle', zone, id, crystalGeometry, material, beam, crystalsFound.has(id))
    })
  })
  const countIn = (zone: number) => items.filter((it) => it.zone === zone && !it.group.visible).length
  const sizeOf = (zone: number) => (zone < 0 ? seedCount : crystalsPerDimension)

  // ---- HUD ----------------------------------------------------------------------
  const hud = document.createElement('div')
  hud.id = 'quest'
  hud.hidden = true
  hud.innerHTML =
    '<div class="title"><span class="what"></span> <b></b></div><div class="compass"><svg viewBox="0 0 24 24" aria-hidden="true">' +
    '<path d="M12 2 19 20 12 16 5 20Z"/></svg><span class="far"></span></div><div class="rush" hidden></div>'
  document.body.append(hud)
  const what = hud.querySelector('.what')!
  const counter = hud.querySelector('b')!
  const arrow = hud.querySelector('svg')!
  const distance = hud.querySelector('.far')!
  const rushLine = hud.querySelector<HTMLElement>('.rush')!
  let shown = ''

  function collect(item: Item) {
    item.group.visible = false
    hooks.cue('tune', 0.7, 1 + countIn(item.zone) * 0.05)
    if (item.zone < 0) {
      seedsFound.add(item.id)
      save(seedKey, seedsFound)
      if (seedsFound.size === seedCount) {
        hooks.cue('claps', 0.55)
        hooks.tell('All 12 Mega Seeds! Rick: “Wubba lubba dub dub, Morty. Now let’s never talk about this.”', 7)
      } else {
        hooks.tell(`Mega Seed ${seedsFound.size}/${seedCount} · found near ${item.name}`, 3.2)
      }
      return
    }
    crystalsFound.add(item.id)
    save(crystalKey, crystalsFound)
    const d = dimensions[item.zone]
    const got = countIn(item.zone)
    if (got === crystalsPerDimension) {
      hooks.cue('claps', 0.5)
      const all = dimensions.every((_, z) => countIn(z) === crystalsPerDimension)
      hooks.tell(
        all
          ? 'Every dimension cleared. Rick: “That’s the whole multiverse, Morty. Mostly. Don’t check.”'
          : `${d.name} cleared! Every Schmeckle is in your pocket. Step through the ring to head back.`,
        7,
      )
    } else {
      hooks.tell(`Schmeckle ${got}/${crystalsPerDimension} · ${d.name}`, 2.6)
    }
  }

  // ---- Rick's Rush --------------------------------------------------------------
  let best = 0
  try {
    best = Number(localStorage.getItem(bestKey)) || 0
  } catch {
    // Without storage the record lasts for the session.
  }
  const rush = { on: false, start: 0, next: 0 }
  const gate = new T.Group()
  gate.add(new T.Mesh(new T.TorusGeometry(2.4, 0.16, 8, 28), new T.MeshBasicMaterial({ color: '#ffd84a' })))
  gate.add(new T.Mesh(beamGeometry, beamMaterial('#ffd84a')))
  gate.children[1].position.y = 20 - 2.4
  gate.visible = false
  dynamic.add(gate)
  const post = new T.Group()
  post.position.set(rushStart.x, 0, rushStart.z)
  const column = new T.Mesh(new T.BoxGeometry(0.5, 2.2, 0.5), new T.MeshBasicMaterial({ color: '#46534a' }))
  column.position.y = 1.1
  post.add(column)
  const flag = label("Rick's Rush", '#ffd84a')
  flag.position.y = 2.7
  post.add(flag)
  dynamic.add(post)
  function placeGate() {
    const [x, z] = rushPoints[rush.next]
    const [px, pz] = rush.next === 0 ? [rushStart.x, rushStart.z] : rushPoints[rush.next - 1]
    gate.position.set(x, 2.4, z)
    gate.rotation.y = Math.atan2(x - px, z - pz)
    gate.visible = true
  }
  function endRush() {
    rush.on = false
    gate.visible = false
    rushLine.hidden = true
  }
  function startRush(time: number) {
    rush.on = true
    rush.start = time
    rush.next = 0
    placeGate()
    hooks.cue('draw', 0.4, 1.3)
    hooks.tell(`Rick’s Rush! Sprint through every ring in ${rushLimit} seconds. Go go go!`, 4)
  }

  // ---- Episode references -------------------------------------------------------
  const eggsFound = load(eggKey, eggs.length)
  const eggSpots = eggs.map((e) => {
    const d = e.zone < 0 ? undefined : dimensions[e.zone]
    const x = (d ? d.cx : 0) + e.dx
    const z = (d ? d.cz : 0) + e.dz
    const g = new T.Group()
    g.position.set(x, 0, z)
    const base = new T.Mesh(new T.CylinderGeometry(0.7, 0.8, 0.5, 12), new T.MeshBasicMaterial({ color: '#46534a' }))
    base.position.y = 0.25
    g.add(base)
    const geo =
      e.shape === 'ball' ? new T.SphereGeometry(0.45, 14, 10)
      : e.shape === 'box' ? new T.BoxGeometry(0.8, 0.8, 0.8)
      : e.shape === 'cone' ? new T.ConeGeometry(0.4, 1, 10)
      : new T.TorusGeometry(0.45, 0.14, 8, 18)
    const prize = new T.Mesh(geo, new T.MeshBasicMaterial({ color: e.color }))
    prize.position.y = 1.1
    g.add(prize)
    const sign = label(e.name, '#ffffff')
    sign.scale.setScalar(0.7)
    sign.position.y = 2.1
    g.add(sign)
    dynamic.add(g)
    return { x, z, prize }
  })
  const atEgg = (player: Point) => eggs.findIndex((e, i) => dimensionAt(player.x, player.z) === e.zone && near(player, eggSpots[i], 2.6))

  let welcomed = seedsFound.size > 0
  let zone = -1
  function setZone(next: number) {
    zone = next
    for (const sky of (scene.userData.skyMeshes ?? []) as T.Object3D[]) sky.visible = next < 0
    const fog = scene.fog as T.FogExp2 | null
    if (next < 0) {
      scene.background = null
      fog?.color.set(skyDefault)
    } else {
      scene.background = new T.Color(dimensions[next].sky)
      fog?.color.set(dimensions[next].fog)
    }
  }
  const near = (player: Point, p: { x: number; z: number }, r: number) => Math.hypot(player.x - p.x, player.z - p.z) < r

  return {
    meshes,
    get found() {
      return seedsFound.size
    },
    // Called every frame. Returns a warp when the player walks through a ring.
    update(time: number, player: Point, yaw: number, playing: boolean, reduced: boolean): Warp | undefined {
      clockUniform.value = reduced ? 0 : time
      hud.hidden = !playing
      const here = dimensionAt(player.x, player.z)
      if (here !== zone) {
        setZone(here)
        if (rush.on) endRush()
      }
      let nearest: Item | undefined
      let nearestDistance = Infinity
      for (const item of items) {
        if (item.zone !== here) continue
        const found = !item.group.visible
        const d = Math.hypot(item.x - player.x, item.z - player.z)
        if (found) continue
        if (d < nearestDistance) {
          nearestDistance = d
          nearest = item
        }
        if (d < 1.7 && Math.abs(player.y - 1.2) < 2.2 && playing) collect(item)
        if (d < 140) {
          const bob = reduced ? 0 : Math.sin(time * 2 + item.id) * 0.12
          item.core.position.y = 1.15 + bob
          item.halo.position.y = 1.15 + bob
          item.core.rotation.y = reduced ? 0 : time * 1.4
          item.halo.rotation.set(Math.PI / 2 + (reduced ? 0 : Math.sin(time + item.id) * 0.3), 0, reduced ? 0 : time * 2)
        }
      }
      if (playing) {
        const total = sizeOf(here)
        const title = here < 0 ? 'MEGA SEEDS' : dimensions[here].name.toUpperCase() + ' · SCHMECKLES'
        if (what.textContent !== title) what.textContent = title
        const text = `${countIn(here)}/${total}`
        if (counter.textContent !== text) counter.textContent = text
        const line = !nearest ? 'ALL FOUND' : Math.round(nearestDistance) + ' m'
        if (distance.textContent !== line) distance.textContent = line
        arrow.style.visibility = nearest ? 'visible' : 'hidden'
        if (nearest) {
          const dx = nearest.x - player.x
          const dz = nearest.z - player.z
          const s = Math.sin(yaw)
          const c = Math.cos(yaw)
          const ahead = -dx * s - dz * c
          const right = dx * c - dz * s
          const angle = Math.round((Math.atan2(right, ahead) * 180) / Math.PI)
          const css = `rotate(${angle}deg)`
          if (shown !== css) arrow.style.transform = shown = css
        }
      }
      if (playing && !welcomed && (player.x < -38 || player.x > 54 || player.z > 20)) {
        welcomed = true
        hooks.tell('Rick: “Morty! Twelve Mega Seeds, scattered all over town. Follow the glow. Don’t be a Jerry about it.”', 6.5)
      }
      if (!reduced) for (const s of eggSpots) s.prize.rotation.y = time * 1.2
      // Rick's Rush.
      if (rush.on && playing) {
        const elapsed = time - rush.start
        const [x, z] = rushPoints[rush.next]
        if (Math.hypot(player.x - x, player.z - z) < 3.4 && player.y < 3.4) {
          hooks.cue('tune', 0.5, 1 + rush.next * 0.06)
          rush.next++
          if (rush.next === rushPoints.length) {
            const record = !best || elapsed < best
            if (record) {
              best = elapsed
              try {
                localStorage.setItem(bestKey, String(best))
              } catch {
                // Session only.
              }
            }
            endRush()
            hooks.cue('claps', 0.5)
            hooks.tell(`Rush done in ${elapsed.toFixed(1)} s${record ? ' · new record!' : ' · record ' + best.toFixed(1) + ' s'}`, 6)
          } else placeGate()
        } else if (elapsed > rushLimit) {
          endRush()
          hooks.tell('Too slow. Rick: “Morty, I’ve seen glaciers with better cardio.”', 5)
        } else {
          rushLine.hidden = false
          rushLine.textContent = `RUSH ${elapsed.toFixed(1)} s · ${rush.next}/${rushPoints.length}`
        }
      }
      // Walking through a ring from its open side takes the warp.
      let result: Warp | undefined
      gun.expire(time)
      for (const [i, p] of portals.entries()) {
        if (p.off) {
          sides[i] = 0
          continue
        }
        const dx = player.x - p.x
        const dz = player.z - p.z
        const along = dx * p.nx + dz * p.nz
        const across = Math.abs(-dx * p.nz + dz * p.nx)
        const side = Math.sign(along)
        if (playing && sides[i] > 0 && side <= 0 && across < 1.35 && Math.abs(along) < 1.5) result = p.warp
        sides[i] = Math.abs(along) < 3 && across < 3 ? side : 0
      }
      if (result) {
        sides.fill(0)
        if (rush.on) endRush()
      }
      return result
    },
    hint(player: Point) {
      for (const p of portals) if (!p.off && near(player, p, 3.4)) return p.hint
      if (near(player, rushStart, 3.2)) return rush.on ? 'E · Stop the rush' : 'E · Start Rick’s Rush' + (best ? ` (record ${best.toFixed(1)} s)` : '')
      const egg = atEgg(player)
      if (egg >= 0) return 'E · ' + eggs[egg].name + (eggsFound.has(egg) ? '' : ' (new!)')
      if (near(player, pickleStatue, 5)) return 'E · Read the plaque'
      for (const p of places) if (near(player, p, p.r)) return p.hint
      return ''
    },
    use(player: Point, time: number): Warp | 'info' | false {
      for (const p of portals) if (!p.off && near(player, p, 3.4)) return p.warp
      if (near(player, rushStart, 3.2)) {
        if (rush.on) {
          endRush()
          hooks.tell('Rush stopped.', 2)
        } else startRush(time)
        return 'info'
      }
      const egg = atEgg(player)
      if (egg >= 0) {
        if (eggsFound.has(egg)) hooks.tell(eggs[egg].msg, 6.5)
        else {
          eggsFound.add(egg)
          save(eggKey, eggsFound)
          hooks.cue(eggsFound.size === eggs.length ? 'claps' : 'tune', 0.6, 1.2)
          hooks.tell(`References ${eggsFound.size}/${eggs.length} · ${eggs[egg].msg}`, 7)
        }
        return 'info'
      }
      if (near(player, pickleStatue, 5)) {
        hooks.tell('“I turned myself into a pickle, Morty! Boom! Big reveal: I’m a pickle.” — Pickle Rick, 3 m tall, in bronze-ish stone.', 5.5)
        return 'info'
      }
      for (const p of places) {
        if (near(player, p, p.r)) {
          hooks.tell(p.msg, 5)
          return 'info'
        }
      }
      return false
    },
    gun,
    arrival: homeArrival,
    reset() {
      seedsFound.clear()
      eggsFound.clear()
      save(eggKey, eggsFound)
      crystalsFound.clear()
      save(seedKey, seedsFound)
      save(crystalKey, crystalsFound)
      for (const it of items) it.group.visible = true
    },
  }
}
