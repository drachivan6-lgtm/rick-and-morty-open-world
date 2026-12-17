import type { Mixer } from './audio'
import type { loadArt } from './art'
import type { houseActions } from './house-actions'
import type { KitchenWalk } from './kitchen-walk'
import type { LabActions } from './lab-actions'
import type { Point, Passage } from './portals'
import { cruiser, mugPosition, type Room } from './layout'
import { cupboard, drawers, front, patio, refrigerator, shed, shedDoors, wing } from './house-plan'
import { balcony, deckStart, level } from './upstairs-plan'
import { streetLimits } from './block'
import { insideDen, television } from './jerry-routine'
import { display } from './media'
import {
  analyzer, centrifuge, consolePosition, controlChair, pitcherBed, reader, sampler, specimen, switchboard, tank,
} from './underground-plan'

type House = ReturnType<typeof houseActions>
type Art = Awaited<ReturnType<typeof loadArt>>
const vary = () => 0.94 + Math.random() * 0.12
const variants = [0, 1, 2, 3] as const

// Positions here use the physics capsule center, 0.9 m above the soles.
export function zone({ x, y, z }: Point) {
  if (Math.abs(x) < 3.4 && z > -5.8 && z < 4.1) return 'garage'
  if (Math.abs(x - shed[0]) < shed[3] / 2 && Math.abs(z - shed[2]) < shed[5] / 2) return 'shed'
  if (x > wing.west && x < wing.east && y > level && z > deckStart) return 'deck'
  if (x > 3.4 && x < wing.east && z > -15.52 && z < (x > wing.west ? 0.92 : front[2])) return 'house'
  return 'outside'
}

export function surface(room: Room, p: Point) {
  if (room === 'lab') return 'alloy'
  const { x, y, z } = p
  switch (zone(p)) {
    case 'garage': return 'stone'
    case 'deck':
    case 'shed': return 'timber'
    case 'house':
      if (y > level && (z < -10.48 || z > -8.6)) return 'soft'
      if (insideDen(p) || (x > 19 && z > -8.6) || (x > 7.5 && x < 17.4 && z < -8.6) ||
          (Math.abs(x - front[0]) < 0.89 && Math.abs(z + 5.04) < 2.36)) return 'soft'
      return 'timber'
    case 'outside':
      if (z >= streetLimits.near || (z > 0 && Math.abs(x) < 3.4) ||
          (z > front[2] && Math.abs(x - front[0]) < 0.96) ||
          (x > 9.56 && x < 16.94 && z > -18.83 && z < -15.5) ||
          (Math.abs(x + 4.1) < 0.56 && z > -18.3)) return 'stone'
      return 'lawn'
  }
}

export class Soundscape {
  private stride = 0.72
  private foot = 1
  private variant = 0
  private fall = 0
  private nextBird = 2.8
  private previous = new Map<string, number | boolean>()
  private lastRoom: Room = 'garage'

  constructor(private mix: Mixer, private house: House, private lab: LabActions,
    private walk: KitchenWalk, private art: Art) {}

  private changed(key: string, value: number | boolean) {
    const old = this.previous.get(key)
    this.previous.set(key, value)
    return old !== undefined && old !== value
  }

  private step(room: Room, point: Point, amount: number, rate = 1, player = false) {
    this.variant = (this.variant + 1 + Math.floor(Math.random() * 3)) % variants.length
    const floor = surface(room, point)
    if (player) this.foot *= -1
    this.mix.cue(`${floor}${variants[this.variant]}`, amount * (floor === 'soft' ? 0.55 : 0.8),
      rate * vary(), player ? undefined : point, player ? 0.11 * this.foot : 0)
  }

