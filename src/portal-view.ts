import { contour, IllustratedView } from './ink'
import * as T from 'three'
import type { Room } from './layout'
import type { Gate, Passage, Pair, Effect } from './portals'

// The opening samples exactly the same screen coordinates in a second view.
// Only the rim distorts, so a moving landmark stays put across the threshold.
// Only the rendered film clears the painted trim. The transform and the
// crossing plane remain exactly on the wall face.
const flushTrim = 0.006
function trimDepth(gate: Gate) {
  // House picture frames project up to 65 mm beyond the painted wall.
  const kind = gate.wall[6]
  return kind === 'partition' || kind === 'upstairs' ? 0.07 : flushTrim
}
const vertex = `
varying vec2 local;
varying vec3 clipDepth;
uniform float depthBias;
void main(){
  local=position.xy;
  gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
  // Keep the original depth for the fragment. Clamping individual corners
  // tilts a close, oblique portal through its wall when one corner is behind
  // the camera. Clip only in XY here, then depth-test the true plane below.
  // The wall and film are parallel. At any screen pixel their inverse
  // depths differ by the same fraction, including at grazing angles.
  clipDepth=vec3(gl_Position.zw,-projectionMatrix[3][2]*depthBias);
  gl_Position.z=0.;
}`
const fragment = `
varying vec2 local;
varying vec3 clipDepth;
uniform float time;
uniform float open;
uniform float live;
uniform float secondary;
uniform vec2 viewport;
uniform sampler2D destination, viewDepth;
${contour}
void main(){
  vec2 p=local/max(open,.01);
  float a=atan(p.y,p.x);
  float r=length(p);
  float w=a*3.-time*2.7;
  float noise=.024*sin(w)+.018*sin(7.*a+time*3.)+.009*cos(a*17.-time*4.)+.005*sin(35.*a+time*7.);
  float d=r+noise*smoothstep(.55,1.,r);
  if(d>1.24)discard;
  float wave=.5+.5*sin(2.*w+30.*d+1.6*sin(5.*a-4.*time));
  float foam=.5+.5*cos(w+54.*d+3.*wave+time);
  float strength=smoothstep(.72,1.,d+.06*wave);
  float rim=1.-smoothstep(.01,.073,abs(d-.98));
  float rays=pow(wave,4.)+pow(foam,6.);
  vec3 green=mix(vec3(.006,.21,.036),vec3(.11,1.,.026),wave*.55+foam*.45);
  vec3 color=green+.65*rays*vec3(.54,.94,.18);
  if(secondary>.5) color=vec3(color.b*.65,color.g*.72,color.g*1.35);
  if(live>.5){
    vec3 other=texture2D(destination,gl_FragCoord.xy/viewport).rgb;
    other=inkEdge(other,viewDepth,gl_FragCoord.xy/viewport);
    color=mix(other,color,strength);
  }
  else {
    // Smooth out the angular singularity at the heart of a world portal.
    vec3 core=mix(vec3(.77,1.,.24),vec3(.25,.9,1.),secondary);
    color=mix(core,color,smoothstep(.02,.23,r));
  }
  color+=mix(vec3(.55,1.,.14),vec3(.14,.75,1.),secondary)*rim+vec3(.62,1.,.4)*(1.-smoothstep(.005,.023,abs(d-.99)));
  float alpha=1.-smoothstep(1.,1.21,d);
  if(d>1.02){
    float mist=exp(-19.*(d-1.02));
    float speck=pow(max(0.,sin(31.*a+time*1.6)*sin(57.*d-w)),13.);
    alpha*=min(1.,mist+speck*2.);
  }
  // Return to wall depth through the mist to avoid inking its outer edge.
  float z=clipDepth.x+clipDepth.z*smoothstep(1.01,1.21,d);
  gl_FragDepth=clamp(.5+.5*z/clipDepth.y,0.,1.);
  gl_FragColor=vec4(color,alpha);
  #include <colorspace_fragment>
}`

