import type { Solid } from './layout'
import type { Motion } from './motion'
import { pitcherBed, sampler, controlChair, switchboard, analyzer, centrifuge, pods, consolePosition, reader, specimen } from './underground-plan'

type Point = { x: number; z: number }
export class LabActions {
  readonly hidden = new Set<Solid>()
  lift = 0
  memory = 0
  scanning = true
  spinning = false
  lid = 0
  rotorSpeed = 0
  rotorAngle = 0
  guiding = false
  projecting = false
  growing = false
  bloom = 0
  sampling = false
  sampled = false
  probe = 0
  capsule = 0
  private sent = false
  private raised = false

  constructor(private motion: Motion) {
    for (const pod of pods) this.enable(pod, false)
  }

  private enable(solid: Solid, active: boolean) {
    this.motion.setSolid(solid, active)
    if (active) this.hidden.delete(solid)
    else this.hidden.add(solid)
  }

  private facing(p: Point, yaw: number, target: Point, range: number) {
    const x = p.x - target.x, z = p.z - target.z
    const distance = Math.hypot(x, z)
    return distance < range && x * Math.sin(yaw) + z * Math.cos(yaw) > 0.53 * distance
  }

  private facingPlant(p: Point, yaw: number) {
    return this.facing(p, yaw, pitcherBed, 2.56)
  }

  private facingSampler(p: Point, yaw: number) {
    return p.x > sampler.x && this.facing(p, yaw, sampler, 2.35)
  }

  private facingChair(p: Point, yaw: number) {
    return p.z < controlChair.z + 0.65 && this.facing(p, yaw, controlChair, 2.91)
  }

  private facingBoard(p: Point, yaw: number) {
    return p.z < switchboard.z && this.facing(p, yaw, switchboard, 2.38)
  }

  private facingAnalyzer(p: Point, yaw: number) {
    return this.facing(p, yaw, analyzer, 2.3)
  }

  private facingCentrifuge(p: Point, yaw: number) {
    // Approach from the bench side of the Phoenix console.
    return p.x > consolePosition.x + 0.45 && this.facing(p, yaw, centrifuge, 1.88)
  }

  private facingReader(p: Point, yaw: number) {
    return this.facing(p, yaw, reader, 1.85)
  }

  private facingLift(p: Point, yaw: number) {
    return this.facing(p, yaw, specimen, 2.18)
  }

  reading(p: Point, yaw: number) {
    const scope = p.z < -13.66 && p.z > -17.5 && p.x < 2.45
      && this.facing(p, yaw, { x: -1, z: -15.5 }, 3.6)
    // Clear the player's view when examining the rack or glass up close.
    const rack = p.x > 3.85 && p.x < 6.92 && p.z > -5.8 && p.z < 0.6
      && -Math.sin(yaw) > 0.45
    const jar = this.facing(p, yaw, { x: -2.34, z: -6.1 }, 2.6)
    const passage = Math.abs(p.x - 8) < 1.48 && Math.abs(p.z - 6.1) < 0.9
    const recovery = p.z > 2.2 && this.facing(p, yaw, { x: 1.58, z: 7.6 }, 5.7)
    return recovery || passage || scope || rack || jar || this.facingCentrifuge(p, yaw)
      || this.facingPlant(p, yaw) || this.facingSampler(p, yaw) || this.facingBoard(p, yaw) || this.facingChair(p, yaw)
      || this.facingAnalyzer(p, yaw) || this.facingReader(p, yaw) || this.facingLift(p, yaw)
  }

  private nearPhoenix(p: Point) {
    return Math.hypot(p.x - consolePosition.x, p.z - consolePosition.z) < 1.92
  }

  use(p: Point, yaw = 0) {
    if (this.facingReader(p, yaw)) this.memory = (this.memory + 1) % 4
    else if (this.facingLift(p, yaw)) this.sent = !this.sent
    else if (this.facingAnalyzer(p, yaw)) this.scanning = !this.scanning
    else if (this.facingCentrifuge(p, yaw)) this.spinning = !this.spinning
    else if (this.facingPlant(p, yaw)) this.growing = !this.growing
    else if (this.facingSampler(p, yaw)) this.sampling = !this.sampling
    else if (this.facingBoard(p, yaw)) this.guiding = !this.guiding
    else if (this.facingChair(p, yaw)) this.projecting = !this.projecting
    else if (this.nearPhoenix(p)) this.togglePhoenix()
    else return false
    return true
  }

  hint(p: Point, yaw = 0) {
    if (this.facingReader(p, yaw)) {
      if (!this.memory) return 'E  ·  Project memory'
      return this.memory === 3 ? 'E  ·  End projection' : 'E  ·  Next memory'
    }
    if (this.facingLift(p, yaw))
      return this.sent ? 'E  ·  Recall specimen' : 'E  ·  Send specimen'
    if (this.facingAnalyzer(p, yaw))
      return this.scanning ? 'E  ·  Stop scan' : 'E  ·  Scan incubator'
    if (this.facingCentrifuge(p, yaw))
      return this.spinning ? 'E  ·  Stop centrifuge' : 'E  ·  Start centrifuge'
    if (this.facingPlant(p, yaw))
      return this.growing ? 'E  ·  Turn off grow lamp' : 'E  ·  Turn on grow lamp'
    if (this.facingSampler(p, yaw))
      return this.sampling ? 'E  ·  Retract sampling probe' : 'E  ·  Lower sampling probe'
    if (this.facingBoard(p, yaw))
      return this.guiding ? 'E  ·  Turn off guide lights' : 'E  ·  Light route to main lab'
    if (this.facingChair(p, yaw))
      return this.projecting ? 'E  ·  Hide projection' : 'E  ·  Project network'
    if (!this.nearPhoenix(p)) return ''
    return this.raised ? 'E  ·  Stow Phoenix tanks' : 'E  ·  Raise Phoenix tanks'
  }

  togglePhoenix() {
    this.raised = !this.raised
    // Reserve the entire column before the glass starts to rise. The
    // switch is out of reach from every tank footprint.
    if (this.lift === 0) for (const pod of pods) this.enable(pod, this.raised)
  }

  step(dt: number) {
    if (this.spinning) this.lid = Math.min(1, this.lid + dt * 3.8)
    if (this.lid === 1)
      this.rotorSpeed = Math.max(0, Math.min(1, this.rotorSpeed + dt * (this.spinning ? 0.85 : -0.62)))
    if (!this.spinning && !this.rotorSpeed) this.lid = Math.max(0, this.lid - dt * 2.8)
    this.rotorAngle = (this.rotorAngle + dt * 5.2 * this.rotorSpeed) % (2 * Math.PI)
    this.bloom = Math.max(0, Math.min(1, this.bloom + (this.growing ? dt : -dt) * 0.67))
    this.probe = Math.max(0, Math.min(1, this.probe + (this.sampling ? dt : -dt) * 0.56))
    if (this.probe === 1) this.sampled = true
    if (this.probe === 0) this.sampled = false
    this.capsule = Math.max(0, Math.min(1, this.capsule + (this.sent ? dt : -dt) * 0.65))
    if (this.lift !== Number(this.raised)) {
      this.lift = Math.max(0, Math.min(1, this.lift + (this.raised ? dt : -dt) * 0.74))
      if (this.lift === 0) for (const pod of pods) this.enable(pod, false)
    }
  }
}
