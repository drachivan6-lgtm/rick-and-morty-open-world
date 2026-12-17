import * as T from 'three'

export const nextFrame = () => new Promise(requestAnimationFrame)

// The lab builds its materials synchronously with TextureLoader.load(). Wait
// for those images too, including requests still pending after the GLBs load.
export async function loadAssets<R>(build: () => Promise<R>) {
  const manager = T.DefaultLoadingManager
  const { onLoad, onError } = manager
  const loaded = new Promise<void>((resolve, reject) => {
    manager.onLoad = resolve
    manager.onError = url => reject(new Error('Could not load ' + url))
  })
  // Keep the batch open across gaps between the loaders.
  const batch = 'startup'
  manager.itemStart(batch)
  try {
    const [result] = await Promise.all([build().finally(() => manager.itemEnd(batch)), loaded])
    return result
  } finally {
    manager.onLoad = onLoad
    manager.onError = onError
  }
}

// A shader compile alone skips vertex and texture uploads. Draw even the
// objects behind the player and alternate poses normally hidden at spawn.
export function drawAll(scene: T.Scene, draw: () => void) {
  const hidden: T.Object3D[] = []
  const culled: T.Object3D[] = []
  scene.traverse(object => {
    if (!object.visible) hidden.push(object)
    if (object.frustumCulled) culled.push(object)
    object.visible = true
    object.frustumCulled = false
  })
  try {
    draw()
  } finally {
    for (const object of hidden) object.visible = false
    for (const object of culled) object.frustumCulled = true
  }
}

// A returned render() only means the commands were submitted. Poll the
// WebGL 2 fence without blocking the browser or guessing a GPU delay.
export async function waitForGPU(renderer: T.WebGLRenderer) {
  const gl = renderer.getContext() as WebGL2RenderingContext
  const fence = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0)
  if (!fence) throw new Error('Could not start GPU synchronization')
  gl.flush()
  try {
    for (;;) {
      await nextFrame()
      const result = gl.clientWaitSync(fence, 0, 0)
      if (result === gl.WAIT_FAILED || gl.isContextLost()) throw new Error('GPU warm-up failed')
      if (result !== gl.TIMEOUT_EXPIRED) return
    }
  } finally {
    gl.deleteSync(fence)
  }
}