class Surface {
  uniforms = {
    depthBias: { value: 0 },
    time: { value: 0 },
    open: { value: 1 },
    live: { value: 0 },
    secondary: { value: 0 },
    viewport: { value: new T.Vector2() },
    viewDepth: { value: null as T.Texture | null },
    destination: { value: null as T.Texture | null },
  }
  mesh = new T.Mesh(
    new T.PlaneGeometry(2.5, 2.5),
    new T.ShaderMaterial({
      uniforms: this.uniforms,
      vertexShader: vertex,
      fragmentShader: fragment,
      transparent: true,
      depthWrite: false,
      side: T.DoubleSide,
      forceSinglePass: true,
    }),
  )
  position(g: Gate, time: number, size: number, eye: T.Vector3, secondary: boolean) {
    this.uniforms.secondary.value = Number(secondary)
    // Replace the frame's depth too, so the final ink pass doesn't draw
    // the outline of a picture through the opening.
    const trim = trimDepth(g)
    const distance = Math.abs(g.depth(eye))
    const raised = trim > flushTrim
    const bias = Math.min(trim, distance * (raised ? 0.85 : 0.5))
    this.mesh.material.depthWrite = raised
    this.uniforms.depthBias.value = raised && distance > 0 ? bias / distance : 0
    const height = 2.5
    this.mesh.position
      .copy(g.origin)
      .addScaledVector(g.normal, bias)
    this.mesh.position.y = g.origin.y + height * 0.5 - 0.035
    this.mesh.scale.set(0.84, height * 0.5, 1)
    this.mesh.rotation.y = g.yaw
    this.uniforms.time.value = time
    this.uniforms.open.value = size
    this.mesh.updateMatrix()
  }
}

export class PortalView {
  // Keep the main canvas antialiased. Multisample resolves for the two
  // offscreen views otherwise touch the entire buffer, even with scissoring.
  private ink = new IllustratedView()
  private targets = Array.from(
    { length: 2 },
    () => new T.WebGLRenderTarget(1, 1, { depthTexture: new T.DepthTexture(1, 1) }),
  )
  private virtual = new T.PerspectiveCamera()
  private active = [new Surface(), new Surface()]
  private effects = [new Surface(), new Surface()]
  private lights = {
    garage: [new T.PointLight(), new T.PointLight()],
    lab: [new T.PointLight(), new T.PointLight()],
  }
  private clip = new T.Plane()
  private projection = new T.Matrix4()
  private corner = new T.Vector4()
  constructor(
    private renderer: T.WebGLRenderer,
    private scenes: Record<Room, T.Scene>,
  ) {
    for (const [i, surface] of this.active.entries()) {
      surface.uniforms.destination.value = this.targets[i].texture
      surface.uniforms.viewDepth.value = this.targets[i].depthTexture
      surface.mesh.renderOrder = 5
      this.effects[i].mesh.renderOrder = 6
    }
    for (const room of ['garage', 'lab'] as const) {
      for (const light of this.lights[room]) {
        light.distance = 3.8
        light.intensity = 0
        scenes[room].add(light)
      }
    }
  }

  // Both the illustrated view and portal destinations use offscreen programs.
  // Queue each set together so Chrome can compile the shaders in parallel.
  async compile(camera: T.PerspectiveCamera) {
    const renderer = this.renderer
    const target = renderer.getRenderTarget()
    const planes = renderer.clippingPlanes
    try {
      renderer.setRenderTarget(this.targets[0])
      for (const clipping of [[this.clip], []]) {
        renderer.clippingPlanes = clipping
        await Promise.all(Object.values(this.scenes).map(scene => renderer.compileAsync(scene, camera)))
      }
    } finally {
      renderer.setRenderTarget(target)
      renderer.clippingPlanes = planes
    }
  }