  // Called before mapping through a portal so the jump in coordinates
  // never contributes to stride or landing energy.
  travel(room: Room, from: Point, to: Point, grounded: boolean, jumped: boolean) {
    if (!grounded) {
      this.fall += Math.max(0, from.y - to.y)
      if (jumped) this.mix.cue('leap', 0.29, vary())
      return
    }
    const distance = Math.hypot(to.x - from.x, to.z - from.z)
    if (this.fall > 0.12) {
      this.mix.cue('land', Math.min(0.65, 0.19 + this.fall * 0.32), vary())
      this.step(room, to, 0.35, 0.92, true)
      this.stride = 0
    } else if (distance > 0.003) {
      const sprint = distance > 0.09
      this.stride += distance / (sprint ? 2.02 : 1.68)
      if (this.stride >= 1) {
        this.stride %= 1
        this.step(room, to, sprint ? 0.34 : 0.25, sprint ? 1.04 : 1, true)
      }
    } else this.stride = 0.72
    this.fall = 0
  }

  private residence(player: Point, time: number) {
    const { house, mix } = this
    const place = zone(player)
    const outside = place === 'outside' || place === 'deck'
    const openAir = outside ? 1 : place === 'garage' ? 0.32 + Math.max(0, player.z) * 0.15 : 0.1
    mix.loop('windL', 'breeze', 0.077 * openAir, 1, undefined, -0.75)
    mix.loop('windR', 'breeze', 0.073 * openAir, 0.874, undefined, 0.75)
    if (!outside) mix.loop('room', 'interior', place === 'garage' ? 0.066 : 0.039)
    if (time > this.nextBird) {
      this.nextBird = time + 5 + Math.random() * 11
      const birds = ['bird0', 'bird1', 'bird2'] as const
      mix.cue(birds[Math.floor(Math.random() * birds.length)], 0.039 * openAir, vary(), undefined, Math.random() * 1.6 - 0.8)
    }
    mix.loop('bench', 'liquid', place === 'garage' ? 0.052 : 0, 1.28, mugPosition)
    mix.loop('ship', 'reactor', outside ? 0.076 : 0, 1.21, cruiser)
    const den = insideDen(player)
    const golf = den ? 1 : 0.06
    const weather = den || outside || player.y > level ? 0.05 : 1
    if (house.golfOn) mix.loop('golf', 'breeze', golf * 0.11, 1.37, television)
    if (house.weatherOn) mix.loop('weather', 'weather', weather * 0.16, 1, display)
    if (this.changed('weather', house.weatherOn)) mix.cue('tune', 0.42, house.weatherOn ? 1 : 0.76, display)
    if (this.changed('golf', house.golfOn)) mix.cue('tune', 0.46 * golf, house.golfOn ? 1 : 0.76, television)
    const birdie = house.jerry.putt > 12.76 && house.jerry.putt < 15.55
    if (this.changed('birdie', birdie) && birdie && house.golfOn) mix.cue('claps', 0.29 * golf, 1, television)
    for (const sw of house.switches) {
      if (this.changed(sw.name, sw.on)) mix.cue('click', 0.34, sw.on ? 1 : 0.81, sw.plate.position)
    }
    for (const door of house.doors) {
      const s = door.solid
      if (s === shedDoors[1]) continue
      const slide = s === balcony || s === patio || drawers.includes(s)
      const small = drawers.includes(s) || s === cupboard
      const moving = door.progress !== Number(door.open) && !door.blocked
      const direction = moving ? (door.open ? 1 : -1) : 0
      if (!this.changed(s[6], direction)) continue
      const rate = vary() * (small ? 1.33 : 1)
      if (moving) {
        mix.cue(slide ? 'track' : s === refrigerator ? 'seal' : 'hinge', small ? 0.23 : 0.36, rate, door)
      } else {
        const soft = door.blocked || door.open
        mix.cue('shut', soft ? 0.16 : small ? 0.27 : 0.5, rate, door)
      }
    }
    const beth = this.walk.pose, jerry = house.jerry
    if (this.changed('beth', beth.weight > 0) && beth.stride > 0.5) {
      this.step('garage', { x: beth.x, y: 1, z: beth.z }, 0.12, 1.22)
    }
    if (this.changed('pour', beth.pour > 0)) mix.cue('cup', 0.14, 1.4, beth)
    mix.loop('pour', 'liquid', 0.24 * beth.pour, 1.94, beth)
    if (this.changed('jerry', Math.floor(jerry.distance / 0.47)) && jerry.stride > 0.3)
      this.step('garage', { x: jerry.x, y: 1, z: jerry.z }, 0.14)
    if (this.changed('mug', this.art.mugRaised))
      mix.cue('cup', this.art.mugRaised ? 0.24 : 0.42, this.art.mugRaised ? 1.14 : 1, mugPosition)
  }

