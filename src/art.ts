import * as T from 'three'
import { drawAll } from './warmup'
import { Companion } from './companion'
import type { Motion } from './motion'
import { ramp, ink } from './toon'
import { addMorty } from './morty'
import { fitLeftHand, IdleGestures, poseIdle } from './idle'
import { Equipment } from './equipment'
import { reservoir } from './reservoir'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { mugPosition, type Room } from './layout'

const lightNames = ['Daylight', 'Neutral', 'Portal green']
const mugHome = new T.Vector3().copy(mugPosition)

function finishModels(models: T.Group[]) {
  const paints = new Map<T.Material, T.Material>()
  for (const root of models) {
    const character = !!root.getObjectByName('Morty')
    const outlined: T.Mesh[] = []
    root.traverse((o) => {
      if (!(o instanceof T.Mesh)) return
      const m = o.material as T.MeshStandardMaterial
      if (!paints.has(m)) {
        // Keep the colors legible in the shaded garage.
        const softFill = m.name === 'skin' || character
        const detail = character && /^(mInk|mPupil|mMouth|mTeeth|mTongue)$/.test(m.name)
        paints.set(
          m,
          detail || m.name === 'panel'
            ? new T.MeshBasicMaterial({ color: m.color })
            : new T.MeshToonMaterial({
                color: softFill ? m.color.clone().multiplyScalar(0.52) : m.color,
                gradientMap: ramp,
                emissive: softFill
                  ? m.color.clone().multiplyScalar(0.43)
                  : m.name === 'lamp'
                    ? '#145c13'
                    : '#000000',
              }),
        )
      }
      o.material = paints.get(m)!
      o.receiveShadow = true
      if (
        character &&
        !/^(Cheeks|MortyEar|HairCap|Sclera|TeeBody|ShortSleeve|UpperArm|LowerArm|Palm|Digit|Thumb|Denim|Waist|Shoe|Outsole)/.test(
          o.name,
        )
      )
        return
      if (
        !/^(Freckle|Crease|Catchlight|Brow|Smile|Iris|Screen|Reservoir|Badge|Coffee|Sensor|Emblem|Lace|Stud|Button|Emitter)/.test(
          o.name,
        )
      )
        outlined.push(o)
    })
    for (const mesh of outlined) mesh.add(new T.Mesh(mesh.geometry, ink))
  }
}

const screenAxis = new T.Vector3(0, 0, 1)

export function poseViewModel(
  rig: T.Group,
  aspect: number,
  bob = 0,
  pulse = 0,
  inspectGun = 0,
  profile = 0,
  front = 0,
) {
  rig.position.set(
    Math.min(0.252, 0.2 * aspect) - 0.15 * inspectGun + 0.04 * front - 0.153 * profile,
    -0.163 + bob + 0.045 * inspectGun + 0.028 * front - 0.004 * profile,
    -0.481 + 0.048 * pulse + 0.107 * inspectGun - 0.165 * front - 0.097 * profile,
  )
  rig.rotation.set(
    0.065 + 0.265 * inspectGun - 0.46 * front - 0.005 * profile,
    0.38 - 0.04 * inspectGun + 2.1 * front - 1.08 * profile,
    -0.025 + 0.375 * inspectGun - 0.29 * front - 0.64 * profile,
    'YXZ',
  )
  // Roll the grip into the side-view pose in camera space.
  rig.rotateOnWorldAxis(screenAxis, 0.4 * profile)
}

