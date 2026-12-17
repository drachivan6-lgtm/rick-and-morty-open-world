import * as T from 'three'
import type { Companion } from './companion'
import { morty, type Room } from './layout'

const { clamp, damp, smoothstep } = T.MathUtils

export function addMorty(garage: T.Scene, actor: T.Group, routine?: Companion) {
  actor.position.set(morty.x, 0, morty.z)
  actor.rotation.y = morty.yaw
  garage.add(actor)
  const contact = new T.Mesh(
    new T.CircleGeometry(1, 48),
    new T.MeshBasicMaterial({ color: '#29152f', transparent: true, opacity: 0.22, depthWrite: false }),
  )
  // The concrete floor is itself a transparent decal.
  contact.renderOrder = 1
  contact.rotation.x = -Math.PI / 2
  contact.scale.set(0.225, 0.135, 1)
  contact.position.set(0, 0.005, 0.02)
  actor.add(contact)

  const part = (name: string) => actor.getObjectByName(name)!
  const torso = part('Torso'),
    head = part('Head')
  const rest = part('RestMouth'),
    grin = part('Grin'),
    gasp = part('Gasp')
  // Expression layers are stowed inside the head in Blender's neutral pose.
  grin.position.z = gasp.position.z = 0
  grin.visible = gasp.visible = false
  const sides = ['L', 'R'].map((tag, i) => {
    const eye = part('Eye' + tag),
      gaze = part('Gaze' + tag)
    // Rotate in unit-sphere space so the pupil follows the flattened sclera.
    const shell = new T.Group()
    shell.scale.set(11.13 / 7.73, 11.23 / 7.73, 1)
    eye.add(shell)
    shell.add(gaze)
    gaze.scale.set(1 / shell.scale.x, 1 / shell.scale.y, 1)
    const lid = part('Lid' + tag)
    lid.visible = false
    return {
      sign: i * 2 - 1,
      eye,
      gaze,
      lid,
      rim: part('EyeRim' + tag),
      brow: part('Brow' + tag),
      hip: part('Hip' + tag),
      ankle: part('Ankle' + tag),
      arm: part('Shoulder' + tag),
      elbow: part('Elbow' + tag),
    }
  })
  const focus = new T.Vector3()
  const yawOffset = new T.Quaternion()
  let smile = 0,
    surprise = 0,
    blink = 1
  return {
    update(
      time: number,
      room: Room,
      camera: T.PerspectiveCamera,
      seconds: number,
      startled: number,
      portal: T.Vector3,
    ) {
      const stride = routine?.stride ?? 0,
        phase = routine?.phase ?? 0
      if (routine) {
        actor.position.copy(routine.position)
        actor.rotation.y = routine.yaw
      }
      yawOffset.copy(actor.quaternion).invert()
      const age = time - startled
      const watching = age >= 0 && age < 1.36
      surprise = smoothstep(age, 0, 0.115) * (1 - smoothstep(age, 0.82, 1.52))
      const side = routine?.sidestep ?? 0
      const run = (1 - Math.abs(side)) * stride * smoothstep(routine?.speed ?? 0, 1.8, 5)
      const breath = Math.sin(time * 2.35)
      torso.position.y = 106 + 0.73 * breath + stride * 1.6 * Math.cos(2 * phase)
      torso.rotation.set(
        0.12 * run - 0.14 * surprise,
        0,
        0.014 * Math.sin(time * 1.72) + stride * 0.043 * Math.sin(phase),
      )
      focus
        .copy(watching ? portal : camera.position)
        .sub(actor.position)
        .applyQuaternion(yawOffset)
      const distance = Math.hypot(focus.x, focus.z)
      const angle = Math.atan2(focus.x, focus.z)
      const follow =
        watching ||
        (room === (routine?.room ?? 'garage') &&
          distance < 5.8 &&
          Math.abs(angle) < 1.86 &&
          (!routine || routine.sees(camera.position)))
      // Hold the first startled glance in three-quarter view before turning back.
      const limit = watching ? 0.92 : 1.34
      const yaw = follow ? clamp(angle, -limit, limit) : 0.15 * Math.sin(0.82 * time)
      const pitch = follow ? Math.atan2(focus.y - 1.24, distance) : 0.02 * breath
      smile = damp(smile, follow && !watching && distance < 1.6 ? 1 : 0, 6, seconds)
      head.rotation.set(
        damp(head.rotation.x, -0.7 * pitch + 0.055 * surprise, 7, seconds),
        damp(head.rotation.y, clamp(0.79 * yaw, -0.97, 0.97), 7, seconds),
        0.018 * breath - 0.085 * smile + 0.065 * surprise,
        'YXZ',
      )
      grin.visible = smile > 0.5 && surprise < 0.16
      gasp.visible = surprise >= 0.16
      rest.visible = !grin.visible && !gasp.visible
      blink = watching ? 1 : smoothstep(Math.abs((time % 3.73) - 2.11), 0.027, 0.118)
      for (const { sign, eye, gaze, lid, rim, brow, arm, elbow, hip, ankle } of sides) {
        // Counter-swing the arms. Lift only the foot on its forward stroke.
        const swing = sign * stride * Math.sin(phase)
        const lift = stride * Math.max(0, sign * Math.cos(phase))
        hip.rotation.x = -(0.375 + 0.23 * run) * swing * (1 - Math.abs(side))
        hip.rotation.z = side * swing * 0.18
        ankle.rotation.z = -hip.rotation.z
        hip.position.y = 102 - 90 * (1 - Math.cos(hip.rotation.x)) + (6.7 + 4 * run) * lift
        ankle.rotation.x = -hip.rotation.x - 0.14 * lift
        arm.rotation.x = (0.33 + 0.21 * run) * swing
        arm.rotation.z = sign * (0.019 + 0.18 * surprise + 0.009 * breath)
        elbow.rotation.x = -0.04 - 0.45 * run - 0.029 * breath - (0.74 + 0.25 * sign) * surprise
        brow.position.y = 19.54 + 1.39 * surprise + 0.51 * smile
        brow.position.z = (19.54 - brow.position.y) * 0.87
        brow.rotation.z = -sign * 0.22 * surprise
        eye.visible = blink > 0.15
        lid.visible = !eye.visible
        rim.visible = blink > 0.95
        eye.scale.y = 0.035 + 0.965 * blink
        gaze.rotation.set(
          damp(gaze.rotation.x, clamp(-pitch - head.rotation.x - torso.rotation.x, -0.54, 0.48), 22, seconds),
          damp(gaze.rotation.y, clamp(yaw - head.rotation.y - sign * 0.035, -0.66, 0.66), 22, seconds),
          0,
          'YXZ',
        )
      }
    },
    get report() {
      return [
        'morty',
        gasp.visible ? 'gasp' : grin.visible ? 'grin' : 'calm',
        blink < 0.99 ? 'blink' : 'open',
      ].join(' / ')
    },
  }
}
