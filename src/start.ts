import { Mixer } from './audio'

const loading = document.querySelector<HTMLElement>('#loading')!
const menu = document.querySelector('main')!
const play = menu.querySelector('button')!
const coarse = matchMedia('(pointer: coarse)')
const setTouch = (enabled: boolean) => document.documentElement.classList.toggle('touch', enabled)
setTouch(coarse.matches)
coarse.addEventListener('change', () => {
  if (!menu.hidden) setTouch(coarse.matches)
})
// A laptop with a touchscreen can start with either input.
play.addEventListener('pointerdown', event => setTouch(event.pointerType === 'touch' || coarse.matches))

// Rotate the opening picture in this tab so fast refreshes show all three.
const pictures = Array.from(loading.querySelectorAll('img'))
try {
  const index = Number(sessionStorage.getItem('garage.splash')) || 0
  loading.prepend(...pictures.slice(index))
  sessionStorage.setItem('garage.splash', String((index + 1) % pictures.length))
} catch {
  // Storage may be disabled. Keep the default order.
}

async function minimumDisplay() {
  // Count from the first painted illustration, including on cached refreshes.
  // Optional splash art should never prevent the game from starting.
  await loading.querySelector('img')!.decode().catch(() => {})
  await new Promise(requestAnimationFrame)
  await new Promise(resolve => setTimeout(resolve, 6000))
}

async function start() {
  const audio = new Mixer()
  const game = import('./main').then(({ main }) => main(audio))
  await Promise.all([minimumDisplay(), game, audio.load(), document.fonts.ready])

  if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
    await loading.animate({ opacity: [1, 0] }, { duration: 420, easing: 'ease-out', fill: 'forwards' }).finished
  }
  play.disabled = false
}

start().catch(error => {
  document.querySelector('#error')!.textContent = 'Could not load the game. Check your connection and WebGL 2 support, then reload.'
  console.error(error)
}).finally(() => {
  loading.remove()
  menu.inert = false
  menu.removeAttribute('aria-hidden')
})
