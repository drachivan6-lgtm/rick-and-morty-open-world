import assert from 'node:assert/strict'
import { mkdir, writeFile } from 'node:fs/promises'
import { chromium } from 'playwright-core'
import { preview } from 'vite'

// Tap the game's final output, including its volume control and dynamics.
// Capture only the game graph, never microphone or system output.
const server = await preview({ preview: { host: '127.0.0.1', port: 0 } })
let browser
try {
  const requireGesture = process.env.AUDIO_REQUIRE_GESTURE === '1'
  const policy = requireGesture ? 'document-user-activation-required' : 'no-user-gesture-required'
  browser = await chromium.launch({ channel: 'chrome', headless: true, args: ['--autoplay-policy=' + policy] })
  const page = await browser.newPage({ viewport: { width: 960, height: 600 } })
  page.on('console', msg => {
    if (['error', 'warning'].includes(msg.type())) console.log(msg.text())
  })
  const errors = []
  page.on('pageerror', error => errors.push(error))
  await page.addInitScript(() => {
    // Older builds stored a zero level when muted.
    localStorage.setItem('garage.volume', '0')
    const connect = AudioNode.prototype.connect
    AudioNode.prototype.connect = function (target, ...args) {
      if (target === this.context.destination && this.context instanceof AudioContext) {
        const ctx = this.context
        const meter = ctx.createAnalyser()
        meter.fftSize = 8192
        connect.call(this, meter)
        const data = new Float32Array(meter.fftSize)
        window.peak = () => {
          meter.getFloatTimeDomainData(data)
          return Math.max(Math.max(...data), -Math.min(...data))
        }
        window.soundState = () => ctx.state
        window.suspendSound = () => ctx.suspend()
        const stream = ctx.createMediaStreamDestination()
        connect.call(this, stream)
        const recorder = new MediaRecorder(stream.stream)
        window.endTake = () => new Promise(resolve => {
          recorder.ondataavailable = ({ data }) => {
            const reader = new FileReader()
            reader.onload = () => resolve(reader.result.split(',')[1])
            reader.readAsDataURL(data)
          }
          recorder.stop()
        })
        window.startTake = () => recorder.start()
        recorder.start()
      }
      return connect.call(this, target, ...args)
    }
  })
  await mkdir('test-results', { recursive: true })
  await page.goto(server.resolvedUrls.local[0] + '?seed=42&telemetry', { waitUntil: 'domcontentloaded' })
  await page.waitForFunction(() => window.soundState && performance.now() > 750)
  const volume = page.locator('#volume')
  assert.ok(await volume.isHidden(), 'No volume bar over loading artwork')
  assert.equal(await volume.inputValue(), '80')
  assert.ok(await page.locator('#sound-toggle').isChecked())
  if (!requireGesture) {
    await page.waitForFunction(() => window.peak() > 0.001, undefined, { timeout: 5000 })
    assert.ok(await page.locator('#loading').isVisible())
  }
  await page.screenshot({ path: 'test-results/audio-loading.png' })
  await page.getByRole('button', { name: 'Enter garage' }).waitFor()
  assert.ok(await volume.isVisible())
  const sound = page.locator('.volume label')
  if (requireGesture) {
    // Playwright's own page evaluations can confer user activation.
    // Ensure the mixer is still suspended before the very first click.
    await page.evaluate(() => window.suspendSound())
    assert.equal(await page.evaluate(() => window.soundState()), 'suspended')
    await sound.click()
    assert.equal(await volume.inputValue(), '80', 'First click should unlock sound without muting')
    await page.waitForFunction(() => window.peak() > 0.001, undefined, { timeout: 3000 })
  }
  await sound.click()
  await page.waitForFunction(() => window.peak() < 0.00001)
  await sound.click()
  await page.waitForFunction(() => window.peak() > 0.001)
  await volume.fill('42')
  assert.equal(await page.evaluate(() => localStorage.getItem('garage.volume')), '42')
  await page.keyboard.press('m')
  assert.equal(await volume.inputValue(), '0')
  assert.equal(await page.evaluate(() => localStorage.getItem('garage.volume')), '42')
  await page.keyboard.press('m')
  assert.equal(await volume.inputValue(), '42')
  await volume.fill('80')
  assert.ok(await page.evaluate(() => window.peak() > 0.001), 'Theme continues on main menu')
  await page.screenshot({ path: 'test-results/audio-menu.png' })
  await writeFile('test-results/title-audio.webm', Buffer.from(await page.evaluate(() => window.endTake()), 'base64'))
  await page.evaluate(() => window.startTake())
  await page.getByRole('button', { name: 'Enter garage' }).click()
  page.setDefaultTimeout(10000)
  const wait = text => page.waitForFunction(t => document.querySelector('pre').textContent.includes(t), text)
  await wait('active / ground')
  assert.ok(await volume.isHidden())
  await page.waitForFunction(() => window.peak?.() > 0.001)
  await page.keyboard.press('e')
  await wait('lifting')
  await wait('resting')
  await page.evaluate(() => window.dispatchEvent(new MouseEvent('mousemove', { movementX: 440, movementY: -45 })))
  await page.keyboard.down('s')
  await page.waitForFunction(() => Number(document.querySelector('pre').textContent.split('\n')[2].trim().split(/\s+/)[3]) > 2.67)
  await page.keyboard.up('s')
  await page.evaluate(() => window.dispatchEvent(new MouseEvent('mousemove', { movementX: 785 })))
  await wait('TARGET  wall')
  // A coordinate-based click would turn the camera under pointer lock.
  await page.mouse.down()
  await page.mouse.up()
  await page.waitForFunction(() => window.peak() > 0.1)
  await wait('PORTAL  open')
  await page.waitForTimeout(1000)
  await page.keyboard.down('w')
  await wait('WORLD   Underground B')
  await page.keyboard.up('w')
  await page.waitForTimeout(1000)
  await page.keyboard.down('w')
  await page.waitForTimeout(300)
  await page.keyboard.up('w')
  await page.keyboard.press('r')
  await wait('PORTAL  idle')
  await page.waitForTimeout(1400)
  await page.keyboard.press('Space')
  await wait(' / air')
  await wait(' / ground')
  await page.waitForTimeout(750)
  await writeFile('test-results/game-audio.webm', Buffer.from(await page.evaluate(() => window.endTake()), 'base64'))
  await page.keyboard.press('m')
  await page.waitForFunction(() => window.peak() < 0.00001)
  assert.equal(await page.locator('#volume').inputValue(), '0')
  await page.keyboard.press('m')
  await page.waitForFunction(() => window.peak() > 0.001)
  await page.keyboard.press('Escape')
  await page.waitForFunction(() => window.soundState() === 'suspended')
  assert.ok(await volume.isHidden(), 'Volume bar is exclusive to the main menu')
  await page.getByRole('button', { name: 'Resume' }).click()
  await page.waitForFunction(() => window.soundState() === 'running' && window.peak() > 0.001)
  assert.equal(await page.evaluate(() => localStorage.getItem('garage.volume')), '80')
  assert.deepEqual(errors, [])
  console.log('Passed audible mix, portal passage, mute, pause, level storage and resume.')
} finally {
  await browser?.close()
  await server.close()
}