  // Project the whole membrane, including its animated rim. If it straddles
  // the eye plane during a crossing, use the full view until the eye clears it.
  private crop(camera: T.PerspectiveCamera, surface: Surface, target: T.WebGLRenderTarget) {
    const { width, height, viewport } = target
    this.projection
      .multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse)
      .multiply(surface.mesh.matrix)
    const half = surface.mesh.geometry.parameters.width / 2
    let left = width,
      bottom = height,
      right = 0,
      top = 0,
      behind = 0
    for (const x of [-half, half])
      for (const y of [-half, half]) {
        const p = this.corner.set(x, y, 0, 1).applyMatrix4(this.projection)
        if (p.w <= 0) {
          behind++
          continue
        }
        const u = ((1 + p.x / p.w) * width) / 2
        const v = ((1 + p.y / p.w) * height) / 2
        left = Math.min(left, u)
        right = Math.max(right, u)
        bottom = Math.min(bottom, v)
        top = Math.max(top, v)
      }
    if (behind) return behind < 4
    if (left >= right || bottom >= top) return false
    // Include the two-texel footprint of the silhouette filter.
    left = Math.max(0, Math.floor(left) - 2)
    right = Math.min(width, Math.ceil(right) + 2)
    bottom = Math.max(0, Math.floor(bottom) - 2)
    top = Math.min(height, Math.ceil(top) + 2)
    viewport.set(left, bottom, right - left, top - bottom)
    return true
  }

  preview(camera: T.PerspectiveCamera, view: Passage, index: number, visibleOnly = false) {
    const { from, to } = view
    if (from.room !== to.room) return
    const target = this.targets[index]
    const lens = this.virtual
    lens.position.copy(view.map(camera.position))
    lens.rotation.set(camera.rotation.x, camera.rotation.y + view.rotation, 0, 'YXZ')
    const surface = this.active[index]
    const size = this.renderer.getDrawingBufferSize(surface.uniforms.viewport.value)
    // Keep storage stable as the player approaches and leaves the wall.
    const scale = Math.min(1, Math.sqrt((1280 * 720) / (size.x * size.y)))
    target.setSize(Math.ceil(size.x * scale), Math.ceil(size.y * scale))
    target.viewport.set(0, 0, target.width, target.height)
    if (visibleOnly && !this.crop(camera, surface, target)) return false
    target.scissor.copy(target.viewport)
    target.scissorTest = true
    // Narrow the camera frustum as well as the raster area. The matching
    // viewport keeps gl_FragCoord / viewport aligned with the main view.
    const { x, y, z: w, w: h } = target.viewport
    lens.fov = camera.fov
    lens.near = camera.near
    lens.far = camera.far
    lens.zoom = camera.zoom
    // The target may be rounded to an integer size. Use the original
    // camera aspect so its projection stays exact even at fractional DPR.
    const ratio = (camera.aspect * target.height) / target.width
    lens.setViewOffset(target.width * ratio, target.height, x * ratio, target.height - y - h, w * ratio, h)
    this.clip.setFromNormalAndCoplanarPoint(to.normal, to.origin)
    this.clip.constant -= trimDepth(to)
    this.renderer.clippingPlanes = [this.clip]
    this.renderer.setRenderTarget(target)
    try {
      this.renderer.render(this.scenes[to.room], lens)
    } finally {
      this.renderer.setRenderTarget(null)
      this.renderer.clippingPlanes = []
    }
    return true
  }

  render(camera: T.PerspectiveCamera, room: Room, time: number, pair?: Pair, effects: Effect[] = []) {
    const scene = this.scenes[room]
    const views = pair?.inRoom(room) ?? []
    const lights = this.lights[room]
    for (const light of lights) light.intensity = 0
    const illuminate = (g: Gate, i: number, secondary: boolean, size: number) => {
      const light = lights[i]
      light.color.set(secondary ? '#38dfff' : '#85ff32')
      light.position.copy(g.origin).addScaledVector(g.normal, 0.38).y += 1
      light.intensity = size * (5.2 + 0.65 * Math.sin(time * 8))
    }
    views.forEach((v, i) => illuminate(v.from, i, i === 1, 1))
    effects.forEach((fx, i) => {
      if (i + views.length < lights.length) illuminate(fx.gate, i + views.length, fx.secondary, fx.size)
    })
    // Capture both perspectives before attaching either surface to the
    // scene. Neither target can sample itself or the opposite portal.
    if (pair?.local) camera.updateMatrixWorld()
    views.forEach((view, i) => {
      const surface = this.active[i]
      surface.position(view.from, time, 1, camera.position, i === 1)
      const live = pair?.local && view.from.depth(camera.position) > 0 && this.preview(camera, view, i, true)
      surface.uniforms.live.value = live ? 1 : 0
    })
    views.forEach((_, i) => scene.add(this.active[i].mesh))
    effects.forEach((fx, i) => {
      this.effects[i].position(fx.gate, time, fx.size, camera.position, fx.secondary)
      scene.add(this.effects[i].mesh)
    })
    try {
      this.ink.render(this.renderer, scene, camera)
    } finally {
      for (const surface of [...this.active, ...this.effects]) surface.mesh.removeFromParent()
    }
  }
}
