import type { Equipment } from './equipment'

type Actions = {
  look: (dx: number, dy: number) => void
  turnItem: (direction: number) => void
  primary: () => void
  release: () => void
  link: () => void
  clear: () => void
  use: () => void
  jump: () => void
  item: () => void
  inspect: () => void
  light: () => void
  sound: () => void
  pause: () => void
}

export function touchControls(actions: Actions) {
  const panel = document.querySelector<HTMLElement>('#touch-controls')!
  const stick = panel.querySelector<HTMLElement>('#stick')!
  const nub = stick.querySelector('div')!
  const primary = panel.querySelector<HTMLButtonElement>('[data-action="primary"]')!
  const link = panel.querySelector<HTMLButtonElement>('[data-action="link"]')!
  const inspect = panel.querySelector<HTMLButtonElement>('[data-action="inspect"]')!
  const motion = { forward: 0, right: 0, sprint: false }
  const held = new Map<number, HTMLButtonElement>()
  let moving: number | undefined
  let looking: number | undefined
  let lastX = 0, lastY = 0
  let centerX = 0, centerY = 0, radius = 1
  let inspecting = false

  function move(x: number, y: number) {
    const dx = x - centerX, dy = y - centerY
    const length = Math.hypot(dx, dy)
    const extent = Math.min(1, length / radius)
    const scale = extent / Math.max(1, length)
    // Ignore tiny thumb movements and reserve the outer rim for sprinting.
    const speed = Math.max(0, Math.min(1, (extent - 0.12) / 0.65)) / Math.max(1, length)
    motion.right = dx * speed
    motion.forward = -dy * speed
    motion.sprint = extent >= 0.96
    stick.classList.toggle('sprinting', motion.sprint)
    nub.style.transform = `translate(${dx * scale * radius}px, ${dy * scale * radius}px)`
  }

  function setInspect(value: boolean) {
    inspecting = value
    inspect.setAttribute('aria-pressed', String(value))
  }

  // Capture each thumb independently so swiping over a button never triggers it.
  panel.addEventListener('pointerdown', e => {
    if (e.button !== 0) return
    e.preventDefault()
    const target = e.target as HTMLElement
    const button = target.closest('button')
    if (button) {
      if (button.classList.contains('held')) return
      held.set(e.pointerId, button)
      panel.setPointerCapture(e.pointerId)
      button.classList.add('held')
      const action = button.dataset.action as keyof Omit<Actions, 'look' | 'turnItem' | 'release'>
      if (action === 'inspect') setInspect(!inspecting)
      if (action === 'item' || action === 'primary' || action === 'link') setInspect(false)
      actions[action]()
      return
    }
    if (stick.contains(target)) {
      if (moving !== undefined) return
      moving = e.pointerId
      const box = stick.getBoundingClientRect()
      centerX = box.left + box.width / 2
      centerY = box.top + box.height / 2
      radius = box.width * 0.32
      move(e.clientX, e.clientY)
    } else {
      if (looking !== undefined) return
      looking = e.pointerId
      lastX = e.clientX
      lastY = e.clientY
    }
    panel.setPointerCapture(e.pointerId)
  })
  panel.addEventListener('pointermove', e => {
    if (e.pointerId === moving) move(e.clientX, e.clientY)
    if (e.pointerId !== looking) return
    const dx = e.clientX - lastX, dy = e.clientY - lastY
    if (inspecting) {
      if (Math.abs(dx) < 38) return
      actions.turnItem(dx)
    } else {
      const sensitivity = 900 / Math.max(320, innerHeight)
      actions.look(dx * sensitivity, dy * sensitivity)
    }
    lastX = e.clientX
    lastY = e.clientY
  })

  function release(e: PointerEvent) {
    if (e.pointerId === moving) {
      moving = undefined
      move(centerX, centerY)
    }
    if (e.pointerId === looking) looking = undefined
    const button = held.get(e.pointerId)
    if (button) {
      held.delete(e.pointerId)
      button.classList.remove('held')
      if (button === primary) actions.release()
    }
  }
  panel.addEventListener('pointerup', release)
  panel.addEventListener('pointercancel', release)
  panel.addEventListener('lostpointercapture', release)
  return {
    motion,
    get active() { return !panel.hidden },
    get inspecting() { return inspecting },
    show() { panel.hidden = false },
    hide() {
      panel.hidden = true
      moving = looking = undefined
      move(centerX, centerY)
      setInspect(false)
      held.forEach(button => button.classList.remove('held'))
      held.clear()
    },
    select(item: Equipment['selected']) {
      link.hidden = item !== 'portal'
      primary.textContent = item === 'portal' ? 'Portal' : item === 'xp20' ? 'Hold' : 'Press'
    },
  }
}
