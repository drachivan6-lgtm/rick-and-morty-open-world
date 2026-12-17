import * as T from 'three'
import { fitSkin, makeSleeve } from './view-hands'

const ease = T.MathUtils.smoothstep
const axis = new T.Vector3(0, 1, 0)
const duration = { glance: 2.85, adjust: 2.65 }

export class IdleGestures {
  private opening = true
  private next: keyof typeof duration = 'adjust'
  private delay = 0
  private fade = 1
  private cancelling = false
  active?: keyof typeof duration
  elapsed = 0

  constructor(private random = Math.random) {}

  get weight() {
    return this.active ? ease(this.fade, 0, 1) : 0
  }

  step(dt: number, interrupted: boolean, moving = false) {
    // Only the spawn gesture can play in motion. Later dial turns are idle poses.
    const busy = interrupted || (moving && !this.opening)
    if (!this.active) {
      this.elapsed = 0
      if (busy) {
        if (this.delay > 0) this.delay = Math.max(4, this.delay)
        return
      }
      this.delay -= dt
      if (this.delay > 0) return
      this.active = this.next
      this.cancelling = false
      this.fade = 1
      this.elapsed = -this.delay
    } else if (busy || this.cancelling) {
      // Hold the current pose while blending out, even for a one-frame input.
      this.cancelling = true
      this.fade = Math.max(0, this.fade - dt / 0.24)
    } else this.elapsed += dt

    if (this.fade === 0 || this.elapsed >= duration[this.active]) {
      this.opening = false
      this.next = this.active === 'adjust' ? 'glance' : 'adjust'
      this.active = undefined
      this.delay = 9 + 8 * this.random()
    }
  }
}

function dialTurn(t: number) {
  return 0.34 * ease(t, 0.96, 1.19) - 0.56 * ease(t, 1.25, 1.52) + 0.22 * ease(t, 1.63, 1.81)
}

// Orient the reach in the plane of the dial. Both pads and the index mark
// turn about the same axis, even as the right wrist moves.
export function fitLeftHand(rig: T.Group, hand: T.Group, overlay: T.Scene) {
  const grip = rig.getObjectByName('Grip')!
  const dial = grip.getObjectByName('Selector')!
  const rest = dial.quaternion.clone()
  const mark = new T.Mesh(new T.BoxGeometry(0.003, 0.001, 0.010), new T.MeshBasicMaterial({ color: '#d6d3c9' }))
  mark.position.set(0, 0.00495, -0.011)
  dial.add(mark)

  const skin = hand.getObjectByName('LeftHand') as T.Mesh
  fitSkin(rig, skin)
  const forearm = makeSleeve(rig)
  overlay.add(hand, forearm)
  hand.visible = forearm.visible = false
  const direction = new T.Vector3()

  return (idle: IdleGestures) => {
    const time = idle.elapsed
    const weight = idle.active === 'adjust' ? idle.weight : 0
    dial.quaternion.copy(rest)
    hand.visible = forearm.visible = false
    if (!weight) return
    const reach = weight * ease(time, 0.23, 0.86) * (1 - ease(time, 1.94, 2.48))
    const pinch = weight * ease(time, 0.77, 0.94) * (1 - ease(time, 1.85, 2.06))
    dial.rotateY(dialTurn(time) * weight)
    hand.visible = forearm.visible = reach > 0
    if (!hand.visible) return

    const away = 1 - reach
    skin.morphTargetInfluences![0] = 1 - pinch
    dial.getWorldQuaternion(hand.quaternion)
    hand.rotateX(-Math.PI / 2)
    hand.rotateZ(0.61 * away)
    dial.getWorldPosition(hand.position)
    hand.position.x -= 0.34 * away
    hand.position.y -= 0.39 * away * away
    hand.position.z += 0.11 * Math.sin(Math.PI * away * 0.77)

    // The wrist follows the palm, but the sleeve continues to the elbow
    // below the camera instead of swinging rigidly around the dial.
    forearm.position.set(-0.146, -0.029, 0.078)
    hand.localToWorld(forearm.position)
    direction.set(-0.43, -0.41, 0.08).sub(forearm.position).normalize().negate()
    forearm.quaternion.setFromUnitVectors(axis, direction)
  }
}

export function poseIdle(rig: T.Group, arm: T.Object3D, idle: IdleGestures) {
  const t = idle.elapsed
  const w = idle.weight
  if (idle.active === 'glance') {
    // Lift first, roll out to show the side, then give it a second look.
    const lift = w * ease(t, 0.06, 0.72) * (1 - ease(t, 2.14, 2.85))
    const turn = w * ease(t, 0.17, 0.92) * (1 - ease(t, 2.03, 2.69))
    const rock = w * ease(t, 1, 1.72) * (1 - ease(t, 1.9, 2.56))
    rig.position.x -= 0.073 * lift
    rig.position.y += 0.103 * lift - 0.013 * rock
    rig.position.z += 0.025 * lift
    rig.rotation.x += 0.36 * lift - 0.09 * rock
    rig.rotation.y += 0.67 * turn - 0.14 * rock
    rig.rotation.z += 0.32 * turn - 0.36 * rock
    arm.rotateY(-0.66 * turn)
  } else if (idle.active === 'adjust') {
    const lift = w * ease(t, 0, 0.67) * (1 - ease(t, 2, 2.65))
    const reaction = w * dialTurn(t - 0.05)
    rig.position.x -= 0.166 * lift + 0.009 * reaction
    rig.position.y += 0.033 * lift
    rig.position.z += 0.065 * lift
    rig.rotation.x += 0.18 * lift
    rig.rotation.y -= 0.53 * lift
    rig.rotation.z += 0.14 * lift - 0.10 * reaction
    arm.rotateY(0.37 * lift)
  }
}
