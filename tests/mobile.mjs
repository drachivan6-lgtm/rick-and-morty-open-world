import assert from 'node:assert/strict'
import { mkdir } from 'node:fs/promises'
import { chromium } from 'playwright-core'
import { preview } from 'vite'

const server = await preview({ preview: { host: '127.0.0.1', port: 0 } })
const portrait = { width: 390, height: 844 }
const landscape = { width: 844, height: 390 }
let browser
try {
  browser = await chromium.launch({ channel: 'chrome', headless: true })
  const page = await browser.newPage({ viewport: portrait, isMobile: true, hasTouch: true, deviceScaleFactor: 2 })
  const errors = []
  page.on('pageerror', e => errors.push(e))
  page.on('console', msg => { if (msg.type() === 'error') errors.push(msg.text()) })
  const session = await page.context().newCDPSession(page)
  const touch = (type, ...touchPoints) => session.send('Input.dispatchTouchEvent', { type, touchPoints })
  const center = async selector => {
    const { x, y, width, height } = await page.locator(selector).boundingBox()
    return { x: x + width / 2, y: y + height / 2, id: 1 }
  }
  const tap = action => page.locator('[data-action="' + action + '"]').tap()
  const wait = text => page.waitForFunction(t => document.querySelector('pre').textContent.includes(t), text)
  const read = async line => (await page.locator('pre').textContent()).split('\n')[line]
  const shot = name => page.screenshot({ path: 'test-results/mobile-' + name + '.png', scale: 'css' })
  await mkdir('test-results', { recursive: true })
  await page.goto(server.resolvedUrls.local[0] + '?seed=42&telemetry')
  await page.locator('#rotate').waitFor()
  await page.locator('#loading').waitFor({ state: 'detached', timeout: 35000 })
  page.setDefaultTimeout(6000)
  assert.ok(await page.locator('main button').isHidden())
  await shot('portrait')
  for (const viewport of [{ width: 568, height: 320 }, landscape]) {
    await page.setViewportSize(viewport)
    await page.locator('main button').waitFor()
    assert.ok(await page.locator('#rotate').isHidden())
    assert.ok(await page.locator('aside').isHidden())
    await shot('menu-' + viewport.width)
  }
  await page.locator('main button').tap()
  await wait('active / ground')
  assert.ok(await page.evaluate(() => !document.pointerLockElement))
  await shot('play')
  const resume = page.getByRole('button', { name: 'Resume' })
  await tap('pause')
  await resume.tap()
  await wait('active / ground')
  assert.doesNotMatch(await read(2), /NaN/)
  await tap('use')
  await wait('lifting')
  await tap('light')
  await wait('Neutral')
  await tap('sound')
  assert.equal(await page.locator('#sound-toggle').isChecked(), false)
  await tap('sound')
  await tap('inspect')
  await wait(' / inspecting / ')
  const finger = { x: 230, y: 170, id: 2 }
  const swipe = async dx => {
    await touch('touchStart', finger)
    await touch('touchMove', { ...finger, x: finger.x + dx })
    await touch('touchEnd')
  }
  await swipe(80)
  await wait(' / front / ')
  await tap('inspect')
  await tap('item')
  await wait(' / xp20 / ')
  await touch('touchStart', await center('[data-action="primary"]'))
  await wait('xp20 running')
  await touch('touchCancel')
  await wait(' / xp20 / ')
  await tap('item')
  await wait(' / meeseeks / ')
  await tap('primary')
  await wait('meeseeks pressing')
  await tap('item')
  await wait(' / ready / ')

  // Turn from the workbench to the clear right wall, then open a portal.
  await swipe(350)
  await swipe(350)
  await wait('TARGET  wall')
  await tap('link')
  await wait('PORTAL  waiting')
  await tap('clear')
  await wait('PORTAL  idle')
  await tap('primary')
  await wait('PORTAL  open')
  await shot('portal')
  await tap('clear')
  await wait('PORTAL  idle')
  await tap('jump')
  await wait('active / air')
  await wait('active / ground')
  const stick = await center('#stick')
  const pushed = { ...stick, y: stick.y - 52 }
  const before = await read(2)
  const look = await read(4)
  await touch('touchStart', stick)
  await touch('touchMove', pushed)
  await touch('touchStart', pushed, finger)
  await touch('touchMove', pushed, { ...finger, x: 300, y: 200 })
  await page.locator('#stick.sprinting').waitFor()
  await page.waitForFunction(old => !document.querySelector('pre').textContent.includes(old), look)
  assert.notEqual(await read(2), before)
  await page.setViewportSize(portrait)
  await page.locator('#rotate').waitFor()
  await wait('paused / ground')
  await touch('touchEnd')
  await page.setViewportSize(landscape)
  await resume.tap()
  await wait('active / ground')
  const resumed = await read(2)
  await page.waitForTimeout(300)
  assert.equal(await read(2), resumed, 'Rotation releases the stick')
  for (const viewport of [{ width: 568, height: 320 }, { width: 1024, height: 768 }]) {
    await page.setViewportSize(viewport)
    await page.waitForFunction(() => document.querySelector('canvas').clientWidth === innerWidth)
    const controls = await page.locator('#touch-controls button:visible, #stick').evaluateAll(elements =>
      elements.map(element => element.getBoundingClientRect().toJSON()))
    for (const box of controls) {
      assert.ok(box.width >= 44 && box.height >= 44)
      assert.ok(box.x >= 0 && box.y >= 0 && box.right <= viewport.width && box.bottom <= viewport.height)
    }
    await shot('play-' + viewport.width)
  }
  assert.deepEqual(errors, [])
  console.log('Passed portrait, touch actions, simultaneous movement and look, cancellation and resume.')
} finally {
  await browser?.close()
  await server.close()
}
