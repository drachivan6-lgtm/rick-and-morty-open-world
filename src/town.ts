import * as T from 'three'
import type { Cue } from './audio'
import { buildTown } from './town-build'
import { homeArrival, pickleStatue, portalRing, seedCount, town } from './town-plan'

type Hooks = { tell: (message: string, seconds?: number) => void; cue: (name: Cue, volume: number, rate?: number) => void }
type Point = { x: number; y: number; z: number }

const storageKey = 'garage.megaSeeds'

const swirl = {
  vertexShader: `varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
  fragmentShader: `
    varying vec2 vUv;
    uniform float time;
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

export function openWorld(scene: T.Scene, hooks: Hooks) {
  const meshes = buildTown(scene)
  const dynamic = new T.Group()
  dynamic.name = 'Open world objects'
  scene.add(dynamic)

  // ---- The portal home ----------------------------------------------------------
  const ring = new T.Group()
  ring.position.set(portalRing.x, 1.75, portalRing.z)
  ring.rotation.y = portalRing.yaw
  const frameMaterial = new T.MeshBasicMaterial({ color: '#46534a' })
  ring.add(new T.Mesh(new T.TorusGeometry(1.55, 0.22, 10, 36), frameMaterial))
  ring.add(new T.Mesh(new T.TorusGeometry(1.55, 0.07, 6, 36), new T.MeshBasicMaterial({ color: '#8dff6b' })))
  const uniforms = { time: { value: 0 } }
  const disc = new T.Mesh(
    new T.CircleGeometry(1.5, 40),
    new T.ShaderMaterial({ ...swirl, uniforms, side: T.DoubleSide }),
  )
  ring.add(disc)
  for (const s of [-1, 1]) {
    const foot = new T.Mesh(new T.BoxGeometry(0.5, 1.8, 0.5), frameMaterial)
    foot.position.set(0, -0.85 - 0.0, 0)
    foot.position.set(s * 1.7, -0.85, 0)
    ring.add(foot)
  }
  const plate = new T.Mesh(new T.PlaneGeometry(2.4, 0.5), new T.MeshBasicMaterial({ color: '#17261c' }))
  plate.position.set(0, -1.95, 0.3)
  dynamic.add(ring)

  // ---- Mega Seeds ---------------------------------------------------------------
  const found = new Set<number>()
  try {
    for (const i of JSON.parse(localStorage.getItem(storageKey) ?? '[]') as number[]) {
      if (Number.isInteger(i) && i >= 0 && i < seedCount) found.add(i)
    }
  } catch {
    // Storage may be blocked. Progress then lasts for the session only.
  }
  const save = () => {
    try {
      localStorage.setItem(storageKey, JSON.stringify([...found]))
    } catch {
      // See above.
    }
  }
  const seedGeometry = new T.SphereGeometry(0.17, 12, 9)
  seedGeometry.scale(1, 1.5, 1)
  const seedMaterial = new T.MeshBasicMaterial({ color: '#ffd84a' })
  const haloGeometry = new T.TorusGeometry(0.5, 0.03, 6, 24)
  const haloMaterial = new T.MeshBasicMaterial({ color: '#fff7b0' })
  const beamGeometry = new T.CylinderGeometry(0.07, 0.07, 40, 8, 1, true)
  const beamMaterial = new T.MeshBasicMaterial({
    color: '#fff08a',
    transparent: true,
    opacity: 0.3,
    blending: T.AdditiveBlending,
    depthWrite: false,
    fog: false,
  })
  const seeds = town.seeds.map((seed, index) => {
    const group = new T.Group()
    group.position.set(seed.x, 0, seed.z)
    const core = new T.Mesh(seedGeometry, seedMaterial)
    const halo = new T.Mesh(haloGeometry, haloMaterial)
    const beam = new T.Mesh(beamGeometry, beamMaterial)
    beam.position.y = 20
    group.add(core, halo, beam)
    group.visible = !found.has(index)
    dynamic.add(group)
    return { ...seed, group, core, halo }
  })

  // ---- HUD ----------------------------------------------------------------------
  const hud = document.createElement('div')
  hud.id = 'quest'
  hud.hidden = true
  hud.innerHTML =
    '<div class="title">MEGA SEEDS <b></b></div><div class="compass"><svg viewBox="0 0 24 24" aria-hidden="true">' +
    '<path d="M12 2 19 20 12 16 5 20Z"/></svg><span></span></div>'
  document.body.append(hud)
  const counter = hud.querySelector('b')!
  const arrow = hud.querySelector('svg')!
  const distance = hud.querySelector('.compass span')!
  let shown = ''

  function collect(index: number) {
    found.add(index)
    save()
    seeds[index].group.visible = false
    hooks.cue('tune', 0.7, 1 + found.size * 0.04)
    if (found.size === seedCount) {
      hooks.cue('claps', 0.55)
      hooks.tell('All 12 Mega Seeds! Rick: “Wubba lubba dub dub, Morty. Now let’s never talk about this.”', 7)
    } else {
      hooks.tell(`Mega Seed ${found.size}/${seedCount} · found near ${seeds[index].name}`, 3.2)
    }
  }

  let welcomed = found.size > 0
  let previousSide = 0

  return {
    meshes,
    get found() {
      return found.size
    },
    // Called every frame. Returns 'home' when the player walks into the portal.
    update(time: number, player: Point, yaw: number, playing: boolean, reduced: boolean): 'home' | undefined {
      uniforms.time.value = reduced ? 0 : time
      hud.hidden = !playing
      let nearest = -1
      let best = Infinity
      for (const [i, seed] of seeds.entries()) {
        if (found.has(i)) continue
        const dx = seed.x - player.x
        const dz = seed.z - player.z
        const d = Math.hypot(dx, dz)
        if (d < best) {
          best = d
          nearest = i
        }
        if (d < 1.7 && Math.abs(player.y - 1.2) < 2.2 && playing) collect(i)
        if (seed.group.visible && d < 140) {
          const bob = reduced ? 0 : Math.sin(time * 2 + i) * 0.12
          seed.core.position.y = 1.15 + bob
          seed.halo.position.y = 1.15 + bob
          seed.core.rotation.y = reduced ? 0 : time * 1.4
          seed.halo.rotation.set(Math.PI / 2 + (reduced ? 0 : Math.sin(time + i) * 0.3), 0, reduced ? 0 : time * 2)
        }
      }
      if (playing) {
        const text = `${found.size}/${seedCount}`
        if (counter.textContent !== text) counter.textContent = text
        const line = nearest < 0 ? 'ALL FOUND' : Math.round(best) + ' m'
        if (distance.textContent !== line) distance.textContent = line
        arrow.style.visibility = nearest < 0 ? 'hidden' : 'visible'
        if (nearest >= 0) {
          const dx = seeds[nearest].x - player.x
          const dz = seeds[nearest].z - player.z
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
      // Walk into the ring from the plaza side to go home.
      const side = Math.sign(player.x - portalRing.x)
      const lateral = Math.abs(player.z - portalRing.z)
      let result: 'home' | undefined
      if (playing && previousSide > 0 && side <= 0 && lateral < 1.35 && Math.abs(player.x - portalRing.x) < 1.5) result = 'home'
      previousSide = Math.abs(player.x - portalRing.x) < 3 && lateral < 3 ? side : 0
      return result
    },
    hint(player: Point) {
      if (Math.hypot(player.x - portalRing.x, player.z - portalRing.z) < 3.4) return 'E · Step through the portal home'
      if (Math.hypot(player.x - pickleStatue.x, player.z - pickleStatue.z) < 5) return 'E · Read the plaque'
      for (const p of places) if (Math.hypot(player.x - p.x, player.z - p.z) < p.r) return p.hint
      return ''
    },
    use(player: Point): 'home' | 'info' | false {
      if (Math.hypot(player.x - portalRing.x, player.z - portalRing.z) < 3.4) return 'home'
      if (Math.hypot(player.x - pickleStatue.x, player.z - pickleStatue.z) < 5) {
        hooks.tell('“I turned myself into a pickle, Morty! Boom! Big reveal: I’m a pickle.” — Pickle Rick, 3 m tall, in bronze-ish stone.', 5.5)
        return 'info'
      }
      for (const p of places) {
        if (Math.hypot(player.x - p.x, player.z - p.z) < p.r) {
          hooks.tell(p.msg, 5)
          return 'info'
        }
      }
      return false
    },
    arrival: homeArrival,
    reset() {
      found.clear()
      save()
      for (const s of seeds) s.group.visible = true
    },
  }
}
