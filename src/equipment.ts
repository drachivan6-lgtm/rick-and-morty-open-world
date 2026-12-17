import * as T from 'three'
import { makeMeeseeksBox, pressDuration } from './meeseeks-box'
import { makeXP20 } from './xp20'

const items = ['portal', 'xp20', 'meeseeks'] as const
type Item = (typeof items)[number]
const holsterSeconds = 0.19
const drawSeconds = 0.27

export class Equipment {
  selected: Item = 'portal'
  private shown: Item = 'portal'
  private lowered = 0
  private lastScroll = -Infinity
  private direction = 0
  private heldSince?: number
  private pressedAt?: number
  private wrist: T.Object3D
  private box: ReturnType<typeof makeMeeseeksBox>
  private portal: T.Object3D
  private xp: ReturnType<typeof makeXP20>

  constructor(rig: T.Group, atlas: T.Texture, hands: T.Group) {
    this.wrist = rig.getObjectByName('Wrist')!
    this.box = makeMeeseeksBox(rig, hands)
    this.portal = rig.getObjectByName('Grip')!
    this.xp = makeXP20(rig, atlas)
    this.wrist.add(this.xp.prop)
  }

  get switching() {
    return this.selected !== this.shown || this.lowered > 0
  }

  get portalReady() {
    return this.selected === 'portal' && !this.switching
  }

  get running() {
    return this.shown === 'xp20' && this.heldSince !== undefined
  }

  get pressing() {
    return this.pressedAt !== undefined
  }

  scroll(delta: number, timestamp: number) {
    const direction = Math.sign(delta)
    // Treat a trackpad's inertial tail as part of the same scroll gesture.
    const repeat = timestamp - this.lastScroll < 120 && direction === this.direction
    this.lastScroll = timestamp
    this.direction = direction
    if (!direction || repeat) return false
    this.selected = items[(items.indexOf(this.selected) + direction + items.length) % items.length]
    this.release()
    return true
  }

  press(time: number) {
    if (this.selected === 'xp20') this.heldSince = time
    if (this.selected === 'meeseeks' && !this.switching && !this.pressing) this.pressedAt = time
  }

  release() {
    this.heldSince = undefined
    this.xp.head.position.z = 0
  }

  update(time: number, dt: number, reducedMotion: boolean) {
    // Change meshes only at the bottom of the arc. A reverse scroll can
    // bring the same item straight back up from any point in the draw.
    if (reducedMotion) {
      this.shown = this.selected
      this.lowered = 0
    } else {
      if (this.selected !== this.shown) {
        this.lowered += dt / holsterSeconds
        if (this.lowered >= 1) {
          this.shown = this.selected
          dt = (this.lowered - 1) * holsterSeconds
          this.lowered = 1
        }
      }
      if (this.selected === this.shown) this.lowered = Math.max(0, this.lowered - dt / drawSeconds)
    }

    this.portal.visible = this.shown === 'portal'
    this.xp.prop.visible = this.shown === 'xp20'
    this.box.root.visible = this.shown === 'meeseeks'
    this.wrist.visible = !this.box.root.visible
    if (this.box.root.visible) {
      const elapsed = this.pressedAt === undefined ? pressDuration : time - this.pressedAt
      this.box.update(elapsed, time, reducedMotion)
      if (elapsed >= pressDuration) this.pressedAt = undefined
    } else this.pressedAt = undefined
    // One 54 mm stroke per cycle, starting at rest.
    const age = time - (this.heldSince ?? time)
    this.xp.head.position.z = this.running ? -27 * (1 - Math.cos(2 * Math.PI * 8 * age)) : 0
  }

  pose(rig: T.Group, inspection: number, bob = 0, angle = 0) {
    if (this.box.root.visible) {
      rig.position.set(
        -0.092 + 0.05 * inspection,
        -0.233 + bob + 0.159 * inspection,
        -0.426 - 0.051 * inspection,
      )
      rig.rotation.set(0.31 + 0.19 * inspection, 0, -0.21 + 0.1 * inspection, 'YXZ')
      rig.quaternion.multiply(this.wrist.quaternion)
      this.box.inspect(angle)
    }
    if (this.shown === 'xp20') {
      // Open the angle enough to see the moving tip past the two canisters.
      const weight = 1 - inspection
      rig.rotation.y += 0.21 * weight
      rig.rotation.x += 0.054 * weight
      rig.position.z -= 0.035 * weight
    }
    const drop = this.lowered
    if (!drop) return
    const settle = 0.065 * Math.sin(Math.PI * 2 * drop) * (1 - drop)
    rig.position.y -= 0.61 * drop ** 2 - 0.14 * settle
    rig.position.x += 0.075 * drop ** 2
    rig.rotation.x -= 0.56 * drop ** 2 - settle
    rig.rotation.z -= 0.31 * T.MathUtils.smoothstep(drop, 0, 1)
  }
}
