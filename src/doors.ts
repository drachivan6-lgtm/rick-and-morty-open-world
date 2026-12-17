import { balcony } from './upstairs-plan'
import { Ray, Vector3 } from 'three'
import { bedroomDoor, studyDoor, cupboard, drawers, front, patio, refrigerator, shedDoors } from './house-plan'
import type { Solid } from './layout'

const up = new Vector3(0, 1, 0)
export class Door {
  open = false
  blocked = false
  progress = 0
  x: number
  z: number
  yaw = 0
  constructor(readonly solid: Solid) {
    this.open = solid === bedroomDoor || solid === studyDoor
    this.progress = Number(this.open)
    this.x = solid[0]
    this.z = solid[2]
  }
  pose(t: number) {
    const [x, , z, w, , d] = this.solid
    if (drawers.includes(this.solid)) return { x: x - 0.397 * t, z, yaw: 0 }
    // The hall doors swing into opposite rooms about opposite ends of the panel.
    const hallDoor = this.solid === bedroomDoor || this.solid === studyDoor
    if (hallDoor || this.solid === refrigerator || this.solid === cupboard) {
      const angle = hallDoor ? 1 - t : this.solid === refrigerator ? -t : t
      const yaw = angle * Math.PI * 0.5
      const radius = this.solid === studyDoor ? -d / 2 : d / 2
      return { x: x + radius * Math.sin(yaw), z: z + radius * (Math.cos(yaw) - 1), yaw }
    }
    if (this.solid === patio || this.solid === balcony) return { x: x - w * t, z, yaw: 0 }
    const hinge = this.solid === shedDoors[0] ? -1 : 1
    const angle = (Math.PI / 2) * t
    return { x: x + hinge * (w / 2) * (1 - Math.cos(angle)), z: z + (w / 2) * Math.sin(angle), yaw: hinge * angle }
  }
  advance(dt: number, player: { x: number; z: number; y?: number }, resident?: { x: number; z: number }) {
    this.blocked = false
    if (this.progress === Number(this.open)) return
    const next = Math.max(0, Math.min(1, this.progress + (this.open ? 1 : -1) * dt * 1.72))
    const { x, z, yaw } = this.pose(next)
    // Keep the entire swept panel clear of the capsule, including the hinge end.
    const dx = player.x - x,
      dz = player.z - z,
      c = Math.cos(yaw),
      s = Math.sin(yaw)
    const gapX = Math.max(0, Math.abs(dx * c - dz * s) - this.solid[3] / 2)
    const gapZ = Math.max(0, Math.abs(dx * s + dz * c) - this.solid[5] / 2)
    if (
      (player.y === undefined || Math.abs(player.y - this.solid[1]) < 0.9 + this.solid[4] / 2) &&
      Math.hypot(gapX, gapZ) < 0.324
    ) {
      this.blocked = true
      return
    }
    if (resident && (this.solid === studyDoor || this.solid === patio)) {
      const rx = resident.x - x, rz = resident.z - z
      if (Math.abs(rx * c - rz * s) < this.solid[3] / 2 + 0.26 &&
          Math.abs(rx * s + rz * c) < this.solid[5] / 2 + 0.26) {
        this.blocked = true
        return
      }
    }
    this.progress = next
    this.x = x
    this.z = z
    this.yaw = yaw
    return true
  }
  // Test shots against the original box in its local frame.
  localRay(ray: Ray) {
    const [x, , z] = this.solid
    const local = ray.clone()
    local.origin
      .sub(new Vector3(this.x, 0, this.z))
      .applyAxisAngle(up, -this.yaw)
      .add(new Vector3(x, 0, z))
    local.direction.applyAxisAngle(up, -this.yaw)
    return local
  }
}
export function residenceDoors() {
  return [front, patio, balcony, bedroomDoor, studyDoor, refrigerator, cupboard, ...drawers, ...shedDoors].map(
    (solid) => new Door(solid),
  )
}
