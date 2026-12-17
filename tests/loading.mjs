import assert from 'node:assert/strict'
import { chromium } from 'playwright-core'
import { preview } from 'vite'

const server = await preview({ preview: { host: '127.0.0.1', port: 0 } })
let browser
try {
  browser = await chromium.launch({ channel: 'chrome', headless: true })
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } })
  const errors = []
  page.on('pageerror', e => errors.push(e))
  page.on('console', message => {
    if (message.type() === 'error') errors.push(message.text())
  })
  const loading = page.locator('#loading')
  const enter = page.getByRole('button', { name: 'Enter garage' })

  // Observe the actual first frames, including the opening gesture. Avoid
  // hard-coded frame budgets that depend on the machine running this test.
  await page.addInitScript(() => {
    window.allocations = []
    window.programs = 0
    const gl = WebGL2RenderingContext.prototype
    for (const key of ['createBuffer', 'createProgram', 'createTexture']) {
      const original = gl[key]
      gl[key] = function (...args) {
        if (key === 'createProgram') window.programs++
        if (document.pointerLockElement) window.allocations.push(key)
        return original.apply(this, args)
      }
    }
  })

  // Hold a fire-and-forget texture past the minimum and the model requests.
  const { promise: paused, resolve: release } = Promise.withResolvers()
  await page.route('**/artwork/bedrock.webp', async route => {
    await paused
    await route.continue()
  })
  await page.goto(server.resolvedUrls.local[0] + '?seed=42&telemetry', { waitUntil: 'domcontentloaded' })
  await loading.waitFor()
  await page.waitForFunction(() => performance.now() > 6500 &&
    performance.getEntriesByType('resource').filter(r => r.name.endsWith('.glb')).length >= 5)
  await page.waitForTimeout(500)
  assert.ok(await loading.isVisible())
  assert.equal(await page.evaluate(() => window.programs), 0)
  assert.ok(await page.locator('main button').isDisabled())
  assert.equal(await enter.count(), 0)
  assert.deepEqual(await loading.locator('img').evaluateAll(imgs => imgs.map(img => img.naturalWidth > 0)),
    [true, true, true])
  const first = await loading.locator('img').first().getAttribute('src')
  release()
  await enter.click()
  assert.equal(await loading.count(), 0)
  await page.waitForFunction(() => document.pointerLockElement && document.querySelector('pre').textContent.includes('adjust'))
  await page.keyboard.down('s')
  await page.keyboard.press('Space')
  const sample = await page.evaluate(async () => {
    const next = () => new Promise(requestAnimationFrame)
    const frames = []
    let previous = await next()
    const start = previous
    while (previous - start < 2000) {
      const now = await next()
      frames.push(now - previous)
      const elapsed = now - start
      if (elapsed > 800) {
        window.dispatchEvent(new MouseEvent('mousemove', { movementX: 45 }))
      }
      previous = now
    }
    frames.sort((a, b) => a - b)
    return { p95: frames[Math.floor(frames.length * 0.95)], max: frames.at(-1), allocations: window.allocations }
  })
  await page.keyboard.up('s')
  assert.match(await page.locator('pre').textContent(), / \/ adjust \/ /)
  await page.waitForFunction(() => document.querySelector('pre').textContent.includes(' / ready / '))
  console.log('Opening gesture and turn (ms)', sample)
  assert.deepEqual(sample.allocations, [])
  assert.deepEqual(errors, [])

  // Simulate instantaneous game preparation to isolate the minimum on refresh.
  await page.route('**/assets/main-*.js', route => route.fulfill({
    contentType: 'text/javascript', body: 'export function main() {}',
  }))
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.reload()
  await loading.waitFor()
  assert.notEqual(await loading.locator('img').first().getAttribute('src'), first)
  assert.equal(await loading.evaluate(el => el.getAnimations({ subtree: true }).length), 0)
  await enter.waitFor()
  assert.ok(await page.evaluate(() => performance.now() >= 6000))
  assert.deepEqual(errors, [])
  console.log('Passed slow texture, opening frames, reduced motion and minimum refresh duration.')
} finally {
  await browser?.close()
  await server.close()
}