  private underground() {
    const { lab, mix } = this
    mix.loop('plant', 'reactor', 0.078)
    mix.loop('tank', 'liquid', 0.12, 0.79, tank)
    mix.loop('scan', 'scan', lab.scanning ? 0.05 : 0, 1, analyzer)
    mix.loop('rotor', 'motor', lab.rotorSpeed * 0.21, 0.68 + 1.88 * lab.rotorSpeed, centrifuge)
    mix.loop('lamp', 'interior', lab.bloom * 0.11, 2.39, pitcherBed)
    mix.loop('pods', 'liquid', lab.lift * 0.096, 1.12, consolePosition)
    if (this.changed('memory', lab.memory)) mix.cue(lab.memory ? 'display' : 'tune', 0.37, 0.8 + lab.memory * 0.1, reader)
    if (this.changed('projector', lab.projecting)) mix.cue(lab.projecting ? 'display' : 'tune', 0.38, 1, controlChair)
    if (this.changed('guide', lab.guiding)) mix.cue('signal', 0.28, lab.guiding ? 1.28 : 0.76, switchboard)
    if (this.changed('grow', lab.growing)) mix.cue('signal', 0.23, lab.growing ? 1 : 0.72, pitcherBed)
    if (this.changed('scanner', lab.scanning)) mix.cue('signal', 0.25, lab.scanning ? 1.1 : 0.74, analyzer)
    if (this.changed('spin', lab.spinning)) mix.cue('click', 0.36, 0.76, centrifuge)
    if (this.changed('lid', lab.lid === 0) && lab.lid === 0) mix.cue('shut', 0.27, 1.42, centrifuge)
    for (const [id, progress, point, rate] of [
      ['lift', lab.lift, consolePosition, 0.81],
      ['capsule', lab.capsule, specimen, 1.22],
      ['probe', lab.probe, sampler, 1.72],
    ] as const) {
      const moving = progress > 0 && progress < 1
      if (this.changed(id, moving))
        mix.cue(moving ? 'hydraulic' : 'shut', 0.43 / rate, rate, point)
      if (moving) mix.loop(id, 'motor', 0.19 / rate, rate * (1 + 0.19 * Math.sin(Math.PI * progress)), point)
    }
    if (this.changed('sample', lab.sampled) && lab.sampled) mix.cue('signal', 0.29, 1.24, sampler)
  }

  update(room: Room, player: Point, yaw: number, time: number, portals: Passage[]) {
    const { mix, art } = this
    // Don't replay actions that finished while the listener was in the other world.
    if (room !== this.lastRoom) this.previous.clear()
    this.lastRoom = room
    const place = room === 'lab' ? 'lab' : zone(player)
    mix.listen(room, player, yaw, place === 'outside' || place === 'deck')
    if (room === 'lab') this.underground()
    else this.residence(player, time)
    for (const [i, path] of portals.entries())
      mix.loop('portal' + i, 'vortex', 0.155, i ? 1.13 : 1, path.from.origin)
    const { equipment, routine } = art
    if (this.changed('run', equipment.running)) mix.cue('click', 0.28, equipment.running ? 1 : 0.71)
    if (equipment.running) mix.loop('tool', 'piston', 0.23)
    if (this.changed('button', equipment.pressing) && equipment.pressing) mix.cue('box', 0.52)
    if (this.changed('companion', Math.floor(routine.phase / Math.PI + 0.5)) && routine.room === room && routine.stride > 0.25) {
      const { x, y, z } = routine.position
      this.step(room, { x, y: y + 0.9, z }, 0.135, 1.15)
    }
    mix.finishFrame()
  }
}
