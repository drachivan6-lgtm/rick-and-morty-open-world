import { chromium } from 'playwright-core'
import { preview } from 'vite'
import { mkdir } from 'node:fs/promises'
import os from 'node:os'

// A short, repeatable rendering sample, separate from the traversal tests.
// Run a built copy with the same viewport and seed for each comparison.
const outDir = process.argv[2] || 'dist'
const width = Number(process.env.WIDTH || 1920),
  height = Number(process.env.HEIGHT || 1080)
const frames = Number(process.env.FRAMES || 90)
const server = await preview({ build: { outDir }, preview: { host: '127.0.0.1', port: 0 } })
let browser
try {
  browser = await chromium.launch({ channel: 'chrome', headless: true })
  const page = await browser.newPage({
    viewport: { width, height },
    deviceScaleFactor: Number(process.env.DPR || 1),
  })
  const errors = []
  page.on('pageerror', (e) => errors.push(e))
  page.on('console', (msg) => {
    if (msg.type() === 'error') errors.push(new Error(msg.text()))
  })
  await page.addInitScript(() => {
    const proto = WebGL2RenderingContext.prototype
    let calls = 0,
      triangles = 0
    for (const key of ['drawArrays', 'drawElements', 'drawArraysInstanced', 'drawElementsInstanced']) {
      const draw = proto[key]
      proto[key] = function (...args) {
        calls++
        if (args[0] === 4)
          triangles +=
            (args[key.includes('Arrays') ? 2 : 1] / 3) * (key.includes('Instanced') ? args.at(-1) : 1)
        return draw.apply(this, args)
      }
    }
    window.resetStats = () => {
      const result = { calls, triangles }
      calls = triangles = 0
      return result
    }
  })
  const start = Date.now()
  await page.goto(server.resolvedUrls.local[0] + '?seed=42&telemetry')
  await page.getByRole('button', { name: 'Enter garage' }).click()
  await page.waitForFunction(
    () => document.pointerLockElement && document.querySelector('pre').textContent.includes('ground'),
  )
  const details = await page.evaluate(() => {
    const gl = document.querySelector('canvas').getContext('webgl2')
    const info = gl.getExtension('WEBGL_debug_renderer_info')
    return {
      gpu: info && gl.getParameter(info.UNMASKED_RENDERER_WEBGL),
      size: [gl.drawingBufferWidth, gl.drawingBufferHeight],
    }
  })
  console.log({
    outDir,
    cpu: os.cpus()[0].model,
    chrome: browser.version(),
    ...details,
    startMs: Date.now() - start,
  })
  await mkdir('test-results', { recursive: true })
  async function sample(name, yaw, pitch, sweep = 0.15) {
    const stats = await page.evaluate(
      async ({ yaw, pitch, sweep, frames }) => {
        const read = () => document.querySelector('pre').textContent.split('\n')[4].split(/\s+/).map(Number)
        const next = () => new Promise(requestAnimationFrame)
        const turn = (y, p) => {
          const [, a, b] = read()
          window.dispatchEvent(
            new MouseEvent('mousemove', {
              movementX: Math.round((a - y) * 500),
              movementY: Math.round((b - p) * 500),
            }),
          )
        }
        turn(yaw, pitch)
        for (let i = 0; i < 15; i++) await next()
        let prev = await next()
        window.resetStats()
        const samples = []
        for (let i = 0; i < frames; i++) {
          turn(yaw + sweep * Math.sin((2 * Math.PI * (i + 1)) / frames), pitch)
          const now = await next()
          samples.push({ ms: now - prev, ...window.resetStats() })
          prev = now
        }
        if (samples.some((frame) => !frame.triangles)) throw new Error('No geometry rendered during sample')
        const percentile = (key, p) =>
          samples.map((s) => s[key]).sort((a, b) => a - b)[Math.ceil(samples.length * p) - 1]
        return {
          frames,
          fps: +((1000 * frames) / samples.reduce((sum, s) => sum + s.ms, 0)).toFixed(1),
          medianMs: +percentile('ms', 0.5).toFixed(1),
          p95Ms: +percentile('ms', 0.95).toFixed(1),
          triangles: Math.round(percentile('triangles', 0.5)),
          draws: percentile('calls', 0.5),
        }
      },
      { yaw, pitch, sweep, frames },
    )
    if (errors.length) throw new AggregateError(errors, 'Rendering errors')
    console.log(name, stats)
    await page.screenshot({ path: 'test-results/perf-' + name + '.png' })
  }
  await sample('bench', 0.88, -0.185)
  await sample('house', -1.1, -0.12)
  await sample('driveway', Math.PI, 0.04)
  // Release the movement key in the page on the first frame across each
  // waypoint so a slow run doesn't overshoot narrow doorways over CDP.
  async function walk(yaw, axis, goal) {
    await page.evaluate(
      async ({ yaw, axis, goal }) => {
        const read = (index) =>
          document.querySelector('pre').textContent.split('\n')[index].split(/\s+/).map(Number)
        const [, angle, pitch] = read(4)
        window.dispatchEvent(
          new MouseEvent('mousemove', {
            movementX: Math.round((angle - yaw) * 500),
            movementY: Math.round((pitch + 0.1) * 500),
          }),
        )
        const sign = Math.sign(goal - read(2)[axis])
        const start = performance.now()
        window.dispatchEvent(new KeyboardEvent('keydown', { code: 'KeyW' }))
        while ((goal - read(2)[axis]) * sign > 0) {
          if (performance.now() - start > 10000) throw new Error('Blocked at ' + read(2))
          await new Promise(requestAnimationFrame)
        }
        window.dispatchEvent(new KeyboardEvent('keyup', { code: 'KeyW' }))
      },
      { yaw, axis, goal },
    )
  }
  await walk(Math.PI, 3, 4.75)
  await sample('street', Math.PI, -0.06)
  await walk(0, 3, 2.66)
  async function aim(z) {
    const angle = await page.evaluate((target) => {
      const lines = document.querySelector('pre').textContent.split('\n')
      const [, x, , z] = lines[2].split(/\s+/).map(Number)
      const [, yaw, pitch] = lines[4].split(/\s+/).map(Number)
      const angle = -Math.atan2(3.2 - x, z - target)
      window.dispatchEvent(
        new MouseEvent('mousemove', {
          movementX: Math.round((yaw - angle) * 500),
          movementY: Math.round((pitch + 0.1) * 500),
        }),
      )
      return angle
    }, z)
    await page.waitForFunction(
      (y) => Math.abs(+document.querySelector('pre').textContent.split('\n')[4].split(/\s+/)[1] - y) < 0.003,
      angle,
    )
    await page.waitForFunction(() => document.querySelector('pre').textContent.includes('TARGET  wall'))
  }
  await aim(0.84)
  await page.mouse.down({ button: 'right' })
  await page.mouse.up({ button: 'right' })
  await page.waitForFunction(() => document.querySelector('pre').textContent.includes('PORTAL  waiting'))
  await aim(2.85)
  await page.mouse.down()
  await page.mouse.up()
  await page.waitForFunction(() => document.querySelector('pre').textContent.includes('PAIR    local'))
  await sample('linked', -1.24, -0.1)
  await page.keyboard.press('r')
  await page.waitForFunction(() => document.querySelector('pre').textContent.includes('PORTAL  idle'))
  const east = -Math.PI / 2
  await walk(0, 3, -3.53)
  await walk(east, 1, 5.08)
  await sample('kitchen', 0, -0.17)
  await walk(Math.PI, 3, -3.3)
  await walk(east, 1, 12.95)
  await walk(0, 3, -4.73)
  await walk(east, 1, 15.39)
  await walk(Math.PI, 3, -2.98)
  await sample('stairs', -0.893, 0.08)
  await walk(east, 1, 17.91)
  await walk(0, 3, -9.41)
  await sample('landing', 2.94, -0.569)
  // Fill the view with the closed slider to catch per-pixel glass lighting costs.
  await walk(east, 1, 20.26)
  await walk(Math.PI, 3, -5.08)
  await walk(east, 1, 22.14)
  await walk(Math.PI, 3, -3.49)
  await walk(east, 1, 23.84)
  await walk(Math.PI, 3, -3.04)
  await sample('balcony-glass', Math.PI, -0.06)
} finally {
  await browser?.close()
  await server.close()
}