export async function loadArt(scenes: Record<Room, T.Scene>, worlds: Record<Room, Motion>) {
  const { garage } = scenes
  const loader = new GLTFLoader()
  const model = async (name: string) => (await loader.loadAsync('/models/' + name + '.glb')).scene
  const [rig, mug, actor, hand, atlas, boxHands] = await Promise.all([
    model('portal-gun'),
    model('mug'),
    model('morty'),
    model('left-hand'),
    new T.TextureLoader().loadAsync('/artwork/xp20.webp'),
    model('box-hands'),
  ])
  finishModels([rig, mug, actor])
  const wrist = rig.getObjectByName('Wrist')!
  const arm = rig.getObjectByName('ForearmPivot')!
  const armRest = arm.quaternion.clone()
  const elbow = arm.position.clone()
  const sleeveAxis = arm.getObjectByName('CoatSleeve')!.position.clone().normalize()
  const updateBottle = reservoir(rig)
  const equipment = new Equipment(rig, atlas, boxHands)
  let profile = 0,
    inspectGun = 0,
    front = 0,
    angle = 0
  const routine = new Companion(worlds)
  const companion = addMorty(garage, actor, routine)
  const portal = new T.Vector3()
  const lime = new T.Color('#85ff32'),
    cyan = new T.Color('#38dfff')
  const turn = new T.Vector2(),
    sway = new T.Vector2()
  garage.add(mug)

  // Render the fitted hand once, even when looking through a live portal.
  const overlay = new T.Scene()
  const lens = new T.PerspectiveCamera(67, 1, 0.01, 2)
  const fill = new T.HemisphereLight('#fbfdff', '#bdc4d6', 2.2)
  const key = new T.DirectionalLight('#fff1cd', 2.1)
  key.position.set(-2, 3, 1)
  overlay.add(rig, fill, key)
  const idle = new IdleGestures()
  const adjust = fitLeftHand(rig, hand, overlay)
  let interrupted = false
  const lights = garage.children.filter((o) => o instanceof T.Light)
  const base = lights.map((l) => l.intensity)
  const studio = new T.DirectionalLight('white', 0)
  studio.position.set(3, 5, -4)
  garage.add(studio)
  let mode = 0,
    fired = -10,
    startled = -10,
    inspect = -10,
    last = 0
  let clearView = 0
  let pulse = 0,
    lift = 0
  return {
    routine,
    equipment,
    get mugRaised() { return lift > 0 },
    interrupt() {
      interrupted = true
    },
    turn(dx: number, dy: number) {
      turn.x = T.MathUtils.clamp(turn.x + dx * 0.001, -0.15, 0.15)
      turn.y = T.MathUtils.clamp(turn.y + dy * 0.001, -0.12, 0.12)
    },
    turnProp(direction: number) {
      angle = T.MathUtils.clamp(angle + Math.sign(direction), -1, 1)
    },
    cycle() {
      mode = (mode + 1) % lightNames.length
      return lightNames[mode]
    },
    inspect(time: number, eye: T.Vector3) {
      if (eye.distanceTo(mugHome) > 2.6) return false
      if (time - inspect >= 2.4) inspect = time
      return true
    },
    trigger(time: number) {
      fired = time
    },
    portalOpened(time: number, room: Room, origin: T.Vector3, opposite?: T.Vector3) {
      // The second click can complete a pair with the closer end beside Morty.
      if (room !== routine.room) return
      if (opposite && routine.position.distanceTo(opposite) < routine.position.distanceTo(origin))
        origin = opposite
      portal.copy(origin).y += 1.25
      if (!routine.notice(portal)) return
      startled = time
    },
    update(
      time: number,
      room: Room,
      camera: T.PerspectiveCamera,
      walking: boolean,
      spill: number[],
      inspecting: boolean,
      grounded: boolean,
      reducedMotion: boolean,
      reading = false,
    ) {
      const seconds = time - last
      last = time
      const green = mode === 2,
        neutral = mode === 1
      lights.forEach((light, i) => {
        light.intensity =
          mode === 0
            ? light.userData.switchedOff
              ? 0
              : base[i]
            : light instanceof T.HemisphereLight
              ? neutral
                ? 2
                : 1.28
              : 0
      })
      studio.intensity = neutral ? 1.9 : green ? 4 : 0
      studio.color.set(green ? '#75ff72' : '#ffffff')
      key.color.set(green ? '#75ff72' : neutral ? '#ffffff' : room === 'garage' ? '#f9fdff' : '#88caff')
      key.intensity = green ? 4 : 2.1
      fill.intensity = green ? 1.28 : 2.2
      if (mode === 0) key.color.lerp(lime, spill[0] ?? 0).lerp(cyan, spill[1] ?? 0)
      // Let the held prop lag behind physical mouse turns, never portal rotations.
      sway.lerp(turn, 1 - Math.exp(-12 * seconds))
      turn.multiplyScalar(Math.exp(-9 * seconds))
      if (actor.parent !== scenes[routine.room]) {
        scenes[routine.room].add(actor)
        startled = -10
      }
      companion.update(time, room, camera, seconds, startled, portal)

      equipment.update(time, seconds, reducedMotion)
      const age = time - fired
      pulse = equipment.portalReady && age < 0.55 ? Math.sin(16 * age) * Math.exp(-8 * age) : 0
      const moving = walking || !grounded || turn.lengthSq() > 0.008 ** 2
      const busy = reading || interrupted || !equipment.portalReady || reducedMotion || inspecting ||
        age < 0.55 || time - inspect < 2.4
      idle.step(seconds, busy, moving)
      interrupted = false
      if (!inspecting) angle = 0
      profile = T.MathUtils.damp(profile, angle < 0 ? 1 : 0, 10, seconds)
      front = T.MathUtils.damp(front, angle > 0 ? 1 : 0, 10, seconds)
      inspectGun = T.MathUtils.damp(inspectGun, inspecting ? 1 : 0, 10, seconds)
      updateBottle(time, age, walking, pulse, inspectGun, sway.x)
      const manual = 1 - idle.weight
      arm.rotation.set(
        (0.42 * front + 0.15 * profile) * manual,
        (-1.85 * front - 0.93 * profile) * manual,
        0,
        'YXZ',
      )
      arm.quaternion.premultiply(armRest)
      // Let the coat overlap the cuff as the forearm bends during inspection.
      arm.position
        .copy(sleeveAxis)
        .applyQuaternion(arm.quaternion)
        .multiplyScalar((-0.024 * profile - 0.03 * front) * manual)
        .add(elbow)
      wrist.rotation.x = 0.16 * pulse + 0.45 * sway.y
      wrist.rotation.y = 0.34 * sway.x
      wrist.rotation.z = 0.48 * sway.x
      const bob = walking ? 0.008 * Math.sin(time * 10) : 0.0025 * Math.sin(time * 2.3)
      poseViewModel(rig, camera.aspect, bob, pulse, inspectGun * manual, profile * manual, front * manual)
      poseIdle(rig, arm, idle)
      equipment.pose(rig, inspectGun, bob, front - profile)
      // Leave the reader and its projection clear while keeping inspection available.
      const lower = Number(reading && !inspecting)
      clearView = reducedMotion ? lower : T.MathUtils.damp(clearView, lower, 12, seconds)
      rig.position.y -= 0.21 * clearView
      adjust(idle)
      const t = time - inspect
      lift = T.MathUtils.smoothstep(t, 0, 0.45) * (1 - T.MathUtils.smoothstep(t, 1.95, 2.4))
      mug.position.copy(mugHome)
      mug.position.y += lift * 0.45
      mug.rotation.y = 2.2 + Math.PI * 2 * T.MathUtils.smoothstep(t, 0.3, 2.1)
      mug.rotation.z = 0.14 * lift
    },
    get report() {
      const pose = profile > 0.95 ? 'profile' : front > 0.95 ? 'front' : inspectGun > 0.95 ? 'inspecting' : 'ready'
      const item = equipment.selected === 'portal'
        ? idle.active ?? pose
        : equipment.selected + (equipment.running ? ' running' : equipment.pressing ? ' pressing' : '')
      return (
        [
          lightNames[mode],
          lift ? 'lifting' : 'resting',
          pulse ? 'recoil' : 'idle',
          companion.report,
          equipment.switching ? 'switching' : item,
          routine.state,
        ].join(' / ')
      )
    },
    warmup(renderer: T.WebGLRenderer, camera: T.PerspectiveCamera) {
      drawAll(overlay, () => this.render(renderer, camera))
      // The hidden diagnostic display adds a light. Also draw the opening
      // reach with the actual light count, using an isolated gesture clock.
      const reach = new IdleGestures()
      reach.step(1, false)
      adjust(reach)
      this.render(renderer, camera)
      adjust(idle)
    },
    render(renderer: T.WebGLRenderer, camera: T.PerspectiveCamera, pull = 0) {
      // The hands drop into the slipstream and settle as the exit clears.
      lens.position.y = 0.19 * pull
      lens.rotation.z = 0.12 * pull
      lens.aspect = camera.aspect
      lens.updateProjectionMatrix()
      const clear = renderer.autoClear
      renderer.autoClear = false
      renderer.clearDepth()
      renderer.render(overlay, lens)
      renderer.autoClear = clear
    },
  }
}
