import * as T from 'three'

// The display is normally solid red. Keep the diagnostic on a separate face for inspection.
function diagnostic(rig: T.Group) {
  const canvas = document.createElement('canvas')
  canvas.width = 768
  canvas.height = 312
  const c = canvas.getContext('2d')!
  const red = c.createRadialGradient(384, 156, 20, 384, 156, 410)
  red.addColorStop(0, '#ffb087')
  red.addColorStop(1, '#ff5142')
  c.fillStyle = red
  c.fillRect(0, 0, 768, 312)
  const segments = [
    [0, 0, 1, 0],
    [1, 0, 1, 1],
    [1, 1, 1, 2],
    [0, 2, 1, 2],
    [0, 1, 0, 2],
    [0, 0, 0, 1],
    [0, 1, 1, 1],
    [0.5, 0, 1, 0],
    [0.5, 0, 0.5, 1],
    [0.5, 1, 0.5, 2],
    [0, 1, 1, 2],
    [0, 2, 0.5, 1],
    [0.5, 1, 1, 2],
  ]
  const letters: Record<string, string> = {
    W: 'bceflm',
    E: 'adefg',
    I: 'adij',
    R: 'abefgk',
    D: 'abcdef',
    F: 'aefg',
    L: 'def',
    U: 'bcdef',
    T: 'aij',
    C: 'adef',
  }
  c.strokeStyle = '#711823'
  c.lineWidth = 7
  for (const [row, label] of ['WEIRD FLUID', 'DETECTED'].entries()) {
    c.save()
    c.translate(384 - (label.length * 54) / 2 + 12, 36 + row * 131)
    c.transform(1, 0, -0.12, 1, 0, 0)
    for (const letter of label) {
      for (const id of letters[letter] ?? '') {
        const [x, y, u, v] = segments[id.charCodeAt(0) - 97]
        c.beginPath()
        c.moveTo(x * 38 + (u - x) * 4, y * 52 + (v - y) * 4)
        c.lineTo(u * 38 - (u - x) * 4, v * 52 - (v - y) * 4)
        c.stroke()
      }
      c.translate(54, 0)
    }
    c.restore()
  }
  const map = new T.CanvasTexture(canvas)
  map.colorSpace = T.SRGBColorSpace
  map.anisotropy = 8
  const overlay = new T.Mesh(new T.PlaneGeometry(0.098, 0.039), new T.MeshBasicMaterial({ map }))
  overlay.rotation.x = -Math.PI / 2
  overlay.position.y = 0.00155
  rig.getObjectByName('Readout')!.add(overlay)
  const light = new T.PointLight('#ff3729', 0, 0.11)
  overlay.add(light)
  light.position.set(0, 0, 0.021)
  return (active: boolean) => {
    overlay.visible = active
    light.intensity = active ? 0.002 : 0
  }
}

export function reservoir(rig: T.Group) {
  const bottle = rig.getObjectByName('Reservoir') as T.Mesh
  const screen = diagnostic(rig)
  const uniforms = { clock: { value: 0 }, slope: { value: 0 }, charge: { value: 0 } }
  bottle.material = new T.ShaderMaterial({
    uniforms,
    vertexShader: `
      varying vec3 p, n, v, axis;
      void main(){
        p = position / .035;
        n = normalMatrix * normal;
        axis=normalize(normalMatrix[1]);
        vec4 mv = modelViewMatrix * vec4(position,1.);
        v = -mv.xyz;
        gl_Position = projectionMatrix * mv;
      }`,
    fragmentShader: `
      varying vec3 p, n, v, axis;
      uniform float clock, slope, charge;
      // A rotating spiral and irregular branching arcs inside the capsule.
      // Use the axis facing the viewer to keep the core visible around the back.
      void main(){
        vec3 N=normalize(n), V=normalize(v);
        float edge=1.-clamp(dot(N,V),0.,1.);
        float t=clock*1.35;
        float x=dot(normalize(cross(axis,V)),N);
        vec2 q=vec2(x,p.y-1.54+slope*x+.046*sin(t*2.));
        float r=length(q);
        float a=atan(q.y,q.x);
        float warp=.055*sin(13.*q.y+5.*q.x+t)+.033*sin(27.*q.x-17.*q.y-2.*t)
                   +.014*sin(53.*q.y+t*1.4);
        float swirl=abs(sin(a-5.7*r+t+.13*sin(3.*a+t)));
        float spiral=(1.-smoothstep(.022,.095,swirl*r))*(1.-smoothstep(.32,.54,r));
        float halo=abs(r-.445-.024*sin(a*5.+t));
        float rays=abs(sin(3.*a+warp*3.4+r+.68*sin(2.*a-t)+.3*t))*min(r,1.);
        float lightning=(1.-smoothstep(.035,.31,rays))*smoothstep(.36,.54,r);
        float plasma=max(spiral,max(1.-smoothstep(.01,.075,halo),lightning));
        float bands=.5+.5*sin(p.y*6.+t+x*2.+4.*warp);
        vec3 c=mix(vec3(.028,.76,.006),vec3(.37,1.,.026),bands*.63+.20);
        c+=vec3(.28,.11,.08)*exp(-9.*halo)+vec3(.17,.18,.015)*exp(-6.*rays);
        c=mix(c,vec3(.88,1.,.48),plasma*.81);
        c=mix(c,vec3(.015,.8,.006),smoothstep(.55,.93,edge));
        c+=vec3(.39,.5,.32)*smoothstep(.94,.99,dot(N,normalize(vec3(-.6,.64,.5))));
        c+=vec3(.4,.36,.19)*charge;
        gl_FragColor=vec4(c,1.);
        #include <colorspace_fragment>
      }`,
  })
  const auraCanvas = document.createElement('canvas')
  auraCanvas.width = auraCanvas.height = 128
  const c = auraCanvas.getContext('2d')!
  const gradient = c.createRadialGradient(64, 64, 0, 64, 64, 64)
  gradient.addColorStop(0, '#83ff4900')
  gradient.addColorStop(0.38, '#78ff484a')
  gradient.addColorStop(1, '#80ff2600')
  c.fillStyle = gradient
  c.fillRect(0, 0, 128, 128)
  const aura = new T.Sprite(
    new T.SpriteMaterial({
      map: new T.CanvasTexture(auraCanvas),
      blending: T.AdditiveBlending,
      depthWrite: false,
      depthTest: false,
    }),
  )
  aura.position.y = 0.056
  aura.scale.set(0.161, 0.207, 1)
  bottle.add(aura)
  const spill = new T.PointLight('#92ff28', 0.013, 0.24)
  spill.position.y = 0.044
  bottle.add(spill)
  return (time: number, age: number, walking: boolean, pulse: number, inspect: number, turn: number) => {
    const charge = Math.exp(-6 * age)
    uniforms.clock.value = time
    uniforms.charge.value = charge
    uniforms.slope.value = 0.48 * pulse - 2.2 * turn + (walking ? 0.19 : 0.035) * Math.sin(time * 8)
    aura.material.opacity = 0.65 + 0.11 * Math.sin(time * 4) + charge * 0.2
    spill.intensity = 0.019 + 0.023 * charge
    screen(inspect > 0.68)
  }
}
